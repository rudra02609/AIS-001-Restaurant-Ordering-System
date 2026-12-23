# CLAUDE.md

## 1. Project Overview
AIS-001 is a single-restaurant ordering platform: a guest-facing storefront (browse menu, cart, checkout, order tracking) plus a JWT-protected admin dashboard (menu/orders/settings/analytics). Backend: Node.js 22, TypeScript 5.9, Express 5.1, Prisma 6.19 + PostgreSQL 16, Zod 4 validation, JWT (`jsonwebtoken`) + bcryptjs. Frontend: React 19.3, Vite 8, React Router 7 — plain JS/JSX, no TypeScript.

## 2. Architecture & Directory Map
- `backend/src/server.ts` — entry point (listens on `PORT`, graceful SIGTERM/SIGINT shutdown).
- `backend/src/app.ts` — Express app factory: helmet, cors, `express.json`, Swagger UI, mounts `apiRouter` at `/api/v1`.
- `backend/src/routes.ts` — mounts one router per domain under `/api/v1/*`.
- `backend/src/modules/<name>/` — one folder per domain: `menu`, `cart`, `orders`, `payments`, `settings`, `analytics`, `health`, `admin`, `admin-auth`, `admin-menu`, `admin-orders`. Each has `*.routes.ts`, `*.controller.ts`, `*.service.ts`, `*.schemas.ts` (some add `*.serializers.ts`).
- `backend/src/middleware/` — `auth.ts` (JWT bearer + role check), `validate.ts` (zod), `error-handler.ts`, `not-found.ts`.
- `backend/src/lib/` — `errors.ts` (`AppError` + factories), `response.ts` (response envelope), `money.ts` (`Prisma.Decimal` helpers), `jwt.ts`, `password.ts`, `tokens.ts`, `async-handler.ts`.
- `backend/src/docs/openapi.json` — hand-maintained OpenAPI doc, served at `/api/docs` and `/api/openapi.json`.
- `backend/prisma/schema/*.prisma` — multi-file schema: `schema.prisma`, `enums.prisma`, `admin.prisma`, `menu.prisma`, `cart.prisma`, `orders.prisma`, `settings.prisma`.
- `backend/prisma/seed.ts` + `backend/prisma/seed/*.ts` — demo data seeding.
- `frontend/src/main.jsx` — entry; wraps `<App/>` in `BrowserRouter > MenuProvider > ShopProvider > AdminProvider`.
- `frontend/src/App.jsx` — all routes, including nested `/admin/*`.
- `frontend/src/context/{ShopContext,MenuContext,AdminContext}.jsx` — global state via React Context.
- `frontend/src/api/{client,menu,orders,admin}.js` — fetch wrappers; `client.js` unwraps the `{success,data}` envelope.
- `frontend/src/pages/`, `frontend/src/components/`, `frontend/src/admin/` — customer pages, shared components, admin screens.
- `infrastructure/` — `backend.Dockerfile`, `frontend.Dockerfile`, `nginx.conf`, `initdb/`, `.backend_env.example`, `.frontend_env.example`.
- `docker-compose.yml` (repo root) — `db`, `migrate`, `backend`, `frontend` services.
- `tests/b_tests/` — backend suite (vitest + supertest, needs a live Postgres).
- `tests/f_tests/` — frontend suite (vitest + jsdom + testing-library).
- `docs/DATABASE.md` — schema reference, checked against the Prisma schema in CI.
- `scripts/check-db-docs.mjs` — fails CI if a Prisma model isn't documented in `docs/DATABASE.md`.

## 3. Exact Commands
Backend (run from `backend/`):
```
npm run dev            # tsx watch src/server.ts, port 4000
npm run build           # tsc -p tsconfig.build.json
npm start               # node dist/server.js
npm run lint            # cd .. && eslint --config backend/eslint.config.mjs backend/src backend/prisma tests/b_tests
npm run typecheck       # tsc --noEmit
npm run check:lines     # 150-line max per file, over src/prisma/scripts/tests/b_tests
npm test                # vitest run (tests/b_tests) — needs DATABASE_URL/TEST_DATABASE_URL live
npm run migrate:dev | migrate:deploy | db:seed | db:reset
npm run prisma:generate
```
Frontend (run from `frontend/`):
```
npm run dev      # vite, port 5174, proxies /api -> http://localhost:4000
npm run build
npm run lint      # eslint .
npm test          # vitest run (tests/f_tests)
```
Full stack (run from repo root):
```
docker compose up --build   # db -> migrate (one-shot) -> backend:4000, frontend:5173 (nginx)
```

