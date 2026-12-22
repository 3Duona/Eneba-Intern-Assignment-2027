# Database Design

> Owns the schema. PostgreSQL 16, Laravel migrations, Eloquent.

## 1. Conventions

- Money in integer cents (`1299` = €12.99). EUR only; no currency columns (currency is a backend constant).
- All tables have Laravel `created_at`/`updated_at` unless noted.
- Foreign keys use `restrictOnDelete()` unless stated. Never cascade-delete orders, order items, or keys.
- Required check constraints are listed per table.
- Enable extension: `CREATE EXTENSION IF NOT EXISTS pg_trgm;` (first migration).
- **PostgreSQL for tests too (never SQLite):** `docker-compose.yml` must provision both a dev DB (`marketplace`) and a separate test DB (`marketplace_test`, e.g. via a Postgres init script), and `phpunit.xml` / `.env.testing` must use `DB_CONNECTION=pgsql` + `DB_DATABASE=marketplace_test`. Features like `pg_trgm`, `ALTER TABLE ... ADD CONSTRAINT CHECK`, `pg_advisory_xact_lock`, and `FOR UPDATE SKIP LOCKED` are PostgreSQL-only and will fail on Laravel's default SQLite test config.
- Use Neon's **direct** (non-pooled) connection URL for this low-traffic MVP to avoid PgBouncer prepared-statement and DDL issues.
- Keep Laravel's default `cache` table migration only if using `CACHE_STORE=database` (or use `CACHE_STORE=file` for rate limiting).
- No cart tables (cart lives in localStorage).

## 2. Tables

### `users`
Standard Laravel users table (`id, name, email unique, password, timestamps`). Plus Sanctum's `personal_access_tokens`.

### `platforms`
| Column | Type | Rules |
|---|---|---|
| id | bigint | PK |
| name | varchar(50) | e.g. PC, PlayStation 5 |
| slug | varchar(60) | unique |

### `categories`
| Column | Type | Rules |
|---|---|---|
| id | bigint | PK |
| name | varchar(100) | |
| slug | varchar(120) | unique |

### `products`
| Column | Type | Rules |
|---|---|---|
| id | bigint | PK |
| platform_id | bigint | FK platforms |
| category_id | bigint | FK categories |
| title | varchar(255) | |
| slug | varchar(280) | unique |
| description | text | |
| image_url | text nullable | |
| list_price_cents | integer | CHECK ≥ 0; game's reference retail price (RRP/MSRP) used for discount/deals |
| popularity | integer | default 0; seeded ordering value |
| is_active | boolean | default true |

The same game on different platforms is modeled as separate `products` rows with distinct slugs (e.g. `elden-ring-pc`, `elden-ring-ps5`).
Indexes: `platform_id`, `category_id`, `is_active`, GIN trigram index on `title` (`gin (title gin_trgm_ops)`).

### `sellers`
| Column | Type | Rules |
|---|---|---|
| id | bigint | PK |
| name | varchar(150) | |
| slug | varchar(170) | unique |

### `offers`
| Column | Type | Rules |
|---|---|---|
| id | bigint | PK |
| product_id | bigint | FK products |
| seller_id | bigint | FK sellers |
| price_cents | integer | CHECK ≥ 0 |
| region | varchar(50) | display label, e.g. Global, Europe |
| is_active | boolean | default true |

Unique (`product_id`, `seller_id`, `region`). Index `product_id`, `seller_id`.
Purchasable = offer active AND product active AND ≥ 1 available key.

### `digital_keys`
| Column | Type | Rules |
|---|---|---|
| id | bigint | PK |
| offer_id | bigint | FK offers |
| key_value | text | Encrypted with Laravel `encrypted` cast |
| key_hash | char(64) | SHA-256 of plaintext; unique (prevents duplicate keys) |
| status | varchar(20) | CHECK in (`available`, `sold`) |

Index (`offer_id`, `status`). Never serialized in catalogue responses (`$hidden`).

