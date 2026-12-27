# Intern Assignment 2027 — Technology Overview & Initial Architecture Discussion

- **Source:** ChatGPT conversation
- **Exported:** 2026-12-27
- **Scope:** Conversation up to the request to export this discussion
- **Format reference:** User-provided Antigravity conversation export (`Improve Style Guide Design Guidelines`)

---

## User

I have a task that i need to complete. Now i would like us to do an overview and decide on technologies to use, etc.

What i think i would like to use:

1. Front: Typepscript
2. GOLANG, as i know it is similar to python. But might chose otherwise if it would be much easier for AI Agent to do it in PHP (lavarel i guess).
3. for DB supabase, or is there a better choice here? (as supabase turns off free tier after not using it for some time)
4. definetly not sure how to simulate payment process. Any suggestions?

### TASK

**Intern Assignment 2027**

You have to complete this homework assignment within 7 days after getting the assignment. Please reply to the registration email with your results as described below.

**Requirements of the assignment**

- Shortcuts are allowed, specs are intentionally vague and open for interpretation - you decide the scope and you will have to justify it.
- Please implement a marketplace web application in Eneba's style that matches eneba.com website, with the following parts:
  - **Store:** A catalog where visitors can browse every product in the marketplace. They can narrow the list with filters (for example platform, region or price), change the order, and search by name.
  - **Homepage:** The landing page is assembled from several different blocks, such as a banner, best sellers or deals. Each block gets its content from its own backend service or database, so the frontend only displays what it receives and nothing is hardcoded there.
  - **Search:** Visitors can search for products by name from anywhere in the app and see the matching results. Search should cope with typos and partial names where it can.
  - **Product page:** The page for a single product, showing its details and the offers from several sellers, so a buyer can compare and choose.
  - **Checkout:** A buyer can put products in a cart, pay, and receive the digital key they bought. Payment can be simulated or use a payment provider's test mode. No real money is involved.
  - **Authentication:** Visitors can create an account and sign in. Some parts of the app, such as checkout and order history, are only for signed-in users.
  - **Eneba styling:** The app should look and feel like Eneba. Colors, typography, spacing and components follow the design reference.

**Technical requirements**

- React for frontend (TypeScript preferred).
- Backend in PHP (or Go), REST or GraphQL.
- Any database; decide on the data you need yourself.
- Architecture, data model and scope are yours to decide. A few features done extensively beat many fitting minimal requirements.

**Deliverables (no evaluation without the following)**

- GitHub link(s) to the project.
- Public URL where the app is deployed on a free-tier service (for example Render or Vercel).
- Agent chat history (full, both prompts and responses) in a md file or a link to AI chat.

---

## Assistant

I would approach this assignment strategically. You have **7 days**, and the goal shouldn't be to build a complete Eneba clone. It should be to build a smaller, polished marketplace that demonstrates good architecture, sensible technology choices, and a few features implemented properly.

There are some important architectural decisions to make before writing code.

My initial recommendation:

### Recommended technology stack

| Component | Recommendation |
|---|---|
| Frontend | React + TypeScript |
| Build tool | Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| Server state | TanStack Query |
| Client state | Zustand |
| Backend | Go |
| REST framework | Gin |
| Database | PostgreSQL |
| Database hosting | Neon |
| Database access | pgx |
| Authentication | JWT + bcrypt |
| Search | PostgreSQL + pg_trgm |
| Payment | Simulated payment provider |
| Frontend hosting | Vercel |
| Backend hosting | Render |
| Version control | GitHub |

I would not introduce microservices, Docker orchestration, Redis, message queues, or AI features. They would consume time without meaningfully improving the assignment.

### 1. Frontend: React + TypeScript

This is straightforward. The assignment explicitly prefers React with TypeScript.

Suggested frontend stack:

| Technology | Purpose |
|---|---|
| React | UI |
| TypeScript | Type safety |
| Vite | Development/build |
| Tailwind CSS | Styling |
| React Router | Routing |
| TanStack Query | API requests and caching |
| Zustand | Cart state |

Don't put the entire application state in Zustand.

- Product data, search results and offers → TanStack Query.
- Cart state → Zustand.
- Authentication state → authentication context or a small Zustand store.
- Temporary UI state → component state.

This keeps responsibilities separated.

### 2. Backend: Go vs PHP Laravel

The assignment explicitly allows either PHP or Go. Both are valid, but they offer different advantages.

