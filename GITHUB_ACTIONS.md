# 🔐 GitHub Actions Setup Guide

This guide will help you set up automated CI/CD with GitHub Actions for your IPA Installer project.

## 📋 Overview

The project includes three automated workflows:

1. **CI/CD Pipeline** (`ci.yml`) - Runs on every push/PR
   - Builds and tests the application
   - Security scanning
   - Docker image validation

2. **Terraform Infrastructure** (`terraform.yml`) - Manages AWS resources
   - Plan on push to `main`
   - Manual apply/destroy via workflow dispatch
   - Only repository owner can execute

3. **Heroku Deployment** (`deploy-heroku.yml`) - Deploys to Heroku
   - Auto-deploy on push to `main`
   - Manual deployment via workflow dispatch
   - Only repository owner can execute

## 🔑 Required GitHub Secrets

You need to configure the following secrets in your GitHub repository:

### Step 1: Navigate to Repository Settings

1. Go to your repository on GitHub
2. Click **Settings** → **Secrets and variables** → **Actions**
3. Click **New repository secret**

### Step 2: Add AWS Secrets (for Terraform)

| Secret Name | Description | Example |
|-------------|-------------|---------|
| `AWS_ACCESS_KEY_ID` | Your AWS access key | `AKIAIOSFODNN7EXAMPLE` |
| `AWS_SECRET_ACCESS_KEY` | Your AWS secret key | `wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY` |
| `AWS_REGION` | AWS region for resources | `us-east-1` |
| `S3_BUCKET_NAME` | S3 bucket name (after Terraform creates it) | `ipa-installer-production-bucket` |

### Step 3: Add Terraform Cloud Token

| Secret Name | Description | How to Get |
|-------------|-------------|------------|
| `TF_API_TOKEN` | Terraform Cloud API token | See [TERRAFORM_CLOUD_SETUP.md](TERRAFORM_CLOUD_SETUP.md) |

> **Important**: You must set up Terraform Cloud first! See [TERRAFORM_CLOUD_SETUP.md](TERRAFORM_CLOUD_SETUP.md) for a 5-minute setup guide.

### Step 4: Add Heroku Secrets (for Deployment)

| Secret Name | Description | How to Get |
|-------------|-------------|------------|
| `HEROKU_API_KEY` | Your Heroku API key | Settings → Account → API Key |
| `HEROKU_APP_NAME` | Your Heroku app name | The name you choose when creating app |
| `PUBLIC_URL` | Your app's public URL | `https://your-app.herokuapp.com` |

### Step 4: Add Optional Secrets

| Secret Name | Description | Default |
|-------------|-------------|---------|
| `PROJECT_NAME` | Project identifier | `ipa-installer` |
| `ENVIRONMENT` | Environment name | `production` |

## 🚀 Complete Setup Process

### Phase 1: Initial Setup (One-time)

#### 1. Fork/Clone Repository
```bash
git clone <your-repo-url>
cd ipa-installer
```

#### 2. Set Up Terraform Cloud (5 minutes)

**Follow the guide**: [TERRAFORM_CLOUD_SETUP.md](TERRAFORM_CLOUD_SETUP.md)

This will:
- Create free Terraform Cloud account
- Create workspace for state storage
- Generate API token
- No extra infrastructure needed!

#### 3. Add GitHub Secrets

Add all the secrets listed above through GitHub UI:
- Go to **Settings** → **Secrets and variables** → **Actions**
- Add each secret one by one
- **Don't forget** `TF_API_TOKEN` from Terraform Cloud!

#### 4. Create Heroku App

```bash
# Install Heroku CLI
curl https://cli-assets.heroku.com/install.sh | sh

# Login to Heroku
heroku login

# Create app
heroku create your-app-name

# Get your API key
heroku auth:token
```

Add the returned token as `HEROKU_API_KEY` secret in GitHub.

### Phase 2: Deploy Infrastructure (Terraform)

#### Option A: Manual Workflow Dispatch

1. Go to **Actions** tab in GitHub
2. Select **Terraform Infrastructure** workflow
3. Click **Run workflow**
4. Select action: **apply**
5. Click **Run workflow**

#### Option B: Via Git Push

```bash
# Make any change to terraform files
cd terraform
nano main.tf  # Make a change

# Commit and push
git add .
git commit -m "Update terraform configuration"
git push origin main
```

This will run `terraform plan` automatically.

#### After Terraform Apply

After running `terraform apply`, you'll get outputs. Update these GitHub secrets:
- `S3_BUCKET_NAME` - From Terraform output
- `AWS_ACCESS_KEY_ID` - From Terraform output  
- `AWS_SECRET_ACCESS_KEY` - From Terraform output (sensitive)

### Phase 3: Deploy Application

#### Option A: Manual Deployment

1. Go to **Actions** tab in GitHub
2. Select **Deploy to Heroku** workflow
3. Click **Run workflow**
4. Select environment: **production**
5. Click **Run workflow**

#### Option B: Auto-Deploy on Push

```bash
# Make changes to application code
nano src/app.js

# Commit and push
git add .
git commit -m "Update application"
git push origin main
```

This will automatically deploy to Heroku!

## 🔒 Security Best Practices

### 1. Repository Protection Rules

Set up branch protection for `main`:

1. Go to **Settings** → **Branches**
2. Add rule for `main` branch
3. Enable:
   - ✅ Require pull request reviews
   - ✅ Require status checks to pass
   - ✅ Require conversation resolution
   - ✅ Include administrators

### 2. Environment Protection

