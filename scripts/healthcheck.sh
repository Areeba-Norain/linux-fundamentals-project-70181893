#!/usr/bin/env bash
set -euo pipefail

URL="http://localhost/health.txt"
STATUS_CODE=$(curl -s -o /dev/null -w "%{http_code}" --max-time 5 "$URL" || true)

if [ "$STATUS_CODE" -eq 200 ]; then
  echo "$(date -u '+%Y-%m-%d %H:%M:%S UTC') | Health check passed (HTTP 200)."
  exit 0
else
  echo "$(date -u '+%Y-%m-%d %H:%M:%S UTC') | Error: Health check failed for $URL (HTTP status: ${STATUS_CODE:-000})." >&2
  exit 1
fi
