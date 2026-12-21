#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
IMAGE_NAME="portfolio:1.0"
CONTAINER_NAME="portfolio-site"

cd "$PROJECT_DIR"

echo "Building Docker image '$IMAGE_NAME'..."
docker build -t "$IMAGE_NAME" .

if docker ps -a --format '{{.Names}}' | grep -qx "$CONTAINER_NAME"; then
  echo "Stopping and removing old container '$CONTAINER_NAME'..."
  docker rm -f "$CONTAINER_NAME" >/dev/null
fi

echo "Starting new container '$CONTAINER_NAME' on port 80..."
docker run -d --name "$CONTAINER_NAME" --restart unless-stopped -p 80:80 "$IMAGE_NAME"

sleep 2
echo "Running post-deploy health check..."
"$SCRIPT_DIR/healthcheck.sh"
echo "Deployment succeeded."