| Criteria | Go + Gin | PHP + Laravel |
|---|---|---|
| Learning curve | Moderate | Moderate |
| CRUD development | More manual | Very convenient |
| Authentication | Build/integrate yourself | Built-in ecosystem |
| Database integration | Good | Excellent |
| REST API development | Good | Excellent |
| Project structure | Explicit, flexible | Convention-driven |
| AI coding assistance | Good | Very good |
| Deployment | Compiled binary | PHP runtime required |

#### Is Go similar to Python?

Not particularly.

Both can have relatively straightforward syntax, but Go is:

- Statically typed.
- Compiled.
- More explicit about error handling.
- More structured around interfaces and types.
- Designed with concurrency as a core feature.

If you know Python, you'll understand many programming concepts, but Go will still require some adjustment.

#### Recommendation: Go + Gin

I would choose Go for this assignment.

Reasons:

1. Go is explicitly accepted by the employer.
2. It demonstrates that you can work with a statically typed backend language.
3. Gin makes REST API development relatively straightforward.
4. You avoid introducing PHP/Laravel just because an AI agent might generate code faster.
5. You can explain the architecture and implementation decisions during an interview.

Suggested backend libraries:

| Library | Purpose |
|---|---|
| Gin | HTTP routing |
| pgx | PostgreSQL driver |
| GORM | Optional ORM |
| golang-jwt | JWT authentication |
| bcrypt | Password hashing |
| godotenv | Local environment variables |

One thing to avoid is adding too many abstractions. Gin + pgx + straightforward service/repository separation is enough.

**When would I choose Laravel instead?**

If the priority were purely completing the maximum amount of functionality in seven days, and PHP were already familiar, Laravel would be a very reasonable choice.

But I wouldn't switch to Laravel solely because an AI agent might perform significantly better with it.

### 3. Database: Supabase vs Neon vs alternatives

Supabase's free projects can be paused after a period of inactivity. That isn't ideal when you need to submit a public URL that an employer might visit several days or weeks later.

The recommendation is **Neon PostgreSQL**.

Neon's free tier was described in the discussion as including:

- 100 projects.
- 1 GB PostgreSQL storage per project.
- 100 compute-hours per project monthly.
- Automatic scale-to-zero after five minutes of inactivity.
- No inactivity-based project pausing.

The important distinction:

- Supabase can pause an inactive project.
- Neon suspends the database compute, but retains the project and its data.

When somebody visits the application, the database wakes up automatically. There can be a small initial delay.

#### Why PostgreSQL?

The marketplace is naturally relational:

- One product can have multiple sellers.
- One seller can have multiple offers.
- One offer can have multiple digital keys.
- One user can have multiple orders.
- One order can contain multiple products.

PostgreSQL handles this naturally.

PostgreSQL's `pg_trgm` extension can also support typo-tolerant search without introducing Elasticsearch or another search service.

For example:

- `Cyberpunk 2077`
- `Cyberpunk`
- `Cyberpnuk 2077`

These should return relevant results.

The suggested approach is to combine trigram similarity with ordinary partial matching.

Supabase is still a good option, especially if its authentication and storage services are needed. However, if the application has its own Go backend and authentication, most of Supabase's extra features aren't necessary.

**Database decision: Neon PostgreSQL, accessed exclusively through the Go backend.** No Supabase client in the frontend.

### 4. Payment simulation

The assignment explicitly allows simulated payment or a payment provider's test mode. No real money is involved.

There are two reasonable approaches.

#### Option A: Simulated payment provider

**Recommended for a seven-day assignment.**

Build a small mock payment service in the backend.

Checkout flow:

1. **Shopping cart:** User reviews products and selected offers.
2. **Create order:** Backend calculates the actual total and reserves available stock.
3. **Simulated payment:** Mock payment provider returns success or failure.
4. **Successful purchase:** Order is marked paid, a digital key is allocated, and the key becomes visible to the buyer.

Implement two possible outcomes:

- Successful payment.
- Failed payment.

This demonstrates payment processing without needing a real payment gateway.

Important: the backend must control the payment result, order total and digital key allocation. Never trust a price or payment-success flag supplied by the frontend.

#### Option B: Stripe test mode

Stripe offers test mode, test payment methods and test transactions.

This would provide a realistic test checkout experience without real charges, but introduces:

- Stripe account configuration.
- API keys.
- Checkout session creation.
- Redirect handling.
- Webhook handling.
- More deployment configuration.

It shouldn't be a priority unless the rest of the application is already complete.

**Payment decision: Option A.** Structure the backend so that a real Stripe integration could replace the mock provider later without rewriting the checkout system.

### 5. Application architecture

Use a **modular monolith**, not microservices.

