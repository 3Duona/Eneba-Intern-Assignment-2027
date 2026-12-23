# AI Development Worklog & Session Handoff

> **Single handoff checkpoint.** Overwrite `Current Status`, `Next Session`, `Key Files Map`, and `Open Issues` in place at the end of each session (keep concise, ~60–100 lines).
> Full chat transcripts required by the assignment are exported separately to `/ai-logs/<session>.md`.
> Sessions organize work per `IMPLEMENTATION_PLAN.md`; they do not redefine `PROJECT_SPEC.md` or architecture without explicit user approval.

## Current Status

- **Last completed session:** `2B` — Catalogue & Search API (2026-12-23)
- **Last verified checks:** `php artisan test` passed (`22 passed`, `230 assertions` including `CatalogueTest`: paginated `/products`, typo search `"wticher"`, `%`/`_`/`\` wildcard safety, platform/price filters, `popular`/`price_asc`/`price_desc` sorting, sold-out last, `/products/{slug}` active offers & `404` for inactive/missing, `/filters` price range, and no-key-leak assertions). Pending user commit/push to deploy updated backend to Render before Session `2C`.
- **Live URLs:** Frontend: https://eneba-intern-assignment-rosy.vercel.app | Backend: https://marketplace-api.onrender.com

## Next Session

- **Session:** `2C` — Style Tokens, Shared Components, Store & Product Pages
- **Recommended model:** `Orchestrator (Gemini 4 Neon)`
- **Docs to read:** `AI_WORKLOG.md`, `STYLE_GUIDE.md`, `FRONTEND.md §5–6`, `API_SPEC.md §4`
- **Verification:** `npm run build` passes; header typo search, store filters/sorting/URL refresh, and product offer comparison work locally and on production (after push) and follow `STYLE_GUIDE.md`; `AI_WORKLOG.md` updated.

## Implementation Status

- [x] `1A` Repo, Docker Postgres, Laravel 12 + Sanctum setup, all migrations & models
- [x] `1B` Backend Auth API (`/register`, `/login`, `/logout`, `/user`) + tests
- [x] `1C` Frontend scaffold, API client, auth store, `ProtectedRoute`, Login/Register (local)
- [x] `2A` Backend `Dockerfile`, idempotent seeders, bundled SVG assets, seeder tests, deployed Neon/Render/Vercel, verified live auth, seeded Neon once
- [x] `2B` Catalogue & Search API (`/products`, `/products/{slug}`, `/filters`) + tests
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

- **Backend routes / config:** `docker-compose.yml`, `docker/postgres/init.sql`, `backend/Dockerfile`, `backend/.dockerignore`, `backend/docker/entrypoint.sh`, `backend/bootstrap/app.php`, `backend/config/{sanctum,cors,database}.php`, `backend/app/Providers/AppServiceProvider.php`, `backend/routes/api.php`, `backend/phpunit.xml`, `backend/.env.example`, `backend/.env.testing`, `frontend/.env.example`
- **Backend services / controllers:** `backend/app/Http/Controllers/Api/V1/{AuthController,ProductController,FilterController}.php`, `backend/app/Http/Requests/Auth/{RegisterRequest,LoginRequest}.php`, `backend/app/Http/Requests/Catalogue/ListProductsRequest.php`, `backend/app/Http/Resources/{UserResource,ProductSummaryResource,ProductDetailResource,OfferResource}.php`, `backend/app/Support/Money.php`
- **Backend models / migrations / seeders:** `backend/app/Models/{User,Platform,Category,Product,Seller,Offer,DigitalKey,Order,OrderItem,HomepageSection,Banner}.php`; `backend/database/migrations/*` (13 migrations); `backend/database/seeders/{DatabaseSeeder,PlatformSeeder,CategorySeeder,SellerSeeder,ProductSeeder,OfferAndKeySeeder,HomepageSeeder}.php`
- **Backend tests:** `backend/tests/Feature/{DatabaseSetupTest,AuthTest,DatabaseSeederTest,CatalogueTest}.php`
- **Frontend API / stores / assets:** `frontend/src/api/{client,types}.ts`, `frontend/src/stores/auth.ts`, `frontend/src/lib/{queryClient,utils}.ts`, `frontend/src/routes.tsx`, `frontend/vercel.json`, `frontend/public/images/{products,banners}/*.svg`
- **Frontend shared components:** `frontend/src/components/ui/{button,input,label,card}.tsx`, `frontend/src/features/auth/{api,redirect,ProtectedRoute,LoginPage,RegisterPage}.tsx`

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
- 2026-12-22 (Session 1A): Removed Laravel's unused default `create_cache_table` and `create_jobs_table` migrations since `CACHE_STORE=file` and queues are out of scope (`DATABASE.md §1`). Used `docker/postgres/init.sql` instead of `.sh` to avoid Windows CRLF issues.
- 2026-12-22 (Session 1B): Normalized auth `email` inputs (`strtolower(trim(...))`) in `RegisterRequest` and `LoginRequest`, and configured `$exceptions->shouldRenderJsonWhen(...)` for `api/*` routes in `bootstrap/app.php` so API errors always return JSON.
- 2026-12-22 (Session 1C): Added `frontend/src/vite-env.d.ts` for `import.meta.env` and CSS imports under strict TypeScript. Kept `ProtectedRoute` + `LoginPage`/`RegisterPage` redirect validation strictly internal (`startsWith('/') && !startsWith('//')`).
- 2026-12-22 (Session 2A): Added `backend/Dockerfile` (`php:8.3-apache`, `pdo_pgsql`, `migrate --force` + `config:cache` + `route:cache` in `entrypoint.sh`, never `db:seed`) and `DB_SSLMODE` support in `backend/config/database.php`. Locked deterministic bundled SVG cover/banner paths (`/images/products/<slug>.svg`, `/images/banners/banner-{1..3}.svg`) in `frontend/public/images/` and `OfferAndKeySeeder` (`stardew-valley-switch` has 1 offer with 1 key for sold-out demo; keys seeded only when `digitalKeys()->count() === 0`).
- 2026-12-23 (Session 2B): Added `Product::scopeWithPurchasableLowestPrice()` using `leftJoinSub` over active in-stock offers so pagination counts remain exact. Used `ESCAPE '!'` (escaping `!`, `%`, `_`) in `ILIKE` queries to avoid PDO `pgsql` backslash-quote parsing errors (`HY093`).

## Open Issues / Blockers

*(Delete once resolved.)*

- None.

## Working Rules for AI Agents

1. For docs, read ONLY `AI_WORKLOG.md` and the specific spec sections listed for your session in `IMPLEMENTATION_PLAN.md`; always inspect relevant existing source files before editing.
2. Implement only the current session's scope; do not expand scope or rewrite unrelated working files.
3. Follow `STYLE_GUIDE.md` (theme tokens only, reuse shared components, never use `dangerouslySetInnerHTML`).
4. Run all session Verification commands and report actual results honestly; never claim completion without running them.
5. For UI sessions (`2C`, `3A`, `3B`, `4B`, `5A`, `5B`), run one quick browser visual sanity check at desktop and `360px` mobile widths before finishing to catch overflow, clipping, misalignment, or broken assets (save full visual polish for `5B`; skip on backend-only sessions).
6. Update this file in place before finishing (`Current Status`, `Next Session`, checklist, `Key Files Map`, `Technical Decisions`, `Open Issues`).
