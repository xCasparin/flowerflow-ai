# FlowerFlow API

Backend service for the FlowerFlow AI demo (Phase 4.2 of the production-readiness plan).

**Stack:** Fastify 5 · TypeScript · Prisma 6 · PostgreSQL 16 · Zod · OpenAPI 3 (via `@fastify/swagger`).

This service powers the `flowerflow-web` Next.js app. The contract is a versioned REST API mounted under `/api/v1`. The OpenAPI document is the source of truth — see `http://localhost:4000/docs` once running.

---

## Quick start

```bash
# 1. Install deps
npm install

# 2. Start Postgres (docker compose) and copy env
docker compose up -d
cp .env.example .env

# 3. Generate Prisma client, run migrations, seed demo data
npm run prisma:generate
npm run prisma:migrate     # creates flowerflow-api/prisma/migrations/* and applies them
npm run db:seed

# 4. Run the dev server (hot-reload)
npm run dev
```

The server listens on `http://localhost:4000` by default.

| URL | What |
|-----|------|
| `http://localhost:4000/docs` | Swagger UI (interactive) |
| `http://localhost:4000/health` | Liveness probe |
| `http://localhost:4000/health/ready` | Readiness probe (verifies DB) |
| `http://localhost:4000/api/v1/shops` | List shops |

After seeding, the script prints the demo shop's CUID. Add it to the web app's env:

```ini
# flowerflow-web/.env.local
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
NEXT_PUBLIC_DEMO_SHOP_ID=<paste-the-cuid>
```

---

## Project layout

```
flowerflow-api/
├── prisma/
│   ├── schema.prisma           # DB models, enums, indexes
│   ├── migrations/             # versioned SQL — generated, never hand-edit
│   └── seed.ts                 # demo data loader
├── src/
│   ├── server.ts               # Fastify bootstrap + plugins + error handler
│   ├── lib/
│   │   ├── env.ts              # validated env vars
│   │   ├── prisma.ts           # singleton PrismaClient
│   │   └── errors.ts           # typed AppError subclasses
│   ├── schemas/
│   │   ├── common.ts           # shared Zod (pagination, error envelope)
│   │   └── entities.ts         # per-resource DTOs
│   └── routes/v1/
│       ├── index.ts            # mounts every sub-router
│       ├── shops.ts
│       ├── products.ts
│       ├── customers.ts
│       ├── orders.ts
│       ├── conversations.ts
│       ├── deliveries.ts
│       ├── bookings.ts
│       ├── settings.ts
│       └── overview.ts
├── scripts/
│   ├── backup.ts               # local pg_dump → backups/
│   └── export-openapi.ts       # dump openapi.json for client codegen
├── docker-compose.yml          # local Postgres 16
├── .env.example
└── tsconfig.json
```

---

## API surface (v1)

All shop-scoped endpoints require `:shopId` in the path. The booking endpoint is public.

| Method | Path | Purpose |
|--------|------|---------|
| `GET`  | `/api/v1/shops` | List shops |
| `GET`  | `/api/v1/shops/:shopId` | Get a shop |
| `GET`  | `/api/v1/shops/:shopId/overview` | Dashboard KPIs (orders today, revenue, AI %, etc.) |
| `GET`  | `/api/v1/shops/:shopId/products` | List catalog |
| `POST` | `/api/v1/shops/:shopId/products` | Create product |
| `GET`  | `/api/v1/shops/:shopId/products/:id` | Get product |
| `PATCH`| `/api/v1/shops/:shopId/products/:id` | Update product |
| `DELETE`| `/api/v1/shops/:shopId/products/:id` | Archive product (soft-delete) |
| `GET`  | `/api/v1/shops/:shopId/customers` | List customers (with `?search=`) |
| `POST` | `/api/v1/shops/:shopId/customers` | Create customer |
| `GET`  | `/api/v1/shops/:shopId/orders` | List orders |
| `POST` | `/api/v1/shops/:shopId/orders` | Create order + items |
| `PATCH`| `/api/v1/shops/:shopId/orders/:id/status` | Update order status |
| `GET`  | `/api/v1/shops/:shopId/conversations` | List conversations |
| `GET`  | `/api/v1/shops/:shopId/conversations/:id/messages` | Messages in a thread |
| `POST` | `/api/v1/shops/:shopId/conversations/:id/messages` | Append a message |
| `POST` | `/api/v1/shops/:shopId/conversations/:id/read` | Mark as read |
| `GET`  | `/api/v1/shops/:shopId/deliveries` | List deliveries |
| `PATCH`| `/api/v1/shops/:shopId/deliveries/:id` | Update delivery |
| `GET`  | `/api/v1/shops/:shopId/settings` | Get settings (auto-creates) |
| `PUT`  | `/api/v1/shops/:shopId/settings` | Replace settings blob |
| `POST` | `/api/v1/bookings` | **Public** demo request (honeypot enforced) |
| `GET`  | `/api/v1/bookings` | Admin: list bookings |
| `PATCH`| `/api/v1/bookings/:id` | Admin: update a booking |

Money is always sent in **cents** (e.g. `priceCents`, `amountCents`). Never `price: 12.50`.

The full machine-readable spec is generated at runtime by `@fastify/swagger`. Run `npm run openapi:export` to write `openapi.json` for codegen on the frontend.

