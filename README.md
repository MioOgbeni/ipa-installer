# 📱 IPA Installer - iOS OTA Distribution Platform

A production-ready Node.js application that enables Over-The-Air (OTA) installation of iOS IPA files using AWS S3 storage. Fully automated with GitHub Actions for CI/CD and infrastructure management.

## 🌟 Features

- **Easy Upload**: Modern drag & drop interface for uploading IPA files
- **S3 Storage**: Secure and scalable storage using AWS S3
- **OTA Installation**: Automatic generation of iOS installation manifests
- **Automated CI/CD**: GitHub Actions for testing, infrastructure, and deployment
- **Security First**: Read-only filesystem, non-root container, no secrets in repo
- **Production Ready**: Docker containerized, Heroku deployment, HTTPS required

## ��️ Architecture

```
User → Upload IPA → Node.js/Express → AWS S3
                                    ↓
iOS Device → Install Link → OTA Manifest → S3 Files → Install App
```

## 📋 Prerequisites

- **AWS Account** - For S3 storage
- **Heroku Account** - For hosting
- **GitHub Account** - For CI/CD automation
- **Terraform Cloud Account** - For secure state storage (free)
- **Node.js 18.20.5** - For local development (managed via NVM)
- **NVM (Node Version Manager)** - For consistent Node.js versions across environments

## 🚀 Quick Start (3 Steps)

### Step 1: Fork and Configure

1. **Fork this repository**

2. **Add GitHub Secrets** (Settings → Secrets and variables → Actions):

   | Secret | Description |
   |--------|-------------|
   | `AWS_ACCESS_KEY_ID` | AWS access key (from Terraform) |
   | `AWS_SECRET_ACCESS_KEY` | AWS secret key (from Terraform) |
   | `AWS_REGION` | AWS region (e.g., `us-east-1`) |
   | `S3_BUCKET_NAME` | S3 bucket name (from Terraform) |
   | `HEROKU_API_KEY` | Heroku API key |
   | `HEROKU_APP_NAME` | Your Heroku app name |
   | `PUBLIC_URL` | Your app URL (e.g., `https://my-app.herokuapp.com`) |

3. **Create Heroku App**:
   ```bash
   heroku create my-ipa-installer
   heroku stack:set container --app my-ipa-installer
   ```

### Step 2: Deploy Infrastructure

1. **Set up Terraform Cloud** (5 minutes) - See [TERRAFORM_CLOUD_SETUP.md](TERRAFORM_CLOUD_SETUP.md)
2. Go to **Actions** tab → **Terraform Infrastructure**
3. Click **Run workflow** → Select **apply** → **Run**
4. Wait for completion (creates S3 bucket and IAM credentials)
5. Update GitHub secrets with Terraform outputs

### Step 3: Deploy Application

1. Go to **Actions** tab → **Deploy to Heroku**
2. Click **Run workflow** → Select **production** → **Run**
3. Visit your app at `https://your-app.herokuapp.com` 🎉

## 📖 How to Use

### Upload an IPA

1. Open your deployed app URL
2. Drag & drop or select an IPA file
3. Copy the installation link

### Install on iOS

1. Open installation link on iOS device (Safari)
2. Tap "Install App"
3. Trust developer certificate in Settings
4. Launch the app

## 🔒 Security Features

✅ No secrets in repository  
✅ Read-only container filesystem  
✅ Non-root user (nodejs UID 1001)  
✅ Multi-stage Docker build  
✅ Automated security scanning  
✅ Owner-only deployment workflows  

## 🤖 Automated Workflows

- **CI Pipeline**: Tests, builds, security scans (automatic on push/PR)
- **Infrastructure**: Terraform plan/apply/destroy (manual, owner-only)
- **Deployment**: Heroku deployment (auto on push to main, owner-only)

## 📁 Project Structure

