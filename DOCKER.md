# Docker Quick Reference

## Publishing to GitHub Container Registry (GHCR)

### Automatic Publishing (GitHub Actions)

The repository includes a GitHub Actions workflow that automatically builds and publishes Docker images to GHCR.

**Triggers:**
- **Push to `main`** - Publishes `latest` tag
- **Version tags** (e.g., `v1.0.0`) - Publishes version tags
- **Manual trigger** - Via GitHub Actions UI

**Published images:**
```
ghcr.io/OWNER/dissues:latest
ghcr.io/OWNER/dissues:main
ghcr.io/OWNER/dissues:v1.0.0
ghcr.io/OWNER/dissues:1.0
ghcr.io/OWNER/dissues:1
```

### Manual Publishing

#### Prerequisites
```bash
# Create a GitHub Personal Access Token with `write:packages` scope
# https://github.com/settings/tokens

# Login to GHCR
echo $GITHUB_TOKEN | docker login ghcr.io -u YOUR_USERNAME --password-stdin
```

#### Build and Push
```bash
# Build locally
./scripts/build-docker.sh v1.0.0

# Push to GHCR
./scripts/push-docker.sh v1.0.0
```

Or manually:
```bash
# Build
docker build -t ghcr.io/OWNER/dissues:latest .

# Push
docker push ghcr.io/OWNER/dissues:latest
```

### Pull Published Image

```bash
# Pull latest
docker pull ghcr.io/OWNER/dissues:latest

# Pull specific version
docker pull ghcr.io/OWNER/dissues:v1.0.0

# Run
docker run -d \
  --name dissues-bot \
  --env-file .env \
  -p 3000:3000 \
  -v $(pwd)/data:/app/data \
  ghcr.io/OWNER/dissues:latest
```

### Using in docker-compose.yml

```yaml
services:
  dissues-bot:
    image: ghcr.io/OWNER/dissues:latest
    # ... rest of config
```

---

## Quick Commands


### Start the bot
```bash
docker-compose up -d
```

### View logs
```bash
docker-compose logs -f
```

### Stop the bot
```bash
docker-compose down
```

### Restart the bot
```bash
docker-compose restart
```

### Rebuild after code changes
```bash
docker-compose up -d --build
```

### Check health status
```bash
docker ps
docker inspect dissues-bot | grep Health -A 10
```

## Manual Docker Commands

### Build
```bash
docker build -t dissues-bot .
```

### Run
```bash
docker run -d \
  --name dissues-bot \
  --env-file .env \
  -p 3000:3000 \
  -v $(pwd)/data:/app/data \
  --restart unless-stopped \
  dissues-bot
```

### View logs
```bash
docker logs -f dissues-bot
```

### Stop
```bash
docker stop dissues-bot
docker rm dissues-bot
```

### Execute commands inside container
```bash
docker exec -it dissues-bot sh
```

## Deployment

### Railway
```bash
railway login
railway init
railway up
```

### Fly.io
```bash
fly launch
fly deploy
```

### Manual Server Deployment
```bash
# 1. SSH to your server
ssh user@your-server.com

# 2. Clone the repository
git clone https://github.com/yourusername/dissues.git
cd dissues

# 3. Create .env file
nano .env  # Add your credentials

# 4. Start with docker-compose
docker-compose up -d

# 5. Configure GitHub webhook with your server URL
# https://your-server.com/webhook/github
```

## Troubleshooting

### Container won't start
```bash
# Check logs
docker-compose logs dissues-bot

# Check if port is in use
lsof -i :3000

# Remove old containers
docker-compose down
docker system prune -a
```

### Update environment variables
```bash
# 1. Edit .env file
nano .env

# 2. Recreate container
docker-compose down
docker-compose up -d
```

### View real-time container stats
```bash
docker stats dissues-bot
```

### Access container shell for debugging
```bash
docker exec -it dissues-bot sh
# Inside container:
ls -la /app
cat /app/data/issues.json
```

## Production Best Practices

1. **Use a reverse proxy** (nginx, Caddy) for HTTPS
2. **Set up monitoring** (Prometheus, Grafana)
3. **Configure log aggregation** (Loki, ELK stack)
4. **Use secrets management** (Docker secrets, Vault)
5. **Set resource limits** in docker-compose.yml
6. **Enable auto-updates** with Watchtower
7. **Backup data directory** regularly

## Image Details

- **Base Image**: node:20-alpine
- **Size**: ~150MB (optimized multi-stage build)
- **User**: Non-root (nodejs:1001)
- **Health Check**: HTTP GET /health every 30s
- **Exposed Port**: 3000
- **Data Volume**: /app/data
