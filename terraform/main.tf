terraform {
  required_providers {
    linode = {
      source  = "linode/linode"
      version = "~> 2.0"
    }
  }
}

variable "linode_token" { sensitive = true }
provider "linode" { token = var.linode_token }

resource "linode_instance" "demo" {
  label     = "opspulse-terraform-demo"
  image     = "linode/ubuntu24.04"
  region    = "ap-west"
  type      = "g6-nanode-1"
  root_pass = "ChangeMeStrongPass123!"
}
