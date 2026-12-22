# Frontend Specification

> Styling rules: `STYLE_GUIDE.md`. API contracts: `API_SPEC.md`.

## 1. Stack

React + TypeScript + Vite, Tailwind CSS, shadcn/ui, React Router, TanStack Query, Zustand (cart + auth), native `fetch` wrapper.

## 2. Structure

```
src/
  api/          client.ts (fetch wrapper: base URL, Bearer token, JSON, error mapping), types.ts
  components/   shared UI (see STYLE_GUIDE.md §6)
  features/     home/, store/, product/, cart/, checkout/, orders/, auth/
  stores/       cart.ts, auth.ts (Zustand + persist)
  routes.tsx
```

- `VITE_API_URL` env var for the backend base URL.
- On `401` from any request: clear the `auth` store (`token`, `user`) and invalidate auth queries—do **not** globally redirect (let `ProtectedRoute` redirect only protected pages so guests are never kicked off public routes).
- Never use `dangerouslySetInnerHTML` anywhere in React.
- `vercel.json` rewrites all routes to `index.html` (SPA refresh works).

## 3. Routes

See `PROJECT_SPEC.md` §6. `ProtectedRoute` redirects to `/login?redirect=<path>`. After login/register, navigate to `redirect` **only if** it starts with `/` and does not start with `//` (prevent open redirects); otherwise navigate to `/`.

## 4. State

### TanStack Query (server data)
Home layout + each block, products, product detail, filters, cart preview (`enabled: offerIds.length > 0`), current user, orders.

### Zustand + localStorage
- `auth`: `{ token, user }`.
- `cart`: `{ offerIds: number[] }`. Adding an existing offer is a no-op ("Already in cart"). Display data comes from `POST /cart/preview`.

### Component state
- `checkoutToken`: UUID held in Checkout page component state (not `localStorage`), regenerated on mount, whenever `cart.offerIds` changes, and after a declined (`402`) payment.

## 5. Pages

- **Header (every page):** logo, search input (submits to `/store?q=`), cart icon with count, login / user menu.
- **Home:** fetch `/home`; for each block render its predefined React template by `type` (`banner` → `BannerBlock`, `product_carousel` → `ProductCarousel`), each fetching `/home/{key}` with its own loading/error state. Hide blocks returning empty lists and ignore unknown types. Banner CTA links to `/products/:product_slug` or `/store` when `product_slug` is `null`. No hardcoded titles or products.
- **Store:** filter panel (platform, price range), sort select, product grid, pagination. All state lives in the URL query string.
- **Product:** image (with styled `onError` fallback), title, platform, category, description; offer list sorted by price with seller, region, price, "Add to cart".
- **Cart:** items from cart preview (handle nullable metadata when `problem === "not_found"`), problems flagged with a remove action, total, "Checkout" button.
- **Checkout:** order summary (cart preview), fake card form labelled "Simulated payment" (maps test card to `payment_method_token`, never sends card numbers), Pay button (disabled while submitting). `200`/`201` (paid) → clear cart → `/orders/:id`. `402` → error, keep cart, regenerate `checkoutToken`. `409` → flag items / link back to cart.
- **Orders:** list with status badge. **Order detail:** items with key in a copyable box (paid) or "Payment failed" (failed).

## 6. UX states

Every API-driven view has loading (simple skeleton), error with retry, and empty states. Forms show field validation errors from 422 responses. No elaborate animations.

## 7. Done when

- Refresh works on every route in production.
- Header search works everywhere.
- Guest can browse and build a cart; checkout redirects to login and back.
- Mock purchase shows the key; declined payment is handled.
- Usable on mobile (≥ 360 px) and desktop.
