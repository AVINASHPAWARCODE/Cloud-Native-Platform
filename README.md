# Cloud-Native Platform

An end-to-end DevOps project where I built and deployed a containerized task management application using AWS, Docker, Kubernetes, Terraform and GitHub Actions.

The main objective of this project was to understand how an application moves from local development to cloud deployment using commonly used DevOps tools and practices.

## Project Overview

The application, called **TaskFlow**, allows users to create, update and manage tasks.

It consists of three main components:

- **Frontend:** React application served using Nginx.
- **Backend:** FastAPI application that handles API requests and application logic.
- **Database:** PostgreSQL for storing task data.

I used Docker Compose to run the application locally and Amazon EKS to deploy the containerized application on Kubernetes.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React, Nginx |
| Backend | Python, FastAPI |
| Database | PostgreSQL 16 |
| Containerization | Docker, Docker Compose |
| Cloud Platform | AWS |
| Infrastructure as Code | Terraform |
| Container Registry | Amazon ECR |
| Container Orchestration | Kubernetes, Amazon EKS |
| CI/CD | GitHub Actions |
| Security Scanning | Trivy |
| Version Control | Git, GitHub |

## Application Preview

The following screenshot shows the TaskFlow application running locally.

![TaskFlow Dashboard](screenshots/taskflow-dashboard.png)

## Application Architecture

The application follows a three-tier architecture. Each component has a separate responsibility.

```mermaid
flowchart TD
    A[User / Browser] --> B[React Frontend - Nginx]
    B --> C[FastAPI Backend]
    C --> D[PostgreSQL Database]
```

- **Frontend:** Provides the user interface.
- **Backend:** Processes API requests and communicates with the database.
- **Database:** Stores application task data.

## AWS Infrastructure

I used Terraform to provision the AWS infrastructure required for deploying the application.

The infrastructure includes:

- Custom VPC with DNS support.
- Two public subnets across different Availability Zones.
- Internet Gateway and public route table.
- Amazon EKS cluster.
- EKS managed node group.
- IAM roles and policies for the cluster and worker nodes.
- GitHub OIDC integration for AWS authentication.

Terraform outputs provide important infrastructure details, including VPC ID, subnet IDs, EKS cluster information and node group details.

## CI/CD Pipeline

I created a GitHub Actions workflow to automate application validation, Docker image building, security scanning and deployment.

The pipeline contains five main stages:

### 1. Code Validation

- Install backend dependencies.
- Check Python code syntax.
- Install frontend dependencies.
- Build the React frontend.

### 2. Docker Image Build

- Build separate Docker images for the frontend and backend.
- Prepare the images for security scanning and publishing.

### 3. Security Scanning

- Scan Docker images using Trivy.
- Generate vulnerability reports for HIGH and CRITICAL findings.
- Run a separate security check that fails when CRITICAL vulnerabilities are detected.

### 4. Push Images to Amazon ECR

- Authenticate with AWS using GitHub OIDC.
- Push frontend and backend Docker images to Amazon ECR.
- Use the Git commit SHA as the image tag.

### 5. Deploy to Amazon EKS

- Configure kubectl to connect to the EKS cluster.
- Update backend and frontend Kubernetes deployments with the new images.
- Verify deployment rollout status.

The workflow runs on pushes and pull requests targeting the `main` branch. It can also be started manually using GitHub Actions.

Deployment runs only for pushes to `main` and manual workflow runs on `main`.

## CI/CD Pipeline Execution

The GitHub Actions workflow successfully completed all three jobs:

- Backend and Frontend Validation
- Docker Build and Security Scan
- Push Images and Deploy to EKS

The following screenshot shows a successful workflow execution.

![Successful CI/CD Pipeline](screenshots/ci-cd-pipeline.png)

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

- **Readiness probes:** Check whether containers are ready to receive traffic.
- **Liveness probes:** Check whether containers are healthy.
- **Resource requests and limits:** Define CPU and memory requirements.
- **Amazon ECR images:** Pull application images from the container registry.

## Running the Application Locally

You can run the application locally using Docker Compose.

### Prerequisites

- Docker Desktop
- Docker Compose
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/AVINASHPAWARCODE/Cloud-Native-Platform.git
cd Cloud-Native-Platform
```

### 2. Configure Environment Variables

Create a `.env` file in the project root directory.

Add the following variables:

```env
POSTGRES_DB=taskflow_db
POSTGRES_USER=taskflow_user
POSTGRES_PASSWORD=your_local_password
```

Use your own local database password. Do not commit the `.env` file to GitHub.

### 3. Build and Start the Application

```bash
docker compose up --build -d
```

This command builds the application images and starts the containers in the background.

### 4. Access the Application

- **Frontend:** http://localhost:3000
- **Backend:** http://localhost:8000
- **Backend Health Check:** http://localhost:8000/health

### 5. Check Running Containers

```bash
docker compose ps
```

### 6. Stop the Application

```bash
docker compose down
```

## Challenges and Learnings

During this project, I worked through several practical DevOps challenges:

- Configuring Dockerfiles and Docker Compose for multiple services.
- Managing communication between the backend and PostgreSQL database.
- Provisioning AWS infrastructure using Terraform.
- Configuring IAM permissions and GitHub OIDC authentication.
- Building and publishing Docker images to Amazon ECR.
- Deploying applications using Kubernetes manifests.
- Troubleshooting CI/CD workflow and container image publishing issues.
- Implementing Trivy security scanning and Kubernetes health checks.

This project helped me understand how different DevOps tools work together in an application deployment workflow.

## Project Outcome

Successfully built and tested an end-to-end application deployment workflow using:

- Docker and Docker Compose for containerization.
- Terraform for AWS infrastructure provisioning.
- GitHub Actions for CI/CD automation.
- Trivy for Docker image security scanning.
- Amazon ECR for container image storage.
- Kubernetes and Amazon EKS for application deployment.
- kubectl for deployment updates and rollout verification.

## Repository

**GitHub:** [Cloud-Native-Platform](https://github.com/AVINASHPAWARCODE/Cloud-Native-Platform)

---

*This project was built as a hands-on learning experience to understand practical DevOps workflows and cloud-native application deployment.*