```
ipa-installer/
├── .github/workflows/     # GitHub Actions CI/CD
├── src/                  # Backend application
├── public/               # Frontend files
├── terraform/            # Infrastructure as Code
├── Dockerfile            # Optimized production container
└── package.json          # Dependencies
```

## 🔧 Local Development

### Setup with NVM (Recommended)

This project uses NVM to ensure consistent Node.js versions. See [NVM_SETUP.md](NVM_SETUP.md) for detailed instructions.

```bash
# Install NVM (if not already installed)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.0/install.sh | bash

# Clone repository
git clone <your-fork>
cd ipa-installer

# Install and use the correct Node.js version
nvm install  # Installs Node.js 18.20.5 from .nvmrc
nvm use      # Activates Node.js 18.20.5

# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with your AWS and app credentials

# Start development server
npm run dev
# Access at http://localhost:3000
```

### Verify Node Version

```bash
node --version  # Should show v18.20.5
which node      # Should point to ~/.nvm/versions/node/v18.20.5/bin/node
```

## �� API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/upload` | Upload IPA file |
| GET | `/api/upload/:id` | Get upload metadata |
| GET | `/api/uploads` | List all uploads |
| DELETE | `/api/upload/:id` | Delete upload |
| GET | `/install/:id` | Installation page |
| GET | `/health` | Health check |

## ⚠️ Important Notes

### iOS Requirements
- IPA must be signed with Enterprise or Ad-Hoc certificate
- HTTPS required (Heroku provides this)
- Users must trust developer certificate after installation

### Security
- Only repository owner can run deployment workflows
- All secrets via GitHub Secrets, never committed
- Container runs as non-root with read-only filesystem

## 📚 Documentation

- **[NVM_SETUP.md](NVM_SETUP.md)** - Node Version Manager setup and usage
- **[TERRAFORM_CLOUD_SETUP.md](TERRAFORM_CLOUD_SETUP.md)** - Terraform Cloud setup (5 minutes)
- **[CONVENTIONAL_COMMITS.md](CONVENTIONAL_COMMITS.md)** - Commit message guidelines
- **[GITHUB_ACTIONS.md](GITHUB_ACTIONS.md)** - Complete setup guide
- **[ARCHITECTURE.md](ARCHITECTURE.md)** - System architecture
- **[TERRAFORM_STATE_SOLUTION.md](TERRAFORM_STATE_SOLUTION.md)** - Why Terraform Cloud

## 🐛 Troubleshooting

See [GITHUB_ACTIONS.md](GITHUB_ACTIONS.md) for detailed troubleshooting.

Common issues:
- Upload fails → Check AWS credentials in GitHub Secrets
- iOS install fails → Ensure HTTPS, verify IPA signing
- Deployment fails → Check Heroku API key, verify app stack is set to container

## 📄 License

ISC

---

**Built with ❤️ using Node.js, Express, AWS S3, Docker, and GitHub Actions**

*For detailed setup instructions, see [GITHUB_ACTIONS.md](GITHUB_ACTIONS.md)*

## Features

- 📱 Upload IPA files via drag-and-drop web interface
- 📦 Store IPA files securely in AWS S3
- 🔗 Generate iOS installation manifests (plist) automatically
- 🌐 Over-the-Air (OTA) installation support for iOS devices
- 🐳 Containerized deployment on Heroku
- 🏗️ Infrastructure as Code with Terraform
- 🔄 Automated CI/CD with GitHub Actions
- ✅ Conventional Commits enforcement with pre-commit hooks

## Development Guidelines

### Commit Message Format

This project uses [Conventional Commits](https://www.conventionalcommits.org/) to maintain a clean and semantic commit history. All commit messages are validated automatically using commitlint.

**Format**: `<type>[optional scope]: <description>`

**Example**: `feat(upload): add support for multiple IPA files`

See [CONVENTIONAL_COMMITS.md](CONVENTIONAL_COMMITS.md) for detailed guidelines and examples.

**Common types**: 
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `ci`: CI/CD changes
- `chore`: Maintenance

## Prerequisites
