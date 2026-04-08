# Troubleshooting

## `prisma db push` fails

- Confirm `DATABASE_URL` matches your MySQL host, port, user, password, and database name.
- Ensure the MySQL server allows connections from your machine (bind address, firewall, Docker network).
- For permission errors, grant the DB user `CREATE`, `ALTER`, and DML rights on the target schema.

## `GET /api/health/ready` returns 503

- Database is unreachable or credentials are wrong — same checks as above.
- If the API runs in Docker, use the service hostname (e.g. `mysql`) in `DATABASE_URL`, not `127.0.0.1`.

## JWT / 401 after deploy

- `JWT_SECRET` must be stable across restarts; changing it invalidates existing tokens.
- Ensure the client sends `Authorization: Bearer <token>`.

## Payment confirm returns `codeInvalid`

- The API expects `paymentCode` to match the pending payment’s `transactionRef` (see booking flow). Read it from `GET /api/bookings/me` or the admin booking detail before confirming.

## E2E tests fail

- Set `RUN_E2E=1` (handled by `npm run test:e2e`).
- Run `npx prisma db push` and `npm run prisma:seed` so admin exists.
- Ensure no conflicting unique constraints (usernames/emails from repeated runs are unique per run).

## Backups (production)

- Use scheduled **`mysqldump`** (or managed backup) for the application database. Store dumps off-server with retention and restore drills.
- Example: `mysqldump -h HOST -u USER -p DBNAME > backup-$(date +%F).sql`

## Monitoring (production)

- Point uptime checks at `/api/health/live` (cheap) and optionally `/api/health/ready` (includes DB).
- Forward **pino** JSON logs to your log stack (CloudWatch, Datadog, ELK, etc.).
- Optional: add **Sentry** (`@sentry/node`) in `errorHandler` when `SENTRY_DSN` is set.
