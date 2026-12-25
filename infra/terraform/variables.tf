
variable "project_name" {
  type    = string
  default = "cloud-native-platform"
}

variable "aws_region" {
  type    = string
  default = "eu-north-1"
}

variable "cluster_name" {
  type    = string
  default = "taskflow-eks"
}

variable "vpc_cidr" {
  type    = string
  default = "10.0.0.0/16"
}

variable "admin_cidr" {
  description = "Public IP allowed to SSH into worker nodes"
  type        = string

  validation {
    condition     = can(cidrhost(var.admin_cidr, 0))
    error_message = "Provide a valid CIDR block."
  }
}

variable "eks_api_cidr" {
  description = "CIDR allowed to access the EKS Kubernetes API"
  type        = string

  validation {
    condition     = can(cidrhost(var.eks_api_cidr, 0))
    error_message = "Provide a valid CIDR block."
  }
}
