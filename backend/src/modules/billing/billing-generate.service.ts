import { prisma } from "../../db/prisma";
import { badRequest, conflict, notFound } from "../../lib/errors";
import { money, roundMoney } from "../../lib/money";
import { invoiceNumber } from "../../lib/tokens";
import { getInvoice } from "./billing-query.service";

const DEFAULT_LOGO = "/logo/aangan-logo-emerald-gold.png";

export async function generateInvoice(sessionId: string, adminId: string) {
  let invoiceId = "";
  await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "id" FROM "TableSession" WHERE "id" = ${sessionId} FOR UPDATE`;
    const session = await tx.tableSession.findUnique({
      where: { id: sessionId },
      include: {
        table: true,
        orders: {
          where: { status: { not: "CANCELLED" }, invoiceId: null },
          orderBy: { createdAt: "asc" },
          include: { items: { include: { customizations: true } } },
        },
        invoices: { where: { status: "UNPAID" }, select: { id: true } },
      },
    });
    if (!session) throw notFound("Table session not found");
    if (session.status === "CLOSED") throw badRequest("Closed sessions cannot be billed");
    if (session.invoices.length > 0 || session.status === "BILL_PENDING") {
      throw conflict("This session already has a generated bill");
    }
    const pendingCustomerOrders = await tx.order.count({
      where: {
        tableSessionId: sessionId,
        orderType: "DINE_IN",
        status: "PLACED",
        createdByAdminId: null,
      },
    });
    if (pendingCustomerOrders > 0) {
      throw badRequest("Accept or reject all pending customer orders before generating the bill");
    }
    const eligibleOrders = session.orders.filter(
      (order) => !(order.orderType === "DINE_IN" && order.status === "PLACED" && !order.createdByAdminId),
    );
    if (eligibleOrders.length === 0) {
      throw badRequest("No accepted unbilled orders are available for this session");
    }
    const settings = await tx.restaurantSetting.findUnique({ where: { id: 1 } });
    if (!settings) throw notFound("Restaurant settings are not configured");
    const subtotal = roundMoney(eligibleOrders.reduce((sum, order) => sum.add(order.subtotal), money(0)));
    const taxAmount = roundMoney(eligibleOrders.reduce((sum, order) => sum.add(order.taxAmount), money(0)));
    const discountAmount = money(0);
    const total = roundMoney(subtotal.add(taxAmount).sub(discountAmount));
    const items = eligibleOrders.flatMap((order) =>
      order.items.map((item) => ({
        orderId: order.id,
        orderReference: order.reference,
        menuItemId: item.menuItemId,
        nameSnapshot: item.nameSnapshot,
        variantNameSnapshot: item.variantNameSnapshot,
        unitPrice: item.unitPrice,
        quantity: item.quantity,
        lineTotal: item.lineTotal,
        instructions: item.instructions,
        ...(item.customizations.length > 0
          ? {
              addOns: {
                create: item.customizations.map((entry) => ({
                  nameSnapshot: entry.nameSnapshot,
                  price: entry.price,
                })),
              },
            }
          : {}),
      })),
    );
    const logoUrl = settings.logoUrl?.startsWith("/logo/") ? settings.logoUrl : DEFAULT_LOGO;
    const created = await tx.invoice.create({
      data: {
        invoiceNumber: invoiceNumber(),
        sessionId,
        status: "UNPAID",
        subtotal,
        taxAmount,
        discountAmount,
        total,
        currency: settings.currency,
        taxPercent: settings.taxPercent,
        restaurantName: settings.name,
        restaurantPhone: settings.phone,
        restaurantEmail: settings.email,
        restaurantAddress: `${settings.addressLine}, ${settings.city}`,
        restaurantLogoUrl: logoUrl,
        createdByAdminId: adminId,
        items: { create: items },
      },
      select: { id: true },
    });
    invoiceId = created.id;
    await tx.order.updateMany({
      where: { id: { in: eligibleOrders.map((order) => order.id) } },
      data: { invoiceId },
    });
    await tx.tableSession.update({ where: { id: sessionId }, data: { status: "BILL_PENDING" } });
    await tx.restaurantTable.update({
      where: { id: session.tableId },
      data: { status: "BILL_PENDING" },
    });
  });
  return getInvoice(invoiceId);
}
