#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="/home/ubuntu/linux-fundamentals-project-70181893"
BACKUP_DIR="/home/ubuntu/backups"
TIMESTAMP=$(date -u '+%Y%m%d_%H%M%S')
ARCHIVE="${BACKUP_DIR}/site_backup_${TIMESTAMP}.tar.gz"

mkdir -p "$BACKUP_DIR"
tar -czf "$ARCHIVE" -C "$PROJECT_DIR" site
echo "$(date -u '+%Y-%m-%d %H:%M:%S UTC') | Backup created: $ARCHIVE"