1. Go to **Settings** → **Environments**
2. Click **New environment** → `production`
3. Configure:
   - ✅ Required reviewers (add yourself)
   - ✅ Wait timer: 0 minutes
   - ✅ Deployment branches: `main` only

### 3. Secret Scanning

1. Go to **Settings** → **Security**
2. Enable:
   - ✅ Secret scanning
   - ✅ Push protection

### 4. Dependabot

1. Go to **Settings** → **Security** → **Dependabot**
2. Enable:
   - ✅ Dependabot alerts
   - ✅ Dependabot security updates

## 📊 Workflow Details

### CI Workflow (Automatic)

**Triggers:**
- Push to `main`
- Pull requests to `main`

**What it does:**
```
✅ Checkout code
✅ Install dependencies (Node 18 & 20)
✅ Run linter
✅ Run tests
✅ Build Docker image
✅ Test Docker container
✅ Security scan (npm audit)
✅ Vulnerability scan (Trivy)
✅ Lint Dockerfile
```

### Terraform Workflow

**Triggers:**
- Manual: Workflow dispatch (owner only)
- Auto: Push to `main` when terraform files change

**Actions:**
- **Plan**: Shows what will change
- **Apply**: Creates/updates infrastructure
- **Destroy**: Removes all infrastructure

**What it does:**
```
✅ Configure AWS credentials
✅ Setup Terraform
✅ Format check
✅ Initialize
✅ Validate
✅ Plan/Apply/Destroy (based on input)
✅ Output results
```

### Heroku Deployment Workflow

**Triggers:**
- Manual: Workflow dispatch (owner only)
- Auto: Push to `main` when app files change

**What it does:**
```
✅ Checkout code
✅ Install dependencies
✅ Run tests
✅ Build Docker image
✅ Push to Heroku Container Registry
✅ Release to Heroku
✅ Set environment variables
✅ Verify deployment (health check)
✅ Generate deployment summary
```

## 🎯 Usage Examples

### Deploy Everything from Scratch

```bash
# 1. Set up GitHub secrets (via UI)

# 2. Deploy infrastructure
# Via GitHub Actions UI → Terraform Infrastructure → Run workflow → apply

# 3. Wait for Terraform to complete, note outputs

# 4. Update S3_BUCKET_NAME secret with output

# 5. Deploy application
# Via GitHub Actions UI → Deploy to Heroku → Run workflow → production

# Done! Your app is live at https://your-app.herokuapp.com
```

### Update Application Code

```bash
# Make changes
nano src/app.js

# Commit and push
git add .
git commit -m "Add new feature"
git push origin main

# GitHub Actions automatically:
# 1. Runs CI tests
# 2. Deploys to Heroku (if tests pass)
```

### Update Infrastructure

```bash
# Make changes
cd terraform
nano main.tf

# Commit and push
git add .
git commit -m "Update S3 configuration"
git push origin main

# GitHub Actions automatically:
# 1. Runs terraform plan
# 2. Shows what will change

# To apply changes:
# Go to Actions → Terraform → Run workflow → apply
```

### Rollback Deployment

If something goes wrong:

```bash
# Option 1: Via Heroku CLI
heroku rollback --app your-app-name

# Option 2: Via GitHub
# Actions → Deploy to Heroku → Re-run previous successful deployment
```

## 🐛 Troubleshooting

### Workflow fails with "Permission denied"

**Solution:** Check that only repository owner is running the workflow. The workflows have this check:
```yaml
if: github.actor == github.repository_owner
```

### Terraform apply fails

**Solution:**
1. Check AWS credentials in secrets
2. Verify IAM permissions
3. Check if resources already exist
4. View detailed logs in Actions tab

### Heroku deployment fails

**Solution:**
1. Check `HEROKU_API_KEY` is valid
2. Verify `HEROKU_APP_NAME` exists
3. Check Heroku app has container stack: `heroku stack:set container`
4. View Heroku logs: `heroku logs --tail --app your-app-name`

### Docker build fails

**Solution:**
1. Test locally: `docker build -t test .`
2. Check Dockerfile syntax
3. Ensure all dependencies in package.json
4. View build logs in Actions tab

### Environment variables not set

**Solution:**
1. Verify all secrets are added in GitHub
2. Check workflow uses correct secret names
3. Verify Heroku config: `heroku config --app your-app-name`

## 📈 Monitoring Workflows

### View Workflow Runs

1. Go to **Actions** tab
2. Select workflow from left sidebar
3. Click on specific run to see details

### Enable Notifications

1. Go to **Settings** → **Notifications**
2. Configure GitHub Actions notifications
3. Set up email/Slack notifications

### View Deployment Status

```bash
# Check Heroku app status
heroku ps --app your-app-name

# View recent logs
heroku logs --tail --app your-app-name

# Check releases
heroku releases --app your-app-name
```

## 🎓 Additional Resources

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Heroku Container Registry](https://devcenter.heroku.com/articles/container-registry-and-runtime)
- [Terraform GitHub Actions](https://learn.hashicorp.com/tutorials/terraform/github-actions)
- [AWS IAM Best Practices](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html)

## ✅ Setup Checklist

- [ ] Repository cloned/forked
- [ ] All GitHub secrets added
- [ ] Heroku app created
- [ ] Heroku API key obtained
- [ ] Branch protection enabled
- [ ] Terraform workflow run (apply)
- [ ] S3 bucket created and secret updated
- [ ] Heroku deployment workflow run
- [ ] Application accessible at PUBLIC_URL
- [ ] Health check passes
- [ ] CI workflow running successfully

---

**Congratulations!** 🎉 You now have a fully automated CI/CD pipeline for your IPA Installer!
