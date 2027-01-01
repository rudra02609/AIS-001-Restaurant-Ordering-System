# Database Documentation - AIS-001 Restaurant Ordering System

## Overview
This project uses **PostgreSQL 16** as the database, managed through **Prisma ORM** with version 6 migrations.

## Connection Configuration

### Environment Variables
| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string used by the Prisma Client (pooled Neon URL in production) |
| `DIRECT_URL` | Yes | Direct (unpooled) PostgreSQL connection string used by Prisma Migrate (same local database in development) |
| `TEST_DATABASE_URL` | No | Overrides test database URL |

### Docker Compose Services
- **`db`**: PostgreSQL 16 container
- **`migrate`**: Applies Prisma migrations before API starts
- **`backend`**: Node.js Express API

### Connection Strings
- **Development**: `postgres://ais_user:ais_password@localhost:5432/ais_restaurant`
- **Test**: `postgres://ais_user:ais_password@localhost:5432/ais_restaurant_test`

## Database Schema

### Key Tables and Relationships

| Table | Purpose | Key Columns |
|-------|---------|-----------|
| `AdminUser` | Admin accounts, roles and password hashes | `id`, `email`, `password`, `role` |
| `MenuCategory` | Menu categories | `id`, `name`, `description`, `isActive` |
| `MenuItem` | Menu products and base prices | `id`, `name`, `description`, `price`, `isAvailable`, `categoryId` |
| `ItemVariant` | Sizes/options with price deltas | `id`, `name`, `priceDelta`, `menuItemId` |
| `AddOn` | Reusable add-ons | `id`, `name`, `price`, `isActive` |
| `MenuItemAddOn` | Which add-ons each item offers | `menuItemId`, `addOnId` |
| `Cart` | Guest cart identified by opaque token | `id`, `token`, `expiresAt` |
| `CartItem` | Cart line with quantity/instructions | `id`, `quantity`, `instructions`, `cartId`, `menuItemId`, `variantId` |
| `CartItemAddOn` | Selected add-ons in a cart line | `cartItemId`, `addOnId` |
| `Order` | Placed order, totals, reference and tracking token | `id`, `reference`, `trackingToken`, `status`, `total`, `customerName`, `customerPhone` |
| `OrderItem` | Immutable order line with name/price snapshots | `id`, `quantity`, `unitPrice`, `menuItemId`, `variantId`, `orderId` |
| `OrderItemAddOn` | Add-on snapshots on an order line | `orderItemId`, `addOnId` |
| `Payment` | Payment record linked to an order or a dine-in invoice | `id`, `orderId`, `invoiceId`, `recordedByAdminId`, `provider`, `status`, `amount`, `paidAt` |
| `OrderStatusHistory` | Status transition audit trail | `id`, `orderId`, `fromStatus`, `toStatus`, `changedAt` |
| `RestaurantSetting` | Singleton restaurant configuration | `id` (always `1`), `taxPercent`, `deliveryFee`, `currency` |
| `RestaurantTable` | Dining table inventory, capacity and live status | `id`, `number`, `capacity`, `status`, `isActive` |
| `TableSession` | One dine-in seating lifecycle for a table | `id`, `tableId`, `status`, `startedAt`, `closedAt`, `startedByAdminId`, `closedByAdminId` |
| `Invoice` | Immutable restaurant-contact snapshot and combined session bill | `id`, `invoiceNumber`, `sessionId`, `status`, `subtotal`, `taxAmount`, `total`, `paidAt`, `voidedAt` |
| `InvoiceItem` | Bill line snapshot for a session order item | `id`, `invoiceId`, `orderReference`, `nameSnapshot`, `quantity`, `unitPrice`, `lineTotal` |
| `InvoiceItemAddOn` | Add-on snapshot attached to an invoice line | `id`, `invoiceItemId`, `nameSnapshot`, `price` |

### POS Constraints
- A table can have only one active or bill-pending `TableSession`, enforced by a partial unique index in PostgreSQL.
- A session can have only one unpaid `Invoice`, enforced by a partial unique index in PostgreSQL.
- `Order` can optionally reference `RestaurantTable`, `TableSession` and `Invoice`; customer pickup/delivery orders leave these empty.
- `Payment.orderId` is optional while `Payment.invoiceId` is unique, supporting manual CASH/UPI/CARD invoice settlement and staff audit via `recordedByAdminId`.
- Seeded `RestaurantTable` records are idempotent demo tables for immediate admin POS use.

### Primary Key Strategy
- All primary keys use **CUID strings** (except `RestaurantSetting` which always has `id = 1`)
- Timestamps: `createdAt`/`updatedAt` on mutable records

### Indexes
- Order status and date columns
- Menu category availability and popularity
- Payment status and foreign-key lookups
- Cart token uniqueness

## Migration Workflow

### Local Development
```bash
# Generate Prisma client
npx prisma generate

# Create migration (development)
npx prisma migrate dev --name <migration_name>

# Deploy migrations (production/CI) — uses DIRECT_URL
npx prisma migrate deploy
```

### Neon Production Connections
- Use Neon's **pooled** connection string for `DATABASE_URL` (runtime Prisma Client).
- Use Neon's **direct/unpooled** connection string for `DIRECT_URL` (Prisma Migrate).
- Both URLs should include `sslmode=require`; apply schema changes only with `prisma migrate deploy`, never `migrate dev` or `db:reset` in production.
- `npm run db:seed` is idempotent: it creates missing demo data, preserves existing admin accounts and settings, and never modifies orders/carts. Re-running it refreshes the demo menu fields.

### CI/CD Pipeline
- On every push, GitHub Actions spins up PostgreSQL 16
- Runs `prisma generate` to ensure client is up to date
- Runs `prisma migrate deploy` to apply committed migrations
- Tests run against a dedicated test database
- Test setup applies migrations and re-seeds baseline data
- Order/cart tables reset before each test

## Seed Data

### Demo Menu Data
- **6 categories**: Gujarati Nasta, Breakfast, Snacks, Meals, Drinks, Sweets
- **22 menu items** with fictional INR prices
- Items have variants (sizes/options) and add-ons
- All prices are demo-only and fictional

### Seed Command
```bash
npm run db:seed
```

Seed data is idempotent - re-running refreshes demo menu records without duplicating them.

## Database Maintenance

### Reset Database (destructive)
```bash
npm run db:reset
```
Resets and reseeds the database.

### Create Test Database (existing volume)
```bash
docker compose exec db psql -U ais_user -d postgres -c "CREATE DATABASE ais_restaurant_test;"
```

## Limitations
- No real payment gateway integration (sandbox only)
- Seed data is demo-only and reseeding refreshes demo menu fields
- Concurrent price edits during checkout are not locked
- No email/SMS order notifications