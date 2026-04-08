# Developer guide

## Layout

- `src/app.js` — Express app, HTTP logging (`pino-http`), optional OpenAPI UI.
- `src/server.js` — listens on `PORT` (default 3000).
- `src/modules/*` — feature modules: `*.routes.js` → `*.controller.js` → `*.service.js`.
- `prisma/schema.prisma` — MySQL schema (often synced via introspection from an existing DB).
- `frontend/` — Next.js app (separate `package.json`).

## Environment

Copy `.env.example` to `.env`. Important variables:

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | MySQL connection string |
| `JWT_SECRET` | Signing key for JWTs |
| `LOG_LEVEL` | `pino` level (default `debug` in dev, `info` in production) |
| `ENABLE_API_DOCS` | Set `true` to expose `/api/docs` (Swagger UI) |

Optional: `SENTRY_DSN` — document in `TROUBLESHOOTING.md`; wire `@sentry/node` in `errorHandler` when you adopt it.

## Database

This repo commonly uses **`prisma db push`** against an existing or empty database instead of migration history from Node:

```bash
npm run prisma:generate
npx prisma db push
npm run prisma:seed
```

## Health checks

- `GET /api/health` — simple OK.
- `GET /api/health/live` — process up (for orchestrators).
- `GET /api/health/ready` — runs `SELECT 1` via Prisma; returns 503 if the DB is down.

## Logging

Structured logs use **pino**. In non-production, **pino-pretty** formats lines for the terminal. HTTP access logs skip `/api/health` and `/api/health/live` to reduce noise.

## Tests

- **Unit / integration (mocked):** `npm run test:unit` — excludes `tests/e2e/`.
- **E2E (real DB):** requires MySQL, `DATABASE_URL`, seeded admin (`admin` / `admin123`), then:

  ```bash
  npm run test:e2e
  ```

  E2E creates temporary `Location`, `Tour`, `Schedule`, and `Gift` rows and removes them in `afterAll`.

## Docker & PM2

- **Docker Compose:** `docker compose up --build` — MySQL + API; API runs `db push`, seed, then starts.
- **PM2:** `pm2 start ecosystem.config.cjs --env production`

## CI

GitHub Actions (`.github/workflows/ci.yml`) runs unit tests with a MySQL service, `db push`, and seed. E2E is a separate job using the same pattern.
