import type { Prisma } from "@prisma/client";
import { moneyNumber } from "../../lib/money";

export const orderInclude = {
  items: { include: { customizations: true }, orderBy: { id: "asc" } },
  payments: { orderBy: { createdAt: "asc" } },
  statusHistory: { orderBy: { createdAt: "asc" } },
  table: { select: { id: true, number: true, capacity: true } },
  invoice: { select: { id: true, invoiceNumber: true, status: true, total: true, paidAt: true } },
} satisfies Prisma.OrderInclude;

export type OrderWithRelations = Prisma.OrderGetPayload<{ include: typeof orderInclude }>;

export function serializePayment(payment: OrderWithRelations["payments"][number]) {
  return {
    id: payment.id,
    method: payment.method,
    status: payment.status,
    amount: moneyNumber(payment.amount),
    provider: payment.provider,
    providerRef: payment.providerRef,
    failureReason: payment.failureReason,
    paidAt: payment.paidAt,
    createdAt: payment.createdAt,
    updatedAt: payment.updatedAt,
  };
}

export function serializeOrder(order: OrderWithRelations, options: { includeTrackingToken?: boolean; includeId?: boolean } = {}) {
  return {
    ...(options.includeId === false ? {} : { id: order.id }),
    reference: order.reference,
    ...(options.includeTrackingToken ? { trackingToken: order.trackingToken } : {}),
    status: order.status,
    orderType: order.orderType,
    source: order.createdByAdminId ? "STAFF" : "CUSTOMER",
    awaitingApproval: order.orderType === "DINE_IN" && order.status === "PLACED" && !order.createdByAdminId,
    tableId: order.tableId,
    tableSessionId: order.tableSessionId,
    invoiceId: order.invoiceId,
    table: order.table ? { id: order.table.id, number: order.table.number, capacity: order.table.capacity } : null,
    invoice: order.invoice
      ? {
          id: order.invoice.id,
          invoiceNumber: order.invoice.invoiceNumber,
          status: order.invoice.status,
          total: moneyNumber(order.invoice.total),
          paidAt: order.invoice.paidAt,
        }
      : null,
    customer: { name: order.customerName, phone: order.customerPhone },
    deliveryAddress: order.deliveryAddress,
    notes: order.notes,
    subtotal: moneyNumber(order.subtotal),
    taxAmount: moneyNumber(order.taxAmount),
    deliveryFee: moneyNumber(order.deliveryFee),
    total: moneyNumber(order.total),
    currency: order.currency,
    items: order.items.map((item) => ({
      id: item.id,
      menuItemId: item.menuItemId,
      name: item.nameSnapshot,
      variantName: item.variantNameSnapshot,
      unitPrice: moneyNumber(item.unitPrice),
      quantity: item.quantity,
      lineTotal: moneyNumber(item.lineTotal),
      instructions: item.instructions,
      addOns: item.customizations.map((entry) => ({
        id: entry.id,
        name: entry.nameSnapshot,
        price: moneyNumber(entry.price),
      })),
    })),
    payments: order.payments.map(serializePayment),
    statusHistory: order.statusHistory.map((entry) => ({
      status: entry.status,
      note: entry.note,
      createdAt: entry.createdAt,
    })),
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  };
}
