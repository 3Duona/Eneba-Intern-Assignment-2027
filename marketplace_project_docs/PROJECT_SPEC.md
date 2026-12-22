# Digital Game Marketplace — Project Specification

> **Source of truth.** This file owns scope, priorities, and business rules.
> API contracts → `API_SPEC.md`. Schema → `DATABASE.md`. Checkout algorithm → `SECURITY_AND_CHECKOUT.md`. Styling → `STYLE_GUIDE.md`. Schedule → `IMPLEMENTATION_PLAN.md`. Other docs link here instead of restating rules.

## 1. Project goal

Build a concise, working Eneba-style digital game marketplace MVP in **6 days**.

One complete purchase journey must work on the public deployment:

1. Land on the homepage or search from the header.
2. Browse/filter the store.
3. Open a product and compare seller offers.
4. Add an offer to the cart.
5. Register or log in (required before checkout).
6. Complete a simulated payment.
7. Receive a digital key.
8. View the order and key in order history.

## 2. Scope

### Must have (all are graded by the assignment)

- React + TypeScript frontend; Laravel REST API; PostgreSQL.
- Registration, login, logout (Sanctum API tokens).
- Seeded catalogue (20–30 products, 3–4 sellers).
- **Homepage built from backend-defined blocks** (banner, best sellers, deals). Block UI templates are defined in React; layout, titles, and content come strictly from the API.
- **Search from the header on every page**, tolerant of partial names and typos (`ILIKE` + `pg_trgm`).
- Store page with platform and price filters, sorting, pagination.
- Product page with multiple seller offers.
- Cart in localStorage (one unit per offer).
- Authenticated checkout with simulated payment (success and decline).
- Safe, single-use key allocation.
- Order history and order detail with key.
- **Eneba styling** per `STYLE_GUIDE.md`.
- Public deployment + README + AI chat history.

### Cut (do not implement)

- Stripe or any real payment provider.
- Quantity > 1 per offer.
- Region filter (region is only a display label on offers).
- Pending/cancelled order states, order expiry, separate payment endpoint.
- Seller accounts, dashboards, payouts.
- Reviews, wishlist, coupons, notifications, recommendations, AI features.
- Admin CMS (homepage content is seeded).
- External catalogue APIs, multiple currencies (EUR only), refunds.
- Microservices, queues, Redis, Elasticsearch.

If time runs short: cut polish on secondary pages (order history, auth forms) before cutting any must-have item. Styling of homepage, store, and product page is not optional.

## 3. Technology

| Layer | Choice |
|---|---|
| Frontend | React 18+, TypeScript, Vite, Tailwind CSS, shadcn/ui, React Router, TanStack Query, Zustand (cart + auth) |
| Backend | PHP 8.3, Laravel 12, Sanctum (API tokens), Eloquent |
| Database | PostgreSQL 16 with `pg_trgm` |
| Hosting | Vercel (frontend), Render Docker web service (backend), Neon (PostgreSQL) |
| Local dev | Node 22, Composer, `docker-compose.yml` with Postgres for dev and tests |

### Repository layout

```
/frontend   React app (Vercel root directory)
/backend    Laravel app (Render root directory, includes Dockerfile)
/marketplace_project_docs
/ai-logs    Full AI chat exports
docker-compose.yml   Local Postgres
```

## 4. Architecture

One React SPA → one Laravel REST API (`/api/v1`) → one PostgreSQL database.

- The frontend never talks to the database and is never authoritative for prices, stock, payment, or keys.
- Checkout/fulfilment logic lives in one service class; mock payment in a separate small `MockPaymentService` so it could be replaced by a real provider later.

## 5. Roles

- **Guest:** homepage, search, store, product pages, cart.
- **Customer (logged in):** everything above + checkout + own orders/keys.
- Sellers are seeded records only.

## 6. Pages

| Route | Access |
|---|---|
| `/` homepage | Public |
| `/store` catalogue (filters/search/sort in URL query) | Public |
| `/products/:slug` product + offers | Public |
| `/login`, `/register` | Public |
| `/cart` | Public |
| `/checkout` | Auth |
| `/orders`, `/orders/:id` | Auth |

