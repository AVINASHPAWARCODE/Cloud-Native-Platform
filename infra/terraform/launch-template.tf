resource "aws_launch_template" "eks_worker" {
  name = "${var.cluster_name}-worker-template"

  key_name = "taskflow-worker-key"

  vpc_security_group_ids = [
    aws_security_group.node_ssh.id,
    aws_eks_cluster.main.vpc_config[0].cluster_security_group_id
  ]

  metadata_options {
    http_endpoint               = "enabled"
    http_tokens                 = "required"
    http_put_response_hop_limit = 1
  }

  block_device_mappings {
    device_name = "/dev/xvda"

    ebs {
      volume_size           = 20
      volume_type           = "gp3"
      encrypted             = true
      delete_on_termination = true
    }
  }

  tag_specifications {
    resource_type = "instance"

    tags = {
      Name    = "${var.cluster_name}-worker"
      Project = var.project_name
    }
  }

  tags = {
    Name    = "${var.cluster_name}-worker-template"
    Project = var.project_name
  }
}