## 4. Environment & Infrastructure
Required service: **PostgreSQL 16** (no cache/queue). Copy the `*.example` files; never commit the real ones (both are in `.gitignore`).
- `infrastructure/.backend_env.example` → `.backend_env`: `NODE_ENV`, `PORT`, `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `BCRYPT_ROUNDS`, `CORS_ORIGIN`, `SEED_ADMIN_NAME`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `POSTGRES_PORT`, `API_PORT`.
- `infrastructure/.frontend_env.example` → `.frontend_env`: `VITE_API_URL` (default `/api/v1`).
- Docker services: `db` (`postgres:16-alpine`), `migrate` (one-shot `prisma migrate deploy`), `backend`, `frontend` (nginx + `infrastructure/nginx.conf` for SPA fallback).

## 5. Code Conventions & Hard Constraints
- Backend module layout is fixed: `modules/<name>/<name>.{routes,controller,service,schemas}.ts`. Routes only wire `validate()` + a controller fn; controllers never touch Prisma directly — only services do.
- **Max 150 lines per backend file** (`src/`, `prisma/`, `scripts/`, `tests/b_tests/`) — enforced by both the ESLint `max-lines` rule and `npm run check:lines`; CI fails on violation. No equivalent limit on the frontend.
- Every response goes through `lib/response.ts`: `sendSuccess`/`sendCreated`/`sendError`. Body is always `{success:true,data,meta?}` or `{success:false,error:{code,message,details?}}` — never `res.json()` directly in a controller.
- Errors are thrown as `AppError` subclasses from `lib/errors.ts` (`badRequest`/`unauthorized`/`forbidden`/`notFound`/`conflict`/`unprocessable`) or a `ZodError`; `error-handler.ts` is the only place that formats them into a response.
- Every route handler is wrapped in `asyncHandler` (`lib/async-handler.ts`) — no manual `try/catch` + `next(err)` in controllers.
- Validation only via `validate({body,params,query})` + zod schemas in `*.schemas.ts`; read parsed input with `getInput<T>(res)`, never read `req.body`/`req.params` directly in a controller.
- Money is never a plain JS number in backend logic — use `Prisma.Decimal` via `lib/money.ts` (`money`/`roundMoney`/`percentOf`), rounded half-up to 2 decimals.
- Admin auth is `Authorization: Bearer <jwt>` verified in `middleware/auth.ts`; the token carries `tokenVersion`, and logout bumps it server-side to revoke all sessions. `requireRole('ADMIN'|'SUPER_ADMIN')` gates specific routes.
- Guest cart has no auth: identified purely by an opaque `x-cart-token` header, created via `POST /api/v1/cart`.
- Frontend persists both tokens in `localStorage` under fixed keys: the admin JWT as `ais.adminToken` (`frontend/src/api/admin.js`), the guest cart token as `ais.cartToken` (`frontend/src/context/ShopContext.jsx`). Clearing either logs the admin out / starts a new guest cart.
- Frontend is plain `.jsx`/`.js` only — don't introduce `.tsx`/`.ts` into `frontend/src`.
- Frontend global state is the 3 contexts wired in `main.jsx` — put new cross-page state there, not in prop-drilling or a new store library.
- `frontend/src/api/client.js`'s `apiFetch()` is the only fetch wrapper (unwraps the envelope, throws `ApiError`) — don't call `fetch()` directly elsewhere in `frontend/src`.

## 6. Gotchas / Non-Obvious Rules
- `docs/DATABASE.md` must mention every Prisma model name in backticks (e.g. `` `MenuItem` ``) or `scripts/check-db-docs.mjs` fails CI on every push/PR.
- Vite dev server runs on **port 5174** (`frontend/vite.config.js`), but `CORS_ORIGIN` defaults to `http://localhost:5173` everywhere else (env examples, docker-compose, CI). This doesn't break local dev because the frontend proxies `/api/*` to the backend (same-origin from the browser), but don't "fix" the mismatch by changing just one of them.
- Prisma schema is multi-file (`backend/prisma/schema/*.prisma`), pointed to via the `package.json#prisma.schema` key. Confirmed via Prisma's own v7 migration docs: this key is **fully removed** (not just deprecated) in Prisma 7 and replaced by a root-level `prisma.config.ts`; installed version here is 6.19.0, so it still works but will break on a v7 upgrade.
- `backend/src/docs/openapi.json` is hand-maintained, not generated from route code — update it manually when adding/changing an endpoint, or `/api/docs` drifts.
- `tests/b_tests` and `tests/f_tests` live outside `backend/`/`frontend/`, so each `vitest.config` sets `root` to the repo root and uses `resolve.alias` for bare imports that would otherwise fail to resolve (backend: `dotenv/config`, `supertest`; frontend: `@testing-library/react`, `react/jsx-dev-runtime`, `react/jsx-runtime`, `react-router-dom`). A new bare import added to a test file needs a new alias entry in the relevant `vitest.config` or it won't resolve.
- Backend tests need a live Postgres at `DATABASE_URL`/`TEST_DATABASE_URL`; `tests/b_tests/global-setup.ts` runs `prisma migrate deploy` + the seed script automatically — don't seed/migrate manually in test code.
- Frontend pages/components that call `useNavigate`/`useLocation`/`<Link>` need a `<MemoryRouter>` wrapper in tests, and anything calling `useShop()` needs a `<ShopProvider>` wrapper — `Home`, `Cart`, `Checkout`, `Navbar`, `Footer`'s `SiteFooter`, and `DishCard` all need one or both. `Cart`/`Checkout` render their empty-bag state by default in tests (no backend to seed real items from), not the populated form — write assertions against that state, not a populated cart.
- Frontend lint currently reports 16 pre-existing `react-hooks` violations in `MenuPage.jsx`, `Tracking.jsx`, and the customize/variant picker (setState-in-effect, broken memoization) — not caused by tooling.
- `docs/design-reference/` is purely visual reference imagery, not used by any build step.