The assignment says homepage blocks should get their content from their own backend service or database. That does not mean a separate server must be deployed for every homepage block.

Use one Go backend with separate services and endpoints.

Proposed architecture:

```text
React + TypeScript
  |
  | REST API / JSON
  |
Go + Gin Backend
  ├── Auth service
  ├── Product service
  ├── Search service
  ├── Homepage service
  ├── Offer service
  ├── Order service
  ├── Payment service
  └── Inventory service
  |
  |
Neon PostgreSQL
  ├── Users
  ├── Products
  ├── Sellers
  ├── Offers
  └── Orders / Keys
```

#### Homepage implementation

Implement separate endpoints:

```http
GET /api/home/banner
GET /api/home/best-sellers
GET /api/home/deals
GET /api/home/categories
```

Each endpoint gets its content through its own backend service and database query.

The frontend simply renders the returned data. Homepage content should not be hardcoded in the frontend.

#### Suggested database structure

| Table | Purpose |
|---|---|
| users | Registered users |
| products | Product information |
| categories | Product categories |
| platforms | Steam, Xbox, PlayStation, etc. |
| regions | Global, Europe, US, etc. |
| sellers | Marketplace sellers |
| offers | Seller-specific product offers |
| digital_keys | Available keys for offers |
| orders | Customer orders |
| order_items | Products purchased in each order |
| homepage_sections | Homepage block configuration/content |

Important relationships:

- `products` → multiple `offers`.
- `sellers` → multiple `offers`.
- `offers` → multiple `digital_keys`.
- `users` → multiple `orders`.
- `orders` → multiple `order_items`.

Pay particular attention to **digital key inventory**.

A product isn't the same thing as an offer, and an offer isn't the same thing as a digital key.

For example:

- Cyberpunk 2077 = product.
- Steam Global, Seller A, €19.99 = offer.
- `AAAAA-BBBBB-CCCCC` = digital key.

This separation makes the marketplace more realistic.

### 6. Features and implementation priorities

The assignment intentionally allows scope decisions. Avoid trying to implement every possible feature at maximum depth.

| Feature | Implementation depth | Priority |
|---|---|---|
| Homepage | Dynamic sections from backend | High |
| Store | Pagination, filters, sorting | High |
| Search | Partial + typo-tolerant | High |
| Product page | Details + multiple seller offers | High |
| Authentication | Registration + login | High |
| Cart | Add/remove/change quantities | High |
| Checkout | Simulated payment | High |
| Digital key delivery | Actual key allocation | Very high |
| Order history | View purchased products and keys | High |
| Admin dashboard | Manage products/offers/keys | Low |
| Seller registration | Multiple seller accounts | Low |
| Reviews and ratings | Functional reviews | Low |
| Wishlist | Save products | Low |

A working checkout that genuinely allocates a unique digital key is more valuable than a beautiful checkout page that doesn't actually purchase anything.

#### Search

A simple SQL query using:

```sql
WHERE name ILIKE '%cyberpunk%'
```

handles partial names, but not necessarily typos.

PostgreSQL's `pg_trgm` extension provides a relatively simple way to improve this.

Combine:

- Exact matches.
- Partial matches.
- Trigram similarity.
- Relevance-based ordering.

No external search engine is required.

### 7. Deployment decisions

Suggested deployment:

| Component | Platform |
|---|---|
| React frontend | Vercel |
| Go backend | Render |
| PostgreSQL | Neon |
| Source control | GitHub |

One caveat: Render's free backend instances spin down after 15 minutes without traffic. They can take around a minute to start again. This is acceptable for an assignment, but should be considered when evaluating application performance.

Render's free PostgreSQL database was not recommended because it expires after 30 days.

Neon avoids that particular problem.

### 8. Seven-day implementation plan

Aim to have the complete functional application by the end of Day 5. Days 6–7 should be reserved for integration, deployment and fixing issues.

#### Day 1 — Architecture and foundation

- Finalize requirements and scope.
- Create GitHub repositories.
- Initialize React and Go projects.
- Set up Neon and database migrations.
- Define database schema.
- Create API structure.

#### Day 2 — Backend core

- Authentication.
- Product CRUD/read endpoints.
- Categories, platforms and regions.
- Seller offers.
- Seed realistic sample data.

#### Day 3 — Frontend foundation

- Eneba-inspired design system.
- Header, navigation and footer.
- Homepage.
- Store catalog.
- Product cards and reusable components.

#### Day 4 — Search and product pages

- Global search.
- Typo-tolerant matching.
- Filtering and sorting.
- Product details.
- Seller offer comparison.

