# AI Development Worklog & Session Handoff

> **Single handoff checkpoint.** Overwrite `Current Status`, `Next Session`, `Key Files Map`, and `Open Issues` in place at the end of each session (keep concise, ~60–100 lines).
> Full chat transcripts required by the assignment are exported separately to `/ai-logs/<session>.md`.
> Sessions organize work per `IMPLEMENTATION_PLAN.md`; they do not redefine `PROJECT_SPEC.md` or architecture without explicit user approval.

## Current Status

- **Last completed session:** Pre-implementation spec audit & session plan (2026-12-21 – 2026-12-22)
- **Last verified checks:** N/A (code not scaffolded yet)
- **Live URLs:** Frontend: TBD | Backend: TBD

## Next Session

- **Session:** `1A` — Repo, Docker Postgres, Laravel Setup & Migrations
- **Recommended model:** `Orchestrator (Gemini 4 Neon)`
- **Docs to read:** `AI_WORKLOG.md`, `PROJECT_SPEC.md §3`, `DATABASE.md §1–3`, `SECURITY_AND_CHECKOUT.md §1`
- **Verification:** `docker compose up -d` starts Postgres with `marketplace` + `marketplace_test`; `php artisan migrate:fresh` and `php artisan migrate:fresh --env=testing` (plus `php artisan test` smoke run) pass on Postgres without touching dev DB.

## Implementation Status

- [ ] `1A` Repo, Docker Postgres, Laravel 12 + Sanctum setup, all migrations & models
- [ ] `1B` Backend Auth API (`/register`, `/login`, `/logout`, `/user`) + tests
- [ ] `1C` Frontend scaffold, API client, auth store, `ProtectedRoute`, Login/Register (local)
- [ ] `2A` Backend `Dockerfile`, deploy Neon/Render/Vercel, verify live auth, seed Neon once
- [ ] `2B` Catalogue & Search API (`/products`, `/products/{slug}`, `/filters`) + tests
- [ ] `2C` Style tokens (`/Screenshots`), shared UI components, Store & Product pages
- [ ] `3A` Homepage API (`/home` + 3 block endpoints) + tests + Homepage UI
- [ ] `3B` Cart preview API (`/cart/preview`) + tests + Cart store & Cart page
- [ ] `4A` Checkout backend (`CheckoutService`, `MockPaymentService`) + concurrency/idempotency tests
- [ ] `4B` Checkout UI (fake card form, `checkoutToken`, `402`/`409` handling)
- [ ] `5A` Orders API (`/orders`, `/orders/{id}`) + ownership tests + Orders UI (`KeyBox`)
- [ ] `5B` Loading/error/empty states, mobile (360px) & visual polish
- [ ] `6` Full production QA, root `README.md`, verify `/ai-logs`, final `PROJECT_SPEC.md §12` check

## Key Files Map

*(Update when adding major entrypoints so later sessions avoid repo-wide scans.)*

- **Backend routes / config:** TBD
- **Backend services / controllers:** TBD
- **Backend models / migrations:** TBD
- **Frontend API / stores:** TBD
- **Frontend shared components:** TBD

## Project Decisions (Locked)

- **Frontend:** React + TS + Vite + Tailwind + shadcn/ui; Zustand (`cart + auth`); TanStack Query; styling per `STYLE_GUIDE.md`.
- **Backend:** Laravel 12 REST API, Sanctum **API tokens** (cross-domain Vercel/Render), `trustProxies('*')`, `CACHE_STORE=file`.
- **Database:** PostgreSQL 16 (local `marketplace` dev DB + separate `marketplace_test` DB for PHPUnit, never SQLite; Neon **direct** URL in prod) with `pg_trgm` typo-tolerant search.
- **Homepage:** `/home` layout + 3 block endpoints; React holds templates, API owns order/titles/content.
- **Filters:** platform + price; sort popular/price. No region filter.
- **Cart:** `localStorage` offer IDs only, quantity 1; `POST /cart/preview` for live data.
- **Checkout:** single synchronous `POST /checkout` (`payment_method_token`); `paid` | `failed`; idempotent via `pg_advisory_xact_lock` + composite `UNIQUE (user_id, checkout_token)`.
- **Out of scope:** Stripe, quantity > 1, pending/cancelled orders, seller accounts, admin.

## Technical Decisions & Deviations

*(Record any intentional implementation deviation here: what changed, why, and which doc was updated.)*

- 2026-12-22: Finalized spec audit fixes and session-by-session `IMPLEMENTATION_PLAN.md`. Added dedicated Postgres test DB rule (`marketplace_test`), explicit natural-key idempotency rules for all seeders (including `banners` by `position`), deterministic seed `image_url` lock-in during `2A`, and `2B` deploy / optional `2C` split notes.

## Open Issues / Blockers

*(Delete once resolved.)*

- None.

## Working Rules for AI Agents

1. For docs, read ONLY `AI_WORKLOG.md` and the specific spec sections listed for your session in `IMPLEMENTATION_PLAN.md`; always inspect relevant existing source files before editing.
2. Implement only the current session's scope; do not expand scope or rewrite unrelated working files.
3. Follow `STYLE_GUIDE.md` (theme tokens only, reuse shared components, never use `dangerouslySetInnerHTML`).
4. Run all session Verification commands and report actual results honestly; never claim completion without running them.
5. Update this file in place before finishing (`Current Status`, `Next Session`, checklist, `Key Files Map`, `Technical Decisions`, `Open Issues`).
