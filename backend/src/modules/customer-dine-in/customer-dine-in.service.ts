import { prisma } from "../../db/prisma";
import { badRequest, conflict } from "../../lib/errors";
import { orderReference, randomToken } from "../../lib/tokens";
import { getCartRecord } from "../cart/cart.service";
import { orderInclude, serializeOrder } from "../orders/orders.serializers";
import { calculateTotals, getPricingSettings, priceItems, type PriceRequestItem } from "../pricing/pricing.service";
import type { CreateCustomerDineInOrderInput } from "./customer-dine-in.schemas";

const MAX_PENDING_PER_SESSION = 5;

const activeSessionInclude = {
  sessions: {
    where: { status: { in: ["ACTIVE", "BILL_PENDING"] as ("ACTIVE" | "BILL_PENDING")[] } },
    orderBy: { startedAt: "desc" as const },
    take: 1,
    include: {
      invoices: { where: { status: { in: ["UNPAID", "PAID"] as ("UNPAID" | "PAID")[] } }, select: { id: true } },
    },
  },
};

export async function listSelectableDineInTables() {
  const tables = await prisma.restaurantTable.findMany({
    where: { isActive: true },
    select: {
      id: true,
      number: true,
      capacity: true,
      status: true,
      sessions: {
        where: { status: { in: ["ACTIVE", "BILL_PENDING"] } },
        orderBy: { startedAt: "desc" },
        take: 1,
        select: {
          status: true,
          invoices: { where: { status: { in: ["UNPAID", "PAID"] } }, select: { id: true } },
        },
      },
    },
  });
  return tables
    .map((table) => {
      const session = table.sessions[0] ?? null;
      const eligible =
        table.status === "OCCUPIED" &&
        Boolean(session) &&
        session?.status === "ACTIVE" &&
        (session?.invoices.length ?? 0) === 0;
      return { id: table.id, number: table.number, capacity: table.capacity, eligible };
    })
    .sort((a, b) => a.number.localeCompare(b.number, undefined, { numeric: true }));
}

async function resolveItems(input: CreateCustomerDineInOrderInput) {
  if (input.items?.length) {
    return { items: input.items.map((item) => ({ ...item })) as PriceRequestItem[], cartId: null };
  }
  if (!input.cartToken) throw badRequest("Provide order items or a cart token");
  const cart = await getCartRecord(input.cartToken);
  if (cart.items.length === 0) throw badRequest("Cart is empty");
  const items: PriceRequestItem[] = cart.items.map((item) => ({
    menuItemId: item.menuItemId,
    variantId: item.variantId,
    quantity: item.quantity,
    addOnIds: item.addOns.map((link) => link.addOnId),
    instructions: item.instructions,
  }));
  return { items, cartId: cart.id };
}

export async function createCustomerDineInOrder(input: CreateCustomerDineInOrderInput) {
  const settings = await getPricingSettings();
  const { items, cartId } = await resolveItems(input);
  const lines = await priceItems(items);
  const totals = calculateTotals(lines, settings, "DINE_IN");
  const order = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "id" FROM "RestaurantTable" WHERE "id" = ${input.tableId} FOR UPDATE`;
    const table = await tx.restaurantTable.findUnique({ where: { id: input.tableId }, include: activeSessionInclude });
    if (!table || !table.isActive || table.status === "UNAVAILABLE") {
      throw badRequest("This table is not available for dine-in orders");
    }
    const session = table.sessions[0];
    if (!session || table.status !== "OCCUPIED") {
      throw badRequest("Please ask our restaurant staff to assign you a table before placing a dine-in order.");
    }
    await tx.$queryRaw`SELECT "id" FROM "TableSession" WHERE "id" = ${session.id} FOR UPDATE`;
    if (session.status !== "ACTIVE" || session.invoices.length > 0) {
      throw conflict("This table bill is finalized and cannot accept new orders");
    }
    const pendingCount = await tx.order.count({
      where: {
        tableSessionId: session.id,
        orderType: "DINE_IN",
        status: "PLACED",
        createdByAdminId: null,
      },
    });
    if (pendingCount >= MAX_PENDING_PER_SESSION) {
      throw conflict("This table already has several orders awaiting confirmation. Please ask our staff for assistance.");
    }
    const created = await tx.order.create({
      data: {
        reference: orderReference(),
        trackingToken: randomToken(32),
        customerName: input.customerName,
        customerPhone: input.customerPhone,
        orderType: "DINE_IN",
        deliveryAddress: null,
        notes: input.notes,
        subtotal: totals.subtotal,
        taxAmount: totals.taxAmount,
        deliveryFee: totals.deliveryFee,
        total: totals.total,
        currency: totals.currency,
        tableId: table.id,
        tableSessionId: session.id,
        createdByAdminId: null,
        items: {
          create: lines.map((line) => ({
            menuItemId: line.menuItemId,
            variantId: line.variantId,
            nameSnapshot: line.name,
            variantNameSnapshot: line.variantName,
            unitPrice: line.unitPrice,
            quantity: line.quantity,
            lineTotal: line.lineTotal,
            instructions: line.instructions,
            customizations: {
              create: line.addOns.map((e) => ({ addOnId: e.addOnId, nameSnapshot: e.name, price: e.price })),
            },
          })),
        },
        statusHistory: { create: { status: "PLACED", note: "Customer dine-in order awaiting staff approval" } },
      },
      include: orderInclude,
    });
    if (cartId) await tx.cartItem.deleteMany({ where: { cartId } });
    return created;
  });
  return serializeOrder(order, { includeTrackingToken: true });
}
