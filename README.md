# Discord-GitHub Issues Bot (DIssues)

A TypeScript Discord bot that integrates with GitHub to create and embed issues, with real-time updates via webhooks.

## Features

✨ **Create GitHub Issues** - Use `/issue-create` to create new issues directly from Discord  
📌 **Embed Existing Issues** - Use `/issue-embed` to display any issue as a rich embed  
🔄 **Real-time Updates** - Discord embeds automatically update when issues change on GitHub  
🔐 **Secure Webhooks** - GitHub webhook signatures are validated for security  
💾 **Persistent Tracking** - Message-issue relationships are stored and survive restarts

## Prerequisites

- Node.js 18+ and npm
- A Discord bot account and token ([Create one here](https://discord.com/developers/applications))
- A GitHub App with Issues permissions ([Setup Guide](file:///Users/christian/Developer/dissues/GITHUB-APP-SETUP.md))
- A public URL for webhook delivery (or ngrok for testing)

## Quick Start with Docker 🐳

The easiest way to run the bot is using Docker:

```bash
# 1. Clone/navigate to the project
cd /Users/christian/Developer/dissues

# 2. Create and configure .env file
cp .env.example .env
# Edit .env with your credentials

# 3. Run with Docker Compose
docker-compose up -d

# 4. View logs
docker-compose logs -f

# 5. Stop the bot
docker-compose down
```

**Docker Benefits:**
- ✅ No need to install Node.js or dependencies
- ✅ Consistent environment across all platforms
- ✅ Automatic restarts on failure
- ✅ Easy resource management
- ✅ Simple deployment to cloud providers

**Pre-built Images:**

Pull from GitHub Container Registry:
```bash
docker pull ghcr.io/OWNER/dissues:latest
docker run -d --env-file .env -p 3000:3000 -v $(pwd)/data:/app/data ghcr.io/OWNER/dissues:latest
```

See [GHCR-PUBLISH.md](file:///Users/christian/Developer/dissues/GHCR-PUBLISH.md) for publishing your own images.

---

## 🆕 Multi-Repository Support

The bot now supports multiple GitHub repositories! Configure which repos users can create issues in:

```env
# Multiple repositories with dropdown selection
GITHUB_REPOS=owner1/repo1:Label 1,owner2/repo2:Label 2

# Set a default repository (optional)
GITHUB_DEFAULT_REPO=owner1/repo1
```

**Features:**
- 📋 Dropdown menu in `/issue-create` and `/issue-embed` commands
- 🎯 Default repository fallback
- ✨ Automatic hiding of dropdown when only one repo
- 🔄 Full webhook support across all repositories

See [MULTI-REPO.md](file:///Users/christian/Developer/dissues/MULTI-REPO.md) for detailed configuration guide.

---

## Setup (Manual Installation)

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```env
# Discord Configuration
DISCORD_TOKEN=your_discord_bot_token_here
DISCORD_CLIENT_ID=your_discord_application_id_here

# GitHub App Configuration  
GITHUB_APP_ID=your_github_app_id
GITHUB_APP_INSTALLATION_ID=your_installation_id
GITHUB_APP_PRIVATE_KEY_PATH=./github-app-private-key.pem

# GitHub Repositories
GITHUB_REPOS=owner/repo1:Label 1,owner/repo2:Label 2
GITHUB_DEFAULT_REPO=owner/repo1

# Webhook Server
WEBHOOK_PORT=3000
WEBHOOK_SECRET=your_random_secret
WEBHOOK_PATH=/webhook/github
```

**Getting Discord Credentials:**
1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Create a new application or select an existing one
3. Go to "Bot" section and click "Reset Token" to get your `DISCORD_TOKEN`
4. Copy the Application ID from "General Information" as `DISCORD_CLIENT_ID`
5. In the "Bot" section, enable these intents:
   - Presence Intent
   - Server Members Intent
   - Message Content Intent
6. Use OAuth2 URL Generator to invite bot (select `bot` and `applications.commands` scopes)

**Setting up GitHub App:**

See [GITHUB-APP-SETUP.md](file:///Users/christian/Developer/dissues/GITHUB-APP-SETUP.md) for complete step-by-step instructions.

**Quick Summary:**
1. Create GitHub App at https://github.com/settings/apps/new
2. Set permissions: Issues (Read & Write)
3. Generate and download private key
4. Install app on your repositories
5. Get App ID and Installation ID
6. Configure in `.env`

### 3. Build the Project

```bash
npm run build
```

### 4. Configure GitHub Webhook

For the bot to receive real-time updates, you need to set up a GitHub webhook:

#### Production Setup:

1. Deploy the bot to a server with a public URL
2. Go to your GitHub repository settings
3. Navigate to "Webhooks" → "Add webhook"
4. Configure:
   - **Payload URL**: `https://your-domain.com/webhook/github`
   - **Content type**: `application/json`
   - **Secret**: Same value as `WEBHOOK_SECRET` in your `.env`
   - **Events**: Select "Let me select individual events" → Check only "Issues"
5. Click "Add webhook"

#### Local Testing with ngrok:

```bash
# Install ngrok (https://ngrok.com/)
ngrok http 3000

# Use the ngrok URL in GitHub webhook settings
# Example: https://abc123.ngrok.io/webhook/github
```

### 5. Run the Bot

```bash
npm start
```

Or for development with auto-reload:

```bash
npm run dev
```

## Usage

### Commands

#### `/issue-create`

Create a new GitHub issue from Discord.

**Parameters:**
- `title` (required) - The title of the issue
- `body` (required) - The description/body of the issue
- `labels` (optional) - Comma-separated labels (e.g., "bug, urgent")

**Example:**
```
/issue-create title:"Fix login bug" body:"Users can't login with special characters" labels:"bug, priority-high"
```

#### `/issue-embed`

Embed an existing GitHub issue in Discord.

**Parameters:**
- `number` (required) - The issue number

**Example:**
```
/issue-embed number:42
```

### Automatic Updates

Once an issue is created or embedded, the Discord message will automatically update when:
- The issue title or body is edited
- The issue is closed or reopened
- Labels are added or removed
- Assignees are changed

## Project Structure

```
dissues/
├── src/
│   ├── commands/           # Discord slash commands
│   │   ├── issue-create.ts
│   │   ├── issue-embed.ts
│   │   └── index.ts
│   ├── services/           # External service integrations
│   │   └── github.ts
│   ├── storage/            # Data persistence
│   │   └── issue-tracker.ts
│   ├── utils/              # Utility functions
│   │   └── embed-builder.ts
│   ├── webhook/            # Webhook server
│   │   ├── handlers.ts
│   │   └── server.ts
│   ├── config.ts           # Configuration loader
│   ├── types.ts            # TypeScript type definitions
│   └── index.ts            # Main entry point
├── data/                   # Runtime data (created automatically)
│   └── issues.json         # Issue tracking database
├── .env                    # Environment variables (create from .env.example)
├── .env.example            # Environment variables template
├── package.json
├── tsconfig.json
└── README.md
```

## How It Works

1. **Command Execution**: User runs `/issue-create` or `/issue-embed` in Discord
2. **GitHub API Call**: Bot creates or fetches issue via GitHub REST API
3. **Embed Creation**: Bot builds a rich embed with issue details
4. **Message Posting**: Embed is posted to Discord and message ID is stored
5. **Webhook Listener**: Bot listens for GitHub webhook events
6. **Update Detection**: When an issue changes, GitHub sends a webhook
7. **Message Update**: Bot finds all Discord messages tracking that issue and updates them

## Storage

The bot uses a simple JSON file (`data/issues.json`) to track which Discord messages correspond to which GitHub issues. For production deployments with multiple bot instances, consider using:

- PostgreSQL
- MongoDB
- Redis
- SQLite

## Docker Deployment

### Building the Image

```bash
# Build the Docker image
docker build -t dissues-bot .

# Run the container
docker run -d \
  --name dissues-bot \
  --env-file .env \
  -p 3000:3000 \
  -v $(pwd)/data:/app/data \
  dissues-bot
```

### Using Docker Compose (Recommended)

```bash
# Start the bot in detached mode
docker-compose up -d

# View logs
docker-compose logs -f dissues-bot

# Restart the bot
docker-compose restart

# Stop and remove containers
docker-compose down

# Rebuild after code changes
docker-compose up -d --build
```

### Docker with ngrok for Testing

```bash
# Terminal 1: Start the bot
docker-compose up

# Terminal 2: Start ngrok pointing to the container
ngrok http 3000
```

### Production Deployment

**Docker Cloud Platforms:**

1. **Railway** (Easiest)
   ```bash
   # Install Railway CLI
   npm i -g @railway/cli
   
   # Deploy
   railway login
   railway init
   railway up
   ```

2. **Fly.io**
   ```bash
   # Install Fly CLI
   curl -L https://fly.io/install.sh | sh
   
   # Deploy
   fly launch
   fly deploy
   ```

3. **DigitalOcean App Platform**
   - Connect GitHub repository
   - Select Dockerfile deployment
   - Add environment variables
   - Deploy

4. **AWS ECS/Fargate**
   ```bash
   # Push to ECR
   aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account>.dkr.ecr.us-east-1.amazonaws.com
   docker tag dissues-bot:latest <account>.dkr.ecr.us-east-1.amazonaws.com/dissues-bot:latest
   docker push <account>.dkr.ecr.us-east-1.amazonaws.com/dissues-bot:latest
   ```

### Environment Variables in Docker

Create a `.env` file in the project root (already gitignored):

```env
DISCORD_TOKEN=your_token_here
DISCORD_CLIENT_ID=your_client_id_here
GITHUB_TOKEN=ghp_your_token_here
GITHUB_OWNER=your-username
GITHUB_REPO=your-repo
WEBHOOK_PORT=3000
WEBHOOK_SECRET=random_secret_here
WEBHOOK_PATH=/webhook/github
```

Docker Compose will automatically load these variables.

### Container Health Checks

The container includes built-in health checks:

```bash
# Check container health status
docker ps

# View health check logs
docker inspect --format='{{json .State.Health}}' dissues-bot | jq
```

The health check pings the `/health` endpoint every 30 seconds.

### Data Persistence

Issue tracking data is stored in `./data/issues.json` and persisted via Docker volume:

```yaml
volumes:
  - ./data:/app/data
```

This ensures your data survives container restarts and updates.

### Resource Limits

The `docker-compose.yml` includes sensible defaults:

- **Memory**: 256MB reserved, 512MB limit
- **CPU**: 0.5 cores reserved, 1 core limit

Adjust these based on your needs and server capacity.

---

## Troubleshooting

**Commands not appearing in Discord:**
- Ensure bot has `applications.commands` scope
- Wait a few minutes for commands to register globally
- Try kicking and re-inviting the bot

**"Failed to create GitHub issue":**
- Check that your GitHub token has `repo` scope
- Verify `GITHUB_OWNER` and `GITHUB_REPO` are correct
- Ensure the token hasn't expired

**Embeds not updating:**
- Check webhook is configured correctly in GitHub
- Verify webhook secret matches `.env` configuration
- Check bot logs for webhook errors
- Ensure webhook URL is publicly accessible

**Permission errors:**
- Grant bot "Manage Messages" permission in channels
- Ensure bot role is high enough in server hierarchy

**Docker-specific issues:**
- **Container not starting**: Check logs with `docker-compose logs`
- **Port already in use**: Change `WEBHOOK_PORT` in `.env`
- **Permission denied on data folder**: Run `chmod 777 data/` (or use proper user mapping)
- **Environment variables not loading**: Ensure `.env` file exists and is properly formatted
- **Health check failing**: Verify the bot started successfully by checking logs

## Security Notes

- Never commit `.env` or `data/issues.json` to version control
- Keep your `WEBHOOK_SECRET` secure and random
- Rotate tokens regularly
- Use webhook signature verification (already implemented)
- Run the bot with minimal required permissions
- Docker container runs as non-root user (nodejs:1001) for security

## License

MIT

## Support

For issues and questions, please open an issue on the GitHub repository.
