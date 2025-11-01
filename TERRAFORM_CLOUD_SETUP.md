# 🔐 Terraform Cloud Setup (Simple & Secure)

Terraform Cloud is the **simplest and most secure** way to store your Terraform state. It's free, requires no extra infrastructure, and integrates perfectly with GitHub Actions.

## Why Terraform Cloud?

✅ **Free** - Up to 5 users, unlimited state storage  
✅ **Secure** - Encrypted state storage, never in your repo  
✅ **Simple** - No S3 buckets or DynamoDB tables needed  
✅ **Reliable** - Built-in state locking, versioning, rollback  
✅ **Integrated** - Works seamlessly with GitHub Actions  

## 🚀 Setup (5 minutes)

### Step 1: Create Terraform Cloud Account

1. Go to [https://app.terraform.io/signup](https://app.terraform.io/signup)
2. Sign up with your email or GitHub account
3. Choose **Free** plan
4. Create an organization (e.g., `your-name` or `your-company`)

### Step 2: Create Workspace

1. Click **New Workspace**
2. Choose **CLI-driven workflow**
3. Name it: `ipa-installer-production`
4. Click **Create workspace**

### Step 3: Get API Token

1. Click your avatar → **User Settings**
2. Go to **Tokens**
3. Click **Create an API token**
4. Name it: `github-actions`
5. **Copy the token** (you'll need it in the next step)

### Step 4: Update Terraform Configuration

Edit `terraform/main.tf` and replace:
```hcl
organization = "REPLACE_WITH_YOUR_ORG_NAME"
```

With your actual organization name from Step 1.

### Step 5: Add GitHub Secret

1. Go to your GitHub repository
2. **Settings** → **Secrets and variables** → **Actions**
3. Click **New repository secret**
4. Name: `TF_API_TOKEN`
5. Value: Paste the token from Step 3
6. Click **Add secret**

### Step 6: Update GitHub Actions Workflow

The workflow is already configured! The terraform workflow will automatically use the `TF_API_TOKEN` secret.

## ✅ That's It!

Your Terraform state is now:
- 🔒 Securely stored in Terraform Cloud (encrypted)
- 📝 Versioned (can rollback if needed)
- 🔐 Never committed to your repository
- 🚀 Accessible from GitHub Actions
- 💾 Automatically backed up

## 🎯 How It Works

```
GitHub Actions Workflow
    ↓
Uses TF_API_TOKEN secret
    ↓
Connects to Terraform Cloud
    ↓
Runs terraform plan/apply
    ↓
State stored securely in Terraform Cloud
    ↓
No state files in repository ✅
```

## 📊 Terraform Cloud Features You Get (Free)

- **State Storage**: Encrypted, versioned, secure
- **State Locking**: Prevents concurrent modifications
- **Run History**: See all past runs and their outputs
- **Rollback**: Restore previous state if needed
- **Team Access**: Share with team members (up to 5 free)
- **Audit Logs**: See who changed what and when
- **Cost Estimation**: Preview AWS costs before applying

## 🔧 Using Terraform Cloud

### View Current State

1. Go to [https://app.terraform.io](https://app.terraform.io)
2. Select your workspace: `ipa-installer-production`
3. Click **States** to view current and historical state

### View Runs

1. Go to your workspace
2. Click **Runs** to see all terraform operations
3. Each run shows:
   - Who triggered it
   - What changed
   - Plan output
   - Apply output (if applied)

### Rollback (if needed)

1. Go to **States** tab
2. Find the previous good state
3. Click **...** → **Restore this version**
4. Confirm

## 🚨 Troubleshooting

### Workflow fails with "No valid credential sources"

**Solution**: Make sure `TF_API_TOKEN` is added as a GitHub secret.

### "Organization not found"

**Solution**: Update `organization` name in `terraform/main.tf` to match your Terraform Cloud organization.

### "Workspace not found"

**Solution**: Create the workspace `ipa-installer-production` in Terraform Cloud.

### First run asks for confirmation

This is normal! Terraform Cloud will ask you to confirm the first time. Just type `yes` in the workflow.

## 🔄 Migration from Local State (if you have existing state)

If you already ran Terraform locally:

```bash
cd terraform

# Initialize with new backend
terraform init

# Terraform will ask: "Do you want to copy existing state to the new backend?"
# Type: yes

# Your state is now in Terraform Cloud!
```

## 🎓 Alternative: GitHub Encrypted Repository (Less Recommended)

If you really don't want to use Terraform Cloud, you could:
1. Create a **private** repository for state
2. Encrypt state with GPG before committing
3. Use GitHub Actions to decrypt and apply

**But this is more complex and less secure than Terraform Cloud.**

## ✅ Recommendation

**Use Terraform Cloud** - it's free, simple, secure, and purpose-built for this. No need to reinvent the wheel!

---

**Questions?** Check [Terraform Cloud documentation](https://www.terraform.io/cloud-docs)
