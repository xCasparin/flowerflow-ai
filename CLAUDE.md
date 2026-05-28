# FlowerFlow AI — Project Briefing for AI Agents

## What This Is
FlowerFlow AI is a WhatsApp sales automation SaaS for florists. Florists connect their WhatsApp Business number and FlowerFlow's AI (powered by Groq + Llama 3.3 70B) handles customer conversations 24/7 — answering questions, recommending products, taking orders, and escalating complex cases to human staff. Florists get a real-time dashboard to manage orders, deliveries, conversations, products, and analytics.

**Built by:** Alejandro Cortes & Kristopher Isaba — AK Enterprises

---

## Repository Structure

```
ClaudeVanDam/
├── index.html              ← Public-facing marketing site + interactive demo dashboard
│                             Single-file React app (no build step). All data is hardcoded demo data.
│                             This is what prospects see before signing up.
│
├── flowerflow-api/         ← Backend REST API (Fastify + TypeScript + Prisma + PostgreSQL)
│   ├── src/
│   │   ├── server.ts       ← Fastify entrypoint, boots on port 4000
│   │   ├── lib/
│   │   │   ├── env.ts      ← Zod-validated env vars (fails fast on misconfiguration)
│   │   │   ├── prisma.ts   ← Prisma client singleton
│   │   │   ├── ai.ts       ← AI conversation engine (Groq / Llama 3.3 70B)
│   │   │   ├── whatsapp.ts ← Meta WhatsApp Cloud API client
│   │   │   ├── clerk.ts    ← Clerk auth client
│   │   │   ├── audit.ts    ← Audit log helper
│   │   │   ├── errors.ts   ← Typed app errors (NotFoundError, BadRequestError, etc.)
│   │   │   └── permissions.ts ← RBAC constants
│   │   ├── routes/v1/
│   │   │   ├── index.ts    ← Route registration + auth hook (public vs protected)
│   │   │   ├── webhooks.ts ← Clerk identity webhook + WhatsApp message webhook ← CORE
│   │   │   ├── conversations.ts ← Chat thread CRUD + message posting
│   │   │   ├── orders.ts   ← Order + line item CRUD
│   │   │   ├── products.ts ← Product catalog CRUD
│   │   │   ├── customers.ts ← Customer directory CRUD
│   │   │   ├── deliveries.ts ← Delivery scheduling
│   │   │   ├── bookings.ts ← Public demo booking form handler
│   │   │   ├── overview.ts ← Dashboard KPI aggregation endpoint
│   │   │   ├── shops.ts    ← Shop (tenant) management
│   │   │   ├── team.ts     ← Team member management
│   │   │   ├── settings.ts ← Per-shop settings JSON
│   │   │   ├── onboarding.ts ← Shop setup wizard steps
│   │   │   └── audit-log.ts ← Audit log reader
│   │   ├── schemas/
│   │   │   ├── entities.ts ← Zod DTOs for all entities (wire format)
│   │   │   └── common.ts   ← Shared response schemas (ErrorResponse, etc.)
│   │   └── plugins/
│   │       └── auth.ts     ← Clerk JWT verification plugin
│   ├── prisma/
│   │   ├── schema.prisma   ← Full database schema (see Data Model section below)
│   │   └── seed.ts         ← Database seeder with sample data
│   ├── .env                ← Local secrets (gitignored — see Environment Variables section)
│   ├── .env.example        ← Template for all required env vars
│   └── package.json
│
├── flowerflow-web/         ← Florist-facing dashboard (Next.js + TypeScript + Clerk)
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx          ← Landing page (same content as index.html, React version)
│   │   │   ├── dashboard/page.tsx ← Protected dashboard shell
│   │   │   ├── sign-in/          ← Clerk sign-in page (branded)
│   │   │   └── sign-up/          ← Clerk sign-up page (branded)
│   │   ├── components/
│   │   │   ├── dashboard/
│   │   │   │   ├── DashboardApp.tsx       ← Sidebar + nav shell
│   │   │   │   └── pages/
│   │   │   │       ├── OverviewPage.tsx   ← KPI cards + charts
│   │   │   │       ├── ConversationsPage.tsx ← WhatsApp inbox + chat
│   │   │   │       ├── OrdersPage.tsx     ← Order table + filters
│   │   │   │       ├── DeliveriesPage.tsx ← Delivery tracking
│   │   │   │       ├── CatalogPage.tsx    ← Product grid/list
│   │   │   │       ├── AnalyticsPage.tsx  ← Revenue + conversion charts
│   │   │   │       └── SettingsPage.tsx   ← AI config + shop details
│   │   │   └── landing/LandingPage.tsx
│   │   └── lib/
│   │       ├── mock-data.ts  ← ⚠️ ALL DASHBOARD DATA IS STILL HARDCODED HERE
│   │       └── tokens.ts     ← Design tokens (colors, shared styles)
│   └── package.json
│
└── images/
    ├── alejandro.jpg.png   ← Alejandro Cortes founder photo
    └── kristopher.jpg.jpeg ← Kristopher Isaba founder photo
```

