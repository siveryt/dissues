# Multi-Repository Support - Quick Guide

## Overview

The Discord-GitHub bot now supports multiple repositories! You can configure which repositories users can create issues in, and even set a default repository.

## Configuration

### Option 1: Single Repository (Legacy)

```env
GITHUB_TOKEN=ghp_your_token
GITHUB_OWNER=myusername
GITHUB_REPO=myrepo
```

The bot will work with just this one repository.

### Option 2: Multiple Repositories (Recommended)

```env
GITHUB_TOKEN=ghp_your_token

# Define multiple repositories with custom labels
GITHUB_REPOS=owner1/repo1:My First Repo,owner2/repo2:My Second Repo,owner1/repo3:Another Repo

# Set a default repository (optional - uses first if not specified)
GITHUB_DEFAULT_REPO=owner1/repo1
```

**Format**: `owner/repo:Label,owner2/repo2:Label2`
- `owner/repo` - The GitHub owner and repository name
- `:Label` - Optional display name (defaults to `owner/repo` if omitted)

## How It Works

### Discord Commands

When you have multiple repositories configured:

1. **`/issue-create`** - Creates a new issue
   - Includes a dropdown to select the repository
   - If not selected, uses the default repository
   
2. **`/issue-embed` - Embeds an existing issue
   - Includes a dropdown to select the repository  
   - If not selected, uses the default repository

### Single Repository Mode

If you only configure one repository (either using legacy format or one entry in `GITHUB_REPOS`):
- The dropdown won't appear
- Issues are always created in the configured repository
- Cleaner UI for single-repo use cases

## Examples

### Example 1: Personal Projects

```env
GITHUB_REPOS=myuser/frontend:Frontend App,myuser/backend:Backend API,myuser/mobile:Mobile App
GITHUB_DEFAULT_REPO=myuser/frontend
```

Users will see a dropdown with:
- Frontend App
- Backend API  
- Mobile App

Default: **Frontend App**

### Example 2: Organization Repos

```env
GITHUB_REPOS=myorg/web:Website,myorg/api:API Server,myorg/docs:Documentation
GITHUB_DEFAULT_REPO=myorg/docs
```

### Example 3: Mixed Ownership

```env
GITHUB_REPOS=user1/proj1:User1 Project,user2/proj2:User2 Project,org/main:Main Project
GITHUB_DEFAULT_REPO=org/main
```

## Webhooks

Webhooks work seamlessly across all repositories:
1. Configure the same webhook URL for each repository
2. When an issue changes, the bot automatically updates the correct Discord embeds
3. The bot tracks which repository each issue belongs to

## Migration from Single Repo

If you're upgrading from a single-repo configuration:

### Before:
```env
GITHUB_OWNER=myuser
GITHUB_REPO=myrepo
```

### After (no changes needed!):
Your old configuration still works! The bot will automatically use it as a single repository.

### After (with multiple repos):
```env
# Old config still works as fallback
GITHUB_OWNER=myuser
GITHUB_REPO=myrepo

# New multi-repo config takes precedence
GITHUB_REPOS=myuser/myrepo:Main Repo,myuser/other:Other Repo
GITHUB_DEFAULT_REPO=myuser/myrepo
```

## Testing

1. Start the bot with your multi-repo configuration
2. Run `/issue-create` in Discord
3. You should see a repository dropdown (if you have >1 repo)
4. Select a repository and create an issue
5. Update the issue on GitHub - the Discord embed should update automatically!

## Troubleshooting

**Dropdown doesn't appear:**
- Check you have more than one repository in `GITHUB_REPOS`
- Single repository = no dropdown (by design)

**"Default repository not found" error:**
- Ensure `GITHUB_DEFAULT_REPO` matches one of the repos in `GITHUB_REPOS`
- Format: `owner/repo` (no label)

**Webhook not updating:**
- Make sure the webhook is configured for all repositories
- Use the same `WEBHOOK_SECRET` for all repo webhooks
- Check the webhook URL is correct and publicly accessible
