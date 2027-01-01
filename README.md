# AIS-001 | Premium Restaurant Website & Online Food Ordering System

A production-minded restaurant ordering backend and infrastructure project for **Ace Intelligence Systems**.

> **Current milestone:** Backend API, PostgreSQL schema, seed data, Docker infrastructure, tests, CI, customer storefront, and JWT-protected admin dashboard (`frontend/`) are implemented and integrated. Visual polish against `design-reference/home.png` is deferred to the final visual review pass.

---

## 1. Project Overview

AIS-001 is a reusable single-restaurant ordering platform. This repository currently contains:

- A complete REST API under `/api/v1/`.
- A PostgreSQL relational database managed with Prisma migrations.
- Gujarati restaurant demo menu data (6 categories, 22 items, variants, add-ons).
- Guest carts, server-side price calculation, order placement and secure order tracking.
- Sandbox-only payment workflows (no real payment gateway).
- JWT-protected admin APIs for menu, orders, payments, settings and analytics.
- Docker Compose infrastructure with persistent PostgreSQL storage.
- Automated tests, linting, type checking, production build and GitHub Actions.
- Swagger/OpenAPI documentation.

Demo menu prices are fictional INR values and must be treated as demo data only.

---

## 2. Technology Stack

| Area | Choice |
| --- | --- |
| Runtime | Node.js 22+ |
| Language | TypeScript 5.9 |
| HTTP framework | Express 5 |
| Database | PostgreSQL 16 |
| ORM / migrations | Prisma 6 |
| Validation | Zod 4 |
| Authentication | JWT (`jsonwebtoken`) + bcryptjs password hashing |
| Security middleware | Helmet, CORS |
| API docs | OpenAPI 3 + Swagger UI (`swagger-ui-express`) |
| Tests | Vitest + Supertest |
| Quality gates | ESLint, `tsc --noEmit`, custom 150-line checker |
| Infrastructure | Docker, Docker Compose, GitHub Actions |
| Frontend | React 19 + Vite 8 + React Router 7 (`frontend/`) |

The stack was chosen for a small, maintainable, well-documented REST service that a frontend team can integrate against without needing to understand Prisma internals.

---

## 3. Architecture

```text
AIS-001/
├── backend/
│   ├── prisma/
│   │   ├── schema/               # Multi-file Prisma schema
│   │   │   ├── schema.prisma     # datasource + generator
│   │   │   ├── enums.prisma
│   │   │   ├── admin.prisma
│   │   │   ├── menu.prisma
│   │   │   ├── cart.prisma
│   │   │   ├── orders.prisma
│   │   │   ├── settings.prisma
│   │   │   └── migrations/
│   │   ├── seed/                 # Idempotent seed modules
│   │   └── seed.ts
│   ├── scripts/check-lines.mjs
│   ├── src/
│   │   ├── config/env.ts         # Environment validation
│   │   ├── db/prisma.ts          # Prisma client singleton
│   │   ├── docs/openapi.json     # OpenAPI 3 document
│   │   ├── lib/                  # Errors, money, JWT, password, tokens
│   │   ├── middleware/           # Auth, validation, error handling
│   │   ├── modules/
│   │   │   ├── admin/            # Admin router composition
│   │   │   ├── admin-auth/
│   │   │   ├── admin-menu/
│   │   │   ├── admin-orders/
│   │   │   ├── analytics/
│   │   │   ├── cart/
│   │   │   ├── health/
│   │   │   ├── menu/
│   │   │   ├── orders/
│   │   │   ├── payments/
│   │   │   ├── pricing/
│   │   │   └── settings/
│   │   ├── app.ts                # Express app factory
│   │   ├── routes.ts             # Versioned route composition
│   │   └── server.ts             # Entry point + graceful shutdown
│   ├── tests/                    # Vitest + Supertest suites
│   ├── Dockerfile
│   └── package.json
├── docker/initdb/                # Creates the test database on first volume init
├── docker-compose.yml
├── .env.example
├── .github/workflows/ci.yml
└── README.md
```

