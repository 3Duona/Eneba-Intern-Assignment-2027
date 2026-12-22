# Implementation Plan (Session-by-Session)

> **Authority rule:** This plan is subordinate to `PROJECT_SPEC.md` and the other spec docs. Sessions organize execution; they do not redefine scope, API contracts, or architecture without explicit user approval.

## Workflow & Rules

- **One fresh chat per session** to keep context small, code clean, and `/ai-logs` exports readable.
- **Read discipline:** For documentation, read ONLY `AI_WORKLOG.md` and the specific spec sections listed for that session. Always inspect relevant existing source files in `/backend` and `/frontend` before editing.
- **No shortcuts on tests:** Write backend tests in the same session as the feature.
- **If behind schedule:** Cut polish on secondary pages (auth forms, order history), never a `PROJECT_SPEC.md` must-have.
- **End-of-session routine:** Agent runs Verification checks → updates `AI_WORKLOG.md` → **you** verify manually → `git commit` → export full chat to `/ai-logs/<session>.md` → start a fresh chat.

### Standard Session Kickoff Prompt

```text
Execute Session [ID] from marketplace_project_docs/IMPLEMENTATION_PLAN.md.
1. Read ONLY marketplace_project_docs/AI_WORKLOG.md and the Docs listed for Session [ID] (plus relevant existing code files before editing).
2. Implement ONLY this session's scope; do not alter unrelated files or expand scope.
3. Run every Verification command and report actual output honestly.
4. Update marketplace_project_docs/AI_WORKLOG.md with changed files, decisions/deviations, test results, and next session.
```

---

## Day 1 — Local Foundation & Auth

### Session 1A — Repo, Docker Postgres, Laravel Setup & Migrations
- **Goal & scope:** Create monorepo layout (`/frontend`, `/backend`, `/ai-logs`), `docker-compose.yml` (Postgres 16 with an init script that creates both `marketplace` dev DB and `marketplace_test` test DB), `.env.example` files. Scaffold Laravel 12 + Sanctum (`expiration => 10080`, `trustProxies(at: '*')`, `CACHE_STORE=file`, `LOG_CHANNEL=stderr`), and configure `phpunit.xml` / `.env.testing` to use `pgsql` + `marketplace_test` (never SQLite). Add `pg_trgm` migration, all tables/constraints/indexes, and Eloquent models/relationships.
- **Docs to read:** `AI_WORKLOG.md`, `PROJECT_SPEC.md §3`, `DATABASE.md §1–3`, `SECURITY_AND_CHECKOUT.md §1`.
- **Recommended model:** `Orchestrator (Gemini 4 Neon)`.
- **Verification & Done when:** `docker compose up -d` starts Postgres with both `marketplace` and `marketplace_test`; `php artisan migrate:fresh` succeeds cleanly on dev DB AND `php artisan migrate:fresh --env=testing` (plus `php artisan test` smoke run) succeeds against `marketplace_test` without touching dev DB; all check constraints and GIN trigram index verified; `AI_WORKLOG.md` updated.

### Session 1B — Backend Auth API & Tests
- **Goal & scope:** Implement `/api/v1/auth/register` (`201`), `/login` (`200`/`422` generic error), `/logout` (`204`), `/user`, Form Requests (`Password::min(8)`), IP rate limits (`10/min`), and CORS config. Write PHPUnit feature tests.
- **Docs to read:** `AI_WORKLOG.md`, `API_SPEC.md §1–2`, `SECURITY_AND_CHECKOUT.md §1`.
- **Recommended model:** `Orchestrator (Gemini 4 Neon)`.
- **Verification & Done when:** `php artisan test` passes register, login, invalid credentials, logout token revocation, `/auth/user` `401`/authenticated, and rate-limit tests; `AI_WORKLOG.md` updated.

### Session 1C — Frontend Scaffold & Local Auth UI
- **Goal & scope:** Scaffold Vite + React + TS + Tailwind + shadcn/ui, `vercel.json` SPA rewrite, `src/api/client.ts` (Bearer token, `401` clears auth without global redirect), `auth` Zustand store, `ProtectedRoute` (safe internal `redirect` check), and `/login` + `/register` pages.
- **Docs to read:** `AI_WORKLOG.md`, `FRONTEND.md §1–4`, `API_SPEC.md §1–2`.
- **Recommended model:** `Orchestrator (Gemini 4 Neon)`.
- **Verification & Done when:** `npm run build` passes; registering, logging in, refreshing, logging out, and protected-route redirect all work locally against Laravel; `AI_WORKLOG.md` updated.

---

## Day 2 — Skeleton Deploy, Seed Data & Catalogue

