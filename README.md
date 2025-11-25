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
- A GitHub Personal Access Token with `repo` scope ([Create one here](https://github.com/settings/tokens))
- A public URL for webhook delivery (or ngrok for testing)

## Setup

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

# GitHub Configuration
GITHUB_TOKEN=ghp_your_github_token_here
GITHUB_OWNER=your-username
GITHUB_REPO=your-repo-name

# Webhook Server Configuration
WEBHOOK_PORT=3000
WEBHOOK_SECRET=your_random_secret_here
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

**Getting GitHub Token:**
1. Go to [GitHub Settings > Tokens](https://github.com/settings/tokens)
2. Click "Generate new token (classic)"
3. Select the `repo` scope (full control of private repositories)
4. Generate and copy the token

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

## Security Notes

- Never commit `.env` or `data/issues.json` to version control
- Keep your `WEBHOOK_SECRET` secure and random
- Rotate tokens regularly
- Use webhook signature verification (already implemented)
- Run the bot with minimal required permissions

## License

MIT

## Support

For issues and questions, please open an issue on the GitHub repository.