---

## Design Tokens (Brand Colors)

```javascript
rose: "#e07a99"       // Primary brand color
rosePale: "#fdf0f4"   // Light rose background
roseDark: "#c85080"   // Dark rose accent
sage: "#8aad8c"       // Secondary green
cream: "#faf7f2"      // Page background
beige: "#f2ebe0"      // Card backgrounds
dark: "#1a1410"       // Text
muted: "#8a7d72"      // Muted text
```

Fonts: `Cormorant Garamond` (headings/numbers) + `DM Sans` (body)

---

## Data Model (Prisma / PostgreSQL)

Multi-tenant: every entity is scoped to a `Shop`. All IDs are CUIDs.

- **Shop** — root tenant. Linked to Clerk Organization via `clerkOrgId`.
- **User** — staff member of a shop. Linked to Clerk User via `clerkUserId`. Roles: OWNER, STAFF, VIEWER, ADMIN.
- **Customer** — end-customer (the person buying flowers). Identified by phone (WhatsApp) and/or email.
- **Product** — catalog item. Price stored in cents (`priceCents`). Status: ACTIVE, OUT_OF_STOCK, ARCHIVED.
- **Order** — purchase. Contains `OrderItem[]` line items with price-at-time snapshots. Channel: AI or STAFF.
- **Conversation** — WhatsApp chat thread. Status: ACTIVE, RESOLVED, ESCALATED.
- **Message** — single message in a conversation. Role: CUSTOMER, AI, STAFF, SYSTEM.
- **Delivery** — one-to-one with Order. Status: SCHEDULED, OUT_FOR_DELIVERY, DELIVERED, FAILED.
- **Booking** — public demo request from the landing page. No shopId until prospect converts.
- **AuditLog** — immutable action log (product created, order status changed, etc.).
- **Settings** — single JSON blob per shop for flexible config (AI settings, WhatsApp config, etc.).

---

## The WhatsApp + AI Message Flow (CORE PRODUCT)

This is the complete end-to-end flow that was built:

```
Customer sends WhatsApp message
        ↓
Meta Cloud API → POST /api/v1/webhooks/whatsapp
        ↓
1. Verify X-Hub-Signature-256 (HMAC-SHA256 with WHATSAPP_APP_SECRET)
2. Extract: phone number, message text, sender name, phoneNumberId
3. Find Shop by phoneNumberId in Settings.data.whatsapp.phoneNumberId
   (dev fallback: uses first shop in DB)
4. Upsert Customer record (phone as unique key per shop)
5. Find or create active Conversation for this customer
6. Save incoming message (role: CUSTOMER)
7. Call generateAiReply() in src/lib/ai.ts:
   - Load shop's live product catalog from DB
   - Load last 20 messages as conversation history
   - Build system prompt with shop name + full catalog
   - Call Groq API (llama-3.3-70b-versatile)
   - Parse response for protocol tags:
     <order>{json}</order>  → detected order intent
     <escalate/>            → escalate to human
8. If <order> tag: create Order + OrderItem in DB, update product stock
9. If <escalate/>: set Conversation.status = ESCALATED
10. Save AI reply (role: AI)
11. Send reply via Meta Cloud API → customer sees it on WhatsApp
```

---

## Environment Variables

### flowerflow-api/.env (copy from .env.example)

```bash
# Server
PORT=4000
HOST=0.0.0.0
NODE_ENV=development
CORS_ORIGINS=http://localhost:3000,http://localhost:3001

# PostgreSQL (Neon serverless — already configured)
DATABASE_URL=postgresql://neondb_owner:npg_rDgx6ic7ClmE@ep-calm-tooth-apx5xcax.c-7.us-east-1.aws.neon.tech/neondb?sslmode=require

# Clerk Auth
CLERK_SECRET_KEY=sk_test_Dc2KyFbido36K41Qr1FIlgo7EbxDEuU3pVE0PRIHcc
# CLERK_WEBHOOK_SECRET=whsec_  ← add when Clerk webhook is configured

# Groq AI (FREE — 14,400 requests/day)
# Get key at: https://console.groq.com → API Keys
GROQ_API_KEY=       ← NEEDS TO BE FILLED IN
GROQ_MODEL=llama-3.3-70b-versatile

# WhatsApp Cloud API
WHATSAPP_API_TOKEN=       ← NEEDS TO BE FILLED IN
WHATSAPP_APP_SECRET=      ← NEEDS TO BE FILLED IN
WHATSAPP_VERIFY_TOKEN=flowerflow-dev-verify-2024

# JWT
JWT_SECRET=dev-only-secret-please-rotate-me-at-least-32-chars-long
```

**Note:** The actual secret values are in the `.env` file locally and must be shared securely (not committed to git).

---

## How to Run Locally

### API (flowerflow-api)
```bash
cd flowerflow-api
npm install
npm run dev           # starts on http://localhost:4000
# OpenAPI docs at:   http://localhost:4000/docs
# Health check at:   http://localhost:4000/health
```

