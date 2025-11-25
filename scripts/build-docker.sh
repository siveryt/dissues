#!/bin/bash

# Build and tag Docker image for GHCR
# Usage: ./build-docker.sh [version]

set -e

VERSION=${1:-latest}
REPO_OWNER=${GITHUB_REPOSITORY_OWNER:-$(git config user.name | tr '[:upper:]' '[:lower:]')}
REPO_NAME=${GITHUB_REPOSITORY_NAME:-dissues}
IMAGE_NAME="ghcr.io/${REPO_OWNER}/${REPO_NAME}"

echo "Building Docker image: ${IMAGE_NAME}:${VERSION}"

# Build the image
docker build \
  --platform linux/amd64,linux/arm64 \
  --tag "${IMAGE_NAME}:${VERSION}" \
  --tag "${IMAGE_NAME}:latest" \
  .

echo "✅ Build complete!"
echo ""
echo "To push to GHCR:"
echo "  docker push ${IMAGE_NAME}:${VERSION}"
echo "  docker push ${IMAGE_NAME}:latest"
echo ""
echo "Or use: ./push-docker.sh ${VERSION}"
