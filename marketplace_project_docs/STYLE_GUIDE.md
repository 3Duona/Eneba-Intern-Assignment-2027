# Style Guide (Eneba Look & Feel)

> **Goal:** Make the marketplace immediately recognizable as an **Eneba-style dark-purple digital game storefront**. All agents working on `/frontend` MUST follow this document so every page shares identical colors, sharp geometry, typography, and component structure.
>
> **Visual references:** Pixel-verified against the live Eneba desktop captures in `/Screenshots` (see §7).

---

## 1. Visual Identity & Non-Negotiable Rules for Agents

### Core Aesthetic (Do Not Deviate)
- **Dark-purple layered UI — NEVER light mode.** Do not use white/grey page backgrounds (`#F7F7F8`, `#FFFFFF` cards). Eneba's identity is a deep royal-purple canvas (`#4618AC`) with darker indigo-purple cards (`#1F0A4D`, `#311178`, `#351183`) and crisp white text (`#FFFFFF`).
- **Sharp, nearly square geometry (`0px–2px`).** Cards, buttons, search bars, inputs, and panels have **square corners (`rounded-none`)**. Do not leave shadcn/ui's default `rounded-md` / `rounded-lg` / `rounded-xl` on cards, buttons, or inputs.
- **High-contrast visual signals:**
  - **Bright yellow (`#FAD318`)** with dark text (`#1F0A4D`) is reserved strictly for **primary CTAs** ("Add to cart", "Proceed to checkout", "Pay", "Sign in") and active form highlights.
  - **Electric lime (`#84E916`)** is used for **discount percentages** (`-60%`, `-94%`).
  - **Mint / teal (`#63E3C2` / `#23C299`)** frames every `ProductCard` (`1px` border) and highlights **region/activation labels** (`GLOBAL`, `EU`) and positive status states.
  - **Crisp `1px` solid white (`#FFFFFF`) borders** define the header search bar, secondary outline buttons ("Show all", offer row "Add to cart"), and focused inputs.

### Rules for Agents
1. **Tokens only.** Use the Tailwind theme tokens / CSS variables defined in §2. **No raw hex values or arbitrary colors** (`bg-[#123456]`, `text-[#fff]`) in React components.
2. **Reuse before creating.** Reuse components in `src/components/` (§6) before creating new ones. Extend via props, never copy-paste variants.
3. **Restyle shadcn/ui primitives.** Build on shadcn/ui (`Button`, `Input`, `Select`, `Card`, `Badge`, `Skeleton`, `Sheet`), overriding default light-mode colors and border radii with the tokens in §2.
4. **Verify against `/Screenshots`.** Before finishing any page, check the mapped reference screenshot(s) in §7.
5. **No Eneba trademarks.** Do **not** use Eneba's logo, name, or claim affiliation. Use a custom marketplace wordmark (simple geometric mark + bold white brand name) while matching the layout and visual language.
6. **Respect `PROJECT_SPEC.md` scope cuts.** The screenshots come from live Eneba.com and contain features explicitly cut from our MVP. **Do NOT implement:** wishlist hearts, cashback/rewards ("grįžta" / "Pinigai grįžta"), Trustpilot/Scamadviser widgets, multi-currency/language switchers, PayPal/bank logos, newsletter signup forms, user reviews/star ratings, promo/coupon code fields, or quantity `+/-` steppers (cart quantity is always `1` per offer).

---

## 2. Design Tokens (Pixel-Verified)

All hex values below were sampled directly from `/Screenshots`.

### Color Palette