### Request flow

```text
HTTP request
  -> helmet / CORS / JSON body parser
  -> /api/v1 router
  -> module router
  -> validation middleware (Zod)
  -> controller (asyncHandler)
  -> service (Prisma / pricing / token logic)
  -> serialized success response
  -> centralized error handler on failure
```

### Response format

```json
{ "success": true, "data": { }, "meta": { } }
```

```json
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "Invalid request input", "details": [] } }
```

### API versioning

All application endpoints are mounted at `/api/v1/`. Breaking changes should be introduced under a new version prefix.

### Security model

- Admin passwords are hashed with bcrypt; hashes are never returned by any endpoint.
- Admin APIs require `Authorization: Bearer <JWT>` and re-check the account on each request.
- `SUPER_ADMIN` is required for destructive menu deletes; `ADMIN` accounts receive `403`.
- All monetary totals are recalculated from database prices; client prices are ignored.
- Orders are trackable only with a 32-byte random tracking token, never by order id or reference.
- Inputs are validated with Zod; unknown request fields are stripped.
- Secrets live in environment variables and `.env` files are git-ignored.

---

## 4. Docker Quick Start

### Prerequisites

- Docker Desktop / Docker Engine
- Docker Compose v2+

### Start the stack

```bash
# From the repository root
cp .env.example .env
# Edit .env and set a long random JWT_SECRET

docker compose up -d --build
docker compose exec backend npm run db:seed
```

The `migrate` service applies Prisma migrations before the API starts. The API starts on `http://localhost:4000`.

Verify:

```bash
curl http://localhost:4000/api/v1/health
curl http://localhost:4000/api/v1/menu/categories
```

- Swagger UI: `http://localhost:4000/api/docs`
- Raw OpenAPI: `http://localhost:4000/api/openapi.json`

PostgreSQL is exposed on `localhost:5432` and persists in the named volume `ais001_pgdata`, so data survives container restarts and recreation.

### Useful Compose commands

```bash
docker compose ps
docker compose logs -f backend
docker compose exec backend npm run db:seed
docker compose exec db psql -U ais_user -d ais_restaurant
docker compose down            # keeps the database volume
docker compose down -v         # deletes the database volume (destructive)
```

The database init script `docker/initdb/01-test-db.sql` creates `ais_restaurant_test` when the volume is first initialized. For an existing volume, create it manually:

```bash
docker compose exec db psql -U ais_user -d postgres -c "CREATE DATABASE ais_restaurant_test;"
```

---

## 5. Local Backend Development

```bash
# Start only PostgreSQL
docker compose up -d db

cd backend
npm ci
cp .env.example .env
# Set DATABASE_URL and JWT_SECRET in backend/.env

npx prisma generate
npx prisma migrate deploy
npm run db:seed
npm run dev
```

The API runs on `http://localhost:4000`.

### Database migrations and seed

```bash
cd backend
npm run prisma:generate     # regenerate Prisma Client
npm run migrate:dev         # create/apply a migration in development
npm run migrate:deploy      # apply committed migrations (CI/production)
npm run db:seed             # idempotent demo admin/settings/menu seed
npm run db:reset            # destructive: reset and reseed the database
```

Seed data is database-driven and idempotent. Re-running the seed refreshes demo menu records without duplicating them.

---

## 6. Environment Variables

### Backend (`backend/.env`)

| Variable | Required | Description |
| --- | --- | --- |
| `NODE_ENV` | No | `development`, `test`, or `production` (default `development`) |
| `PORT` | No | API port (default `4000`) |
| `DATABASE_URL` | Yes | PostgreSQL connection string (pooled Neon URL in production) |
| `DIRECT_URL` | Yes | Direct/unpooled PostgreSQL URL for Prisma Migrate (Neon unpooled URL in production; same local database in development) |
| `JWT_SECRET` | Yes | At least 16 characters in development/test; at least 32 random characters in production |
| `JWT_EXPIRES_IN` | No | JWT lifetime (default `12h`) |
| `BCRYPT_ROUNDS` | No | Password hashing cost (default `10`) |
| `CORS_ORIGIN` | No | Comma-separated allowed origins, or `*` |
| `SEED_ADMIN_NAME` | No | Seed admin display name |
| `SEED_ADMIN_EMAIL` | No | Seed admin email |
| `SEED_ADMIN_PASSWORD` | No | Seed admin password (demo default `ChangeMe123!`) |
| `TEST_DATABASE_URL` | No | Overrides the test database URL |

