resource "aws_security_group" "node_ssh" {
  name        = "${var.cluster_name}-node-ssh"
  description = "SSH access to EKS worker nodes"
  vpc_id      = aws_vpc.main.id

  ingress {
    description = "SSH from administrator IP"
    protocol    = "tcp"
    from_port   = 22
    to_port     = 22
    cidr_blocks = [var.admin_cidr]

  }

  egress {
    description = "Allow outbound traffic"
    protocol    = "-1"
    from_port   = 0
    to_port     = 0
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name    = "${var.cluster_name}-node-ssh"
    Project = var.project_name
  }
}