| Token | Hex | Role & Where to Use |
|---|---|---|
| `bg` | `#4618AC` | Primary page canvas (Home odd bands, Store, Product Detail, Cart, Checkout, Orders), Header top bar, Search dropdown, Auth form card |
| `bg-alt` | `#311178` | Alternating Homepage section band, Header sub-navigation bar, Product Detail `OfferRow` containers, Description panel |
| `surface` | `#351183` | Cart & Checkout panels, Store left filter sidebar, Order summary panel |
| `surface-card` | `#1F0A4D` | `ProductCard` body background, Auth (`/login`, `/register`) full-screen backdrop, `KeyBox` inset container |
| `surface-elevated` | `#5825CC` | Elevated highlight panels that sit above `#4618AC`: Product Detail Buy Box, floating mini-cart popover |
| `surface-input` | `#2F0F73` | Inset form input background on `#351183` panels (Checkout, Store price inputs). Use `#3D1596` for inputs on `#4618AC` panels (Auth card) |
| `surface-hover` | `#3D1596` | Hover state for `#311178` / `#351183` rows, filter items, dropdown rows (`#2A0E69` for hover on `#1F0A4D`) |
| `footer` | `#150733` | Deep midnight-violet footer background & dark overlay backdrop base (`bg-footer/75`) |
| `border` | `#5930B4` | Subtle `1px` internal dividers inside panels, order summaries, dropdown rows, and tabs |
| `border-strong` | `#FFFFFF` | Signature `1px` solid white border for Header search input, outline/secondary buttons, and active input focus rings |
| `border-card` | `#63E3C2` | Signature `1px` mint-teal perimeter border on every `ProductCard` |
| `text` | `#FFFFFF` | Primary text, headings, product titles, current prices |
| `text-muted` | `#B3AAC9` | Secondary labels, struck-through list prices, metadata, seller subtitles, muted icons (`#A994D9` for header search placeholder) |
| `text-subtle` | `#DCD8E6` | Footer links and low-emphasis body paragraphs |
| `accent` | `#FAD318` | Primary CTA fill ("Add to cart", "Proceed to checkout", "Pay", "Sign in"), active checkbox fill, accent text links |
| `accent-hover` | `#FFE047` | Primary CTA hover fill |
| `accent-foreground` | `#1F0A4D` | High-contrast text/icons on `accent` yellow buttons (WCAG AAA) |
| `accent-disabled` | `#98724E` | Disabled primary CTA fill (e.g., while submitting checkout or incomplete form) |
| `mint` | `#63E3C2` | Active checkout stepper badge fill, promo/highlight pill background (pair with `#1F0A4D` text), card hairline border |
| `region` | `#23C299` | Uppercase region text (`GLOBAL`, `EU`) on `ProductCard` & Product Detail metadata |
| `discount` | `#84E916` | Electric lime-green `-NN%` discount text beside struck-through list price |
| `success` | `#23C299` | `paid` `StatusBadge`, verified checkmarks, "Copied!" confirmation |
| `danger` | `#FF3860` | `failed` `StatusBadge`, header cart count badge, validation errors, `402` decline & `409` out-of-stock alerts |
| `warning` | `#FDBF45` | Warning alerts (e.g., cart item price changed or offer unavailable notice) |

### Tailwind Theme Configuration

Use these tokens in `src/index.css` (Tailwind v4 `@theme`) or map them in `tailwind.config.ts` (Tailwind v3):

```css
@import "tailwindcss";

@theme {
  /* Surfaces */
  --color-bg: #4618AC;
  --color-bg-alt: #311178;
  --color-surface: #351183;
  --color-surface-card: #1F0A4D;
  --color-surface-elevated: #5825CC;
  --color-surface-input: #2F0F73;
  --color-surface-input-alt: #3D1596;
  --color-surface-hover: #3D1596;
  --color-footer: #150733;

  /* Borders */
  --color-border: #5930B4;
  --color-border-strong: #FFFFFF;
  --color-border-card: #63E3C2;

  /* Text */
  --color-text: #FFFFFF;
  --color-text-muted: #B3AAC9;
  --color-text-placeholder: #A994D9;
  --color-text-subtle: #DCD8E6;

  /* Accents & Status */
  --color-accent: #FAD318;
  --color-accent-hover: #FFE047;
  --color-accent-foreground: #1F0A4D;
  --color-accent-disabled: #98724E;
  --color-mint: #63E3C2;
  --color-region: #23C299;
  --color-discount: #84E916;
  --color-success: #23C299;
  --color-danger: #FF3860;
  --color-warning: #FDBF45;

  /* Typography */
  --font-sans: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;

  /* Sharp Eneba Radii */
  --radius-none: 0px;
  --radius-sm: 2px;
  --radius-md: 2px;
  --radius-lg: 4px;
}
```