### Session 2A — Production Deploy & Seeding
- **Goal & scope:** Add backend `Dockerfile` (`migrate --force`, `config:cache`, `route:cache` at container start) and idempotent seeders (`DATABASE.md §5`, `PROJECT_SPEC.md §11`), locking down deterministic `image_url` paths (e.g. `/images/products/<slug>...` matching bundled assets in `frontend/public/images/` or verified URLs) so Neon does not need re-seeding later. Deploy DB on Neon (**direct** URL), backend on Render, frontend on Vercel (`VITE_API_URL`, `FRONTEND_URL` CORS). Run seeders manually once on Neon.
- **Docs to read:** `AI_WORKLOG.md`, `PROJECT_SPEC.md §3 & §11`, `DATABASE.md §5`, `SECURITY_AND_CHECKOUT.md §1`.
- **Recommended model:** `Orchestrator (Gemini 4 Neon)`.
- **Verification & Done when:** Running `php artisan db:seed` twice locally produces no duplicates (including banners and offers) and never restocks sold keys; register/login works end-to-end on the public Vercel + Render URLs; Neon is seeded; `AI_WORKLOG.md` updated.

### Session 2B — Catalogue & Search API
- **Goal & scope:** Implement `GET /products` (escaped `ILIKE` + `pg_trgm` when `length >= 3`, platform/price filters, sorting, pagination, sold-out last), `GET /products/{slug}` (`404` if inactive, active offers only, zero key fields), `GET /filters`, API Resources, and PHPUnit feature tests.
- **Docs to read:** `AI_WORKLOG.md`, `API_SPEC.md §1 & §4`, `DATABASE.md §4`.
- **Recommended model:** `Orchestrator (Gemini 4 Neon)`.
- **Verification & Done when:** `php artisan test` passes search (including typo `"wticher"` and `%` wildcard safety), platform/price filters, price sort, sold-out ordering, inactive `404`, and no-key-leak assertions; push/deploy backend to Render so live `/products` endpoints are ready for `2C`; `AI_WORKLOG.md` updated.

### Session 2C — Style Tokens, Shared Components, Store & Product Pages
- **Goal & scope:** Configure Tailwind theme tokens from `STYLE_GUIDE.md` and `formatMoney`. Build shared `Header` (sticky + global search), `Footer`, `Button`, `ProductCard`, `PriceTag`, `OfferRow`, `LoadingState`/`ErrorState`/`EmptyState`, plus `/store` (URL query state) and `/products/:slug` against real seeded data. *(If this session starts running long, split cleanly into `2C-1` theme + shared primitives and `2C-2` `/store` + `/products/:slug`.)*
- **Docs to read:** `AI_WORKLOG.md`, `STYLE_GUIDE.md`, `FRONTEND.md §5–6`, `API_SPEC.md §4`.
- **Recommended model:** `Orchestrator (Gemini 4 Neon)`.
- **Verification & Done when:** `npm run build` passes; header typo search, store filters/sorting/URL refresh, and product offer comparison work locally and on production (after push) and follow `STYLE_GUIDE.md`; `AI_WORKLOG.md` updated.

---

## Day 3 — Homepage & Cart

### Session 3A — Homepage Backend & UI
- **Goal & scope:** Implement `GET /home`, `GET /home/banner`, `GET /home/best-sellers`, `GET /home/deals` (numeric cast, `list_price_cents > 0`, `lowest_price < list_price_cents`) + PHPUnit tests. Build `BannerBlock`, `ProductCarousel`, and `/` rendering blocks by `type` with independent loading/error states (hide empty blocks, ignore unknown types, banner fallback `/store`).
- **Docs to read:** `AI_WORKLOG.md`, `PROJECT_SPEC.md §8`, `API_SPEC.md §3`, `DATABASE.md §4`, `FRONTEND.md §5`, `STYLE_GUIDE.md §5–6`.
- **Recommended model:** `Orchestrator (Gemini 4 Neon)`.
- **Verification & Done when:** `php artisan test` and `npm run build` pass; homepage loads layout and all 3 blocks from the API with no hardcoded content; `AI_WORKLOG.md` updated.

### Session 3B — Cart Preview API & Cart UI
- **Goal & scope:** Implement `POST /cart/preview` (`[]` support, nullable metadata on `not_found`, server total) + PHPUnit tests. Build Zustand `cart` store (`offerIds`, qty 1), wire "Add to cart" on `OfferRow`, header cart badge, and `/cart` page with problem flags and remove actions.
- **Docs to read:** `AI_WORKLOG.md`, `API_SPEC.md §5 (preview)`, `FRONTEND.md §4–5`.
- **Recommended model:** `Orchestrator (Gemini 4 Neon)`.
- **Verification & Done when:** `php artisan test` and `npm run build` pass; cart persists across refresh, displays current backend prices, and flags/removes unavailable items; `AI_WORKLOG.md` updated.

