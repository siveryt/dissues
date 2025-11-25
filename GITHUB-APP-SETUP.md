# GitHub App Setup Guide

## Why GitHub App Instead of Personal Access Token?

**Benefits of GitHub Apps:**
- ✅ **Better Security** - Scoped permissions per repository
- ✅ **No User Account Needed** - Acts independently  
- ✅ **Rate Limits** - Higher API rate limits (5,000 req/hour)
- ✅ **Organization-Wide** - Can be installed across all org repos
- ✅ **Audit Trail** - All actions tracked as the app, not a user

## Step-by-Step Setup

### 1. Create a GitHub App

1. Go to **GitHub Settings**:
   - For personal account: https://github.com/settings/apps/new
   - For organization: `https://github.com/organizations/YOUR_ORG/settings/apps/new`

2. **Fill in the basic information:**
   - **GitHub App name**: `Discord Issues Bot` (or your preferred name)
   - **Homepage URL**: Your bot's repository or website
   - **Webhook URL**: `https://your-domain.com/webhook/github`
     - For testing use ngrok: `https://abc123.ngrok.io/webhook/github`
   - **Webhook secret**: Generate a random string (save this for `.env`)

3. **Set permissions:**
   - **Repository permissions**:
     - Issues: **Read & Write** ✅
   - **Subscribe to events**:
     - Issues ✅

4. **Where can this GitHub App be installed?**
   - Choose "Any account" or "Only on this account"

5. Click **Create GitHub App**

### 2. Generate Private Key

1. After creating the app, scroll down to **Private keys**
2. Click **Generate a private key**
3. A `.pem` file will download automatically
4. Save this file securely (e.g., `github-app-private-key.pem`)

### 3. Get Your App ID

On your GitHub App's settings page, you'll see:
- **App ID**: A number like `123456` (copy this)

### 4. Install the App

1. On your GitHub App settings page, click **"Install App"** (left sidebar)
2. Choose which account to install it on
3. Select repositories:
   - **All repositories**, or
   - **Only select repositories** (choose the ones you want)
4. Click **Install**

### 5. Get Installation ID

After installing the app, you'll be redirected to a URL like:
```
https://github.com/settings/installations/12345678
```

The number at the end (`12345678`) is your **Installation ID**.

Alternatively, visit:
```
https://api.github.com/users/YOUR_USERNAME/installation
```
Or for organizations:
```
https://api.github.com/orgs/YOUR_ORG/installation
```

Look for the `id` field in the JSON response.

### 6. Configure Environment Variables

Create or update your `.env` file:

```env
# Discord Configuration
DISCORD_TOKEN=your_discord_bot_token
DISCORD_CLIENT_ID=your_discord_app_id

# GitHub App Configuration
GITHUB_APP_ID=123456
GITHUB_APP_INSTALLATION_ID=12345678  
GITHUB_APP_PRIVATE_KEY_PATH=./github-app-private-key.pem

# Repositories
GITHUB_REPOS=owner/repo1:Repo 1,owner/repo2:Repo 2
GITHUB_DEFAULT_REPO=owner/repo1

# Webhook
WEBHOOK_PORT=3000
WEBHOOK_SECRET=your_webhook_secret_from_step_1
WEBHOOK_PATH=/webhook/github
```

### 7. Private Key Options

**Option 1: File Path (Recommended for local)**
```env
GITHUB_APP_PRIVATE_KEY_PATH=./github-app-private-key.pem
```

**Option 2: Inline (For Docker/Cloud)**
```env
GITHUB_APP_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----\nYourKeyContentHere\n-----END RSA PRIVATE KEY-----"
```

To convert `.pem` to inline format:
```bash
awk 'NF {sub(/\r/, ""); printf "%s\\n",$0;}' github-app-private-key.pem
```

### 8. Test the Bot

```bash
npm run build
npm start
```

You should see:
```
Starting Discord-GitHub Integration Bot...
GitHub App authentication initialized
✅ Discord bot ready! Logged in as YourBot#1234
```

### 9. Test Creating an Issue

In Discord, run:
```
/issue-create title:"Test" body:"Testing GitHub App auth"
```

The issue should be created successfully!

## Troubleshooting

### "Missing GitHub App configuration"
- Ensure all three variables are set: `GITHUB_APP_ID`, `GITHUB_APP_INSTALLATION_ID`, and either `GITHUB_APP_PRIVATE_KEY` or `GITHUB_APP_PRIVATE_KEY_PATH`

### "Failed to create GitHub issue" / 404 Error
- Check that the app is installed on the repository
- Verify the app has "Issues: Read & Write" permission
- Ensure `GITHUB_REPOS` or `GITHUB_OWNER`/`GITHUB_REPO` matches installed repos

### "Error reading private key file"
- Check the file path in `GITHUB_APP_PRIVATE_KEY_PATH`
- Ensure the `.pem` file exists and is readable
- Try absolute path: `/full/path/to/github-app-private-key.pem`

### Invalid JWT errors
- The private key format might be wrong
- Ensure there are no extra spaces or newlines
- For inline key, newlines must be `\n` (backslash-n)

### Rate limit errors
- GitHub Apps get 5,000 requests/hour
- If exceeded, wait for the limit to reset
- Check `X-RateLimit-Reset` header for reset time

## Docker Deployment

When using Docker, use the inline private key format:

```dockerfile
# In your .env file for Docker
GITHUB_APP_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----\n...\n-----END RSA PRIVATE KEY-----"
```

Or mount the key file as a volume:
```yaml
# docker-compose.yml
volumes:
  - ./github-app-private-key.pem:/app/github-app-private-key.pem:ro
```

Then in `.env`:
```env
GITHUB_APP_PRIVATE_KEY_PATH=/app/github-app-private-key.pem
```

## Security Best Practices

1. **Never commit private keys** - Add `*.pem` to `.gitignore`
2. **Restrict file permissions**:
   ```bash
   chmod 600 github-app-private-key.pem
   ```
3. **Rotate keys periodically** - Generate new private keys every 6-12 months
4. **Use minimal permissions** - Only enable what the bot needs
5. **Monitor app activity** - Check the app's events log regularly

## Webhook Configuration  

After setting up the app:

1. Go to your GitHub App settings
2. Under **Webhook**, ensure:
   - Webhook URL is set to your public URL
   - Webhook secret matches your `.env`
   - SSL verification is enabled
3. Check **Recent Deliveries** to verify webhooks are working

## Migrating from Personal Access Token

If you previously used a PAT, you can simply:

1. Create the GitHub App (steps above)
2. Update your `.env` file with new variables
3. Remove `GITHUB_TOKEN` from `.env`
4. Restart the bot

The bot will automatically use GitHub App authentication!

## Need Help?

- [GitHub Apps Documentation](https://docs.github.com/en/apps)
- [GitHub App Permissions](https://docs.github.com/en/apps/creating-github-apps/setting-permissions-for-github-apps/about-permissions-for-github-apps)
- [Octokit App Auth](https://github.com/octokit/auth-app.js)
