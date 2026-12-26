# KeyVault — Digital Game Marketplace

An Eneba-style digital game key marketplace built as an internship assignment.

## Demo

- **Frontend:** https://eneba-intern-assignment-rosy.vercel.app
- **Backend API:** https://marketplace-api-gojv.onrender.com
- **Repository:** https://github.com/3Duona/Eneba-Intern-Assignment-2027

> The backend runs on Render's free tier and sleeps when idle — the first request may take up to ~1 minute.

**Demo flow:** register → browse homepage blocks or search (try a typo like `wticher`) → filter/sort in `/store` → open a product to compare seller offers → add an offer to cart → checkout → pay with test card `4242 4242 4242 4242` (success) or `4000 0000 0000 0002` (decline) → view orders and copy the delivered `DEMO-...` key in `/orders`.

- **Sold-out demo product:** `stardew-valley-switch` is seeded with a single offer containing 1 key so you can verify last-key exhaustion.

## Technology

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4, shadcn/ui-style primitives, TanStack Query v5, Zustand v5
- **Backend:** Laravel 12 (PHP 8.3 in Docker, `^8.2`), Sanctum API tokens
- **Database:** PostgreSQL 16 (`pg_trgm` extension for typo-tolerant search)
- **Hosting:** Vercel (frontend), Render (backend Docker container), Neon (PostgreSQL direct connection)

## Architecture and scope decisions

- **Monolithic REST API + Sanctum Bearer tokens:** Cross-domain Vercel ↔ Render authentication uses Sanctum personal access tokens over `Authorization: Bearer` headers instead of third-party session cookies, avoiding cross-site cookie pitfalls while keeping auth simple and stateless.
- **Backend-driven homepage blocks:** `GET /api/v1/home` returns the ordered section list (`key`, `type`, `title`), while `/api/v1/home/banner`, `/api/v1/home/best-sellers`, and `/api/v1/home/deals` supply each block's data independently. React owns presentation templates; the API owns block order, titles, and content.
- **Synchronous mock payment & concurrency-safe checkout:** The frontend maps fake test cards client-side to `payment_method_token` (`tok_test_success` | `tok_test_decline`) so raw card numbers never leave the browser. `POST /api/v1/checkout` runs inside a PostgreSQL transaction using `pg_advisory_xact_lock`, composite `(user_id, checkout_token)` idempotency (`200`/`402` replay, `409` on payload mismatch), sorted offer locking, `FOR UPDATE SKIP LOCKED` key allocation, encrypted keys at rest, and `Cache-Control: no-store`.
- **Quantity 1 per offer & server-authoritative totals:** Cart state in `localStorage` stores only `offerIds` (max 20, qty 1). `POST /api/v1/cart/preview` re-validates offer existence/stock and computes authoritative EUR totals on the server.
- **Intentional MVP cuts:** No real payment provider or webhooks, no quantity > 1 per offer, no pending/cancelled order states, no seller portal/refunds/admin panel, no region filters, and EUR-only pricing — keeping the core purchase journey clean, tested, and concurrency-safe.

## Local setup

### Prerequisites

- Docker & Docker Compose
- PHP 8.2+ (with `pdo_pgsql`) and Composer 2
- Node.js 22+ and npm

### 1. Start PostgreSQL

```bash
docker compose up -d
```

This starts PostgreSQL 16 and runs `docker/postgres/init.sql` to create both `marketplace` (dev) and `marketplace_test` (PHPUnit).

### 2. Backend (`/backend`)

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

Run the feature & concurrency test suite (uses PostgreSQL `marketplace_test` via `.env.testing`, never SQLite):

```bash
php artisan test
```

Seeders are idempotent (safe to re-run without creating duplicates or restocking sold keys) and are never executed automatically on container boot.

### 3. Frontend (`/frontend`)

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

For a production build:

```bash
npm run build
```

## Environment variables

### Backend (`backend/.env.example`)

| Variable | Purpose |
| --- | --- |
| `APP_KEY` | Laravel encryption key (used for digital keys at rest) |
| `APP_URL` | Public base URL of the API |
| `DB_CONNECTION` | `pgsql` |
| `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` | Local PostgreSQL connection settings |
| `DB_URL`, `DB_SSLMODE` | Production Neon direct PostgreSQL URL (`DB_SSLMODE=require`) |
| `FRONTEND_URL` | Allowed CORS origin for the frontend app |
| `CACHE_STORE` | `file` |
| `LOG_CHANNEL` | `stderr` |

### Frontend (`frontend/.env.example`)

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Base URL of the Laravel backend API (e.g. `http://localhost:8000`) |

## Known limitations

- Payment is simulated and synchronous; no real payment provider or webhooks.
- One unit per offer in the cart (quantity fixed at 1).
- Auth token is stored in `localStorage` (demo trade-off for cross-domain SPA hosting).
- Sellers, 48 catalogue products, SVG cover artwork, and keys are seeded demo data; no seller portal, refunds, or admin dashboard.
- EUR currency only.
- Free-tier Render backend sleeps when idle and can take up to ~1 minute to wake up.

## AI assistance

Full AI chat history is stored in `/ai-logs`. Concise session-by-session decisions and verification logs are in [marketplace_project_docs/AI_WORKLOG.md](marketplace_project_docs/AI_WORKLOG.md).
