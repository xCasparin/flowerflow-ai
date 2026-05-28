# FlowerFlow AI · Web

Next.js + React + TypeScript implementation of the FlowerFlow AI marketing
site and live dashboard preview.

This replaces the original single-file `index.html` prototype (which
transpiled JSX in the browser via Babel Standalone) with a proper build
pipeline: code splitting, tree shaking, type checking, and one-click
deploys to Vercel.

## Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router, Turbopack)
- **Language**: TypeScript 5
- **UI**: React 19
- **Charts**: [Recharts](https://recharts.org/)
- **Fonts**: Cormorant Garamond (headings) + DM Sans (body), self-hosted via `next/font`

## Routes

| Path         | Description                                                        |
| ------------ | ------------------------------------------------------------------ |
| `/`          | Marketing landing page — hero, features, live chat demo, pricing, FAQ |
| `/dashboard` | Interactive dashboard product preview (mock data, no backend yet)  |

## Local development

```bash
npm install
cp .env.example .env.local   # one-time setup
npm run dev                  # http://localhost:3000
```

Other scripts:

```bash
npm run build   # production build (Turbopack)
npm run start   # serve the production build locally
npm run lint    # ESLint
```

## Project structure

```
src/
├── app/
│   ├── layout.tsx          Root layout, fonts, metadata, error boundary
│   ├── globals.css         Reset, animations, responsive helpers
│   ├── page.tsx            "/"  → <LandingPage />
│   └── dashboard/page.tsx  "/dashboard" → <DashboardApp />
│
├── components/
│   ├── Nav.tsx
│   ├── BookingModal.tsx    3-step appointment booking modal
│   ├── ErrorBoundary.tsx   App-wide crash fallback
│   ├── CookieConsent.tsx   GDPR-style consent banner
│   ├── shared/             StatusBadge, KpiCard, FaqItem
│   ├── landing/            LandingPage (one file, lots of sections)
│   └── dashboard/
│       ├── DashboardApp.tsx
│       └── pages/          Overview, Conversations, Orders, …
│
└── lib/
    ├── tokens.ts           Design tokens (colors, tooltip style)
    ├── types.ts            Shared TypeScript types
    ├── mock-data.ts        Demo data for the dashboard
    └── scroll.ts           Sticky-nav-aware smooth scroll helper
```

## Environment variables

See `.env.example` for the full list. The minimum for local dev is:

```bash
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

Anything prefixed with `NEXT_PUBLIC_` is exposed to the client bundle; all
other variables are server-only.

## Deployment

### Vercel (recommended)

```bash
npx vercel --prod
```

The included `vercel.json` sets sensible security headers. No additional
configuration is required — Vercel auto-detects Next.js and the build
command.

### Netlify

`netlify.toml` is committed for teams that prefer Netlify. The
`@netlify/plugin-nextjs` plugin handles routing, image optimization, and
server-side rendering.

### Cloudflare Pages / Self-hosted

`npm run build` produces a standard Next.js production output. Any host
that supports Node.js 20.9+ can serve `npm run start`.

## What's still mocked

The marketing site is production-ready as a static deploy. The dashboard
route is a **product preview** rendered entirely from `src/lib/mock-data.ts`.
Before opening the dashboard to real customers you'll need to:

1. Replace each `mock-data.ts` export with a server-side fetch.
2. Add auth (NextAuth / Clerk / your own).
3. Wire `BookingModal` to a real scheduling API (Calendly, Cal.com, etc.).
4. Connect the chat demo to a real LLM endpoint (Anthropic, OpenAI, etc.).

See `../FlowerFlow_Production_Readiness_Report.docx` for the full list of
blockers, important improvements, and the phased rollout plan.
