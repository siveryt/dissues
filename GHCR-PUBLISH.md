# Publishing to GitHub Container Registry

## Quick Start

1. **Automatic (Recommended)**: Push a tag to trigger GitHub Actions
   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```

2. **Manual**: Use the provided scripts
   ```bash
   ./scripts/build-docker.sh v1.0.0
   ./scripts/push-docker.sh v1.0.0
   ```

## Setup

### 1. Enable GitHub Container Registry

GHCR is enabled by default for all GitHub repositories. No additional setup needed!

### 2. Configure Package Visibility

After first push:
1. Go to your repository on GitHub
2. Click "Packages" tab
3. Find your package
4. Click "Package settings"
5. Set visibility (Public or Private)
6. Link to repository (if not auto-linked)

### 3. GitHub Actions (Automatic Publishing)

The workflow at `.github/workflows/docker-publish.yml` automatically:
- ✅ Builds on push to `main` branch
- ✅ Builds on version tags (`v*`)
- ✅ Publishes multi-platform images (amd64, arm64)
- ✅ Uses GitHub Actions cache for faster builds
- ✅ Generates build attestations

**Creating a Release:**
```bash
# Tag a version
git tag v1.0.0
git push origin v1.0.0

# GitHub Actions will automatically:
# - Build the Docker image
# - Tag it as v1.0.0, 1.0, 1, and latest
# - Push to ghcr.io
```

### 4. Manual Publishing

#### Prerequisites

Create a Personal Access Token:
1. Go to https://github.com/settings/tokens
2. Click "Generate new token (classic)"
3. Select scopes:
   - `write:packages`
   - `read:packages`
   - `delete:packages` (optional)
4. Generate and copy token

#### Login to GHCR

```bash
export GITHUB_TOKEN=ghp_your_token_here
export GITHUB_ACTOR=your_username

echo $GITHUB_TOKEN | docker login ghcr.io -u $GITHUB_ACTOR --password-stdin
```

#### Build and Push

**Using Scripts:**
```bash
# Build
./scripts/build-docker.sh v1.0.0

# Push
./scripts/push-docker.sh v1.0.0
```

**Manual Commands:**
```bash
# Build
docker build -t ghcr.io/OWNER/REPO:v1.0.0 .
docker tag ghcr.io/OWNER/REPO:v1.0.0 ghcr.io/OWNER/REPO:latest

# Push
docker push ghcr.io/OWNER/REPO:v1.0.0
docker push ghcr.io/OWNER/REPO:latest
```

## Using Published Images

### Pull Image

```bash
# Public image (no auth needed)
docker pull ghcr.io/OWNER/dissues:latest

# Private image (requires auth)
docker login ghcr.io
docker pull ghcr.io/OWNER/dissues:latest
```

### Run Container

```bash
docker run -d \
  --name dissues-bot \
  --env-file .env \
  -p 3000:3000 \
  -v $(pwd)/data:/app/data \
  --restart unless-stopped \
  ghcr.io/OWNER/dissues:latest
```

### docker-compose.yml

```yaml
version: '3.8'

services:
  dissues-bot:
    image: ghcr.io/OWNER/dissues:latest
    container_name: dissues-bot
    restart: unless-stopped
    env_file:
      - .env
    ports:
      - "3000:3000"
    volumes:
      - ./data:/app/data
```

Then:
```bash
docker-compose pull
docker-compose up -d
```

## Image Tags

GitHub Actions automatically creates these tags:

| Tag Pattern | Example | When Created |
|-------------|---------|--------------|
| `latest` | `latest` | Push to main branch |
| `main` | `main` | Push to main branch |
| `v*.*.*` | `v1.2.3` | Version tag |
| `v*.*` | `v1.2` | Version tag |
| `v*` | `v1` | Version tag |
| `sha-*` | `sha-abc123` | Every commit |

**Example:**
```bash
# Tag v1.2.3 creates:
ghcr.io/OWNER/dissues:v1.2.3
ghcr.io/OWNER/dissues:v1.2
ghcr.io/OWNER/dissues:v1
ghcr.io/OWNER/dissues:latest
```

## Multi-Platform Support

Images are built for:
- `linux/amd64` (x86_64)
- `linux/arm64` (ARM64/Apple Silicon)

Docker automatically pulls the correct architecture.

## Caching

GitHub Actions uses BuildKit cache for faster builds:
- First build: ~3-5 minutes
- Cached builds: ~1-2 minutes

## Troubleshooting

### "Permission denied" when pushing

Make sure your token has `write:packages` scope:
```bash
# Check token permissions
curl -H "Authorization: token $GITHUB_TOKEN" \
  https://api.github.com/user
```

### Package not visible

1. Check package settings in GitHub
2. Ensure package is linked to repository
3. Set correct visibility (Public/Private)

### Failed to push - "unauthorized"

```bash
# Re-login to GHCR
echo $GITHUB_TOKEN | docker login ghcr.io -u $GITHUB_ACTOR --password-stdin
```

### GitHub Actions fails - "buildx failed"

Check the workflow file has correct permissions:
```yaml
permissions:
  contents: read
  packages: write
```

## Best Practices

1. **Use version tags** - `v1.0.0` format for releases
2. **Semantic versioning** - Follow semver (MAJOR.MINOR.PATCH)
3. **Tag on main** - Only tag stable releases
4. **Test before tagging** - Ensure builds work locally
5. **Document releases** - Use GitHub Releases for changelogs

## CI/CD Integration

### Deploy on Railway/Fly.io

```bash
# Railway
railway up --service dissues

# Fly.io
fly deploy --image ghcr.io/OWNER/dissues:latest
```

### Auto-deploy on new release

Create a webhook or use GitHub Actions to trigger deployment when a new image is published.

## Security

- ✅ Images are scanned by GitHub for vulnerabilities
- ✅ Build provenance is generated and attached
- ✅ Multi-factor authentication recommended
- ✅ Use fine-grained tokens when possible

## Monitoring

View your packages:
```
https://github.com/OWNER?tab=packages
```

View package details:
```
https://github.com/users/OWNER/packages/container/dissues
```

## Cleanup Old Images

```bash
# Delete specific version
docker run --rm \
  -e GITHUB_TOKEN=$GITHUB_TOKEN \
  ghcr.io/OWNER/dissues:v1.0.0

# Or via GitHub UI:
# Packages → dissues → Package settings → Delete package
```

## Additional Resources

- [GitHub Container Registry Docs](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry)
- [Docker Buildx](https://docs.docker.com/buildx/working-with-buildx/)
- [GitHub Actions](https://docs.github.com/en/actions)