### Compose (repository root `.env`)

| Variable | Description |
| --- | --- |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` | PostgreSQL credentials/database |
| `POSTGRES_PORT` | Host port for PostgreSQL (default `5432`) |
| `API_PORT` | Host port for the API (default `4000`) |
| `JWT_SECRET` | API JWT secret |
| `CORS_ORIGIN` | Allowed frontend origin |
| `SEED_ADMIN_*` | Seed admin values |

Never commit real `.env` files, passwords, tokens or credentials. Only `.env.example` files are committed.

---

## 7. Database Schema

PostgreSQL tables and relationships:

| Table | Purpose | Key relationships |
| --- | --- | --- |
| `AdminUser` | Admin accounts, roles and password hashes | — |
| `MenuCategory` | Menu categories | Has many `MenuItem` |
| `MenuItem` | Menu products and base prices | Belongs to category; has variants, add-on links, cart items, order items |
| `ItemVariant` | Sizes/options with price deltas | Belongs to `MenuItem` |
| `AddOn` | Reusable add-ons | Linked through `MenuItemAddOn`; referenced by cart/order customizations |
| `MenuItemAddOn` | Which add-ons each item offers | Join table (`menuItemId`, `addOnId`) |
| `Cart` | Guest cart identified by opaque token | Has many `CartItem` |
| `CartItem` | Cart line with quantity/instructions | References item/variant; has `CartItemAddOn` |
| `CartItemAddOn` | Selected add-ons in a cart line | Join table |
| `Order` | Placed order, totals, reference and tracking token | Has order items, payments, status history |
| `OrderItem` | Immutable order line with name/price snapshots | References item/variant; has customizations |
| `OrderItemAddOn` | Add-on snapshots on an order line | References optional `AddOn` |
| `Payment` | Payment record linked to an order | Belongs to `Order` |
| `OrderStatusHistory` | Status transition audit trail | Belongs to `Order` |
| `RestaurantSetting` | Singleton restaurant configuration | — |

Design notes:

- Primary keys are CUID strings (except the settings singleton `id = 1`).
- Money uses PostgreSQL `decimal(10,2)` and Prisma `Decimal`; API serializers return numbers.
- `createdAt`/`updatedAt` timestamps are maintained on mutable records.
- Indexes cover order status/date/phone, menu category/availability/popularity, payment status and foreign-key lookups.
- Orders keep name and price snapshots so historical orders survive future menu edits.
- Deleting a menu item is restricted from destroying order history (`SetNull`); cart references cascade.

---

## 8. Demo Menu Data

Seeded categories and items (all demo prices in INR):

- **Gujarati Nasta:** Fafda-Jalebi, Khaman, Nylon Khaman, Khandvi
- **Breakfast:** Thepla, Methi Thepla, Poha, Masala Puri
- **Snacks:** Samosa, Kachori, Dabeli, Vada Pav
- **Meals:** Gujarati Thali, Mini Gujarati Thali, Kathiyawadi Thali
- **Drinks:** Chaas, Masala Chaas, Lassi, Tea
- **Sweets:** Shrikhand, Gulab Jamun, Mohanthal

Every item includes a description, demo image path (`/images/menu/<slug>.jpg`), price, category, veg indicator, availability and popular flag. Several items have variants and add-ons. All menu content is stored in PostgreSQL and fully manageable through admin APIs; nothing is hardcoded in application logic.

Images are placeholder paths. The future frontend can serve matching files or admins can update `imageUrl` values.

---

## 9. API Documentation

Interactive Swagger UI: `GET /api/docs`

Raw OpenAPI 3 document: `GET /api/openapi.json` (source: `backend/src/docs/openapi.json`)

### Public endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/v1/health` | API + database health |
| GET | `/api/v1/menu/categories` | Active categories with available item counts |
| GET | `/api/v1/menu/items` | List/search/filter items (`category`, `foodType`, `search`, `popular`, `available`, `page`, `limit`) |
| GET | `/api/v1/menu/items/{idOrSlug}` | Item details with variants and add-ons |
| GET | `/api/v1/menu/items/{idOrSlug}/availability` | Item/variant/add-on availability |
| GET | `/api/v1/menu/popular` | Popular items |
| POST | `/api/v1/cart` | Create a guest cart |
| GET | `/api/v1/cart` | Get cart with recalculated totals (`x-cart-token`, `orderType`) |
| DELETE | `/api/v1/cart` | Clear the cart |
| POST | `/api/v1/cart/items` | Add an item (creates a cart when no token is sent) |
| PATCH | `/api/v1/cart/items/{itemId}` | Update quantity/instructions (quantity `0` removes) |
| DELETE | `/api/v1/cart/items/{itemId}` | Remove a cart line |
| POST | `/api/v1/orders` | Place an order from `items` or a cart token |
| GET | `/api/v1/orders/track/{trackingToken}` | Secure order tracking |
| POST | `/api/v1/payments/sandbox/confirm` | Simulate payment success/failure |
| GET | `/api/v1/payments/sandbox/{paymentId}?trackingToken=...` | Poll sandbox payment |
| GET | `/api/v1/settings` | Public restaurant settings |

