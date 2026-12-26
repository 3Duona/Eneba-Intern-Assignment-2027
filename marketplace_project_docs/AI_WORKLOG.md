# AI Development Worklog & Session Handoff

> **Single handoff checkpoint.** Overwrite `Current Status`, `Next Session`, `Key Files Map`, and `Open Issues` in place at the end of each session (keep concise, ~60–100 lines).
> Full chat transcripts required by the assignment are exported separately to `/ai-logs/<session>.md`.
> Sessions organize work per `IMPLEMENTATION_PLAN.md`; they do not redefine `PROJECT_SPEC.md` or architecture without explicit user approval.

## Current Status

- **Last completed session:** `5B` — UX States, Mobile & Visual Polish + post-5B polish (2026-12-26)
- **Last verified checks:** `php artisan test --compact` (`51 passed, 538 assertions`, 13.07s against `marketplace_test`); local `marketplace` DB seeded to 48 products (12/platform, 8/category); `npm --prefix frontend run build` passed (`tsc -b && vite build`, 1834 modules, 0 errors); style audit confirmed 0 raw hex values and only the 2 `<img` tags (`BannerBlock.tsx`, `ProductImage.tsx`); desktop (`1280x800`) and mobile (`360x800`) browser QA passed against `http://localhost:5173` (Home, Store 48-item pagination, Genre filter desktop + mobile drawer + badge + clear-all, clickable ProductDetail category link, Zelda & new SVG covers zero overlap/errors, header autocomplete debounce/Escape/click-outside/submit/route-close, carousel edge arrows, slide-up hover action drawer with `Add to cart` / `In cart` / `View offers`, zero console errors, zero overflow). Production Neon DB still needs `php artisan db:seed --force` once after Vercel + Render deploy.
- **Live URLs:** Frontend: https://eneba-intern-assignment-rosy.vercel.app | Backend: https://marketplace-api.onrender.com

## Next Session

- **Session:** `6` — Production Run-Through, README & Submission
- **Recommended model:** `Gemini 4 Hydrogen` (use `Orchestrator (Gemini 4 Neon)` only if a production bug needs fixing)
- **Docs to read:** `AI_WORKLOG.md`, `PROJECT_SPEC.md §12–13`, `README_TEMPLATE.md`
- **Verification:** Every `PROJECT_SPEC.md §12` item passes on the deployed public URLs; root `README.md`, clean Git history, and complete `/ai-logs` are committed and ready to submit.

## Implementation Status

- [x] `1A` Repo, Docker Postgres, Laravel 12 + Sanctum setup, all migrations & models
- [x] `1B` Backend Auth API (`/register`, `/login`, `/logout`, `/user`) + tests
- [x] `1C` Frontend scaffold, API client, auth store, `ProtectedRoute`, Login/Register (local)
- [x] `2A` Backend `Dockerfile`, idempotent seeders, bundled SVG assets, seeder tests, deployed Neon/Render/Vercel, verified live auth, seeded Neon once
- [x] `2B` Catalogue & Search API (`/products`, `/products/{slug}`, `/filters`) + tests
- [x] `2C` Style tokens (`/Screenshots`), shared UI components, Store & Product pages
- [x] `3A` Homepage API (`/home` + 3 block endpoints) + tests + Homepage UI
- [x] `3B` Cart preview API (`/cart/preview`) + tests + Cart store & Cart page
- [x] `4A` Checkout backend (`CheckoutService`, `MockPaymentService`) + concurrency/idempotency tests
- [x] `4B` Checkout UI (fake card form, `checkoutToken`, `402`/`409` handling)
- [x] `5A` Orders API (`/orders`, `/orders/{id}`) + ownership tests + Orders UI (`KeyBox`)
- [x] `5B` Loading/error/empty states, mobile (360px) & visual polish
- [ ] `6` Full production QA, root `README.md`, verify `/ai-logs`, final `PROJECT_SPEC.md §12` check

## Key Files Map

