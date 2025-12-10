#!/bin/sh
# Exit immediately if a command exits with a non-zero status
set -e

echo "🐳 Docker Entrypoint Started..."

# 1. Check/Install Dependencies
# If node_modules is missing OR we are in development, check for new packages
if [ ! -d "node_modules" ] || [ "$NODE_ENV" = "development" ]; then
  echo "📦 Installing Backend dependencies..."
  npm install

  echo "📦 Installing Frontend dependencies..."
  # Go into client, install, come back out
  cd client && npm install && cd ..
fi

# 2. Generate Prisma Client
# This ensures the client is always synced with your schema
echo "⚙️  Generating Prisma Client..."
npx prisma generate

# 3. Execute the Command
# This runs whatever command was passed in CMD (e.g., "npm run dev")
echo "🚀 Starting application..."
exec "$@"