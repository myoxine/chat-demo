# Multi-stage build for NestJS backend.
# Build from MONOREPO ROOT:  docker build -f apps/backend/Dockerfile .
# (docker-compose.yml at the repo root already sets the correct context.)

# ---------- Stage 1: Builder ----------
FROM node:20-alpine AS builder

# Prisma engines on Alpine need openssl + libc6-compat.
RUN apk add --no-cache openssl libc6-compat

WORKDIR /app

# Root manifests for a workspace-aware install.
COPY package.json package-lock.json* turbo.json tsconfig.base.json ./

# Workspace package.json files first (better dependency layer caching).
COPY apps/backend/package.json ./apps/backend/
COPY packages/shared-types/package.json ./packages/shared-types/

# Install ALL dependencies (incl. dev — needed to build + run migrations).
RUN npm ci

# Copy sources.
COPY packages/shared-types ./packages/shared-types
COPY apps/backend ./apps/backend

# Build shared-types first — backend resolves it from its dist output.
RUN npm run build -w @chat-demo/shared-types

# Generate Prisma client + build NestJS.
WORKDIR /app/apps/backend
RUN npx prisma generate
RUN npm run build

# ---------- Stage 2: Runtime ----------
FROM node:20-alpine AS runtime

RUN apk add --no-cache openssl libc6-compat

WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json* ./
COPY apps/backend/package.json ./apps/backend/
COPY packages/shared-types/package.json ./packages/shared-types/

# Bring the full dependency tree from the builder: this includes the Prisma
# CLI (for `migrate deploy`), the generated client, and the workspace symlink
# to @chat-demo/shared-types.
COPY --from=builder /app/node_modules ./node_modules

# Built artifacts.
COPY --from=builder /app/apps/backend/dist ./apps/backend/dist
COPY --from=builder /app/apps/backend/prisma ./apps/backend/prisma
COPY --from=builder /app/packages/shared-types/dist ./packages/shared-types/dist

WORKDIR /app/apps/backend

EXPOSE 5000

# Apply migrations, then start. (Compose waits for Postgres to be healthy.)
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/main"]