*(Update when adding major entrypoints so later sessions avoid repo-wide scans.)*

- **Backend routes / config:** `docker-compose.yml`, `docker/postgres/init.sql`, `backend/Dockerfile`, `backend/.dockerignore`, `backend/docker/entrypoint.sh`, `backend/bootstrap/app.php`, `backend/config/{sanctum,cors,database}.php`, `backend/app/Providers/AppServiceProvider.php`, `backend/routes/api.php`, `backend/phpunit.xml`, `backend/.env.example`, `backend/.env.testing`, `frontend/.env.example`
- **Backend services / controllers:** `backend/app/Http/Controllers/Api/V1/{AuthController,ProductController,FilterController,HomeController,CartController,CheckoutController,OrderController}.php`, `backend/app/Services/{MockPaymentService,CheckoutService,CheckoutResult,CheckoutConflictException}.php`, `backend/app/Http/Requests/Auth/{RegisterRequest,LoginRequest}.php`, `backend/app/Http/Requests/Catalogue/ListProductsRequest.php`, `backend/app/Http/Requests/Cart/CartPreviewRequest.php`, `backend/app/Http/Requests/Checkout/CheckoutRequest.php`, `backend/app/Http/Requests/Order/ListOrdersRequest.php`, `backend/app/Http/Resources/{UserResource,ProductSummaryResource,ProductDetailResource,OfferResource,HomepageSectionResource,BannerResource,OrderSummaryResource,OrderDetailResource}.php`, `backend/app/Support/Money.php`
- **Backend models / migrations / seeders:** `backend/app/Models/{User,Platform,Category,Product,Seller,Offer,DigitalKey,Order,OrderItem,HomepageSection,Banner}.php`; `backend/database/migrations/*` (13 migrations); `backend/database/seeders/{DatabaseSeeder,PlatformSeeder,CategorySeeder,SellerSeeder,ProductSeeder,OfferAndKeySeeder,HomepageSeeder}.php`
- **Backend tests:** `backend/tests/Feature/{DatabaseSetupTest,AuthTest,DatabaseSeederTest,CatalogueTest,HomeTest,CartPreviewTest,CheckoutTest,CheckoutConcurrencyTest,OrderTest}.php`
- **Frontend API / stores / assets:** `frontend/index.html`, `frontend/public/favicon.svg`, `frontend/src/index.css`, `frontend/src/api/{client,types}.ts`, `frontend/src/stores/{auth,cart}.ts`, `frontend/src/lib/{queryClient,utils,formatMoney}.ts`, `frontend/src/routes.tsx`, `frontend/vercel.json`, `frontend/public/images/{products,banners}/*.svg`
- **Frontend shared components:** `frontend/src/components/ui/{button,input,label,card}.tsx`, `frontend/src/components/{Header,Footer,ProductImage,PriceTag,ProductCard,OfferRow,BannerBlock,ProductCarousel,CheckoutStepper,StatusBadge,KeyBox,LoadingState,ErrorState,EmptyState}.tsx`
- **Frontend feature pages:** `frontend/src/features/auth/{api,redirect,ProtectedRoute,LoginPage,RegisterPage}.tsx`, `frontend/src/features/home/{api,HomePage}.tsx`, `frontend/src/features/store/{api,StorePage}.tsx`, `frontend/src/features/product/{api,ProductDetailPage}.tsx`, `frontend/src/features/cart/{api,CartPage}.tsx`, `frontend/src/features/checkout/{api.ts,paymentCard.ts,CheckoutPage.tsx}`, `frontend/src/features/orders/{api.ts,OrdersPage.tsx,OrderDetailPage.tsx}`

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
- 2026-12-23 (Session 2C): Configured Tailwind v4 `@theme` dark-purple tokens (`#4618AC` canvas, `#1F0A4D` cards, `#63E3C2` card border, `#FAD318` primary CTA, `rounded-none` geometry) and Google Fonts (`Plus Jakarta Sans` + `JetBrains Mono`) using the `KeyVault` brand name. Added `primary`/`danger` aliases alongside `default`/`destructive` in `button.tsx` so existing auth pages inherit the dark-purple styling without edits. Clicking "Add to cart" on `/products/:slug` shows an inline notice until Session `3B` wires the Zustand cart store.
- 2026-12-23 (Session 3A): `BannerResource` returns `product_slug: null` when the linked product is inactive so banner CTAs safely fall back to `/store` instead of hitting a 404 product page. `HomePage` renders supported block types (`banner`, `product_carousel`) in API order with alternating `bg` / `bg-alt` bands, independent loading/error states, empty-block hiding, and silent ignoring of unknown block types.
- 2026-12-23 (Session 3B): Added `POST /api/v1/cart/preview` (`CartPreviewRequest` using `present|array|max:20` and `integer|distinct` without `exists:offers,id` so missing offers return `problem: "not_found"` with `null` metadata and `[]` returns `200`). Persisted cart `offerIds` in `useCartStore` (`marketplace_cart` in `localStorage`, max 20 items, qty 1), wired `Header` badge + `ProductDetailPage` "Add to cart" / "In cart" state, and built `/cart` (`CartPage`) with problem flagging, bulk/single removal, and server-computed total.
- 2026-12-23 (Session 4A): Implemented `MockPaymentService`, `CheckoutService` (`DB::transaction`, `pg_advisory_xact_lock(hashtext(?::text))`, `CheckoutConflictException` rollback on `409` payload mismatch or unavailable/out-of-stock offers, sorted `offer_id` locking with `FOR UPDATE SKIP LOCKED`, `200`/`402` idempotent replay, DB price authority, encrypted key allocation), `CheckoutRequest` (shape-only validation + lowercase trimmed `checkout_token`, no `exists:offers,id`), `OrderDetailResource`, `CheckoutController`, and `POST /api/v1/checkout` (`auth:sanctum` + `throttle:checkout` at 10/min per user). In `CheckoutConcurrencyTest` (`DatabaseTruncation`), truncated tables in `tearDown()` so committed concurrency test rows do not leak into subsequent `RefreshDatabase` test classes.
- 2026-12-23 (Session 4B): Added `ApiError.rawPayload` in `frontend/src/api/client.ts` to parse `409` `errors.items` conflicts, client-side test-card mapping in `frontend/src/features/checkout/paymentCard.ts` (`4242...` → `tok_test_success`, `4000...` → `tok_test_decline`; zero card fields transmitted), component-state `checkoutToken` regeneration on mount / `offerIds` change / `402` / `409` token-reuse mismatch, and a temporary protected `OrderDetailPlaceholder` at `/orders/:id` in `frontend/src/routes.tsx` until Session `5A` implements `OrderDetailPage`.
- 2026-12-23 (Session 5A): Implemented `ListOrdersRequest`, `OrderSummaryResource`, `OrderController` (`GET /orders` paginated without keys; `GET /orders/{id}` with integer/length guard, `404` if missing or not owned, `Cache-Control: no-store`, eager-loaded `items.product` + `items.digitalKey`), and 7 PHPUnit tests in `OrderTest.php` (calling `$this->app['auth']->forgetGuards()` when switching Sanctum tokens within a single test). Built `StatusBadge`, `KeyBox`, `OrdersListSkeleton`/`OrderDetailSkeleton`, `features/orders/{api.ts,OrdersPage.tsx,OrderDetailPage.tsx}` (`gcTime: 0`, `staleTime: 0` on order detail so decrypted keys are not cached after unmount), replaced `OrderDetailPlaceholder` in `routes.tsx`, cleared `['orders']` cache on logout in `Header.tsx`, and made the `/orders` header link visible on mobile.
- 2026-12-23 (Session 5B): Added `frontend/public/favicon.svg`, `.carousel-track` scrollbar tokens in `index.css`, and flex-col `<main>` stretch in `routes.tsx`. Reset `ProductImage` error state on `src` change, guarded empty/broken `image_url` + mobile dot/arrow clearance in `BannerBlock.tsx`, stripped baked-in text/pills from `banner-{1..3}.svg` (fixed severe double-text overlap found in browser QA), added `band` prop to `BannerSkeleton`, extracted shared `CheckoutStepper.tsx` (`activeStep={1}` on `CartPage` with `bg-surface` / `lg:grid-cols-[1fr_360px]`, `activeStep={2}` on `CheckoutPage`), restyled `LoginPage.tsx` and `RegisterPage.tsx` to dark-purple full-bleed `bg-surface-card` 2-col layout (removing all `red-`/`rounded-md`/`var(--` classes), polished `Header.tsx` (logout `aria-label`, search `id`/`name`, mobile `Go` submit, active quick-nav highlight, tighter `360px` spacing), polished `StorePage.tsx` (unique `desktop-`/`mobile-` input IDs, `filtersQuery` loading/error states, inline `min > max` price validation cleared on URL/search changes, mobile filter count badge, single-row `360px` toolbar), cleared `cartNotice` on `slug` change in `ProductDetailPage.tsx`, and added scroll-to-top pagination in `OrdersPage.tsx`.
- 2026-12-23 (Session 5B follow-up): Fixed horizontal layout compression/shift during loading, sorting, filtering, and route transitions. Root cause: `<main className="flex flex-1 flex-col">` + `mx-auto max-w-*` without `w-full` disabled flex cross-axis `stretch`, collapsing skeletons and uncached pages to `fit-content`. Added `w-full` to `<main>` and all top-level page/skeleton/state wrappers (`HomePage`, `StorePage`, `ProductDetailPage`, `CartPage`, `CheckoutPage`, `OrdersPage`, `OrderDetailPage`, `LoginPage`, `RegisterPage`, `LoadingState`), added `html { scrollbar-gutter: stable; }` in `index.css`, matched `ProductGridSkeleton` gap (`gap-3 sm:gap-4`), and enabled `placeholderData: keepPreviousData` (with subtle `opacity-65` fetching cue) on `useProducts` and `useOrders`.
- 2026-12-26 (Post-5B MVP polish): Added game genre (`category`) filtering in `FilterController::index` (`categories` ordered by `name`), `ListProductsRequest`, and `ProductController::index` (`whereHas('category', ...)`), plus `CatalogueTest` coverage; wired `Genre` filter into `StorePage.tsx` (desktop sidebar + mobile drawer, `?category=` URL sync, active count, clear-all) and clickable category links on `ProductDetailPage.tsx`. Expanded `ProductSeeder.php` from 24 → 48 products (12/platform, 8/category, preserving all 24 existing slugs and `stardew-valley-switch`'s 1-key sold-out setup), generated 24 matching dark-purple SVG covers in `frontend/public/images/products/`, fixed the 3-line title overlap in `zelda-tears-of-the-kingdom-switch.svg` (`y="374"`), and updated `DatabaseSeederTest.php` (`48`). Added a `250ms` debounced autocomplete dropdown (`>= 2` chars, up to 5 items + "See all results") in `Header.tsx` reusing `GET /api/v1/products?q=...&per_page=5` with Escape, click-outside, submit, and route-change closing. Moved `ProductCarousel` prev/next arrows from the heading row to vertically centered left/right overlay edges (`hidden md:flex`, `group/carousel` hover/focus-visible reveal, staying visible & dimmed at scroll boundaries to prevent accidental click-through). Exposed `lowest_offer_id` via PostgreSQL `DISTINCT ON` in `Product::scopeWithPurchasableLowestPrice()` + `ProductSummaryResource`, exported `buttonVariants` from `button.tsx`, and added desktop-only slide-up hover action drawer (`enableHoverActions` on `ProductCard` in `ProductCarousel`, sliding up `96px` to reveal `Add to cart` / `In cart` / `Sold out` + `View offers` without changing card height).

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