**shadcn/ui CSS variable mapping:** Set `--background: #4618AC`, `--foreground: #FFFFFF`, `--card: #351183`, `--card-foreground: #FFFFFF`, `--popover: #5825CC`, `--popover-foreground: #FFFFFF`, `--primary: #FAD318`, `--primary-foreground: #1F0A4D`, `--secondary: #311178`, `--secondary-foreground: #FFFFFF`, `--muted: #2F0F73`, `--muted-foreground: #B3AAC9`, `--destructive: #FF3860`, `--border: #5930B4`, `--input: #5930B4`, `--ring: #FFFFFF`, `--radius: 0px`.

---

## 3. Typography & Formatting

### Font Family
- Eneba uses `Metropolis` (a geometric sans-serif), which is not hosted on Google Fonts. **Do not declare `font-family: Metropolis` without bundled font files.**
- Load **`Plus Jakarta Sans`** (weights `400, 500, 600, 700, 800`) and **`JetBrains Mono`** (weights `500, 600`) from Google Fonts in `frontend/index.html`.

### Type Scale

| Element | Tailwind Classes | Notes |
|---|---|---|
| Page heading (H1, Product Detail / Auth) | `text-2xl md:text-3xl font-extrabold tracking-tight text-text leading-tight` | Bold geometric impact |
| Section heading (H2, Home carousels / Panels) | `text-xl md:text-2xl font-bold tracking-tight text-text` | White, `mb-4` above content |
| Panel heading (H3, Cart / Summary / Filters) | `text-base font-bold text-text` | Compact header inside `#351183` panels |
| Product card title | `text-sm font-semibold text-text leading-snug line-clamp-2` | Fixed 2-line min-height (`min-h-[2.5rem]`) so prices align across cards |
| Hero / Buy-box price | `text-3xl font-extrabold text-text tabular-nums` | Dominant focal point on Product Detail & Cart total |
| Card / Offer row price | `text-lg md:text-xl font-extrabold text-text tabular-nums` | Always bold white |
| Struck-through list price | `text-xs text-text-muted line-through tabular-nums` | Paired inline with `text-xs font-bold text-discount` (`-NN%`) |
| Region / Platform micro-label | `text-[11px] font-bold uppercase tracking-wider text-region` | e.g., `GLOBAL`, `EU`, `STEAM` |
| Body copy | `text-sm text-text-subtle leading-relaxed` | Descriptions, empty/error text |
| Button label | `text-sm font-bold tracking-normal` | Never all-caps on primary CTAs |
| Digital key (`KeyBox`) | `font-mono text-sm md:text-base font-semibold tracking-wider text-text` | Selectable & copyable |

### Money & Number Rules
- Use **one shared helper** `formatMoney(amountCents: number, currency = "EUR")` everywhere (e.g., `€12.99` via `Intl.NumberFormat("en-IE", { style: "currency", currency })`). Never divide by `100` inline in JSX.
- Always apply `tabular-nums` to prices, totals, counts, and discounts.
- Never display `list_price` or `-NN%` unless `list_price_cents != null && list_price_cents > price_cents`.

---

## 4. Shape, Elevation, Spacing & Responsive Rules

- **Corners:** Default to `rounded-none` (`0px`) on cards, buttons, inputs, panels, and popovers. Use `rounded-sm` (`2px`) only on compact badges/checkboxes, and `rounded-full` only on circular stepper numbers, cart count badge, and status dots.
- **Depth without heavy shadows:** Distinguish layers using the purple surface ladder (`footer #150733` → `surface-card #1F0A4D` → `bg-alt #311178` → `surface #351183` → `bg #4618AC` → `surface-elevated #5825CC`) plus crisp `1px` borders. Apply shadow + dark backdrop (`bg-footer/75`) only to floating overlays (mobile filter `Sheet`, cart popover, search overlay).
- **Container:** `max-w-7xl mx-auto px-4 sm:px-6`.
- **Section rhythm:** `py-8 md:py-10`; Homepage alternates `bg-bg` (`#4618AC`) and `bg-bg-alt` (`#311178`) full-bleed horizontal bands so each block reads as a distinct section (see `Home_page_carousel.png`).
- **Spacing:** `gap-4` (`16px`) for product grids and carousels; `p-4 md:p-6` inside panels; `space-y-3` between stacked offer rows.

