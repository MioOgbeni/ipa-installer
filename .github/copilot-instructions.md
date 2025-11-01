<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# IPA Installer Project

This is a Node.js/Express application for hosting iOS IPA files with Over-the-Air (OTA) installation support.

## Architecture
- **Backend**: Express.js server handling file uploads and manifest generation
- **Storage**: AWS S3 for IPA file storage
- **Deployment**: Docker container on Heroku/Linode
- **Infrastructure**: Terraform for provisioning

## Key Features
- Upload IPA files via web interface
- Generate iOS installation manifest (plist) files
- Serve files from S3 for OTA installation
- Containerized deployment

## Code Guidelines
- Use async/await for asynchronous operations
- Include proper error handling and validation
- Follow Express.js best practices
- Use environment variables for sensitive configuration
- Add JSDoc comments for functions