### Admin endpoints (JWT required except login)

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/v1/admin/auth/login` | Admin login |
| GET | `/api/v1/admin/auth/me` | Current admin |
| GET/POST | `/api/v1/admin/menu/categories` | List/create categories |
| PATCH/DELETE | `/api/v1/admin/menu/categories/{id}` | Update/delete category (delete: super admin) |
| GET/POST | `/api/v1/admin/menu/items` | List/create items |
| GET/PATCH/DELETE | `/api/v1/admin/menu/items/{id}` | Item detail/update/delete (delete: super admin) |
| PATCH | `/api/v1/admin/menu/items/{id}/availability` | Toggle availability |
| POST | `/api/v1/admin/menu/items/{id}/variants` | Add variant |
| PATCH/DELETE | `/api/v1/admin/menu/variants/{id}` | Update/delete variant (delete: super admin) |
| GET/POST | `/api/v1/admin/menu/add-ons` | List/create add-ons |
| PATCH/DELETE | `/api/v1/admin/menu/add-ons/{id}` | Update/delete add-on (delete: super admin) |
| GET | `/api/v1/admin/orders` | List/filter orders (`status`, `from`, `to`, `search`, paging) |
| GET | `/api/v1/admin/orders/{id}` | Full order detail |
| PATCH | `/api/v1/admin/orders/{id}/status` | Validated status transition |
| POST | `/api/v1/admin/orders/{id}/cancel` | Cancel eligible order |
| PATCH | `/api/v1/admin/orders/payments/{paymentId}` | Update payment status |
| GET | `/api/v1/admin/analytics/overview` | Order/revenue dashboard metrics |
| GET | `/api/v1/admin/analytics/popular-items` | Popular items from real orders |
| GET/PATCH | `/api/v1/admin/settings` | Read/update restaurant settings |

### Example: guest checkout

```bash
# 1. Create a cart
curl -X POST http://localhost:4000/api/v1/cart

# 2. Add an item
curl -X POST http://localhost:4000/api/v1/cart/items \
  -H "Content-Type: application/json" \
  -H "x-cart-token: <cart-token>" \
  -d '{"menuItemId":"<item-id>","quantity":2,"instructions":"Less spicy"}'

# 3. Place the order from the cart
curl -X POST http://localhost:4000/api/v1/orders \
  -H "Content-Type: application/json" \
  -H "x-cart-token: <cart-token>" \
  -d '{"customerName":"Demo Customer","customerPhone":"9876543210","orderType":"PICKUP","paymentMethod":"COD"}'

