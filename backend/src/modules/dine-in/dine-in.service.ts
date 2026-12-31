import { prisma } from "../../db/prisma";
import { badRequest, conflict, notFound } from "../../lib/errors";
import { orderReference, randomToken } from "../../lib/tokens";
import { calculateTotals, getPricingSettings, priceItems } from "../pricing/pricing.service";
import { orderInclude, serializeOrder } from "../orders/orders.serializers";
import type { CreateDineInOrderInput } from "./dine-in.schemas";

export async function createDineInOrder(input: CreateDineInOrderInput, adminId: string) {
  const settings = await getPricingSettings();
  const lines = await priceItems(input.items);
  const totals = calculateTotals(lines, settings, "DINE_IN");
  const order = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "id" FROM "RestaurantTable" WHERE "id" = ${input.tableId} FOR UPDATE`;
    const table = await tx.restaurantTable.findUnique({
      where: { id: input.tableId },
      include: {
        sessions: {
          where: { status: { in: ["ACTIVE", "BILL_PENDING"] } },
          orderBy: { startedAt: "desc" },
          take: 1,
          include: {
            invoices: { where: { status: { in: ["UNPAID", "PAID"] } }, select: { id: true } },
          },
        },
      },
    });
    if (!table) throw notFound("Table not found");
    if (!table.isActive || table.status === "UNAVAILABLE") {
      throw badRequest("This table is not available for dine-in orders");
    }
    const session = table.sessions[0];
    if (!session) throw badRequest("Start a table session before adding an order");
    if (session.status !== "ACTIVE" || session.invoices.length > 0) {
      throw conflict("This table bill is finalized; close the session to start new orders");
    }
    return tx.order.create({
      data: {
        reference: orderReference(),
        trackingToken: randomToken(32),
        customerName: input.customerName || `Table ${table.number}`,
        customerPhone: input.customerPhone || "0000000000",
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
        createdByAdminId: adminId,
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
              create: line.addOns.map((entry) => ({
                addOnId: entry.addOnId,
                nameSnapshot: entry.name,
                price: entry.price,
              })),
            },
          })),
        },
        statusHistory: { create: { status: "PLACED", note: "Dine-in order placed" } },
      },
      include: orderInclude,
    });
  });
  return serializeOrder(order);
}