### Responsive Breakpoints (`≥ 360px` to Desktop)
- **Header:**
  - Desktop (`md+`): 2-tier sticky header — Row 1 (`bg-bg`, `h-16`) has Logo | wide `flex-1 max-w-xl` white-bordered search input | Cart icon with badge | Auth/Orders menu; Row 2 (`bg-bg-alt`, `h-11`) has quick links (`Store`, `PC`, `PlayStation`, `Xbox`, `Nintendo`).
  - Mobile (`< md`): Row 1 has Logo + Cart icon + Menu/Auth button; Row 2 renders the full-width search bar (`px-4 pb-3`) so search stays immediately accessible on every page.
- **Product Grids:**
  - Store (`/store`, alongside `260px` desktop filter sidebar): `grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4`.
  - Home `ProductCarousel`: horizontal scroll snap (`flex gap-4 overflow-x-auto pb-2`) with fixed responsive card widths (`w-[168px] sm:w-[210px] lg:w-[228px] shrink-0`) showing 2 cards on mobile and 5 cards on desktop.
- **Store Filters:** Left sticky sidebar (`w-[260px] shrink-0`) on `lg+`; collapsed behind an outline "Filters" button opening a shadcn `Sheet` on `< lg`.
- **Product Detail:** 1-column stack on mobile (`Cover + Title → Buy Box → Offers → Description`); 3-zone grid on `lg+` (`Cover 220px` + `Meta/Offers flex-1` + `Sticky Buy Box 320px`).
- **Cart & Checkout:** 1-column stack on mobile; 2-column grid (`grid-cols-1 lg:grid-cols-[1fr_360px] gap-6`) on `lg+`.

---

## 5. Page Layout Blueprints

| Page | Canvas | Layout & Key Styling |
|---|---|---|
| **Home (`/`)** | Alternating `bg-bg` / `bg-bg-alt` | Render backend blocks in order from `GET /home`. `BannerBlock` sits full-width at top (capped container or edge-to-edge hero `min-h-[260px] md:min-h-[360px]`). Each `ProductCarousel` block renders its API `title`, horizontal `ProductCard` strip, and centered white-bordered "Show all" link to `/store`. |
| **Store (`/store`)** | `bg-bg` | Left `bg-surface` (`#351183`) filter panel (Platform filter list + Min/Max EUR `bg-surface-input` inputs + Clear filters button). Right column: result count + search query pill + Sort `<Select>` (sharp white border), `ProductCard` grid, and sharp-button pagination bar. Sold-out products appear last with dimmed image + "Sold out" label. |
| **Product (`/products/:slug`)** | `bg-bg` | Breadcrumb (`Store / Platform / Product`). Top split: left portrait cover (`aspect-[3/4]`, styled `onError` fallback), middle title + platform/category/digital-key metadata grid (`text-region` + `text-muted`), right elevated `bg-surface-elevated` (`#5825CC`) Buy Box showing cheapest offer `PriceTag` + full-width `accent` "Add to cart" button. Below: stacked `bg-bg-alt` (`#311178`) `OfferRow` list sorted by price, followed by `bg-bg-alt` description panel. |
| **Cart (`/cart`)** | `bg-bg` | Optional compact 3-step indicator (`1 Cart` active in `bg-mint text-accent-foreground`, `2 Payment`, `3 Keys`). Left `bg-surface` card list of items (cover thumb, seller, title, platform/region, price, trash/remove icon; `warning`/`danger` inline banner when `problem` exists; graceful placeholder when `problem === "not_found"`). Right `bg-surface` summary with count, server total, and full-width `accent` "Proceed to checkout" button. |
| **Checkout (`/checkout`)** | `bg-bg` | Step `2 Payment` active in `bg-mint`. Left `bg-surface` panel clearly badged **"Simulated payment"** with dark inputs (`bg-surface-input`), inline helper showing test cards (`4242...` success / `4000...` decline). Right `bg-surface` order summary + `accent` "Pay €XX.XX" button (`bg-accent-disabled` while submitting). `402` renders an inline `danger` alert; `409` flags affected items with link back to `/cart`. |
| **Login & Register (`/login`, `/register`)** | `bg-surface-card` (`#1F0A4D`) | Mirrors `login_page.png`: full-bleed deep indigo canvas; on desktop 2-col split with large bold white greeting on left and elevated `bg-bg` (`#4618AC`) form card (`max-w-md p-6 md:p-8`) on right. Inputs use `bg-surface-input-alt` (`#3D1596`) with `border-border` and `focus:border-border-strong`; full-width `accent` submit CTA; `text-accent` switch link. |
| **Orders (`/orders`, `/orders/:id`)** | `bg-bg` | `/orders`: stacked `bg-bg-alt` / `bg-surface` rows with order `#ID`, date, item count, total (`tabular-nums`), and `StatusBadge`. `/orders/:id`: summary header + `StatusBadge`; for `paid` orders each item renders a `KeyBox`; for `failed` orders show a clear `danger`-tinted "Payment failed — no keys issued" notice with link back to `/store`. |

