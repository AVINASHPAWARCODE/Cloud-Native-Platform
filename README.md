# Cloud-Native Platform

An end-to-end DevOps project where I built and deployed a containerized task management application using AWS, Docker, Kubernetes and GitHub Actions.

The main goal was to understand how an application moves from development to deployment using commonly used DevOps tools.

## Project Overview

The application, called **TaskFlow**, allows users to create, update and manage tasks.

It has three main components:

- **Frontend:** React application served using Nginx.
- **Backend:** FastAPI application that handles API requests.
- **Database:** PostgreSQL for storing task data.

I used Docker Compose for local development and Amazon EKS for Kubernetes deployment.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React, Nginx |
| Backend | Python, FastAPI |
| Database | PostgreSQL 16 |
| Containerization | Docker, Docker Compose |
| Cloud | AWS |
| Infrastructure as Code | Terraform |
| Container Registry | Amazon ECR |
| Orchestration | Kubernetes, Amazon EKS |
| CI/CD | GitHub Actions |
| Security Scanning | Trivy |
| Version Control | Git, GitHub |

## Application Preview

![TaskFlow Dashboard](screenshots/taskflow-dashboard.png)

## Application Architecture

The application follows a simple three-tier architecture.

```mermaid
flowchart TD
    A["User / Browser"] --> B["React Frontend"]
    B --> C["FastAPI Backend"]
    C --> D[("PostgreSQL Database")]
```

## AWS Infrastructure

I used Terraform to create and manage the AWS infrastructure required for the application deployment.

The infrastructure includes:

- Custom VPC with DNS support.
- Two public subnets across different Availability Zones.
- Internet Gateway and public route table.
- Amazon EKS cluster.
- EKS managed node group.
- IAM roles and policies for the cluster and worker nodes.
- GitHub OIDC integration for AWS authentication.

Terraform outputs provide details such as VPC ID, subnet IDs, EKS cluster information and node group details.

## CI/CD Pipeline

I created a GitHub Actions workflow to automate application validation, Docker image building, security scanning and deployment.

The pipeline has five main stages:

**1. Code Validation**
- Install backend dependencies.
- Check Python syntax.
- Install frontend dependencies.
- Build the React frontend.

**2. Docker Build**
- Build separate Docker images for the backend and frontend.

**3. Security Scanning**
- Scan Docker images using Trivy.
- Report HIGH and CRITICAL vulnerabilities.
- Fail the critical vulnerability check if CRITICAL findings are detected.

**4. Push Images to Amazon ECR**
- Authenticate with AWS using GitHub OIDC.
- Push Docker images using the Git commit SHA as the image tag.

**5. Deploy to Amazon EKS**
- Configure kubectl to connect to the EKS cluster.
- Update backend and frontend deployments with the new images.
- Verify deployment rollout status.

The workflow runs on pushes and pull requests targeting `main`, and can also be started manually using GitHub Actions. Deployment runs only for pushes to `main` and manual runs on `main`.

## Kubernetes Deployment

I created Kubernetes manifests to deploy the application in the `taskflow` namespace.

The deployment includes:

- Backend Deployment and Service.
- Frontend Deployment and Service.
- PostgreSQL Deployment and Service.
- Persistent Volume Claim for database storage.
- ConfigMap and StorageClass.
- Kubernetes Secret references for database credentials.

I also configured:

- Readiness probes to check application availability.
- Liveness probes to check container health.
- CPU and memory requests and limits.
- Image pulling from Amazon ECR.

## Running Locally

You can run the application locally using Docker Compose.

**Prerequisites**

- Docker Desktop
- Docker Compose

**1. Clone the repository**

```bash
git clone https://github.com/AVINASHPAWARCODE/Cloud-Native-Platform.git
cd Cloud-Native-Platform
```

**2. Configure environment variables**

Create a `.env` file in the project root:

```env
POSTGRES_DB=taskflow_db
POSTGRES_USER=taskflow_user
POSTGRES_PASSWORD=your_local_password
```

Use your own local password. Do not commit the `.env` file to GitHub.

**3. Start the application**

```bash
docker compose up --build -d
```

**4. Access the application**

- Frontend: http://localhost:3000
- Backend: http://localhost:8000
- Backend health check: http://localhost:8000/health

**5. Check running containers**

```bash
docker compose ps
```

**6. Stop the application**

```bash
docker compose down
```

## Challenges and Learnings

While building this project, I worked through several practical DevOps challenges:

- Configuring Dockerfiles and Docker Compose for multiple services.
- Managing application and database connectivity.
- Provisioning AWS infrastructure using Terraform.
- Configuring IAM permissions and GitHub OIDC authentication.
- Building and publishing Docker images to Amazon ECR.
- Deploying applications using Kubernetes manifests.
- Troubleshooting CI/CD and container image publishing issues.
- Implementing Trivy security scanning and Kubernetes health checks.

This project helped me understand how different DevOps tools work together in an application deployment workflow.

## Project Outcome

Successfully built and tested an end-to-end deployment workflow using:

- Docker and Docker Compose.
- Terraform and AWS infrastructure.
- GitHub Actions CI/CD.
- Trivy image security scanning.
- Amazon ECR.
- Kubernetes and Amazon EKS.
- Automated deployment verification using kubectl.

---

**Project:** Cloud-Native Platform

**Repository:** [Cloud-Native-Platform on GitHub](https://github.com/AVINASHPAWARCODE/Cloud-Native-Platform)