#### Day 5 — Checkout and orders

- Cart.
- Simulated payment.
- Order creation.
- Digital key allocation.
- Order history.

#### Day 6 — Integration and deployment

- Connect all frontend/backend functionality.
- Test authentication and purchasing.
- Deploy frontend and backend.
- Configure production environment variables.
- Fix deployment problems.

#### Day 7 — Polish and submission

- Responsive design.
- Error handling.
- Final testing.
- README and architecture documentation.
- Prepare AI chat history.
- Verify public URL and GitHub repositories.

### 9. GitHub structure and AI agent workflow

Use **one monorepo** instead of separate frontend/backend repositories.

Suggested structure:

```text
eneba-marketplace/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── cmd/
│   ├── internal/
│   │   ├── auth/
│   │   ├── products/
│   │   ├── search/
│   │   ├── offers/
│   │   ├── orders/
│   │   ├── payments/
│   │   └── homepage/
│   ├── migrations/
│   └── go.mod
│
├── docs/
│   ├── ARCHITECTURE.md
│   ├── DATABASE.md
│   └── API.md
│
├── AI_CHAT_HISTORY.md
├── README.md
└── .gitignore
```

#### AI chat history requirement

Maintain `AI_CHAT_HISTORY.md` from the very beginning.

Include:

- Your prompts.
- Agent responses.
- Important architectural discussions.
- Code generation and debugging conversations.
- Decisions made and why.

Do not just write a summary of what the AI did. The assignment explicitly requests full history.

Also, don't accidentally commit `.env` files, API keys or database credentials.

#### AI agent workflow

Establish a few rules:

1. Architecture and planning before implementation.
2. Agent must follow the agreed technology stack.
3. Implement one feature at a time.
4. Review generated code before accepting it.
5. Test backend endpoints independently.
6. Don't let the agent unnecessarily refactor unrelated code.
7. Commit working milestones to Git.

Ask the agent to maintain an `IMPLEMENTATION_STATUS.md` so work can resume without repeatedly analyzing the entire project.

### 10. Final technology decisions

| Component | Decision |
|---|---|
| Frontend | React + TypeScript |
| Build tool | Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| Server state | TanStack Query |
| Client state | Zustand |
| Backend | Go |
| REST framework | Gin |
| Database | PostgreSQL |
| Database hosting | Neon |
| Database access | pgx |
| Authentication | JWT + bcrypt |
| Search | PostgreSQL + pg_trgm |
| Payment | Simulated payment provider |
| Frontend hosting | Vercel |
| Backend hosting | Render |
| Version control | GitHub |

I wouldn't change these choices unless a concrete problem is discovered during implementation.

### 11. Decisions to settle before coding

There are a few things that will influence the architecture and scope.

**1. Backend language**

The recommendation is Go + Gin. Are you comfortable committing to Go, even though it will involve learning some new concepts?

**2. Payment**

Choose the simulated payment provider. It can be realistic enough to demonstrate order processing and digital key delivery without Stripe's additional complexity.

**3. Authentication**

Implement authentication in Go rather than use Supabase Auth. This gives you a complete backend authentication implementation to demonstrate.

**4. Marketplace data**

Use seeded, realistic sample data rather than depend on external APIs or scrape Eneba. Suggested initial dataset:

- 30–50 products.
- 3–5 sellers.
- Multiple offers per popular product.
- Different platforms and regions.
- A selection of available digital keys.

This is enough to demonstrate filtering, sorting, search and seller comparison.

**5. Visual design**

Use Eneba as a design reference, not attempt a pixel-perfect copy. Reproduce its visual language, dark theme, product cards, navigation, spacing, offer comparisons and general shopping experience.

---

**Overall opinion:** Go + React + PostgreSQL + Neon is a solid choice. The biggest risk isn't the technology stack; it's trying to implement too much in seven days.

Prioritize a coherent end-to-end purchase flow, good search, a genuinely dynamic homepage and polished UI. Those will give you much more to discuss in an interview than ten unfinished features.

Once the decisions are agreed, create a proper `PROJECT_PLAN.md` containing the scope, architecture, database schema, API endpoints, implementation milestones and acceptance criteria. That should become the source of truth for whichever AI coding agent is used.

---

## Export notes

- This export includes the user-provided assignment and the assistant's technology/architecture overview from this conversation.
- The separate uploaded reference Markdown file was used as a formatting reference; its unrelated conversation content is not included.
- Web citations from the original response have not been reproduced as active citation objects in this standalone Markdown export.
