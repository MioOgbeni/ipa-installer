terraform {
  required_version = ">= 1.0"
  
  # Terraform Cloud backend - simple, secure, and free
  # State is encrypted and stored securely, no extra infrastructure needed
  cloud {
    organization = "mioogbeni"
    
    workspaces { 
      name = "ipa-installer" 
    } 
  }
  
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.aws_region
}

# Variables
variable "aws_region" {
  description = "AWS region"
  type        = string
  default     = "eu-north-1"
}

variable "project_name" {
  description = "Project name"
  type        = string
  default     = "ipa-installer"
}

variable "environment" {
  description = "Environment name"
  type        = string
  default     = "production"
}

# S3 Bucket for IPA files
resource "aws_s3_bucket" "ipa_bucket" {
  bucket = "${var.project_name}-${var.environment}-bucket"

  tags = {
    Name        = "${var.project_name}-${var.environment}"
    Environment = var.environment
    Project     = var.project_name
  }
}

# S3 Bucket Public Access Configuration
resource "aws_s3_bucket_public_access_block" "ipa_bucket_public_access" {
  bucket = aws_s3_bucket.ipa_bucket.id

  block_public_acls       = false
  block_public_policy     = false
  ignore_public_acls      = false
  restrict_public_buckets = false
}

# S3 Bucket Policy for public read access
resource "aws_s3_bucket_policy" "ipa_bucket_policy" {
  bucket = aws_s3_bucket.ipa_bucket.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid       = "PublicReadGetObject"
        Effect    = "Allow"
        Principal = "*"
        Action    = "s3:GetObject"
        Resource  = "${aws_s3_bucket.ipa_bucket.arn}/*"
      }
    ]
  })

  depends_on = [aws_s3_bucket_public_access_block.ipa_bucket_public_access]
}

# S3 Bucket CORS Configuration
resource "aws_s3_bucket_cors_configuration" "ipa_bucket_cors" {
  bucket = aws_s3_bucket.ipa_bucket.id

  cors_rule {
    allowed_headers = ["*"]
    allowed_methods = ["GET", "HEAD"]
    allowed_origins = ["*"]
    expose_headers  = ["ETag"]
    max_age_seconds = 3000
  }
}

# S3 Bucket Versioning
resource "aws_s3_bucket_versioning" "ipa_bucket_versioning" {
  bucket = aws_s3_bucket.ipa_bucket.id

  versioning_configuration {
    status = "Enabled"
  }
}

# IAM User for application access
resource "aws_iam_user" "app_user" {
  name = "${var.project_name}-${var.environment}-user"

  tags = {
    Name        = "${var.project_name}-${var.environment}-user"
    Environment = var.environment
    Project     = var.project_name
  }
}

# IAM Policy for S3 access
resource "aws_iam_user_policy" "app_user_policy" {
  name = "${var.project_name}-s3-access"
  user = aws_iam_user.app_user.name

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "s3:PutObject",
          "s3:GetObject",
          "s3:DeleteObject",
          "s3:ListBucket"
        ]
        Resource = [
          aws_s3_bucket.ipa_bucket.arn,
          "${aws_s3_bucket.ipa_bucket.arn}/*"
        ]
      }
    ]
  })
}

# IAM Access Key for the user
resource "aws_iam_access_key" "app_user_key" {
  user = aws_iam_user.app_user.name
}

# Outputs
output "s3_bucket_name" {
  description = "Name of the S3 bucket"
  value       = aws_s3_bucket.ipa_bucket.id
}

output "s3_bucket_arn" {
  description = "ARN of the S3 bucket"
  value       = aws_s3_bucket.ipa_bucket.arn
}

output "s3_bucket_region" {
  description = "Region of the S3 bucket"
  value       = aws_s3_bucket.ipa_bucket.region
}

output "aws_access_key_id" {
  description = "AWS Access Key ID for the application user"
  value       = aws_iam_access_key.app_user_key.id
  sensitive   = false
}

output "aws_secret_access_key" {
  description = "AWS Secret Access Key for the application user"
  value       = aws_iam_access_key.app_user_key.secret
  sensitive   = true
}