# 4. Track using the returned trackingToken
curl http://localhost:4000/api/v1/orders/track/<tracking-token>
```

---

## 10. Admin Demo Access

After seeding, the demo administrator is:

- **Email:** `admin@ais001.local` (or `SEED_ADMIN_EMAIL`)
- **Password:** `ChangeMe123!` (or `SEED_ADMIN_PASSWORD`)

Login:

```bash
curl -X POST http://localhost:4000/api/v1/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@ais001.local","password":"ChangeMe123!"}'
```

Use the returned token as `Authorization: Bearer <token>` for admin endpoints. These are demo credentials only; change them before any real deployment.

---

## 11. Cart, Orders and Payments

### Server-side pricing

For every cart read and every order placement:

1. Base price, variant delta and add-on prices are loaded from PostgreSQL.
2. Unit price = base price + variant delta + selected add-ons.
3. Line total = unit price × quantity.
4. Subtotal = sum of line totals.
5. Tax = subtotal × configured `taxPercent`.
6. Delivery fee applies only for `DELIVERY` orders.
7. Grand total = subtotal + tax + delivery fee.

Client-supplied prices, subtotal or total values are ignored.

### Order lifecycle

```text
PLACED -> CONFIRMED -> PREPARING -> READY_FOR_PICKUP -> COMPLETED   (pickup)
PLACED -> CONFIRMED -> PREPARING -> OUT_FOR_DELIVERY -> COMPLETED   (delivery)
PLACED / CONFIRMED / PREPARING -> CANCELLED
```

Invalid transitions (for example `PLACED -> COMPLETED`, or delivery-specific states on pickup orders) return `400`.

### Secure tracking

Creating an order returns a unique `reference` (human-readable) and a `trackingToken` (32 random bytes, base64url). Tracking requires the token. Order ids and references cannot be used to fetch orders, preventing enumeration.

### Payments (sandbox only)

- `COD`: payment record starts as `PENDING`; admins can mark it `PAID` or `FAILED`.
- `SANDBOX_ONLINE`: a pending sandbox payment is created with a provider reference. The client simulates the result with `POST /api/v1/payments/sandbox/confirm` using the order tracking token.
- Successful outcomes set `PAID`; failures set `FAILED` with a reason.
- No real gateway, card processing, webhook or refund integration exists. `REFUNDED` is a manual admin status.

---

## 12. Analytics

All analytics are calculated from live database rows:

- Total, pending, completed and cancelled order counts.
- Recorded revenue = sum of payments with status `PAID`.
- Recent orders (latest 10).
- Popular items aggregated from non-cancelled order items by quantity sold and line revenue.

No hardcoded dashboard arrays exist.

---

## 13. Testing & Quality

```bash
cd backend
npm run lint
npm run typecheck
npm run check:lines
npm test
npm run build
```

Test suites cover:

- Admin login, wrong credentials, missing/invalid tokens.
- Admin RBAC (`ADMIN` blocked from super-admin-only deletes).
- Menu categories, listing, search, filters, popular items, availability.
- Admin menu/category/item/variant/add-on CRUD and validation.
- Cart creation, persistence token, variants, add-ons, updates, removals.
- Server-side totals, pickup vs delivery fees, price-tampering resistance.
- Order creation, validation, unavailable items, cart checkout and clearing.
- Secure tracking (token only) and invalid tracking attempts.
- Sandbox payment success/failure and unauthorized confirmation.
- Admin order filtering, transitions, cancellation and payment status updates.
- Database-driven analytics counts, revenue and popular items.
- Restaurant settings updates and disabled fulfilment types.

Tests run sequentially against a dedicated test database. The test setup applies migrations and re-seeds baseline data, then resets order/cart tables before each test. `TEST_DATABASE_URL` can point at any disposable PostgreSQL database.

### The 150-line rule

Every handwritten source file is limited to 150 lines. Enforcement happens in three places:

1. ESLint `max-lines: 150`.
2. `npm run check:lines` (checks `src`, `tests`, `prisma`, `scripts`).
3. GitHub Actions runs both checks.

---

## 14. GitHub Actions

`.github/workflows/ci.yml` runs on pushes and pull requests to `main`:

- Spins up PostgreSQL 16.
- Installs dependencies with `npm ci`.
- Generates the Prisma client.
- Runs lint, type checking, the 150-line check, the full test suite and a production build.

The workflow does not deploy or push anywhere.

---

## 15. Connecting the Future Frontend

1. Point the frontend at `http://localhost:4000/api/v1` (or the deployed API URL).
2. Set `CORS_ORIGIN` to the frontend origin (for example `http://localhost:5173`).
3. Store the guest cart token from `POST /cart` in `localStorage` and send it as `x-cart-token` on cart and checkout requests.
4. Build the menu from `GET /menu/categories`, `GET /menu/items`, `GET /menu/items/:idOrSlug` and `GET /menu/popular`.
5. Send only item ids, variant ids, add-on ids and quantities; never send prices or totals.
6. Show the returned `subtotal`, `taxAmount`, `deliveryFee` and `total` directly.
7. After order creation, persist the returned `trackingToken` and use `GET /orders/track/:token` for the tracking page.
8. For sandbox online payment, call `POST /payments/sandbox/confirm` with the payment id and tracking token, then poll `GET /payments/sandbox/:paymentId`.
9. For admin UI, call `POST /admin/auth/login`, store the JWT securely and send `Authorization: Bearer <token>` on admin requests.
10. Use Swagger UI at `/api/docs` as the integration contract; the OpenAPI document can generate a typed client.
11. Serve menu images matching the seeded `/images/...` paths, or update image URLs through admin APIs.
12. Use `GET /settings` for branding, contact details, hours, tax, delivery fee and available payment methods.

