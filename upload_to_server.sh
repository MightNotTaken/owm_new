#!/bin/bash
set -euo pipefail

DEST="root@178.16.137.20:/home/ubuntu/OWM-Server"

echo "Syncing server to ${DEST}"
rsync -avz --delete \
  --exclude 'node_modules' \
  --exclude 'postman' \
  --exclude 'src' \
  --exclude '.env' \
  server/ \
  "${DEST}/"

echo "Sync complete."

