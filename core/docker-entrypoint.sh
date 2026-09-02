#!/bin/sh
set -e
pnpm run migrate

# Seed reply-emoji assets into the data dir (they ship inside the image)
if [ -d /app/core/data ]; then
  mkdir -p /app/data
  cp -f /app/core/data/reply-l.webp /app/core/data/reply-r.webp /app/data/ 2>/dev/null || true
fi

exec pnpm run start