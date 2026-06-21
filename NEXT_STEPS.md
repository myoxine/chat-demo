# Next Steps — Manual Blocks (3, 7, 8, 9)

Blocks 1, 2, 4, 5, 6 are implemented in code (see commit). The remaining blocks
require accounts, real devices, and manual actions that can't be automated here.

## Run locally with Docker (recommended)

Postgres + backend, one command. No local Node/Postgres setup needed.

```bash
# from repo root
docker compose up --build           # backend on http://localhost:5000, Postgres on :5433
docker compose logs -f backend      # follow logs
docker compose down                 # stop (data kept in the pgdata volume)
docker compose down -v              # stop + wipe the database

# Then start the mobile app (host machine):
cd apps/mobile && npx expo start
#   app.json already points at http://localhost:5000
#   On a physical device, replace localhost with your machine's LAN IP
#   (and set CORS_ORIGIN / the URL accordingly).
```

The container runs `prisma migrate deploy` on start (initial migration is committed
at `apps/backend/prisma/migrations/0_init`), so the schema is created automatically.
Set a real `JWT_SECRET` via a `.env` file next to `docker-compose.yml` before any
non-local use.

Smoke-test (see `docs/API.md`): `curl http://localhost:5000/auth/register ...`

## Run locally without Docker

```bash
cd apps/backend
cp .env.example .env                 # set DATABASE_URL + JWT_SECRET (>=32 chars)
npx prisma migrate deploy            # or `migrate dev` to evolve the schema
npm run dev                          # backend on :5000
cd ../mobile && npx expo start
```

---

## Block 3 — Deploy backend to Fly.io
```bash
fly auth login
# edit apps/backend/fly.toml -> unique `app` name (PORT already = 5000)
fly launch --no-deploy --copy-config --config apps/backend/fly.toml
fly postgres create --region sin --name chat-demo-db
fly postgres attach chat-demo-db --app <your-app>
fly secrets set JWT_SECRET=$(openssl rand -base64 48) --app <your-app>
fly deploy --config apps/backend/fly.toml --dockerfile apps/backend/Dockerfile
```

## Block 7 — Build APK via EAS
```bash
cd apps/mobile
eas login
eas init                       # writes extra.eas.projectId in app.json
# In eas.json set EXPO_PUBLIC_API_URL / EXPO_PUBLIC_SOCKET_URL to your Fly URL
eas build --profile preview --platform android
```

## Block 8 — Testing + recording
Install the APK on 2 devices, register 2 users, record a 30–60s realtime demo
(scrcpy + OBS). Verify offline delivery and logout/login persistence.

## Block 9 — Submit Freelancer bid
Use `BID_DRAFT.md`, fill in demo video / GitHub / APK links, $30/hr, 40–45h.

---

## Known follow-ups
- `apps/mobile/assets/*` icons referenced in `app.json` don't exist yet (warnings only).
- `npx expo install --check` flags `async-storage` / `react-native` minor version drift.
