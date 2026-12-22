# REST API Specification

> Owns API contracts. Business rules: `PROJECT_SPEC.md`. Checkout algorithm: `SECURITY_AND_CHECKOUT.md`.

## 1. Conventions

- Base path: `/api/v1`. JSON only.
- Auth: Sanctum **API tokens**. Send `Authorization: Bearer <token>`. No cookies, no CSRF.
- Money is always `{ "amount_cents": 1299, "currency": "EUR" }`.
- Single resources: `{ "data": {...} }`.
- Paginated lists:

```json
{ "data": [ ... ], "meta": { "current_page": 1, "last_page": 3, "per_page": 12, "total": 30 } }
```

### Errors

| Status | When | Body |
|---|---|---|
| 401 | Missing/invalid token | `{ "message": "Unauthenticated." }` |
| 404 | Not found **or not owned** (orders) | `{ "message": "Not found." }` |
| 409 | Checkout stock/availability problem | see §5 |
| 422 | Validation | `{ "message": "...", "errors": { "field": ["..."] } }` |
| 429 | Rate limited | `{ "message": "Too many requests." }` |

## 2. Auth

| Method | Path | Auth | Notes |
|---|---|---|---|
| POST | `/auth/register` | – | `{name, email, password, password_confirmation}` (`Password::min(8)`) → **201** `{ data: { user, token } }` (user is logged in) |
| POST | `/auth/login` | – | `{email, password}` → **200** `{ data: { user, token } }`; **422** with generic `"Invalid credentials."` on failure |
| POST | `/auth/logout` | ✓ | Deletes current token → 204 |
| GET | `/auth/user` | ✓ | `{ data: { id, name, email } }` |

Login and register are rate-limited (e.g. 10/min per IP).

## 3. Homepage

### `GET /home`

Ordered layout only:

```json
{ "data": [
  { "key": "banner", "type": "banner", "title": "Featured" },
  { "key": "best-sellers", "type": "product_carousel", "title": "Best sellers" },
  { "key": "deals", "type": "product_carousel", "title": "Top deals" }
] }
```

### Block endpoints (each loaded independently)

All responses use the standard `{ "data": [...] }` envelope:

| Path | Source | Returns |
|---|---|---|
| `GET /home/banner` | `banners` table (active, by position) | `{ data: [{ id, title, subtitle, image_url, cta_label, product_slug }] }` (`product_slug` nullable → link to `/store`) |
| `GET /home/best-sellers` | Paid order item count desc, then `popularity` desc, purchasable only, limit 10 | `{ data: [ProductSummary] }` |
| `GET /home/deals` | Largest discount vs `list_price_cents` (`list_price_cents > 0`, `lowest_price < list_price_cents`), purchasable only, limit 10 | `{ data: [ProductSummary] }` |

The frontend renders a predefined template per `type` and fetches `/home/{key}`.

## 4. Catalogue

### `GET /products`

| Param | Values |
|---|---|
| `q` | Search text (partial + typo tolerant) |
| `platform` | Platform slug, e.g. `pc` |
| `min_price`, `max_price` | Cents, applied to lowest purchasable offer price (excludes sold-out products when set) |
| `sort` | `popular` (default), `price_asc`, `price_desc`. When `q` is set and `sort` is absent, order by `in_stock` desc, `ILIKE` match desc, then `word_similarity` desc |
| `page`, `per_page` | Default 12, max 48 |

Only active products (`products.is_active = true`) are returned. Sold-out products appear last. Response: paginated `ProductSummary`.

```json
// ProductSummary
{
  "id": 25, "slug": "example-game", "title": "Example Game",
  "platform": { "slug": "pc", "name": "PC" },
  "image_url": "https://...",
  "lowest_price": { "amount_cents": 1299, "currency": "EUR" },
  "list_price": { "amount_cents": 2999, "currency": "EUR" },
  "discount_percent": 57,
  "in_stock": true
}
```

`lowest_price` is `null` when sold out. `list_price` is the product's reference retail price (RRP); `discount_percent` is `round((list_price - lowest_price) / list_price * 100)` when `in_stock && list_price_cents > 0 && lowest_price < list_price_cents`, else `null`.

### `GET /products/{slug}`

Returns **404** if the product does not exist or `is_active = false`. Returns only active offers (`offers.is_active = true`).

```json
{ "data": {
  "id": 25, "slug": "example-game", "title": "Example Game",
  "description": "...", "image_url": "https://...",
  "platform": { "slug": "pc", "name": "PC" },
  "category": { "slug": "action", "name": "Action" },
  "list_price": { "amount_cents": 2999, "currency": "EUR" },
  "offers": [
    { "id": 12, "seller": { "id": 2, "name": "Demo Seller" },
      "price": { "amount_cents": 1299, "currency": "EUR" },
      "region": "Global", "in_stock": true }
  ]
} }
```

