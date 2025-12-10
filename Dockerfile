# ==========================================
# Stage 1: Base (Shared Setup)
# ==========================================
FROM node:20-alpine AS base
WORKDIR /app
# Install OpenSSL (Required for Prisma Client on Alpine Linux)
RUN apk add --no-cache openssl

# ==========================================
# Stage 2: Development (Hot Reloading & Auto-Install)
# ==========================================
FROM base AS development
ENV NODE_ENV=development

# 1. Copy Package Definitions
COPY package*.json ./
COPY prisma ./prisma/

# 2. Copy the Auto-Setup Script
COPY docker-entrypoint.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

# 3. Install Dependencies (Initial setup)
RUN npm install

# 4. Generate Prisma Client (So types exist immediately)
RUN npx prisma generate

# 5. Copy Source Code (Including Client for reference)
COPY . .

# 6. Expose Ports
EXPOSE 3000
EXPOSE 5173

# 7. Set Entrypoint & Command
# The entrypoint script ensures 'npm install' runs if package.json changes
ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["npm", "run", "dev"]

# ==========================================
# Stage 3: Builder (Compiles Server & Client)
# ==========================================
FROM base AS builder
WORKDIR /app

# 1. Copy Files
COPY package*.json ./
COPY prisma ./prisma/
COPY client/package*.json ./client/

# 2. Install All Dependencies (Need DevDeps to build)
RUN npm install
# Install Client Dependencies separately
RUN npm install --prefix client

# 3. Generate Prisma (Needed for build type checking)
RUN npx prisma generate

# 4. Copy Full Source (Backend + Frontend)
COPY . .

# 5. Build Everything
# This runs "tsx script/build.ts" which builds Server -> dist/ and Client -> client/dist/
RUN npm run build

# ==========================================
# Stage 4: Production (Optimized & Secure)
# ==========================================
FROM base AS production
ENV NODE_ENV=production
WORKDIR /app

# 1. Copy Package Definitions
COPY package*.json ./
COPY prisma ./prisma/

# 2. Install ONLY Production Dependencies
RUN npm ci --omit=dev

# 3. Generate Prisma Client
RUN npx prisma generate

# 4. Copy Compiled Artifacts
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/client/dist ./client/dist

# 👇👇👇 ADD THIS FIX HERE 👇👇👇
# Create the temp folder and give 'node' user permission to write to /app
RUN mkdir -p /app/temp && chown -R node:node /app

# 5. Security: Use Non-Root User
USER node

# 6. Start
EXPOSE 3000
CMD ["npm", "start"]