---

## Versioning policy

- The URL prefix is the version: `/api/v1`.
- Additive changes (new fields, new endpoints) ship in v1.
- Breaking changes (removed fields, changed types, renamed enums) require **v2** mounted alongside v1. v1 keeps serving until every consumer migrates.
- The OpenAPI document's `info.version` is bumped for non-breaking patches (e.g. `1.0.0` → `1.1.0`); the URL prefix only changes on breaking changes.

---

## Migrations

Prisma owns the schema. Workflow:

```bash
# 1. Edit prisma/schema.prisma
# 2. Generate + apply a migration (dev: also drops + re-applies on the local DB)
npm run prisma:migrate -- --name describe_the_change

# 3. Commit prisma/migrations/<timestamp>_describe_the_change/migration.sql
```

In CI / staging / production, **never** run `prisma migrate dev`. Use:

```bash
npm run prisma:migrate:deploy   # applies pending migrations, no schema drift
```

**Rules**
- Once a migration is merged to `main`, treat it as immutable. To revert, write a *new* migration that undoes it.
- Adding a non-null column to a populated table requires a 2-step migration: nullable + backfill first, then `NOT NULL` in a follow-up.
- Renaming a column requires the deprecated "expand-then-contract" pattern: add the new column, dual-write, backfill, drop the old.

---

## Seeding

The seed script (`prisma/seed.ts`) populates the demo shop **Bloom & Petal** with the exact data the existing `flowerflow-web/src/lib/mock-data.ts` exports. Re-running it is idempotent: it wipes the demo shop's child rows and reinserts them.

```bash
npm run db:seed       # adds / refreshes demo data only
npm run db:reset      # drops everything, re-migrates, re-seeds
```

This keeps screenshots and demos credible without ever needing to hand-curate the DB.

---

## Environments

| Env | DB host | How |
|-----|---------|-----|
| **Local** | docker-compose Postgres on `localhost:5432` | `docker compose up -d` |
| **Staging** | Managed Postgres (recommended: [Neon](https://neon.tech) free tier with branching, or Supabase) | Separate `DATABASE_URL` in the staging deploy |
| **Production** | Managed Postgres with PITR enabled | Connection pooler (PgBouncer / Neon proxy) in front |

Set these in your hosting provider's env-var UI (Fly / Render / Railway / Vercel). Never commit a real connection string. `.env` is gitignored; `.env.example` is the template.

### Staging recipe (Neon)

1. Create a Neon project; create a `staging` branch from `main`.
2. Copy the staging branch's connection string into your hosting provider's env vars as `DATABASE_URL`.
3. On every deploy: run `prisma migrate deploy && node dist/server.js`.
4. The web app's staging deploy points `NEXT_PUBLIC_API_URL` at the staging API URL.

Promotion: when a staging release is verified, merge to `main` and the production deploy runs the same `prisma migrate deploy` against the production branch.

---

## Backups and disaster recovery

**Local dev:** `npm run db:backup` shells out to `pg_dump` and writes a gzipped SQL file to `backups/`. Useful before running a destructive migration locally.

**Staging / production:** do not roll your own. Pick one:

| Provider | What you get | What to verify |
|----------|--------------|----------------|
| **Neon** | 7-day PITR on free, 30-day on Scale plan; instant branching | Test a restore quarterly |
| **Supabase Pro** | Daily snapshots + 7-day PITR | Daily snapshots are off by default — enable them |
| **AWS RDS** | Automated snapshots (default 7 days), PITR | Set retention ≥ 30 days for prod |
| **Self-hosted** | Nothing; you own it | Schedule `pg_dump` → S3, with lifecycle policy + cross-region replica |

**Restore drill** — schedule one every quarter. An untested backup is a hopeful guess, not a backup.

---

## Production deployment notes

The server is a single Node process; any container host works. Examples:

**Fly.io / Render / Railway**
- Build command: `npm ci && npm run build`
- Start command: `npm run prisma:migrate:deploy && npm start`
- Set `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGINS`, `NODE_ENV=production` in the host's UI.

**Docker** (production image is up to you — keep `node_modules` slim with `npm prune --production` after build):

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json prisma ./
RUN npm ci
COPY . .
RUN npx prisma generate && npm run build && npm prune --production
ENV NODE_ENV=production
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/server.js"]
```

**Health checks** — wire the platform's liveness/readiness probes at:
- `/health` → liveness (process up)
- `/health/ready` → readiness (DB reachable)

---

## What's still TODO

This service is Phase 4.2 only. Out of scope here, but tracked in [`FlowerFlow_Production_Readiness_Report.docx`](../FlowerFlow_Production_Readiness_Report.docx):

- **4.3 — Auth.** No JWT issuance / session middleware yet. Routes are unauthenticated. Wire NextAuth (web) + JWT verify hook (api) before any real customer touches this.
- **4.4 — Integrations.** WhatsApp Business API webhooks, Stripe Checkout, Anthropic LLM hand-off.
- **4.5 — Observability.** Sentry, structured logs to a sink, metrics, alerting.
- **4.6 — Rate limiting & abuse.** `@fastify/rate-limit` on the public booking endpoint; CAPTCHA fallback if the honeypot misses.
- **4.7 — Tests.** Vitest unit tests; supertest integration tests against a throwaway Postgres in CI.
