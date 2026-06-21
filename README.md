# Chat Demo — Real-time Messaging App

Minimal real-time chat application built as a monorepo.

## Stack

- **Backend**: NestJS + Socket.io + Prisma + PostgreSQL
- **Mobile**: Expo (React Native) + Expo Router + Socket.io Client
- **Shared**: TypeScript types shared between backend and mobile
- **Monorepo**: Turborepo + npm workspaces
- **Deployment**: Fly.io (backend) + EAS Build (mobile APK)

## Structure

```
chat-demo/
├── apps/
│   ├── backend/          # NestJS API + WebSocket gateway
│   └── mobile/           # Expo React Native app
├── packages/
│   └── shared-types/     # Shared DTOs (TypeScript interfaces)
├── turbo.json
└── package.json          # npm workspaces root
```

## Prerequisites

- Node.js >= 20
- npm >= 10
- Docker (for local PostgreSQL) or any Postgres instance
- Expo CLI (`npm i -g expo-cli`) — optional, `npx` works too
- Fly CLI for deployment: `curl -L https://fly.io/install.sh | sh`

## Local Setup

```bash
# 1. Install dependencies (from root)
npm install

# 2. Setup environment
cp apps/backend/.env.example apps/backend/.env
# Edit DATABASE_URL and JWT_SECRET in apps/backend/.env

# 3. Start local PostgreSQL (optional, via Docker)
docker run -d --name chat-pg -e POSTGRES_PASSWORD=postgres -p 5432:5432 postgres:16

# 4. Run migrations
cd apps/backend && npx prisma migrate dev && cd ../..

# 5. Start everything (backend + mobile)
npm run dev
```

## Backend Endpoints

- `POST /auth/register` — register new user
- `POST /auth/login` — login, returns JWT
- `GET /users` — list users (protected)
- `GET /messages/:userId` — chat history with user (protected)
- WebSocket `/chat` namespace — events: `send_message`, `receive_message`

## Mobile Build

```bash
cd apps/mobile
npx eas build --profile preview --platform android
```

## Deployment

Backend deploys to Fly.io via `fly deploy` from `apps/backend/`.

## License

MIT
