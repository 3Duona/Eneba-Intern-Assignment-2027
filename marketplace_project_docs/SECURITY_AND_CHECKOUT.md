# Security and Checkout Rules

> Owns the checkout algorithm and security rules. Contracts: `API_SPEC.md`.

## 1. General security

- Validate all input with Form Requests.
- Passwords hashed with Laravel's default hasher.
- Auth via Sanctum API tokens (`Authorization: Bearer`) with `expiration => 10080` (7 days) in `config/sanctum.php`. Token stored in frontend localStorage — accepted trade-off for a demo (documented in README). Never use `dangerouslySetInnerHTML` in React to minimize XSS risk. Logout revokes the token.
- CORS: allow only the frontend origin(s) (`FRONTEND_URL` env, no trailing slash), headers `Authorization` and `Content-Type`, `supports_credentials => false`.
- Secrets only in env vars; never commit `.env`.
- Rate limit: login/register 10/min per IP; checkout 10/min per user. Configure `$middleware->trustProxies(at: '*')` in `bootstrap/app.php` (required behind Render's reverse proxy) and `CACHE_STORE=file` (or `database` with the `cache` table).
- Orders not owned by the user return **404**.
- Send `Cache-Control: no-store` on both `GET /orders/{id}` and paid `POST /checkout` (`201`/`200`) responses.
- Never log or expose decrypted keys outside paid `POST /checkout` and the owner's `GET /orders/{id}` response.
- HTTPS in deployment (default on Vercel/Render).

## 2. Price and stock integrity

The browser is untrusted. Checkout receives only `offer_ids`, `payment_method_token`, and `checkout_token`. Prices, totals, and availability are computed from the database.

## 3. Mock payment

- `MockPaymentService::charge(string $paymentMethodToken)` returns `true` for `"tok_test_success"` and `false` for `"tok_test_decline"`.
- The UI is labelled "Simulated payment — no real money". Test card `4242 4242 4242 4242` maps to `"tok_test_success"`, `4000 0000 0000 0002` maps to `"tok_test_decline"`. Raw card numbers are never sent to the backend or stored.
- There is no separate "mark as paid" endpoint. Payment and fulfilment happen inside the user's own authenticated checkout request, so no one can mark another user's order paid.

## 4. Checkout algorithm (`CheckoutService`)

All steps run inside a single `DB::transaction`:

1. **Serialize same-token retries:** acquire a transaction-scoped advisory lock:
   `SELECT pg_advisory_xact_lock(hashtext(?))` with `$userId . ':' . $checkoutToken`.
2. **Idempotency check (inside lock):** look up an existing order by (`user_id`, `checkout_token`) with its `order_items`.
   - If found and sorted `order_items.offer_id` ≠ sorted request `offer_ids` → return **409** (token reused for different items).
   - If found and `status === 'paid'` → return **200** `{ data: OrderDetail }` with `Cache-Control: no-store`.
   - If found and `status === 'failed'` → return **402** `{ message, data: { order_id } }`.
3. **Validate offers (inside transaction):** load requested offers + products; any missing or inactive (`offer.is_active = false` or `product.is_active = false`) → return **409** with per-item problems.
4. **Lock keys:** for each offer (sorted by `offer_id` asc to avoid deadlocks), lock one available key:
   `SELECT ... FROM digital_keys WHERE offer_id = ? AND status = 'available' ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED`.
   If none for any offer → roll back, return **409** (`out_of_stock`).
5. **Compute total** from current `offers.price_cents`.
6. **Charge:** call `MockPaymentService::charge($paymentMethodToken)`.
   - **Decline:** create order `failed` + order items without keys. (Locked keys stay `available`.) Commit, return **402**.
   - **Success:** create order `paid` with `paid_at`; create order items with snapshots and `digital_key_id`; mark keys `sold`. Commit, return **201** with `Cache-Control: no-store`.

Safeguards: `pg_advisory_xact_lock` serializes concurrent double-submits for the same token; `FOR UPDATE SKIP LOCKED` prevents two buyers from getting the same key; composite `UNIQUE (user_id, checkout_token)` and `UNIQUE (order_items.digital_key_id)` are database backstops.

> Simplification: synchronous payment inside a DB transaction is only safe here because `MockPaymentService` has no external side effects (a real provider cannot be rolled back if a DB commit fails; real integrations use async webhooks). Documented in README; `MockPaymentService` is the swap point.

## 5. Key encryption

- `digital_keys.key_value` uses Laravel's `encrypted` cast (`APP_KEY`). `key_hash` (SHA-256) enforces uniqueness.
- Decrypt only in paid `POST /checkout` and `GET /orders/{id}` responses for the order's authenticated owner.
- Seed keys are fictional (`DEMO-...`).
