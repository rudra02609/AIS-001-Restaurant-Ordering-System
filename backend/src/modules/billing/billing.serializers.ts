import type { Prisma } from "@prisma/client";
import { moneyNumber } from "../../lib/money";

const paymentSelect = {
  id: true,
  method: true,
  status: true,
  amount: true,
  provider: true,
  providerRef: true,
  paidAt: true,
  createdAt: true,
  recordedByAdmin: { select: { id: true, name: true } },
} satisfies Prisma.PaymentSelect;

export const invoiceSummaryInclude = {
  session: { include: { table: { select: { id: true, number: true, capacity: true } } } },
  orders: { select: { id: true, reference: true, status: true, total: true }, orderBy: { createdAt: "asc" } },
  payments: { select: paymentSelect, orderBy: { createdAt: "asc" } },
} satisfies Prisma.InvoiceInclude;

export const invoiceDetailInclude = {
  ...invoiceSummaryInclude,
  createdBy: { select: { id: true, name: true } },
  voidedBy: { select: { id: true, name: true } },
  items: {
    orderBy: { id: "asc" },
    include: { addOns: { orderBy: { id: "asc" } } },
  },
} satisfies Prisma.InvoiceInclude;

export type InvoiceWithSummary = Prisma.InvoiceGetPayload<{ include: typeof invoiceSummaryInclude }>;
export type InvoiceWithDetail = Prisma.InvoiceGetPayload<{ include: typeof invoiceDetailInclude }>;

type InvoicePayment = InvoiceWithSummary["payments"][number];

function serializePayment(payment: InvoicePayment) {
  return {
    id: payment.id,
    method: payment.method,
    status: payment.status,
    amount: moneyNumber(payment.amount),
    provider: payment.provider,
    providerRef: payment.providerRef,
    paidAt: payment.paidAt,
    createdAt: payment.createdAt,
    recordedBy: payment.recordedByAdmin
      ? { id: payment.recordedByAdmin.id, name: payment.recordedByAdmin.name }
      : null,
  };
}

export function serializeInvoiceSummary(invoice: InvoiceWithSummary) {
  return {
    id: invoice.id,
    invoiceNumber: invoice.invoiceNumber,
    status: invoice.status,
    sessionId: invoice.sessionId,
    sessionStatus: invoice.session.status,
    sessionStartedAt: invoice.session.startedAt,
    table: {
      id: invoice.session.table.id,
      number: invoice.session.table.number,
      capacity: invoice.session.table.capacity,
    },
    orders: invoice.orders.map((order) => ({
      id: order.id,
      reference: order.reference,
      status: order.status,
      total: moneyNumber(order.total),
    })),
    subtotal: moneyNumber(invoice.subtotal),
    taxAmount: moneyNumber(invoice.taxAmount),
    discountAmount: moneyNumber(invoice.discountAmount),
    total: moneyNumber(invoice.total),
    taxPercent: moneyNumber(invoice.taxPercent),
    currency: invoice.currency,
    restaurant: {
      name: invoice.restaurantName,
      phone: invoice.restaurantPhone,
      email: invoice.restaurantEmail,
      address: invoice.restaurantAddress,
      logoUrl: invoice.restaurantLogoUrl,
    },
    payments: invoice.payments.map(serializePayment),
    createdAt: invoice.createdAt,
    updatedAt: invoice.updatedAt,
    paidAt: invoice.paidAt,
  };
}

export function serializeInvoice(invoice: InvoiceWithDetail) {
  return {
    ...serializeInvoiceSummary(invoice),
    items: invoice.items.map((item) => ({
      id: item.id,
      orderId: item.orderId,
      orderReference: item.orderReference,
      menuItemId: item.menuItemId,
      name: item.nameSnapshot,
      variantName: item.variantNameSnapshot,
      unitPrice: moneyNumber(item.unitPrice),
      quantity: item.quantity,
      lineTotal: moneyNumber(item.lineTotal),
      instructions: item.instructions,
      addOns: item.addOns.map((addOn) => ({
        id: addOn.id,
        name: addOn.nameSnapshot,
        price: moneyNumber(addOn.price),
      })),
    })),
    voidReason: invoice.voidReason,
    voidedAt: invoice.voidedAt,
    voidedBy: invoice.voidedBy ? { id: invoice.voidedBy.id, name: invoice.voidedBy.name } : null,
    createdBy: invoice.createdBy ? { id: invoice.createdBy.id, name: invoice.createdBy.name } : null,
  };
}
