#!/bin/bash

# Move to the project root (one directory above deploy/)
cd "$(dirname "$0")/.." || exit 1

# Load environment variables
if [ -f ".env" ]; then
  export $(grep -v '^#' .env | xargs)
else
  echo ".env file not found! Exiting."
  exit 1
fi

# ===== VARIABLES FROM .ENV =====
APP_DIR="${APP_DIR}"
BRANCH="${BRANCH}"
START_FILE="${START_FILE}"
PM2_APP_NAME="${PM2_APP_NAME}"

# ===== START DEPLOYMENT =====

echo "Navigating to $APP_DIR..."
cd "$APP_DIR" || { echo "Failed to navigate to $APP_DIR. Exiting."; exit 1; }
echo "Navigating Done"
# exit 1

# echo "Pulling latest changes from branch '$BRANCH'..."
# git pull origin "$BRANCH"
# if [ $? -ne 0 ]; then
#     echo "Git pull failed. Exiting."
#     exit 1
# fi
# echo "Git pull completed successfully."

echo "Running npm install..."
npm install --legacy-peer-deps
if [ $? -ne 0 ]; then
    echo "npm install failed. Exiting."
    exit 1
fi
echo "npm install completed successfully."

echo "Generating Prisma Client..."
npx prisma generate
if [ $? -ne 0 ]; then
    echo "Prisma generate failed. Exiting."
    exit 1
fi
echo "Prisma generate completed successfully."

echo "Deploying Prisma Migrations..."
npx prisma migrate deploy
if [ $? -ne 0 ]; then
    echo "Prisma migration failed. Exiting."
    exit 1
fi
echo "Prisma migrations deployed successfully."

echo "Building TypeScript code..."
npm run build
if [ $? -ne 0 ]; then
    echo "TypeScript build failed. Exiting."
    exit 1
fi
echo "TypeScript build completed successfully."

echo "Restarting application using PM2..."
pm2 restart 0
if [ $? -ne 0 ]; then
    echo "PM2 restart/start failed. Exiting."
    exit 1
fi
echo "Application restarted successfully."

echo "Deployment process completed 🎉"