### `orders`
| Column | Type | Rules |
|---|---|---|
| id | bigint | PK |
| user_id | bigint | FK users |
| status | varchar(20) | CHECK in (`paid`, `failed`) |
| total_cents | integer | CHECK ≥ 0 |
| checkout_token | uuid | Composite `UNIQUE (user_id, checkout_token)` — idempotency |
| paid_at | timestamp nullable | set when paid |

Index (`user_id`, `created_at`).

### `order_items`
One row per purchased offer (quantity is always 1). Snapshots purchase-time data.

| Column | Type | Rules |
|---|---|---|
| id | bigint | PK |
| order_id | bigint | FK orders |
| offer_id | bigint | FK offers |
| product_id | bigint | FK products |
| product_title | varchar(255) | snapshot |
| platform_name | varchar(50) | snapshot |
| seller_name | varchar(150) | snapshot |
| region | varchar(50) | snapshot |
| price_cents | integer | snapshot, CHECK ≥ 0 |
| digital_key_id | bigint nullable | FK digital_keys, **unique**; null only for failed orders |

Index `order_id`, `product_id` (used by best sellers).

### `homepage_sections`
| Column | Type | Rules |
|---|---|---|
| id | bigint | PK |
| key | varchar(40) | unique; `banner`, `best-sellers`, `deals` (maps to a block endpoint) |
| type | varchar(40) | CHECK in (`banner`, `product_carousel`) — frontend component |
| title | varchar(150) | |
| position | integer | |
| is_active | boolean | default true |

### `banners`
| Column | Type | Rules |
|---|---|---|
| id | bigint | PK |
| title | varchar(150) | |
| subtitle | varchar(255) nullable | |
| image_url | text | |
| cta_label | varchar(50) | e.g. "Buy now" |
| product_id | bigint nullable | FK products (link target) |
| position | integer | |
| is_active | boolean | default true |

## 3. Relationships

- Platform / Category has many Products.
- Product has many Offers; Seller has many Offers.
- Offer has many DigitalKeys.
- User has many Orders; Order has many OrderItems.
- OrderItem belongs to Offer, Product, and optionally one DigitalKey.
- Banner optionally belongs to Product.

## 4. Key queries

- **Lowest price:** `MIN(offers.price_cents)` over purchasable offers (subquery / `withMin` + `whereHas` on available keys).
- **Search:** escape `%`, `_`, `\` in `q` for `ILIKE`; match `title ILIKE ?` OR (`word_similarity(?, title) > 0.3` when `mb_strlen(trim($q)) >= 3`). Order by `in_stock DESC, (title ILIKE ?) DESC, word_similarity(?, title) DESC`. Keep `word_similarity > 0.3` (do not switch to `<%`, whose default `0.6` threshold breaks short typos like `"wticher"`); do not over-optimize query plans for 20–30 rows.
- **Best sellers:** count `order_items` joined to `paid` orders, grouped by `product_id`, then `popularity`.
- **Deals:** filter `list_price_cents > 0 AND lowest_price < list_price_cents`; order by `((list_price_cents - lowest_price)::numeric / list_price_cents) DESC` (explicit `::numeric` cast prevents PostgreSQL integer division truncating to `0`).

## 5. Seeding

Idempotent seeders (safe to re-run without duplicates or restocking):
- `platforms`, `categories`, `products`, `sellers`: `updateOrCreate` by `slug`.
- `offers`: `updateOrCreate` by (`product_id`, `seller_id`, `region`).
- `homepage_sections`: `updateOrCreate` by `key`.
- `banners`: `updateOrCreate` by `position` (since `banners` has no `slug` column).
- `digital_keys`: insert only if `$offer->digitalKeys()->count() === 0` across **all** statuses (`available` + `sold`) so re-running never restocks sold-out offers.
- `image_url` on `products` and `banners`: lock down deterministic paths during seeding (e.g. bundled frontend assets like `/images/products/<slug>.webp` matching files in `frontend/public/images/`, or verified reliable URLs) so Neon does not need to be re-seeded later when building UI pages.

Run seeders manually once per environment (never on Render container boot). Content per `PROJECT_SPEC.md` §11. Keys are obviously fake (`DEMO-XXXX-XXXX-XXXX`).

Each environment's `APP_KEY` encrypts its keys; changing `APP_KEY` requires reseeding keys.