---

## 6. Shared Components (`src/components/`)

Every component below lives in `src/components/` and uses only tokens from §2:

| Component | Visual Anatomy & Behavior |
|---|---|
| `Header` | Sticky (`sticky top-0 z-40`). Top row (`bg-bg`): custom brand logo, wide sharp search input (`border border-border-strong bg-transparent text-text placeholder:text-text-placeholder`, search icon left, submits to `/store?q=`), cart icon with `bg-danger text-text rounded-full` count badge (hidden when `0`), and Login/Register or User dropdown (Orders, Logout). Sub-bar (`bg-bg-alt`, `hidden md:flex`): quick links to `/store` and platform presets. |
| `Footer` | `bg-footer` (`#150733`), `text-text-subtle`, compact link columns (Store, Platforms, Account/Orders) + copyright/disclaimer line ("Demo marketplace — not affiliated with Eneba"). |
| `ProductCard` | Whole card links to `/products/:slug`. Outer shell: `bg-surface-card border border-border-card rounded-none flex flex-col overflow-hidden transition hover:brightness-110`. Top: `aspect-[3/4]` cover image with styled dark-purple `onError` fallback + translucent bottom overlay bar (`bg-footer/80 backdrop-blur-sm text-xs font-medium text-text`) showing platform icon & name. Body (`p-3 flex flex-1 flex-col gap-1.5`): 2-line clamped white title, uppercase `text-region` sub-label (`GLOBAL` / platform), and bottom-aligned `PriceTag` (or muted `Sold out` badge if unavailable). |
| `ProductCarousel` | Section wrapper (`bg-bg` or `bg-bg-alt`) with `H2` title from API, horizontal scroll row of `ProductCard` with desktop prev/next outline buttons, and centered `Button variant="outline"` ("Show all") linking to `/store`. |
| `BannerBlock` | Full-width hero banner with cover image (and `onError` rich purple gradient fallback), dark left-to-right gradient scrim (`from-footer/85 via-footer/45 to-transparent`) for guaranteed text contrast, bold white title, subtitle, and `Button variant="primary"` CTA linking to `/products/:slug` or `/store`. |
| `PriceTag` | Reusable price display accepting `{ priceCents, listPriceCents?, currency?, size?: "sm" \| "md" \| "lg", prefix?: string }`. When discounted (`listPriceCents > priceCents`), renders top meta row: optional `From` + `line-through text-text-muted` + `text-discount font-bold` (`-NN%`). Below: bold white `tabular-nums` current price. |
| `OfferRow` | `bg-bg-alt` (`#311178`) full-width horizontal row (`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-transparent hover:border-border transition`). Left: seller avatar/initial badge + seller name + region tag (`text-region`). Right: `PriceTag` + `Button` (`variant="outline"` on secondary rows, `variant="primary"` on featured/best offer; shows `"In cart"` state when already in cart, or disabled `"Sold out"` state when `available_keys === 0`). |
| `Button` | Sharp (`rounded-none`), `font-bold`, `h-10 px-5`, `transition-colors`, `focus-visible:outline-2 focus-visible:outline-border-strong`. Variants: **`primary`** (`bg-accent text-accent-foreground hover:bg-accent-hover disabled:bg-accent-disabled disabled:text-accent-foreground/70`), **`outline`** (`bg-transparent border border-border-strong text-text hover:bg-text/10`), **`secondary`** (`bg-surface text-text border border-border hover:bg-surface-hover`), **`ghost`** (`bg-transparent text-text-subtle hover:bg-text/10 hover:text-text`), **`danger`** (`bg-danger/15 border border-danger text-danger hover:bg-danger/25`). |
| `StatusBadge` | Compact `rounded-sm px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide border`. `paid`: `bg-success/15 text-success border-success/40`. `failed`: `bg-danger/15 text-danger border-danger/40`. |
| `KeyBox` | `bg-surface-card border border-border-card/60 p-3 flex items-center justify-between gap-3`. Displays monospace key (`select-all`) + compact `Button variant="outline"` "Copy" that switches to `text-success` "Copied!" for 2s. |
| `LoadingState` | Purple-tinted shimmer skeletons (`bg-surface-hover/50 animate-pulse rounded-none`) matching the exact shape of `ProductCard` grids, `OfferRow` lists, or detail panels. Never use grey/white skeletons. |
| `ErrorState` | `bg-surface border border-danger/50 p-6 text-center space-y-3` with clear message and `Button variant="outline"` "Try again" callback. |
| `EmptyState` | `bg-surface border border-border p-8 text-center space-y-3` with muted icon, helpful copy, and optional `Button variant="primary"` or `"outline"` CTA (e.g., "Browse store", "Clear filters"). |

