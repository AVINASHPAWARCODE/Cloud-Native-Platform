$ErrorActionPreference = "Stop"

# Starts the Cloud-Native Platform on AWS EKS.
# Save this file in the project root and run: .\start-project.ps1

$ProjectRoot = $PSScriptRoot
$TerraformDir = Join-Path $ProjectRoot "infra\terraform"
$ManifestDir = Join-Path $ProjectRoot "k8s\eks"
$EnvFile = Join-Path $ProjectRoot ".env"

$ClusterName = "taskflow-eks"
$NodeGroupName = "taskflow-eks-workers"
$Region = "eu-north-1"
$Namespace = "taskflow"
$WorkflowFile = "ci-pipeline.yml"

function Write-Step {
    param([string]$Message)
    Write-Host "`n=== $Message ===" -ForegroundColor Cyan
}

function Require-Command {
    param([string]$Name)

    if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) {
        throw "Required command '$Name' was not found. Install it and reopen PowerShell."
    }
}

try {
    Write-Step "Checking required tools and project files"

    foreach ($Tool in @("terraform", "aws", "kubectl", "gh")) {
        Require-Command -Name $Tool
    }

    if (-not (Test-Path $TerraformDir)) {
        throw "Terraform folder not found: $TerraformDir"
    }

    if (-not (Test-Path $ManifestDir)) {
        throw "Kubernetes manifest folder not found: $ManifestDir"
    }

    if (-not (Test-Path $EnvFile)) {
        throw ".env file not found. Restore it in the project root. Do not share its contents."
    }

    $ManifestFiles = @(
        "namespace.yaml",
        "configmap.yaml",
        "storageclass.yaml",
        "postgres-pvc.yaml",
        "postgres-deployment.yaml",
        "postgres-service.yaml",
        "backend-deployment.yaml",
        "backend-service.yaml",
        "frontend-deployment.yaml",
        "frontend-service.yaml"
    )

    foreach ($File in $ManifestFiles) {
        $FullPath = Join-Path $ManifestDir $File
        if (-not (Test-Path $FullPath)) {
            throw "Kubernetes manifest not found: $FullPath"
        }
    }

    Write-Step "Checking AWS and GitHub authentication"

    aws sts get-caller-identity --output json | Out-Null
    if ($LASTEXITCODE -ne 0) {
        throw "AWS authentication failed. Check your AWS CLI login."
    }

    gh auth status | Out-Null
    if ($LASTEXITCODE -ne 0) {
        throw "GitHub CLI is not authenticated. Run 'gh auth login' and retry."
    }

    Write-Step "Applying AWS infrastructure with Terraform"

    Push-Location $TerraformDir
    try {
        terraform init -input=false
        if ($LASTEXITCODE -ne 0) {
            throw "terraform init failed."
        }

        terraform apply -auto-approve -input=false
        if ($LASTEXITCODE -ne 0) {
            throw "terraform apply failed."
        }
    }
    finally {
        Pop-Location
    }

    Write-Step "Waiting for EKS cluster and worker nodes"

    aws eks wait cluster-active --name $ClusterName --region $Region
    if ($LASTEXITCODE -ne 0) {
        throw "EKS cluster did not become active."
    }

    aws eks update-kubeconfig --name $ClusterName --region $Region
    if ($LASTEXITCODE -ne 0) {
        throw "Could not update kubeconfig."
    }

    aws eks wait nodegroup-active `
        --cluster-name $ClusterName `
        --nodegroup-name $NodeGroupName `
        --region $Region

    if ($LASTEXITCODE -ne 0) {
        throw "EKS node group did not become active."
    }

    kubectl wait --for=condition=Ready nodes --all --timeout=15m
    if ($LASTEXITCODE -ne 0) {
        throw "Kubernetes worker nodes did not become Ready."
    }

    Write-Step "Creating namespace and database Secret"

    kubectl apply -f (Join-Path $ManifestDir "namespace.yaml")
    if ($LASTEXITCODE -ne 0) {
        throw "Could not create the Kubernetes namespace."
    }

    # The .env values are passed directly to kubectl and are not printed.
    kubectl create secret generic taskflow-db-secret `
        --from-env-file="$EnvFile" `
        --namespace $Namespace `
        --dry-run=client `
        -o yaml |
        kubectl apply -f -

    if ($LASTEXITCODE -ne 0) {
        throw "Could not create or update the database Secret from .env."
    }

    Write-Step "Applying Kubernetes manifests"

    $ApplyOrder = @(
        "configmap.yaml",
        "storageclass.yaml",
        "postgres-pvc.yaml",
        "postgres-deployment.yaml",
        "postgres-service.yaml",
        "backend-deployment.yaml",
        "backend-service.yaml",
        "frontend-deployment.yaml",
        "frontend-service.yaml"
    )

    foreach ($File in $ApplyOrder) {
        kubectl apply -f (Join-Path $ManifestDir $File)
        if ($LASTEXITCODE -ne 0) {
            throw "Applying $File failed."
        }
    }

    Write-Step "Waiting for application deployments"

    kubectl rollout status deployment/postgres -n $Namespace --timeout=10m
    if ($LASTEXITCODE -ne 0) {
        throw "PostgreSQL deployment did not become ready."
    }

    kubectl rollout status deployment/backend -n $Namespace --timeout=10m
    if ($LASTEXITCODE -ne 0) {
        throw "Backend deployment did not become ready."
    }

    kubectl rollout status deployment/frontend -n $Namespace --timeout=10m
    if ($LASTEXITCODE -ne 0) {
        throw "Frontend deployment did not become ready."
    }

    Write-Step "Triggering GitHub Actions workflow"

    $TriggerStartedUtc = [DateTime]::UtcNow

    gh workflow run $WorkflowFile --ref main
    if ($LASTEXITCODE -ne 0) {
        throw "Could not trigger GitHub Actions workflow."
    }

    $RunId = $null

    for ($Attempt = 1; $Attempt -le 20; $Attempt++) {
        Start-Sleep -Seconds 3

        $RunJson = gh run list `
            --workflow $WorkflowFile `
            --branch main `
            --event workflow_dispatch `
            --limit 1 `
            --json databaseId,createdAt

        if ($LASTEXITCODE -eq 0 -and -not [string]::IsNullOrWhiteSpace(($RunJson -join ""))) {
            $Runs = $RunJson | ConvertFrom-Json

            if ($Runs.Count -gt 0) {
                $CreatedAtUtc = ([DateTime]::Parse($Runs[0].createdAt)).ToUniversalTime()

                if ($CreatedAtUtc -ge $TriggerStartedUtc.AddSeconds(-10)) {
                    $RunId = $Runs[0].databaseId
                    break
                }
            }
        }
    }

    if (-not $RunId) {
        throw "Workflow was triggered, but its run ID could not be found. Check GitHub Actions."
    }

    gh run watch $RunId --exit-status
    if ($LASTEXITCODE -ne 0) {
        throw "GitHub Actions failed. Open the workflow run on GitHub to inspect the failed step."
    }

    Write-Step "Final Kubernetes verification"

    kubectl get pods -n $Namespace
    if ($LASTEXITCODE -ne 0) {
        throw "Could not list Kubernetes pods."
    }

    kubectl get services -n $Namespace
    if ($LASTEXITCODE -ne 0) {
        throw "Could not list Kubernetes services."
    }

    Write-Host "`nSUCCESS: Infrastructure and application deployment completed." -ForegroundColor Green
    Write-Host "To access the app, run this in another terminal:"
    Write-Host "kubectl port-forward service/frontend 3000:80 -n taskflow"
    Write-Host "Then open http://localhost:3000"
}
catch {
    Write-Host "`nFAILED: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "The script stopped. Fix the reported issue before running it again."
    exit 1
}