#!/usr/bin/env bash
set -euo pipefail

# Laravel Forge deployment script (paste into Site → Deployment Script)
# Requires: Node.js site, SQLite DATABASE_URL, env vars set in Forge

cd "$FORGE_SITE_PATH"

git pull origin "$FORGE_SITE_BRANCH"

# Persistent SQLite directory (shared across deploys)
mkdir -p "$FORGE_SITE_PATH/storage"

npm ci
npm rebuild better-sqlite3

# DATABASE_URL must be set in Forge, e.g.:
# file:/home/forge/your-domain.com/storage/priorix.db
npx prisma migrate deploy
npm run build

if pm2 describe priorix > /dev/null 2>&1; then
  pm2 reload priorix --update-env
else
  pm2 start ecosystem.config.cjs
fi

pm2 save