---

## 7. Visual Reference Map (`/Screenshots`)

Use these captures in `/Screenshots` to double-check visual proportions, contrast, and spacing:

| Screenshot | Reference For | Out-of-Scope Elements to Ignore |
|---|---|---|
| `Header.png` | 2-tier `#4618AC` / `#311178` header, white-bordered search input, utility alignment | Language/currency switcher, wishlist heart, promo button |
| `Search_results.png` | Focused search bar contrast & dark backdrop dimming | Recent/popular search suggestions dropdown |
| `Categories_Sidedrawer.png` | Mobile navigation / filter drawer styling (`#4618AC` panel + dark scrim) | Multi-level Eneba category tree |
| `Home_page.png` | Hero banner prominence, contrast, and placement under sticky header | Multi-tile third-party ad strips, icon category strip |
| `Home_page_carousel.png` | **Canonical `ProductCard` anatomy** (`#1F0A4D` card, `#63E3C2` 1px border, platform overlay bar, `#23C299` region, `#84E916` `-NN%` discount), alternating `#4618AC`/`#311178` bands, centered white-bordered "Show all" CTA | Cashback pills ("GRĮŽTA") & cashback text lines |
| `Product_detail_page_TOP.png` | 3-zone top layout, breadcrumbs, cover ratio, metadata grid, elevated `#5825CC` Buy Box, `#FAD318` primary CTA | Trustpilot, Scamadviser, PayPal/bank logos, wishlist counter, cashback |
| `Product_detail_page_MIDDLE.png` | Stacked `#311178` `OfferRow` spacing, right-aligned `PriceTag` + white-bordered CTA | Seller rating stars, cashback lines |
| `Product_detail_page_BOTTOM.png` | `#311178` description container typography & subtle tab styling | System requirements table, review stars |
| `Shopping_cart_page.png` | 2-col Cart layout, `#351183` panels, `#2F0F73` inset inputs, stepper bar, yellow checkout CTA | Quantity `+/-` buttons, donation toggle, discount code box, wishlist heart |
| `Shopping_cart_Widget.png` | Elevated `#5825CC` popover styling & red cart count badge | Optional mini-cart widget (full `/cart` page is primary) |
| `Payment_page.png` | Checkout stepper (`2 Payment` active in `#63E3C2`), `#351183` summary, `#98724E` disabled CTA state | Real bank/wallet payment logos |
| `login_page.png` | Full-screen `#1F0A4D` auth backdrop, `#4618AC` form card, `#3D1596` inputs, yellow submit CTA | Social login buttons (Google/Facebook/Apple/Steam) |
| `Footer.png` | `#150733` midnight-violet footer color & link contrast | Payment logos bar, newsletter form, Trustpilot widget |