---

## 16. Engineering Standards

- Handwritten source files stay at or below 150 lines.
- Modular, reusable services with no duplicate pricing or serialization logic.
- Server-side validation and centralized error handling.
- No secrets, password hashes or real payment credentials in the repository.
- Meaningful local Git commits for verified milestones.
- No generated build output or `node_modules` committed.
- Honest documentation of limitations.

---

## 17. Known Limitations

- **No real payment gateway** — payments are simulated only (COD and `SANDBOX_ONLINE`); there is no Razorpay/Stripe, webhook, settlement or automated refund.
- **No refresh tokens or admin login rate limiting** — tokens expire per `JWT_EXPIRES_IN`; production should add rate limiting and token rotation.
- **No admin user management endpoints** — a seeded super admin exists; roles are enforced on destructive operations only.
- **No cart expiry/cleanup job** — abandoned carts remain in the database until manually cleaned.
- **Concurrent price edits during checkout** — availability and prices are validated before the transactional write, but a simultaneous admin price change is not locked; the written order remains internally consistent with the validated snapshot.
- **No email/SMS order notifications**.
- **No image upload/storage service** — seeded image URLs are placeholder paths.
- **Tests reset order/cart data** in the configured test database; do not point tests at a database whose transactional data you need to keep.
- **Seed data is demo-only** and reseeding refreshes demo menu fields.
- Prisma 6 prints a deprecation warning for `package.json` Prisma configuration; the project pins Prisma 6 and remains functional.
- `CORS_ORIGIN`, `JWT_SECRET` and the demo admin password must be configured for production.

---

## 18. Project Status

**Backend & infrastructure:** Implemented and verified.
**Customer frontend & admin dashboard:** Implemented and integrated with the `/api/v1` backend (`frontend/`).
**Visual polish:** Pending final review against `design-reference/home.png`.
**Real payment gateway:** Not integrated (sandbox workflow only).

**Project ID:** AIS-001
**Organization:** Ace Intelligence Systems
**Repository:** AIS-001-Restaurant-Ordering-System

---

Developed with a focus on correctness, security, maintainability and commercial readiness.

**Ace Intelligence Systems**
