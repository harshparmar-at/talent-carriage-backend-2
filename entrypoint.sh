#!/bin/sh
set -e

echo "🚀 Starting container…"

# Validation: Ensure both URLs are present
if [ -z "$DATABASE_URL" ]; then
  echo "❌ DATABASE_URL (App User) is not set."
  exit 1
fi

if [ -z "$MIGRATION_DATABASE_URL" ]; then
  echo "❌ MIGRATION_DATABASE_URL (Migration User) is not set."
  exit 1
fi

echo "🗄️  Running Prisma migrations..."

# KEY CHANGE: Explicitly pass the migration URL as DATABASE_URL for this command only
DATABASE_URL="$MIGRATION_DATABASE_URL" npx prisma migrate deploy

echo "✅ Prisma migrations completed"

echo "🔥 Starting Node.js server..."
# The server starts using the standard DATABASE_URL (App User) from the environment
exec node dist/shared/presentation/http/server.js