# Conventional Commits Guide

This project uses [Conventional Commits](https://www.conventionalcommits.org/) to maintain a clean and semantic commit history.

## Commit Message Format

Each commit message must follow this format:

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

### Example

```
feat(upload): add support for multiple IPA file uploads

- Updated uploadService to handle array of files
- Modified frontend to support drag-and-drop multiple files
- Added validation for file size limits

Closes #123
```

## Commit Types

- **feat**: A new feature for the user
  - Example: `feat(api): add endpoint to list all uploads`
  
- **fix**: A bug fix
  - Example: `fix(manifest): correct bundle identifier parsing`
  
- **docs**: Documentation only changes
  - Example: `docs(readme): update installation instructions`
  
- **style**: Changes that don't affect code meaning (formatting, missing semicolons, etc.)
  - Example: `style(app): fix indentation in server.js`
  
- **refactor**: Code change that neither fixes a bug nor adds a feature
  - Example: `refactor(upload): simplify file validation logic`
  
- **perf**: Code change that improves performance
  - Example: `perf(s3): add caching for manifest files`
  
- **test**: Adding missing tests or correcting existing tests
  - Example: `test(parser): add unit tests for IPA parsing`
  
- **build**: Changes to build system or dependencies
  - Example: `build(deps): upgrade express to v5.0.0`
  
- **ci**: Changes to CI/CD configuration files and scripts
  - Example: `ci(actions): add security scanning workflow`
  
- **chore**: Other changes that don't modify src or test files
  - Example: `chore(gitignore): ignore .DS_Store files`
  
- **revert**: Reverts a previous commit
  - Example: `revert: feat(upload): add support for multiple files`

## Rules

1. **Type is required** and must be one of the types listed above
2. **Type must be lowercase**
3. **Description is required** and must not end with a period
4. **Header must not exceed 100 characters**
5. **Use imperative mood** in the description (e.g., "add" not "added" or "adds")
6. **Add blank line before body** (if body is present)
7. **Add blank line before footer** (if footer is present)

## Scope (Optional)

The scope provides additional context about what part of the codebase is affected:

- `upload` - Upload functionality
- `manifest` - Manifest generation
- `s3` - AWS S3 integration
- `api` - API routes
- `ui` - Frontend user interface
- `docker` - Docker configuration
- `terraform` - Infrastructure as code
- `ci` - GitHub Actions workflows
- `deps` - Dependencies

## Breaking Changes

If your commit introduces breaking changes, add `BREAKING CHANGE:` in the footer or add `!` after the type/scope:

```
feat(api)!: change upload endpoint response format

BREAKING CHANGE: The upload endpoint now returns an object with `uploadId` and `installUrl` instead of just the upload ID string.
```

## Enforcement

This repository uses:
- **commitlint** - Validates commit messages against Conventional Commits rules
- **husky** - Git hooks to run commitlint on every commit

If your commit message doesn't follow the rules, the commit will be rejected with an error message explaining what's wrong.

## Testing Your Commit Message

Before committing, you can test if your message is valid:

```bash
echo "feat: add new feature" | npx commitlint
```

## Examples of Valid Commits

✅ Good:
```
feat(upload): add support for .ipa file validation
fix(manifest): correct plist generation for iOS 17
docs: update README with deployment instructions
ci(terraform): add automated state backup
chore(deps): update aws-sdk to v3.450.0
```

❌ Bad:
```
Added new feature           # Missing type
feat: Added new feature.    # Wrong tense, ends with period
FEAT: add feature           # Type not lowercase
feat add feature            # Missing colon
feat: a                     # Description too short
feat: this is a very long description that exceeds the maximum allowed length of 100 characters for the header  # Too long
```

## Resources

- [Conventional Commits Specification](https://www.conventionalcommits.org/)
- [Commitlint Documentation](https://commitlint.js.org/)
- [Husky Documentation](https://typicode.github.io/husky/)