Unauthenticated users hitting protected pages are redirected to `/login` and returned to the original page after login (required).

## 7. Business rules

- A product has many offers; an offer belongs to one product and one seller.
- The cart stores offer IDs; each offer at most once (quantity always 1).
- An offer is purchasable when it and its product are active and it has ≥ 1 available key.
- The backend recalculates prices and checks stock at checkout. Client prices are display-only.
- Order statuses: `paid` or `failed`. Nothing else.
- Every item of a `paid` order has exactly one key; a `failed` order has no keys.
- A key is assigned to at most one order item, ever.
- Only the order owner can view an order and its keys.
- The cart is cleared only after a successful (`paid`) checkout.

## 8. Homepage

Backend-driven blocks (see `API_SPEC.md` §3):

- `GET /home` returns the ordered list of active blocks (type, title).
- Each block fetches its own content from its own endpoint:
  - **Banner** — seeded `banners` rows.
  - **Best sellers** — products ranked by paid order item count, falling back to `popularity`.
  - **Deals** — products with the largest discount vs `list_price_cents`.
- Block UI templates (`banner`, `product_carousel`) are defined in React; block order, titles, and content come strictly from the API. Each block loads/fails independently; hide blocks with empty content and ignore unknown types.

## 9. Search and store

- Header search on every page submits to `/store?q=...`.
- Search: escaped `title ILIKE %q%` OR (`word_similarity(q, title) > 0.3` when `length(q) >= 3`), ordered by `in_stock` desc, `ILIKE` match desc, then `word_similarity` desc when `q` is present and `sort` is absent.
- Filters: platform, min/max price (cents). Sort: `popular` (default), `price_asc`, `price_desc` (by lowest purchasable offer price).
- Products with no purchasable offer are shown last with a "Sold out" label (excluded when a price filter is active).
- Paginated (12–24 per page).

## 10. Checkout and keys

Single synchronous call; full algorithm in `SECURITY_AND_CHECKOUT.md`.

- Checkout page shows a clearly labelled fake card form.
  - Card `4242 4242 4242 4242` → success.
  - Card `4000 0000 0000 0002` → declined.
  - The frontend maps the test card to `payment_method_token: "tok_test_success" | "tok_test_decline"`; raw card numbers are never sent or stored.
- Success → `paid` order with keys → redirect to `/orders/:id`.
- Decline → `failed` order (no keys), cart kept, error shown.
- Out of stock → 409, no order created, affected cart lines flagged.

## 11. Seed data

- 20–30 products across PC / PlayStation / Xbox / Nintendo and several categories (same game on different platforms = separate product rows with distinct slugs).
- 3–4 sellers; 2–4 offers for most products; `list_price_cents` (game RRP) set on products so deals exist.
- Product/banner images: use bundled static assets in `frontend/public/images/` or reliable CDN URLs with an `onError` styled fallback card (never rely on fragile hotlinks).
- 3–5 visibly fake keys per offer (`DEMO-XXXX-XXXX-XXXX`), plus one offer with exactly 1 key to demo sold-out.
- Homepage sections and 1–3 banners.
- Seeders must be idempotent (safe to re-run) and run manually once per environment (never on container boot).

## 12. Definition of done

- [ ] Register, log in, log out.
- [ ] Homepage block order, titles, and content load from the API (no hardcoded content).
- [ ] Header search works from every page and tolerates a typo (e.g. "witcher" / "wticher").
- [ ] Store filters (platform, price) and sorting work; state is in the URL.
- [ ] Product page shows multiple offers.
- [ ] Cart survives refresh.
- [ ] Checkout requires login and returns to checkout after login.
- [ ] Successful mock payment creates a `paid` order with a unique key per item.
- [ ] Declined payment creates a `failed` order with no keys.
- [ ] Customer sees own orders and keys; another user gets 404.
- [ ] UI follows `STYLE_GUIDE.md` on desktop and mobile.
- [ ] Deployed app works with seeded data.
- [ ] README (setup, env vars, demo flow, limitations) and AI chat logs committed.

## 13. Deliverables

GitHub repo, public frontend URL, public API URL, README, full AI chat history in `/ai-logs`.