### Web App (flowerflow-web)
```bash
cd flowerflow-web
npm install
npm run dev           # starts on http://localhost:3000
```

### Marketing site (index.html)
Just open `index.html` directly in a browser. No build step needed.

### Database
The DB is already provisioned on Neon (PostgreSQL serverless).
To run migrations: `cd flowerflow-api && npx prisma migrate deploy`
To seed sample data: `npm run db:seed`

### WhatsApp webhook (local dev)
```bash
# Terminal 1 — API server
cd flowerflow-api && npm run dev

# Terminal 2 — ngrok tunnel (so Meta can reach localhost)
ngrok http 4000
# Copy the https://xxxx.ngrok-free.app URL

# Then in Meta Developer Console → WhatsApp → Configuration → Webhook:
# Callback URL: https://xxxx.ngrok-free.app/api/v1/webhooks/whatsapp
# Verify Token: flowerflow-dev-verify-2024
```

---

## What's Done vs What's Still Needed

### ✅ Done
- Full marketing landing page (`index.html`) — responsive, mobile-friendly, animated hero, pricing, FAQ, about section, demo booking form
- Interactive demo dashboard inside `index.html` — all 7 pages (Overview, Conversations, Orders, Deliveries, Catalog, Analytics, Settings) with hardcoded demo data
- Complete REST API (`flowerflow-api`) — all routes, Zod validation, OpenAPI docs, auth, audit logging
- PostgreSQL database schema (Prisma) — all models, indexes, relations
- Clerk auth integration — JWT verification, organization webhook sync
- WhatsApp Cloud API client (`src/lib/whatsapp.ts`) — send messages, mark as read, signature verification
- AI conversation engine (`src/lib/ai.ts`) — Groq/Llama integration, product-aware system prompt, order detection, escalation detection
- Full WhatsApp webhook handler (`src/routes/v1/webhooks.ts`) — complete 12-step message pipeline
- Next.js app (`flowerflow-web`) — sign-in/sign-up with Clerk, dashboard shell, all page components

### ❌ Still Needed (Priority Order)
1. **Wire flowerflow-web dashboard to real API** — all pages import from `src/lib/mock-data.ts` instead of calling the API
2. **WhatsApp webhook registration** — register ngrok/prod URL in Meta Developer Console (in progress)
3. **Stripe billing** — landing page has pricing plans but no payment collection
4. **Florist onboarding UI** — after signup, florists need to connect WhatsApp + upload catalog
5. **Image uploads** — product `imageUrl` field exists but no S3/Cloudinary integration
6. **Real-time updates** — dashboard needs WebSocket/SSE for live order/conversation notifications
7. **Email notifications** — order confirmations, escalation alerts (no email service wired up)
8. **Deploy to production** — no hosting configured (Railway/Render for API, Vercel for web)
9. **Privacy Policy + Terms of Service** — required before selling
10. **Error monitoring** — no Sentry configured

---

## API Reference (Key Endpoints)

Base URL: `http://localhost:4000/api/v1`
Full interactive docs: `http://localhost:4000/docs`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/webhooks/whatsapp` | Meta webhook verification |
| POST | `/webhooks/whatsapp` | Incoming WhatsApp messages |
| POST | `/webhooks/clerk` | Clerk identity events |
| GET | `/shops/:shopId/overview` | Dashboard KPIs |
| GET | `/shops/:shopId/conversations` | List conversations |
| GET | `/shops/:shopId/conversations/:id/messages` | Get chat history |
| POST | `/shops/:shopId/conversations/:id/messages` | Post a message |
| POST | `/shops/:shopId/conversations/:id/read` | Mark as read |
| GET | `/shops/:shopId/orders` | List orders |
| POST | `/shops/:shopId/orders` | Create order |
| GET | `/shops/:shopId/products` | List catalog |
| POST | `/shops/:shopId/products` | Create product |
| PATCH | `/shops/:shopId/products/:id` | Update product |
| GET | `/shops/:shopId/customers` | List customers |
| POST | `/bookings` | Submit demo booking (public) |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Marketing site | Vanilla HTML + React (CDN, no build) |
| Frontend | Next.js 14, TypeScript, Recharts |
| Auth | Clerk (JWT + Organizations) |
| Backend | Fastify 5, TypeScript, Zod |
| Database | PostgreSQL (Neon serverless) + Prisma ORM |
| AI | Groq API — Llama 3.3 70B (free tier) |
| WhatsApp | Meta WhatsApp Cloud API v21.0 |
| Tunnel (dev) | ngrok |

---

## Conventions

- Money is always stored and transmitted in **cents** (integer). Never floats.
- All IDs are CUIDs (`cuid()` in Prisma).
- All timestamps are ISO 8601 strings over the wire.
- API responses use camelCase JSON.
- Database uses snake_case columns (mapped via Prisma `@map`).
- Auth: all routes under `/api/v1` require a Clerk JWT except `/bookings` and `/webhooks`.
- Soft-delete for products: `status: ARCHIVED` (never hard delete).
- The audit log is append-only — never update or delete entries.
