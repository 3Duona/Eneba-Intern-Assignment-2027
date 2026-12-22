# Digital Game Marketplace

An Eneba-style digital game marketplace built as an internship assignment.

## Demo

- Frontend: TODO
- Backend API: TODO
- Repository: TODO

> The backend runs on Render's free tier and sleeps when idle — the first request may take up to ~1 minute.

**Demo flow:** register → search or open a product from the homepage → add an offer to cart → checkout → pay with test card `4242 4242 4242 4242` (success) or `4000 0000 0000 0002` (decline) → view the key in Orders.

## Technology

- React, TypeScript, Vite, Tailwind CSS, shadcn/ui, TanStack Query, Zustand
- Laravel 12 (PHP 8.3), Sanctum API tokens
- PostgreSQL (`pg_trgm` for typo-tolerant search)
- Vercel (frontend), Render (backend, Docker), Neon (database)

## Architecture and scope decisions

TODO: short justification — monolithic REST API, backend-driven homepage blocks, synchronous mock payment, quantity 1 per offer, what was cut and why.

## Local setup

TODO after scaffolding:

- `docker compose up -d` (Postgres)
- Backend: `composer install`, copy `.env.example`, `php artisan key:generate`, `php artisan migrate --seed`, `php artisan serve`, `php artisan test`
- Frontend: Node 22, `npm install`, copy `.env.example`, `npm run dev`

## Environment variables

Backend: `APP_KEY`, `APP_URL`, `DB_*` (or `DB_URL`), `FRONTEND_URL`.
Frontend: `VITE_API_URL`.

## Known limitations

- Payment is simulated and synchronous; no real provider or webhooks.
- One unit per offer in the cart.
- Auth token stored in localStorage (demo trade-off).
- Sellers and keys are seeded demo data; no seller portal, refunds, or admin.
- EUR only.

## AI assistance

Full AI chat history is in `/ai-logs`. Summary of decisions in `marketplace_project_docs/AI_WORKLOG.md`.