Offers sorted by price asc; out-of-stock offers last. Never include key data.

### `GET /filters`

```json
{ "data": {
  "platforms": [{ "slug": "pc", "name": "PC" }],
  "price_range": { "min_cents": 199, "max_cents": 6999 }
} }
```

## 5. Cart and checkout

### `POST /cart/preview` (public)

Used by the cart and checkout pages to show current data.

Request: `{ "offer_ids": [12, 15] }` (0–20 unique integers; empty `[]` returns `200` with `items: []` and `total: 0`)

```json
{ "data": {
  "items": [
    { "offer_id": 12, "product_slug": "example-game", "product_title": "Example Game",
      "image_url": "...", "platform": "PC", "seller_name": "Demo Seller", "region": "Global",
      "price": { "amount_cents": 1299, "currency": "EUR" },
      "available": true, "problem": null }
  ],
  "total": { "amount_cents": 1299, "currency": "EUR" }
} }
```

`problem`: `null` | `"not_found"` | `"inactive"` | `"out_of_stock"`. When `problem === "not_found"`, all metadata fields (`product_slug`, `product_title`, `image_url`, `platform`, `seller_name`, `region`, `price`) are `null`. `total` covers available items only.

### `POST /checkout` (auth, rate-limited)

Header `Cache-Control: no-store` on paid (`201`/`200`) responses.

Request:

```json
{ "offer_ids": [12, 15], "payment_method_token": "tok_test_success", "checkout_token": "8f9c...uuid" }
```

- `offer_ids`: 1–20 unique integers. Form Request validates shape only (`required|array|min:1|max:20`, `offer_ids.*`: `integer|distinct`)—do **not** use `exists:offers,id` in the Form Request; missing/inactive/out-of-stock offers are returned as `409` by `CheckoutService`.
- `payment_method_token`: `"tok_test_success"` | `"tok_test_decline"`.
- `checkout_token`: UUID generated by the frontend per checkout attempt (prevents double submit).

Responses:

| Status | Meaning | Body |
|---|---|---|
| 201 | Paid (`Cache-Control: no-store`) | `{ data: OrderDetail }` (status `paid`, keys included) |
| 200 | Same `checkout_token` + same `offer_ids` already `paid` (`Cache-Control: no-store`) | `{ data: OrderDetail }` of the existing paid order |
| 402 | Simulated decline (or replay of same `checkout_token` + same `offer_ids` that `failed`) | `{ message: "Payment declined (simulated).", data: { order_id } }` (order stored as `failed`) |
| 409 | Some items unavailable (no order created), **or** `checkout_token` reused with different `offer_ids` | `{ message: "...", errors: { items: [{ offer_id, problem }] } }` (or `{ message: "Checkout token already used for different items." }`) |
| 422 | Validation | standard |

## 6. Orders (auth)

### `GET /orders`

Current user's orders, newest first, paginated (`{ "data": [...], "meta": {...} }`). No keys.

```json
// OrderSummary item inside data[]
{ "id": 1001, "status": "paid", "total": { "amount_cents": 1299, "currency": "EUR" },
  "item_count": 1, "created_at": "2026-12-22T10:00:00Z" }
```

### `GET /orders/{id}`

404 if not owned. Header `Cache-Control: no-store`. Wrapped in `{ "data": OrderDetail }`. Eager-load `items.product` for `product_slug`.

```json
// OrderDetail (inside { "data": ... })
{ "id": 1001, "status": "paid", "total": { "amount_cents": 1299, "currency": "EUR" },
  "paid_at": "2026-12-22T10:00:00Z", "created_at": "2026-12-22T10:00:00Z",
  "items": [
    { "product_title": "Example Game", "product_slug": "example-game",
      "platform": "PC", "region": "Global", "seller_name": "Demo Seller",
      "price": { "amount_cents": 1299, "currency": "EUR" },
      "digital_key": "DEMO-ABCD-EFGH-IJKL" }
  ] }
```

`digital_key` is `null` for `failed` orders.

## 7. Implementation guidance

- Form Requests for validation; API Resources for responses.
- `CheckoutService` holds checkout/fulfilment; `MockPaymentService::charge(string $paymentMethodToken): bool`.
- Feature tests (PHPUnit against Postgres): auth, catalogue/search, checkout success/decline/`409`, double-submit (paid & failed replay + payload mismatch), sequential last-key exhaustion (plus optional `DatabaseTruncation` `SKIP LOCKED` check), order ownership (`404`).
- No repository layer or generic abstractions.
