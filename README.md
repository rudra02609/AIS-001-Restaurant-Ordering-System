# AANGAN — Restaurant Ordering & POS Management System

**Project ID:** AIS-001  
**Organization:** Ace Intelligence Systems  
**Repository:** [rudra02609/AIS-001-Restaurant-Ordering-System](https://github.com/rudra02609/AIS-001-Restaurant-Ordering-System)

[![CI](https://github.com/rudra02609/AIS-001-Restaurant-Ordering-System/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/rudra02609/AIS-001-Restaurant-Ordering-System/actions/workflows/ci.yml)
[![CodeQL](https://github.com/rudra02609/AIS-001-Restaurant-Ordering-System/actions/workflows/codeql.yml/badge.svg?branch=main)](https://github.com/rudra02609/AIS-001-Restaurant-Ordering-System/actions/workflows/codeql.yml)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-22-5FA04E?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Prisma](https://img.shields.io/badge/Prisma-6.19-2D3748?logo=prisma&logoColor=white)](https://www.prisma.io/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](https://docs.docker.com/compose/)

AANGAN is a full-stack, single-restaurant ordering and point-of-sale management platform built for **Ace Intelligence Systems** (project **AIS-001**). It combines a guest-facing Gujarati restaurant storefront with a JWT-protected admin and POS workspace for table sessions, dine-in approvals, FIFO kitchen queues, combined table billing, menu management, order tracking, and analytics.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Live Demo](#live-demo)
- [Customer Features](#customer-features)
- [Admin Dashboard & POS Features](#admin-dashboard--pos-features)
- [System Workflows](#system-workflows)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Repository Structure](#repository-structure)
- [Local Development Setup](#local-development-setup)
- [Environment Variables](#environment-variables)
- [Database Architecture](#database-architecture)
- [API Documentation](#api-documentation)
- [Testing & Code Quality](#testing--code-quality)
- [Cloud Deployment](#cloud-deployment)
- [Security](#security)
- [Known Limitations & Demo Scope](#known-limitations--demo-scope)
- [Contributors & Acknowledgements](#contributors--acknowledgements)

---

## Project Overview

AANGAN (AIS-001) is a single-restaurant platform that covers the complete guest lifecycle and the restaurant's day-to-day floor operations in one repository:

- **Guest ordering experience:** customers browse a database-driven Gujarati menu, customize dishes with variants and add-ons, manage a guest cart, choose pickup, delivery, or dine-in, select their assigned restaurant table for dine-in, place an order, and track its status.
- **Administrative and POS operations:** staff sign in to a role-aware admin dashboard to manage tables and table sessions, approve or reject customer dine-in orders, work through a FIFO live order queue, update order statuses, record payments, generate and settle combined table bills, manage the menu and restaurant settings, and review order history and analytics.
- **Integrated billing:** every accepted dine-in order belongs to an active table session. A single combined invoice is generated for the session, settled manually by CASH, UPI, or CARD, and the table is released only after the bill and all orders are closed.
- **Server-authoritative pricing:** prices, variants, add-ons, tax, and delivery fees are always recalculated on the server from PostgreSQL; client-supplied prices are ignored.

The backend is a modular Express REST API under `/api/v1/`, backed by PostgreSQL and Prisma migrations. The frontend is a React single-page application that serves both the customer storefront (`/`) and the admin POS workspace (`/admin`). Demo menu prices are fictional INR values intended for demonstration only.

---

## Live Demo

| Application | Live URL |
| --- | --- |
| Customer Website | [https://ais-001-aangan.vercel.app/](https://ais-001-aangan.vercel.app/) |
| Admin Dashboard | [https://ais-001-aangan.vercel.app/admin](https://ais-001-aangan.vercel.app/admin) |

Additional live endpoints:

- **API health check:** [https://ais-001-restaurant-ordering-system.onrender.com/api/v1/health](https://ais-001-restaurant-ordering-system.onrender.com/api/v1/health)
- **Swagger UI:** [https://ais-001-restaurant-ordering-system.onrender.com/api/docs/](https://ais-001-restaurant-ordering-system.onrender.com/api/docs/)
- **OpenAPI document:** [https://ais-001-restaurant-ordering-system.onrender.com/api/openapi.json](https://ais-001-restaurant-ordering-system.onrender.com/api/openapi.json)

Authorized admin credentials are shared privately with reviewers and clients; no production admin password is stored in this repository. The deployment is a live demonstration environment: online payments use the sandbox workflow, POS payments are recorded manually, and the free-tier backend may cold-start after idle periods.

---

## Customer Features

- **AANGAN Gujarati restaurant storefront:** heritage-styled responsive home page with hero, signature favorites, category showcase, guest notes, and testimonial content.
- **Dynamic menu:** categories and items are loaded from PostgreSQL through the public menu API (seeded with 6 categories and 22 Gujarati dishes). Each item carries description, price, image URL, food type, availability, popularity, variants, and add-ons.
- **Category filtering and price sorting:** menu page category tabs filter dishes, and the sort panel switches between house order, price low-to-high, and price high-to-low.
- **Search drawer:** the storefront search panel provides curated dish shortcuts. The underlying menu API also supports `search`, `foodType`, `popular`, `available`, and pagination filters; free-text search in the storefront UI is not implemented.
- **Dish customization:** item detail page supports variants where offered, add-on selection with live price totals, quantity selection, and kitchen notes. Thali pages include a thali-family switcher (Gujarati Thali, Mini Gujarati Thali, Kathiyawadi Thali) and thali add-ons.
- **Guest cart without accounts:** cart identity is an opaque `x-cart-token` stored in `localStorage` under `ais.cartToken`. Guests can add, update quantities, remove lines, clear the bag, and see server-recalculated subtotal, tax, delivery fee, and total.
- **Pickup ordering:** guest checkout with contact details, pickup-point display from restaurant settings, and pay-at-pickup COD or sandbox online payment.
- **Delivery ordering:** guest checkout with a required delivery address, configurable delivery fee, and COD or sandbox online payment.
- **Dine-in ordering:** guest selects their assigned table directly at checkout. Only tables with an active staff-managed session and no finalized bill are selectable; customer dine-in orders require staff approval before preparation.
- **Order confirmation and tracking:** after placement the order confirmation page and tracking page show the order reference, status banner, timeline, item summary, and totals.
- **Automatic status updates:** tracking polls `GET /api/v1/orders/track/:trackingToken` every 3 seconds until the order is `COMPLETED` or `CANCELLED`, updates the banner/badge/timeline, retries transient failures, and refreshes when the browser tab becomes visible.
- **Dine-in status clarity:** dine-in tracking shows `Awaiting Confirmation`, `Order Confirmed`, `Preparing Your Food`, `Ready to Serve`, `Order Served`, or `Not Confirmed` with any staff rejection reason.
- **Responsive interface:** customer and admin layouts include responsive breakpoints for desktop, tablet, and mobile viewports.

---

## Admin Dashboard & POS Features

- **Secure admin authentication:** email/password login issuing a Bearer JWT; `/admin` shows a sign-in screen when unauthenticated. Logout revokes outstanding sessions server-side through the admin `tokenVersion` and clears the browser token.
- **Role-based access control:** `ADMIN` and `SUPER_ADMIN` roles are enforced on the server. Destructive menu deletes (categories, items, variants, add-ons) require `SUPER_ADMIN`; the seeded administrator is a `SUPER_ADMIN`.
- **Dashboard and analytics:** live overview of today's revenue, recorded revenue, active orders, orders today/completed today, table availability, order-channel mix, menu counts, recent orders, and top dishes. Data is served by real database aggregations and refreshes automatically.
- **Restaurant table management:** create and edit tables (number and capacity), mark tables available/unavailable, archive and restore tables, and view table status and active-session summaries. Table inventory is managed in the Settings screen and operated from the Tables workspace.
- **Active table sessions:** staff start a session on an available table (`AVAILABLE` to `OCCUPIED`), which creates an `ACTIVE` `TableSession`; closing the session releases the table.
- **Customer dine-in order approval and rejection:** customer-placed dine-in orders arrive as `PLACED` awaiting approval. Staff can accept (moves to `CONFIRMED` and into the kitchen queue) or reject with an optional reason (cancels the order and surfaces the reason on customer tracking). Pending customer orders block bill generation until resolved.
- **FIFO-based live order management:** the live order screen polls the queue every 3 seconds. The API returns active orders ordered by `createdAt` ascending (then `id`), so the oldest orders are displayed first. Staff can search by order, customer, or table, filter by channel and status, inspect details, see waiting time, and advance status.
- **Order status management:** validated state transitions per order type with an audit trail in `OrderStatusHistory`. Eligible incomplete, unbilled orders can be cancelled with a note; orders with a generated bill must have the bill voided first.
- **Menu and category management:** create, edit, and delete menu items and categories in the admin UI, toggle item availability, set prices, descriptions, images, food type, popularity, and category order. Item option summaries (variants/add-ons) are visible in the menu table.
- **Variants and add-on management:** protected admin API endpoints manage item variants (name, price delta, default/availability flags) and reusable add-ons, including item-to-add-on links. The current Menu Management screen displays option summaries read-only; variant and add-on changes are performed through the admin API.
- **Combined table billing:** generate one invoice for all accepted, unbilled, non-cancelled orders in a table session. The invoice stores restaurant/contact snapshots, tax, line items, variants, and add-on snapshots.
- **Invoice generation and output:** billing workspace lists and searches invoices, previews the full bill, and supports browser print and PDF download (jsPDF).
- **Manual payment management:** record full invoice settlement by CASH, UPI, or CARD; the amount must match the outstanding bill. COD/sandbox order payments can also be advanced (paid, failed, refunded, retried) from the live order detail.
- **Void and re-bill:** unpaid invoices without recorded payments can be voided with a reason; linked orders are unlinked, the session returns to `ACTIVE`, and the table can be re-billed.
- **Table session closure and release:** close a session only after there is no unpaid invoice, every order is `COMPLETED` or `CANCELLED`, and every billable order is covered by a paid invoice. The session becomes `CLOSED` and the table returns to `AVAILABLE` (or stays `UNAVAILABLE` if archived).
- **Order history:** search and filter all orders by status, channel, date range, customer, phone, table, or reference; inspect receipt details, payments, invoice link, and status timeline.
- **Restaurant settings:** manage restaurant profile, contact details, opening hours, pickup/delivery enablement, tax percent, delivery fee, currency, accepted payment methods, and table inventory.

---

## System Workflows

### Customer ordering workflow

```mermaid
flowchart TD
    A["Guest opens AANGAN storefront"] --> B["Browse menu categories and items from /api/v1/menu"]
    B --> C["Filter by category, sort by price, or open search shortcuts"]
    C --> D["Open dish detail, choose variant and add-ons"]
    D --> E["Add to guest cart; x-cart-token stored in localStorage"]
    E --> F{"Choose fulfilment"}
    F -->|Pickup or Delivery| G["POST /api/v1/orders with cart token"]
    F -->|Dine-in| H["GET /api/v1/dine-in/tables and select eligible staff-assigned table"]
    H --> I["POST /api/v1/dine-in/orders with tableId and cart token"]
    G --> J["Server validates items, recalculates prices from DB,<br/>creates order PLACED with payment PENDING, clears cart"]
    I --> K["Server locks table and active session,<br/>checks pending limit, creates PLACED order awaiting approval"]
    J --> L["Order confirmation and tracking token saved in browser"]
    K --> L
    L --> M["Tracking polls GET /orders/track/:trackingToken every 3s"]
    K --> N["Staff review in Admin Live Orders:<br/>Accept moves to CONFIRMED; Reject cancels with reason"]
    N --> M
```

### Dine-in order and admin approval workflow

```mermaid
flowchart TD
    A["Staff start table session<br/>POST /api/v1/admin/table-sessions"] --> B["Table OCCUPIED<br/>TableSession ACTIVE"]
    B --> C["Guest sees eligible table<br/>GET /api/v1/dine-in/tables"]
    C --> D["Guest places dine-in order<br/>POST /api/v1/dine-in/orders"]
    D --> E["Order PLACED with source CUSTOMER<br/>awaitingApproval true"]
    B --> F["Staff creates dine-in order<br/>POST /api/v1/admin/dine-in/orders"]
    F --> G["Order PLACED with createdByAdminId<br/>not awaiting approval"]
    E --> H{"Staff decision in Live Orders or Table detail"}
    H -->|Accept| I["PATCH /admin/orders/:id/status to CONFIRMED"]
    H -->|Reject| J["POST /admin/orders/:id/cancel with reason to CANCELLED"]
    I --> K["Order enters FIFO kitchen queue"]
    K --> L["PREPARING to READY to COMPLETED"]
    G --> L
    J --> M["Customer tracking shows Not Confirmed<br/>and rejection reason when provided"]
    L --> N["Order stays unbilled until combined table bill"]
    E --> O["Pending customer orders block<br/>bill generation until resolved"]
```

### FIFO order processing

```mermaid
flowchart LR
    A["GET /api/v1/admin/order-queue<br/>default: active statuses"] --> B["Sorted by createdAt ASC, then id ASC"]
    B --> C["Admin Live Orders polls every 3s"]
    C --> D["Queue positions shown oldest first"]
    D --> E{"Order type"}
    E -->|Pickup| F["PLACED to CONFIRMED to PREPARING<br/>to READY_FOR_PICKUP to COMPLETED"]
    E -->|Delivery| G["PLACED to CONFIRMED to PREPARING<br/>to OUT_FOR_DELIVERY to COMPLETED"]
    E -->|Dine-in| H["PLACED to CONFIRMED to PREPARING<br/>to READY to COMPLETED"]
    F --> I["PATCH /admin/orders/:id/status validates transition<br/>and appends OrderStatusHistory"]
    G --> I
    H --> I
    I --> J["Cancel allowed from PLACED, CONFIRMED or PREPARING<br/>when order is not billed"]
```

### Combined table billing and table release

```mermaid
flowchart TD
    A["Active table session with accepted orders"] --> B{"Any customer orders awaiting approval?"}
    B -->|Yes| C["Accept or reject pending customer orders first"]
    B -->|No| D["POST /admin/billing/sessions/:sessionId/generate"]
    D --> E["Server locks session, sums unbilled non-cancelled orders,<br/>creates UNPAID invoice with item and add-on snapshots"]
    E --> F["Session BILL_PENDING, Table BILL_PENDING,<br/>orders linked to invoiceId"]
    F --> G{"Staff action"}
    G -->|Void before payment| H["POST /admin/billing/invoices/:id/void<br/>Invoice VOID, orders unlinked, session ACTIVE, table OCCUPIED"]
    H --> D
    G -->|Record full payment| I["POST /admin/billing/invoices/:id/payment<br/>CASH, UPI or CARD; amount must equal invoice total"]
    I --> J["Invoice PAID and Payment PAID recorded with adminId"]
    J --> K{"All orders COMPLETED or CANCELLED<br/>and no unpaid bill?"}
    K -->|No| L["Complete remaining orders or settle bill first"]
    K -->|Yes| M["POST /admin/table-sessions/:id/close"]
    M --> N["Session CLOSED; Table AVAILABLE<br/>or UNAVAILABLE if archived"]
```

---

## Technology Stack

| Area | Technology | Version / Notes |
| --- | --- | --- |
| Frontend framework | React | 19.3 |
| Frontend build tool | Vite | 8.x |
| Routing | React Router | 7.x |
| UI icons | Lucide React | 0.460.x |
| Client PDF/print | jsPDF | 4.x |
| Backend runtime | Node.js | 22 (Docker `node:22-alpine`, CI Node 22) |
| Backend language | TypeScript | 5.9.3 |
| HTTP framework | Express | 5.1 |
| Database | PostgreSQL | 16 (`postgres:16-alpine` locally/CI; Neon in deployment) |
| ORM and migrations | Prisma | 6.19.0 (multi-file schema) |
| Validation | Zod | 4.1 |
| Authentication | jsonwebtoken + bcryptjs | 9.0.2 / 3.0.2 |
| Security middleware | Helmet, CORS, express-rate-limit | 8.1 / 2.8 / 8.7 |
| API documentation | OpenAPI 3 + Swagger UI Express | swagger-ui-express 5.0.1 |
| Testing | Vitest, Supertest, React Testing Library, jsdom | 3.2 / 7.1 / 16.1 / 25 |
| Containerization | Docker, Docker Compose | Node Alpine, nginx Alpine images |
| CI | GitHub Actions | `.github/workflows/ci.yml` |
| Security scanning | CodeQL | `javascript-typescript`, push/PR/weekly |
| Hosting | Vercel, Render, Neon | SPA frontend, Docker backend, managed PostgreSQL |
| Source control | Git / GitHub | `main` is the production branch |

---

## System Architecture

```mermaid
flowchart TB
    subgraph Users["Restaurant Users"]
        Customer["Customer Panel<br/>Menu, Cart, Checkout, Tracking"]
        Admin["Admin Panel and POS<br/>Tables, Live Orders, Billing, Menu, Settings"]
    end

    subgraph VercelHost["Vercel"]
        Frontend["React 19 + Vite SPA<br/>ais-001-aangan.vercel.app<br/>frontend/vercel.json SPA rewrites"]
    end

    subgraph RenderHost["Render - Docker"]
        Entrypoint["docker-entrypoint.sh<br/>prisma migrate deploy"]
        API["Express 5 REST API<br/>Node.js 22 + TypeScript 5.9<br/>/api/v1, Helmet, CORS, validation"]
    end

    subgraph NeonHost["Neon"]
        DB[("PostgreSQL<br/>Prisma schema, 20 models")]
    end

    subgraph GitHubHost["GitHub"]
        Repo["Source repository"]
        CI["GitHub Actions CI<br/>lint, typecheck, tests, builds, DB docs"]
        CodeQL["CodeQL<br/>javascript-typescript"]
    end

    Customer --> Frontend
    Admin --> Frontend
    Frontend -->|"HTTPS REST /api/v1"| API
    Entrypoint -->|"DIRECT_URL - unpooled"| DB
    API -->|"Prisma ORM - DATABASE_URL pooled"| DB
    Repo --> CI
    Repo --> CodeQL
```

### Separation of concerns

- **Frontend (`frontend/`):** React SPA served statically from Vercel. One application hosts both the customer storefront and the admin workspace; `frontend/vercel.json` rewrites all paths to `index.html` so deep links such as `/menu`, `/order/tracking`, and `/admin` work on refresh. `src/api/client.js` is the single fetch wrapper that unwraps the API envelope and throws `ApiError`; global state lives in three React contexts (`MenuContext`, `ShopContext`, `AdminContext`).
- **Backend (`backend/`):** Express modular monolith. Every domain in `src/modules/` owns routes, controller, service, and Zod schemas. Controllers never call Prisma directly; services own database access, pricing, and business rules. Money uses `Prisma.Decimal` helpers, and every response is sent through `lib/response.ts`.
- **Database:** PostgreSQL accessed only through Prisma. The Prisma schema is split across `backend/prisma/schema/*.prisma`, with committed SQL migrations applied by Prisma Migrate using `DIRECT_URL`.
- **Infrastructure (`infrastructure/`, `docker-compose.yml`):** Multi-stage Docker images for the backend and frontend, nginx configuration for the frontend container (SPA fallback and `/api` proxy), and an init script that creates the dedicated test database on first PostgreSQL volume initialization.
- **Automated testing (`tests/`):** Backend integration suites (Vitest + Supertest) and frontend suites (Vitest + React Testing Library + jsdom) live outside the application folders. `docs/DATABASE.md` is validated against the Prisma schema by `scripts/check-db-docs.mjs`.

### Backend request pipeline

```text
HTTP request
  -> Helmet / CORS / JSON body parser (100kb limit)
  -> /api/v1 router
  -> domain router
  -> authenticate / requireRole (admin routes)
  -> rate limiter (selected auth and dine-in routes)
  -> validate() with Zod schemas
  -> controller wrapped in asyncHandler
  -> service (Prisma, pricing, tokens, billing rules)
  -> sendSuccess / sendCreated response envelope
  -> centralized error handler on failure
```

---

## Repository Structure

```text
AIS-001/
├── .github/
│   └── workflows/
│       ├── ci.yml                    # Backend, frontend, and DB docs quality gates
│       └── codeql.yml                # CodeQL analysis on push, PR, and weekly schedule
├── .env.example                      # Compose-level variable example
├── .gitignore
├── CLAUDE.md
├── README.md
├── docker-compose.yml                # db, migrate, backend, frontend services
├── backend/
│   ├── prisma/
│   │   ├── schema/
│   │   │   ├── schema.prisma         # Generator and datasource (DATABASE_URL, DIRECT_URL)
│   │   │   ├── enums.prisma
│   │   │   ├── admin.prisma
│   │   │   ├── menu.prisma
│   │   │   ├── cart.prisma
│   │   │   ├── orders.prisma
│   │   │   ├── pos.prisma            # Tables, sessions, invoices
│   │   │   ├── settings.prisma
│   │   │   └── migrations/           # Committed Prisma Migrate SQL migrations
│   │   ├── seed/
│   │   │   ├── admin.ts
│   │   │   ├── menu-data.ts
│   │   │   ├── menu.ts
│   │   │   ├── settings.ts
│   │   │   ├── tables.ts
│   │   │   └── types.ts
│   │   └── seed.ts
│   ├── scripts/
│   │   └── check-lines.mjs           # 150-line source file limit checker
│   ├── src/
│   │   ├── config/env.ts             # Zod-validated environment config
│   │   ├── db/prisma.ts              # Prisma client singleton
│   │   ├── docs/openapi.json         # Hand-maintained OpenAPI 3 document
│   │   ├── lib/                      # Errors, money, JWT, password, tokens, response, async handler
│   │   ├── middleware/               # auth, validate, rate-limit, error-handler, not-found
│   │   ├── modules/
│   │   │   ├── admin/                # Admin router composition
│   │   │   ├── admin-auth/
│   │   │   ├── admin-menu/
│   │   │   ├── admin-orders/
│   │   │   ├── analytics/
│   │   │   ├── billing/
│   │   │   ├── cart/
│   │   │   ├── customer-dine-in/
│   │   │   ├── dine-in/
│   │   │   ├── health/
│   │   │   ├── menu/
│   │   │   ├── order-queue/
│   │   │   ├── orders/
│   │   │   ├── payments/
│   │   │   ├── pricing/
│   │   │   ├── settings/
│   │   │   ├── table-sessions/
│   │   │   └── tables/
│   │   ├── app.ts                    # Express app factory
│   │   ├── routes.ts                 # /api/v1 route composition
│   │   └── server.ts                 # Listener and graceful shutdown
│   ├── docker-entrypoint.sh          # Runs prisma migrate deploy before API start
│   ├── eslint.config.mjs
│   ├── package.json
│   ├── tsconfig.json
│   ├── tsconfig.build.json
│   └── vitest.config.ts
├── frontend/
│   ├── public/                       # Logos, menu imagery, heritage patterns, footer art
│   ├── src/
│   │   ├── admin/
│   │   │   ├── AdminDialog.jsx
│   │   │   ├── AdminLayout.jsx
│   │   │   ├── AdminLoginDialog.jsx
│   │   │   ├── Billing.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── MenuManagement.jsx
│   │   │   ├── OrderHistory.jsx
│   │   │   ├── Orders.jsx
│   │   │   ├── Settings.jsx
│   │   │   ├── Tables.jsx
│   │   │   └── pos/                  # Order builder, invoice preview/PDF, polling, formatting
│   │   ├── api/                      # client, menu, orders, settings, admin
│   │   ├── components/               # Shared customer UI components
│   │   ├── context/                  # MenuContext, ShopContext, AdminContext
│   │   ├── data/                     # Menu helpers and image resolution
│   │   ├── hooks/
│   │   │   └── useTrackedOrder.js    # Order tracking poller
│   │   ├── pages/                    # Home, Menu, Customize, Cart, Checkout, OrderPlaced, Tracking
│   │   ├── styles/                   # tokens, global, customer, admin CSS
│   │   ├── App.jsx                   # All customer and /admin routes
│   │   └── main.jsx                  # Context providers and BrowserRouter
│   ├── .dockerignore
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── vercel.json                   # SPA rewrites to /index.html
│   ├── vite.config.js                # Dev server port 5174 and /api proxy
│   ├── vitest.config.js
│   └── vitest.setup.js
├── infrastructure/
│   ├── .backend_env.example
│   ├── .frontend_env.example
│   ├── backend.Dockerfile
│   ├── frontend.Dockerfile
│   ├── initdb/
│   │   └── 01-test-db.sql            # Creates ais_restaurant_test on first volume init
│   └── nginx.conf                    # SPA fallback and /api proxy for Docker frontend
├── docs/
│   ├── DATABASE.md                   # Schema reference checked in CI
│   └── design-reference/             # Visual reference imagery (not used by builds)
├── scripts/
│   └── check-db-docs.mjs             # Fails if a Prisma model is undocumented
└── tests/
    ├── b_tests/                      # Backend Vitest + Supertest suites and helpers
    ├── f_tests/                      # Frontend Vitest + React Testing Library suites
    └── f_pages/                      # Earlier standalone page test files
```

---

## Local Development Setup

### Prerequisites

- **Node.js 22+** and npm (npm 10+ recommended)
- **Git**
- **PostgreSQL 16** running locally, or **Docker Desktop / Docker Engine with Docker Compose v2+**
- No Redis, message queue, or other external service is required

### 1. Clone the repository

```bash
git clone https://github.com/rudra02609/AIS-001-Restaurant-Ordering-System.git
cd AIS-001-Restaurant-Ordering-System
```

### 2. Option A — Full stack with Docker Compose

1. Create the Compose environment file from the root example and set a long random `JWT_SECRET`:

   ```bash
   cp .env.example .env
   ```

2. Build and start the stack. The one-shot `migrate` service applies committed Prisma migrations before the API starts.

   ```bash
   docker compose up -d --build
   docker compose exec backend npm run db:seed
   ```

3. Open the applications:

   | Service | URL |
   | --- | --- |
   | Customer storefront (nginx) | `http://localhost:5173` |
   | Admin dashboard | `http://localhost:5173/admin` |
   | API | `http://localhost:4000/api/v1` |
   | API health | `http://localhost:4000/api/v1/health` |
   | Swagger UI | `http://localhost:4000/api/docs` |
   | Raw OpenAPI document | `http://localhost:4000/api/openapi.json` |
   | PostgreSQL | `localhost:5432` |

   The frontend container's nginx configuration serves the SPA and proxies `/api/*` to `backend:4000`, so the browser uses same-origin requests.

4. Useful Compose commands:

   ```bash
   docker compose ps
   docker compose logs -f backend
   docker compose exec backend npm run db:seed
   docker compose exec db psql -U ais_user -d ais_restaurant
   docker compose down          # stop containers, keep the database volume
   docker compose down -v       # destructive: also delete the ais001_pgdata volume
   ```

   The init script `infrastructure/initdb/01-test-db.sql` creates `ais_restaurant_test` when the PostgreSQL volume is first initialized. For an existing volume, create it manually:

   ```bash
   docker compose exec db psql -U ais_user -d postgres -c "CREATE DATABASE ais_restaurant_test;"
   ```

### 3. Option B — Local backend and frontend development

Start PostgreSQL only (or use an existing local PostgreSQL 16 instance):

```bash
docker compose up -d db
```

If you use a local PostgreSQL instance instead of Docker, create both databases:

```sql
CREATE DATABASE ais_restaurant;
CREATE DATABASE ais_restaurant_test;
```

#### Backend

```bash
cd backend
npm ci
```

Create `backend/.env` from `infrastructure/.backend_env.example` (for example: `Copy-Item ../infrastructure/.backend_env.example .env` in PowerShell, or copy the file manually) and set `DATABASE_URL`, `DIRECT_URL`, and `JWT_SECRET`. The example defaults match the Compose PostgreSQL service on `localhost:5432`.

```bash
npx prisma generate
npx prisma migrate deploy
npm run db:seed
npm run dev
```

The API starts on `http://localhost:4000` and watches TypeScript sources with `tsx`.

Common database commands (run from `backend/`):

| Command | Purpose |
| --- | --- |
| `npm run prisma:generate` | Regenerate Prisma Client after schema changes |
| `npm run migrate:dev` | Create/apply a development migration |
| `npm run migrate:deploy` | Apply committed migrations (CI, production, Render entrypoint) |
| `npm run db:seed` | Idempotent seed of admin, restaurant settings, 6 categories, 22 menu items, and 8 demo tables |
| `npm run db:reset` | Destructive: reset the database and reseed |

Seeding preserves existing admin accounts, settings, and transactional data while upserting demo menu/tables data.

#### Frontend

```bash
cd frontend
npm ci
```

Optionally create `frontend/.env` from `infrastructure/.frontend_env.example`. The default `VITE_API_URL=/api/v1` works in development because Vite proxies `/api` to `http://localhost:4000`.

```bash
npm run dev
```

The Vite dev server runs on **port 5174**:

| Application | Local URL |
| --- | --- |
| Customer storefront | `http://localhost:5174` |
| Menu page | `http://localhost:5174/menu` |
| Admin dashboard | `http://localhost:5174/admin` |
| API | `http://localhost:4000/api/v1` |
| Swagger UI | `http://localhost:4000/api/docs` |

For local admin access after seeding, use the `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` configured in `backend/.env`. Change these from any example defaults before deploying.

### 4. Running verification commands locally

```bash
# Backend (from backend/)
npm run lint
npm run typecheck
npm run check:lines
npm test          # requires a reachable PostgreSQL test database
npm run build

# Frontend (from frontend/)
npm run lint
npm test
npm run build

# Repository root: database documentation consistency
node scripts/check-db-docs.mjs
```

Backend tests resolve `TEST_DATABASE_URL`, or derive `<DATABASE_URL database>_test` when it is unset. `tests/b_tests/global-setup.ts` applies migrations and seeds the test database automatically, and the test setup resets order/cart tables between tests. Never point the test suite at a database whose transactional data you need to keep.

---

## Environment Variables

Environment files are git-ignored; only `*.example` files are committed. Never commit real database URLs, JWT secrets, or admin passwords.

### Backend (`backend/.env`, example in `infrastructure/.backend_env.example`)

| Variable | Required | Purpose | Safe placeholder / default |
| --- | --- | --- | --- |
| `NODE_ENV` | No | Runtime mode: `development`, `test`, or `production` | `development` |
| `PORT` | No | API listen port | `4000` |
| `DATABASE_URL` | Yes | Runtime PostgreSQL connection used by Prisma Client (Neon pooled URL in production) | `postgresql://ais_user:ais_password@localhost:5432/ais_restaurant?schema=public` |
| `DIRECT_URL` | Yes | Direct/unpooled connection used by Prisma Migrate; Prisma datasource requires it | Same local PostgreSQL URL in development; Neon unpooled URL in production |
| `JWT_SECRET` | Yes | HMAC secret for admin JWTs. Minimum 16 characters in development/test; minimum 32 random characters in production, and placeholder strings are rejected in production | `replace-with-a-long-random-secret-string` (local only) |
| `JWT_EXPIRES_IN` | No | Admin JWT lifetime | `12h` |
| `BCRYPT_ROUNDS` | No | bcrypt hashing cost (4-15) | `10` |
| `CORS_ORIGIN` | No | Comma-separated allowed browser origins. Production rejects `*`; set to the Vercel origin(s) | `http://localhost:5173` (local) |
| `SEED_ADMIN_NAME` | No | Display name for the seeded admin | `AIS Admin` |
| `SEED_ADMIN_EMAIL` | No | Login email for the seeded admin | `admin@ais001.local` |
| `SEED_ADMIN_PASSWORD` | No | Password for the seeded admin. Required and must be strong when creating an admin in production | `replace-with-a-strong-admin-password` |
| `TEST_DATABASE_URL` | No | Overrides the test database URL for backend tests | `postgresql://ais_user:ais_password@localhost:5432/ais_restaurant_test?schema=public` |

### Frontend (`frontend/.env`, example in `infrastructure/.frontend_env.example`)

| Variable | Required | Purpose | Safe placeholder / default |
| --- | --- | --- | --- |
| `VITE_API_URL` | No | Base URL of the versioned REST API used by the browser build | `/api/v1` for local dev through the Vite proxy; in production use `https://<backend-host>/api/v1` |

### Docker Compose (repository root `.env`, example in `.env.example`)

| Variable | Default | Purpose |
| --- | --- | --- |
| `POSTGRES_USER` | `ais_user` | PostgreSQL user |
| `POSTGRES_PASSWORD` | `ais_password` | PostgreSQL password (local/demo only) |
| `POSTGRES_DB` | `ais_restaurant` | PostgreSQL database |
| `POSTGRES_PORT` | `5432` | Host port mapped to PostgreSQL |
| `API_PORT` | `4000` | Host port mapped to the backend container |
| `FRONTEND_PORT` | `5173` | Host port mapped to the frontend nginx container |
| `JWT_SECRET` | `change-this-to-a-long-random-value` | JWT signing secret |
| `JWT_EXPIRES_IN` | `12h` | JWT lifetime |
| `BCRYPT_ROUNDS` | `10` | Password hashing cost |
| `CORS_ORIGIN` | `http://localhost:5173` | Allowed browser origin for the Compose frontend |
| `SEED_ADMIN_NAME` / `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | Demo values | Seeded admin account |

Production configuration requirements enforced by `backend/src/config/env.ts`: a random `JWT_SECRET` of at least 32 characters, an explicit non-wildcard `CORS_ORIGIN`, and a non-default strong `SEED_ADMIN_PASSWORD` if the seed creates a production admin.

---

## Database Architecture

PostgreSQL 16 is managed by Prisma 6 with committed migrations under `backend/prisma/schema/migrations/`. The schema contains **20 models** covering identity, menu, cart, orders, payments, analytics, and restaurant POS operations.

| Model | Purpose | Key relationships and notes |
| --- | --- | --- |
| `AdminUser` | Admin accounts, roles, password hashes, session revocation version | Has `role` (`ADMIN`/`SUPER_ADMIN`), `isActive`, `tokenVersion`; referenced by staff attribution fields |
| `MenuCategory` | Menu sections | Has many `MenuItem`; unique name and slug, sort order, active flag |
| `MenuItem` | Dishes and base prices | Belongs to `MenuCategory` (restrict delete); has variants, add-on links, cart items, order items; unique slug |
| `ItemVariant` | Item sizes/options with price deltas | Belongs to `MenuItem` (cascade delete); default and availability flags; unique per item name |
| `AddOn` | Reusable add-ons with prices | Linked to items through `MenuItemAddOn`; referenced by cart/order add-on links |
| `MenuItemAddOn` | Item-to-add-on availability join | Composite key `(menuItemId, addOnId)`; cascades on delete |
| `Cart` | Guest cart identified by an opaque unique token | Has many `CartItem`; no customer account required |
| `CartItem` | Cart line with quantity and instructions | References `Cart`, `MenuItem`, optional `ItemVariant`; has selected add-ons |
| `CartItemAddOn` | Add-ons selected on a cart line | Composite key `(cartItemId, addOnId)`; cascades on delete |
| `Order` | Placed order header, totals, reference, tracking token, status | Has items, payments, status history; optionally references `RestaurantTable`, `TableSession`, and `Invoice`; `createdByAdminId` distinguishes staff orders |
| `OrderItem` | Immutable order line with price and name snapshots | Belongs to `Order` (cascade); nullable menu/variant links use `SetNull` so history survives menu edits |
| `OrderItemAddOn` | Add-on snapshots on an order line | Belongs to `OrderItem`; optional `AddOn` link uses `SetNull` |
| `Payment` | Payment record for an order or a dine-in invoice | Optional `orderId`; optional unique `invoiceId`; stores method, status, provider, amount, manual recorder `recordedByAdminId`, failure reason |
| `OrderStatusHistory` | Order status audit trail | Belongs to `Order` (cascade); records status and note |
| `RestaurantSetting` | Singleton restaurant configuration (`id = 1`) | Name, contact, hours, fulfilment flags, tax percent, delivery fee, currency, accepted payment methods |
| `RestaurantTable` | Physical dining table inventory | Unique table number, capacity, live status (`AVAILABLE`, `OCCUPIED`, `BILL_PENDING`, `UNAVAILABLE`), active/archived flag |
| `TableSession` | One seating lifecycle for a table | Belongs to `RestaurantTable`; status `ACTIVE`, `BILL_PENDING`, `CLOSED`; tracks start/close timestamps and admins |
| `Invoice` | Combined table bill with restaurant/contact snapshots | Belongs to `TableSession`; unique invoice number; `UNPAID`, `PAID`, `VOID`; totals and tax/discount; has items and payments; linked from `Order` |
| `InvoiceItem` | Snapshot bill line for a session order item | Belongs to `Invoice` (cascade); stores order reference, item/variant names, unit price, quantity, line total |
| `InvoiceItemAddOn` | Snapshot add-on on an invoice line | Belongs to `InvoiceItem` (cascade); stores name and price |

Additional design rules:

- Primary keys are CUID strings, except the `RestaurantSetting` singleton keyed by `id = 1`.
- Money is stored as PostgreSQL `decimal(10, 2)` and handled with `Prisma.Decimal`; API serializers convert to numbers rounded half-up to two decimals.
- A table can have only one `ACTIVE` or `BILL_PENDING` session, and a session can have only one `UNPAID` invoice, enforced by partial unique indexes in the migrations.
- Order lines, invoice lines, and add-on lines store snapshots so historical receipts remain accurate after menu changes.
- Indexes cover order status/date/customer/table, menu availability/popularity/food type, payment status/date, cart tokens, and POS session/invoice lookups.
- `docs/DATABASE.md` is the maintained schema reference and is validated against all Prisma models in CI.

Seeded demo data: 6 categories, 22 menu items (some with variants and add-ons), 8 restaurant tables (`T1`-`T8` with capacities 2-8), one `SUPER_ADMIN` account, and singleton restaurant settings (INR, 5% tax, 45 delivery fee, COD and sandbox online payments enabled). All prices are fictional demo values.

See [docs/DATABASE.md](docs/DATABASE.md) for the complete schema reference and migration workflow.

---

## API Documentation

- **Base path:** `/api/v1` (all endpoints are mounted under the versioned router)
- **Swagger UI:** `/api/docs` — live: [https://ais-001-restaurant-ordering-system.onrender.com/api/docs/](https://ais-001-restaurant-ordering-system.onrender.com/api/docs/)
- **Raw OpenAPI 3 document:** `/api/openapi.json` — source: `backend/src/docs/openapi.json` (hand-maintained; update it manually when endpoints change)
- **Health check:** `GET /api/v1/health` returns `200` when the API and database are reachable, `503` with `DATABASE_UNAVAILABLE` otherwise

### Authentication and request conventions

- **Admin routes:** `/api/v1/admin/*` except `POST /admin/auth/login` require `Authorization: Bearer <JWT>`. The middleware re-checks the admin account, active flag, and `tokenVersion` on every request.
- **Guest cart:** identified by the `x-cart-token` header. `POST /cart` (or adding an item without a token) creates a cart and returns its token; store it client-side and send it on cart and order requests.
- **Order tracking:** `GET /orders/track/{trackingToken}` requires the random 32-byte tracking token returned only when the order is created. Order ids and references cannot fetch orders.
- **Validation:** every mutating route uses Zod schemas; invalid input returns `422 VALIDATION_ERROR` with field details; unknown fields are stripped.
- **Money:** request bodies send only item ids, variant ids, add-on ids, quantities, and notes. Prices, subtotal, tax, and total are always calculated by the server.

### Response envelope

Success:

```json
{
  "success": true,
  "data": {},
  "meta": {}
}
```

Error:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request input",
    "details": []
  }
}
```

### Public and customer endpoints

| Group | Endpoints |
| --- | --- |
| Health | `GET /health` |
| Menu | `GET /menu/categories` · `GET /menu/items` (filters: `category`, `foodType`, `search`, `popular`, `available`, `page`, `limit`) · `GET /menu/items/{idOrSlug}` · `GET /menu/items/{idOrSlug}/availability` · `GET /menu/popular` |
| Cart | `POST /cart` · `GET /cart` (`x-cart-token`, `orderType`) · `DELETE /cart` · `POST /cart/items` · `PATCH /cart/items/{itemId}` · `DELETE /cart/items/{itemId}` |
| Orders | `POST /orders` · `GET /orders/track/{trackingToken}` |
| Dine-in | `GET /dine-in/tables` · `POST /dine-in/orders` (rate limited) |
| Payments (sandbox only) | `POST /payments/sandbox/confirm` · `GET /payments/sandbox/{paymentId}` |
| Settings | `GET /settings` |

### Admin endpoints (JWT required unless noted)

| Group | Endpoints |
| --- | --- |
| Auth | `POST /admin/auth/login` (public, rate limited) · `GET /admin/auth/me` · `POST /admin/auth/logout` |
| Menu categories | `GET /admin/menu/categories` · `POST /admin/menu/categories` · `PATCH /admin/menu/categories/{id}` · `DELETE /admin/menu/categories/{id}` (super admin) |
| Menu items | `GET /admin/menu/items` · `POST /admin/menu/items` · `GET /admin/menu/items/{id}` · `PATCH /admin/menu/items/{id}` · `DELETE /admin/menu/items/{id}` (super admin) · `PATCH /admin/menu/items/{id}/availability` · `POST /admin/menu/items/{id}/variants` |
| Variants and add-ons | `PATCH /admin/menu/variants/{id}` · `DELETE /admin/menu/variants/{id}` (super admin) · `GET /admin/menu/add-ons` · `POST /admin/menu/add-ons` · `PATCH /admin/menu/add-ons/{id}` · `DELETE /admin/menu/add-ons/{id}` (super admin) |
| Orders and queue | `GET /admin/orders` · `GET /admin/orders/{id}` · `PATCH /admin/orders/{id}/status` · `POST /admin/orders/{id}/cancel` · `PATCH /admin/orders/payments/{paymentId}` · `GET /admin/order-queue` |
| Tables and sessions | `GET /admin/tables` · `POST /admin/tables` · `GET /admin/tables/{id}` · `PATCH /admin/tables/{id}` · `PATCH /admin/tables/{id}/status` · `POST /admin/tables/{id}/archive` · `POST /admin/tables/{id}/restore` · `POST /admin/table-sessions` · `POST /admin/table-sessions/{id}/close` |
| Dine-in orders (staff) | `POST /admin/dine-in/orders` |
| Billing | `GET /admin/billing/invoices` · `GET /admin/billing/invoices/{id}` · `POST /admin/billing/invoices/{id}/void` · `POST /admin/billing/invoices/{id}/payment` · `POST /admin/billing/sessions/{sessionId}/generate` |
| Analytics | `GET /admin/analytics/overview` · `GET /admin/analytics/popular-items` |
| Settings | `GET /admin/settings` · `PATCH /admin/settings` |

### Example: guest checkout

```bash
# 1. Create a guest cart
curl -X POST http://localhost:4000/api/v1/cart

# 2. Add an item using the returned cart token
curl -X POST http://localhost:4000/api/v1/cart/items \
  -H "Content-Type: application/json" \
  -H "x-cart-token: <cart-token>" \
  -d '{"menuItemId":"<menu-item-id>","quantity":2}'

# 3. Place a pickup order from the cart
curl -X POST http://localhost:4000/api/v1/orders \
  -H "Content-Type: application/json" \
  -H "x-cart-token: <cart-token>" \
  -d '{"customerName":"Demo Customer","customerPhone":"9876543210","orderType":"PICKUP","paymentMethod":"COD"}'

# 4. Track it with the trackingToken returned in step 3
curl http://localhost:4000/api/v1/orders/track/<tracking-token>
```

### Example: admin login

```bash
curl -X POST http://localhost:4000/api/v1/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"<admin-email>","password":"<admin-password>"}'
```

The response contains a Bearer token and the admin profile; send the token as `Authorization: Bearer <token>` on all admin endpoints.

---

## Testing & Code Quality

| Check | Command | Result in latest local verification |
| --- | --- | --- |
| Frontend tests | `cd frontend && npm test` | 16 test files, 51 tests passed (Vitest + React Testing Library + jsdom) |
| Backend tests | `cd backend && npm test` | 15 test files, 68 test cases; requires reachable PostgreSQL (CI runs them against PostgreSQL 16) |
| Backend type check | `cd backend && npm run typecheck` | Passed (`tsc --noEmit`) |
| Backend lint | `cd backend && npm run lint` | Passed |
| Backend line limit | `cd backend && npm run check:lines` | Passed for 132 source files (max 150 lines each) |
| Backend production build | `cd backend && npm run build` | Passed |
| Frontend lint | `cd frontend && npm run lint` | 0 errors, 8 warnings (pre-existing React hooks warnings) |
| Frontend production build | `cd frontend && npm run build` | Passed |
| Database docs check | `node scripts/check-db-docs.mjs` | Passed; all 20 Prisma models documented |
| GitHub Actions | CI workflow on `main` | Latest CI run: success |
| CodeQL | CodeQL workflow on `main` | Latest CodeQL run: success |
| Docker build/runtime | `docker compose up -d --build` | Manual verification only; not automated in CI |

### Test coverage

- **Backend (15 files / 68 tests):** admin authentication and invalid/revoked tokens, RBAC on super-admin-only deletes, menu listing/search/filtering/popular/availability, admin menu/category/item/variant/add-on CRUD and validation, guest cart lifecycle, server-side pricing and price-tampering resistance, pickup vs delivery fees, order validation and creation, secure tracking, sandbox payments, admin order filtering/transitions/cancellation/payment updates, analytics, restaurant settings, POS table and session management, dine-in customer/staff order workflows, FIFO queue behavior, combined billing, and dine-in approval enforcement.
- **Frontend (16 files / 51 tests):** API client envelope/error handling, Menu/Shop/Admin contexts, Navbar/Footer/DishCard, Cart, Checkout, Home, OrderPlaced and Tracking polling synchronization, dine-in tracking labels, admin billing flows, admin polling hook, and POS formatting helpers.

Backend tests run sequentially against the dedicated test database. `tests/b_tests/global-setup.ts` runs `prisma migrate deploy` and the seed script automatically; the per-test setup resets transactional tables and seeds baseline data. Frontend tests run in jsdom against `tests/f_tests/**`.

### Engineering constraints

- **150-line limit:** every handwritten backend source file (under `src/`, `prisma/`, `scripts/`, and `tests/b_tests/`) is limited to 150 lines. It is enforced by ESLint `max-lines`, `backend/scripts/check-lines.mjs`, and CI. The frontend has no equivalent line limit.
- **Response and error discipline:** controllers use `sendSuccess`/`sendCreated`/`sendError`; errors are thrown as `AppError` or `ZodError` and formatted only by the centralized error handler; route handlers are wrapped in `asyncHandler`.
- **Database documentation consistency:** CI fails if a Prisma model is missing from `docs/DATABASE.md`.
- **Docker:** Compose images can be built locally with `docker compose up --build`; the CI workflow does not build Docker images today.

### GitHub Actions

`.github/workflows/ci.yml` runs on pushes and pull requests targeting `main`:

1. **Backend job:** spins up PostgreSQL 16, installs with `npm ci`, generates Prisma Client, runs lint, typecheck, line check, the full test suite, and a production build.
2. **Frontend job:** installs with `npm ci`, runs ESLint, the frontend test suite, and a production build.
3. **DB docs job:** runs `node scripts/check-db-docs.mjs`.

`.github/workflows/codeql.yml` runs CodeQL analysis for `javascript-typescript` on pushes and pull requests to `main`, plus a weekly schedule (`0 6 * * 1`). Both workflows passed on the latest `main` run.

---

## Cloud Deployment

The live demonstration is deployed from the `main` branch with the following architecture:

| Component | Hosting platform | Configuration |
| --- | --- | --- |
| Customer Frontend | Vercel | React/Vite SPA, `frontend/vercel.json` SPA rewrites |
| Admin Frontend | Vercel | Same SPA at `/admin`, protected by admin login |
| Backend | Render (Docker) | Built from `infrastructure/backend.Dockerfile` using `backend/` as build context |
| PostgreSQL Database | Neon | Managed PostgreSQL; pooled runtime URL and direct migration URL |
| Source Control | GitHub | `rudra02609/AIS-001-Restaurant-Ordering-System`, production branch `main` |
| CI | GitHub Actions | CI and CodeQL workflows on pushes and pull requests to `main` |

Deployment notes:

- **Production branch:** `main`. Vercel and Render serve the main-branch deployment; GitHub Actions verifies every push and pull request to `main` before/alongside deployment.
- **Docker-based backend on Render:** `infrastructure/backend.Dockerfile` builds the TypeScript application in a multi-stage `node:22-alpine` image. The container runs as a non-root user. `backend/docker-entrypoint.sh` executes `prisma migrate deploy` when `DATABASE_URL` is present, then starts `node dist/server.js` on the configured `PORT`. The server listens on `0.0.0.0`.
- **Automatic Prisma migrations:** the container entrypoint applies committed migrations on every start using `DIRECT_URL` for the schema migration connection.
- **Neon connections:** `DATABASE_URL` uses the Neon pooled connection for runtime Prisma Client queries; `DIRECT_URL` uses the direct/unpooled connection for Prisma Migrate. Both should include `sslmode=require`. Never run `migrate dev` or `db:reset` against production.
- **Vercel SPA routing:** `frontend/vercel.json` uses the Vite framework preset and rewrites every path to `/index.html`, so customer routes and nested `/admin/*` routes survive a refresh or direct visit.
- **Production API configuration:** the Vercel build sets `VITE_API_URL` to the Render API base (`https://ais-001-restaurant-ordering-system.onrender.com/api/v1`, verified from the deployed frontend bundle). Local development defaults to `/api/v1` through the Vite proxy.
- **CORS configuration:** the backend reads `CORS_ORIGIN` as a comma-separated allowlist. Production configuration requires explicit origins (the Vercel site origin); wildcard `*` is rejected by environment validation when `NODE_ENV=production`.
- **Health check endpoint:** `GET /api/v1/health` verifies database connectivity and is suitable for Render health checks and uptime monitoring.
- **Free-tier cold start:** the demonstration backend runs on Render's free tier, which can spin down after inactivity. The first API request after an idle period may take several seconds while the service cold-starts; the storefront handles slow/failed requests and the tracking page retries transient failures.

The live frontend returns HTTP 200 for both `/` and `/admin`; the live API health endpoint returns `{"status":"ok","database":"up"}` and Swagger UI is reachable. This deployment is intended as a **live demonstration environment** for review and client showcases. It is not presented as a fully hardened, monitored, high-availability production service.

---

## Security

| Control | Implementation |
| --- | --- |
| Authentication | Admin JWT bearer tokens signed with `JWT_SECRET` and expiring per `JWT_EXPIRES_IN` (default 12h). Tokens include `tokenVersion`; logout increments the database version to revoke all sessions. Inactive admins are rejected. |
| Password storage | Passwords are hashed with bcryptjs using `BCRYPT_ROUNDS`; hashes are never returned by any endpoint. |
| Role-based authorization | `ADMIN` and `SUPER_ADMIN` roles enforced by `requireRole`; destructive category, item, variant, and add-on deletes require `SUPER_ADMIN`. All admin APIs except login require authentication. |
| Rate limiting | `express-rate-limit` protects admin login (20 attempts per 15 minutes per IP + email) and admin session endpoints (120 per 15 minutes). Customer dine-in order creation is limited to 20 requests per 5 minutes per IP + table. |
| Input validation | Zod schemas validate body, params, and query input on every route; unknown fields are stripped; JSON bodies are capped at 100kb. |
| CORS and headers | Helmet sets security headers; CORS allows only configured origins. Production validation rejects wildcard `CORS_ORIGIN`, short/placeholder `JWT_SECRET`, and default seed admin passwords. `trust proxy` is set for Render's reverse proxy. |
| Environment management | `.env` files, real secrets, and local artifacts are git-ignored. Only placeholder examples are committed. Production secrets are injected through Render/Vercel environment settings. |
| Protected admin APIs | All `/api/v1/admin/*` routes (except login) pass through JWT authentication and account/token-version verification before reaching controllers. |
| Secure order tracking | Order tracking requires a 32-byte random tracking token stored only client-side; order IDs and references cannot be enumerated or used to fetch orders. |
| Server-authoritative pricing | All prices, variants, add-ons, tax, and delivery fees are recalculated from PostgreSQL; tampered client prices are ignored. |
| Production error handling | Centralized error handler returns uniform envelopes, maps Zod/Prisma/App errors safely, and hides internal error messages and Prisma metadata when `NODE_ENV=production`. |
| Payment safety | No real payment gateway, card processing, webhook, or refund integration exists. Online payment is sandbox-only; POS invoice payments are staff-recorded manual records. |
| Static security scanning | CodeQL analyzes `javascript-typescript` on pushes, pull requests, and a weekly schedule. |

No security mechanism should be treated as production-grade without additional hardening such as a global distributed rate limiter, monitoring/alerting, secret rotation, and an external payment integration.

---

## Known Limitations & Demo Scope

- **Demonstration deployment:** Render free-tier services can cold-start after inactivity, and the deployed setup does not include production monitoring, alerting, backups, or an SLA.
- **No real payment gateway:** payments are recorded only. Customer checkout supports COD and a sandbox online flow; POS invoices support manual CASH/UPI/CARD settlement. There is no Razorpay/Stripe integration, webhook handling, settlement, or automated refund.
- **Customer search UI:** the storefront search drawer offers curated dish shortcuts only; free-text search exists in the menu API (`GET /menu/items?search=`) but is not wired to the storefront search panel.
- **Thali variants in the storefront:** the backend prices variants for all items that define them (including Gujarati Thali), but the thali storefront pages use the base thali price and a thali-family switcher instead of sending a variant id.
- **Variant/add-on admin UI:** the admin API manages variants and add-ons, but the current Menu Management screen shows option summaries read-only rather than full variant/add-on editors.
- **Admin accounts:** there is no admin user-management API or UI. A seeded `SUPER_ADMIN` account exists; additional accounts require direct database or seed configuration.
- **No refresh tokens:** admin tokens expire after `JWT_EXPIRES_IN`; there is no silent refresh. Logout revokes all sessions through `tokenVersion`.
- **Rate limiting is in-memory:** the custom customer dine-in limiter is process-local and the admin limiters use the default in-memory store, so limits are not shared across multiple backend instances.
- **No cart expiry/cleanup job:** abandoned guest carts remain in the database until manually removed.
- **No email/SMS notifications:** order updates are visible only through the tracking page, which polls the API.
- **No image upload/storage:** menu imagery is served from files in `frontend/public` and image URLs are referenced as paths; there is no upload service.
- **Concurrent price edits:** order creation validates availability and prices before writing, but a simultaneous admin price edit is not locked; the written order remains consistent with the validated snapshot.
- **Docker verification:** Docker Compose is provided and the backend entrypoint runs migrations, but the CI pipeline does not build Docker images, so image builds require manual verification.
- **Pre-existing frontend lint warnings:** ESLint reports 8 warnings (0 errors) related to React hooks patterns in existing components; they do not fail the build or CI.
- **Seed data is demo-only:** menu prices are fictional INR amounts, and reseeding refreshes demo menu fields while preserving transactional data.
- **Prisma 6 configuration:** the project uses Prisma 6.19 with the `package.json#prisma` schema key. Prisma 7 removes that mechanism in favor of `prisma.config.ts`, so a future major upgrade requires a migration step.

---

## Contributors & Acknowledgements

### Team and contributions

| Contributor | GitHub | Contribution |
| --- | --- | --- |
| Rudra Prajapati | [@rudra02609](https://github.com/rudra02609) | Repository owner and contributor |
| Om Choksi | [@OMCHOKSI108](https://github.com/OMCHOKSI108) | Contributor |

**Organization and project ownership:** Ace Intelligence Systems  
**Project identifier:** AIS-001  
**Repository:** [AIS-001-Restaurant-Ordering-System](https://github.com/rudra02609/AIS-001-Restaurant-Ordering-System)

### Acknowledgements

- Developed as part of the **ACE Intelligence internship**.
- Visual direction references are kept in `docs/design-reference/` for the AANGAN restaurant experience.
- Built with open-source software including React, Vite, Express, Prisma, PostgreSQL, Zod, Docker, Vitest, and React Testing Library.

### Licensing

No open-source license file is currently included in this repository. Unless a separate agreement states otherwise, the code and documentation are proprietary to Ace Intelligence Systems and the project contributors. Contact the repository owner for reuse or distribution permissions.