---

## Day 4 — Checkout & Key Allocation

### Session 4A — Checkout Backend & Tests *(High-Risk Logic)*
- **Goal & scope:** Implement `MockPaymentService`, `CheckoutService` (`DB::transaction`, `pg_advisory_xact_lock`, payload-mismatch `409`, `paid` `200` / `failed` `402` replay, sorted `offer_id` locking with `FOR UPDATE SKIP LOCKED`, `Cache-Control: no-store`, encrypted key allocation), Checkout Form Request (shape only—no `exists:offers,id`), and full PHPUnit suite.
- **Docs to read:** `AI_WORKLOG.md`, `SECURITY_AND_CHECKOUT.md`, `API_SPEC.md §5 (checkout)`, `DATABASE.md §2 (digital_keys, orders, order_items)`.
- **Recommended model:** `Gemini 4 Neon (High)`.
- **Verification & Done when:** `php artisan test` passes: `201` paid + `Cache-Control: no-store` + unique key, `402` decline (no keys sold), `409` missing/inactive/out-of-stock and token payload mismatch, `200`/`402` idempotent replay, sequential last-key exhaustion (+ optional `DatabaseTruncation` `SKIP LOCKED` test), and DB price authority; `AI_WORKLOG.md` updated.

### Session 4B — Checkout UI
- **Goal & scope:** Build `/checkout` (protected, component-state `checkoutToken` reset on mount/cart change/decline), OrderSummary from `/cart/preview`, clearly labelled "Simulated payment" fake card form mapping to `payment_method_token` (never sending card numbers), handling `200`/`201` (clear cart → `/orders/:id`), `402` (error, keep cart, new token), and `409` (flag items).
- **Docs to read:** `AI_WORKLOG.md`, `FRONTEND.md §3–5`, `API_SPEC.md §5 (checkout)`, `STYLE_GUIDE.md`.
- **Recommended model:** `Orchestrator (Gemini 4 Neon)`.
- **Verification & Done when:** `npm run build` passes; guest hitting `/checkout` redirects to `/login` and returns; test card success creates paid order and clears cart; test card decline shows error and preserves cart; `AI_WORKLOG.md` updated.

---

## Day 5 — Orders & Polish

### Session 5A — Orders Backend & UI
- **Goal & scope:** Implement `GET /orders` (paginated, no keys), `GET /orders/{id}` (`404` if not owned, `Cache-Control: no-store`, eager-load `items.product`) + PHPUnit ownership/visibility tests. Build `/orders` (`StatusBadge`) and `/orders/:id` (`KeyBox` copyable key for paid, failed notice for failed).
- **Docs to read:** `AI_WORKLOG.md`, `API_SPEC.md §6`, `FRONTEND.md §5`, `STYLE_GUIDE.md §5–6`.
- **Recommended model:** `Orchestrator (Gemini 4 Neon)`.
- **Verification & Done when:** `php artisan test` and `npm run build` pass; owner sees decrypted key on paid order and `null` on failed order; another user receives `404`; `AI_WORKLOG.md` updated.

### Session 5B — UX States, Mobile & Visual Polish
- **Goal & scope:** Audit loading/error/empty states across all pages, verify `onError` image fallbacks, check responsive layouts (360px mobile + desktop), and tighten visual fidelity against `/Screenshots`.
- **Docs to read:** `AI_WORKLOG.md`, `FRONTEND.md §6–7`, `STYLE_GUIDE.md`.
- **Recommended model:** `Gemini 4 Hydrogen` (mechanical UI/CSS polish; use `Orchestrator (Gemini 4 Neon)` only if non-trivial bug fixes come up).
- **Verification & Done when:** `npm run build` passes; full purchase journey is clean and usable on desktop and mobile on production; `AI_WORKLOG.md` updated.

---

## Day 6 — Final QA & Delivery

### Session 6 — Production Run-Through, README & Submission
- **Goal & scope:** Run full production QA (register → homepage & typo search → filters → offers → cart → checkout success & decline → orders/key → cross-user `404`), write root `README.md` from `README_TEMPLATE.md` (live URLs, env vars, setup, test cards, Render cold-start note, scope justifications & limitations), verify all session transcripts are in `/ai-logs`, and check off `PROJECT_SPEC.md §12`.
- **Docs to read:** `AI_WORKLOG.md`, `PROJECT_SPEC.md §12–13`, `README_TEMPLATE.md`.
- **Recommended model:** `Gemini 4 Hydrogen` (use `Orchestrator (Gemini 4 Neon)` only if a production bug needs fixing).
- **Verification & Done when:** Every `PROJECT_SPEC.md §12` item passes on the deployed public URLs; root `README.md`, clean Git history, and complete `/ai-logs` are committed and ready to submit.
