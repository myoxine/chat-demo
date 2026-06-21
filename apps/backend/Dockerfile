# Multi-stage build for NestJS backend
# Build from MONOREPO ROOT: `docker build -f apps/backend/Dockerfile .`
# Or use `fly deploy` from apps/backend/ with this Dockerfile in context-root mode.

# ---------- Stage 1: Builder ----------
FROM node:20-alpine AS builder

WORKDIR /app

# Copy root manifests for workspace install
COPY package.json package-lock.json* turbo.json tsconfig.base.json ./

# Copy workspace package.json files (for dependency caching)
COPY apps/backend/package.json ./apps/backend/
COPY packages/shared-types/package.json ./packages/shared-types/

# Install ALL dependencies (workspace-aware)
RUN npm ci

# Copy shared package source + backend source
COPY packages/shared-types ./packages/shared-types
COPY apps/backend ./apps/backend

# Generate Prisma client
WORKDIR /app/apps/backend
RUN npx prisma generate

# Build NestJS
RUN npm run build

# ---------- Stage 2: Runtime ----------
FROM node:20-alpine AS runtime

WORKDIR /app

# Copy package files for production install
COPY package.json package-lock.json* ./
COPY apps/backend/package.json ./apps/backend/
COPY packages/shared-types/package.json ./packages/shared-types/

# Production install only
RUN npm ci --omit=dev

# Copy built artifacts
COPY --from=builder /app/apps/backend/dist ./apps/backend/dist
COPY --from=builder /app/apps/backend/prisma ./apps/backend/prisma
COPY --from=builder /app/apps/backend/node_modules/.prisma ./apps/backend/node_modules/.prisma
COPY --from=builder /app/packages/shared-types/src ./packages/shared-types/src

WORKDIR /app/apps/backend

EXPOSE 3000

# Run migrations before start
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/main"]
