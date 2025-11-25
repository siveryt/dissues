#!/bin/bash

# Push Docker image to GHCR
# Usage: ./push-docker.sh [version]

set -e

VERSION=${1:-latest}
REPO_OWNER=${GITHUB_REPOSITORY_OWNER:-$(git config user.name | tr '[:upper:]' '[:lower:]')}
REPO_NAME=${GITHUB_REPOSITORY_NAME:-dissues}
IMAGE_NAME="ghcr.io/${REPO_OWNER}/${REPO_NAME}"

echo "Logging in to GitHub Container Registry..."
echo $GITHUB_TOKEN | docker login ghcr.io -u $GITHUB_ACTOR --password-stdin

echo "Pushing ${IMAGE_NAME}:${VERSION}..."
docker push "${IMAGE_NAME}:${VERSION}"

if [ "$VERSION" != "latest" ]; then
  echo "Pushing ${IMAGE_NAME}:latest..."
  docker push "${IMAGE_NAME}:latest"
fi

echo "✅ Push complete!"
echo ""
echo "Image available at:"
echo "  ${IMAGE_NAME}:${VERSION}"
if [ "$VERSION" != "latest" ]; then
  echo "  ${IMAGE_NAME}:latest"
fi
