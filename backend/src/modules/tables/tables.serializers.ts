import type { Prisma } from "@prisma/client";
import { money, moneyNumber } from "../../lib/money";
import { orderInclude, serializeOrder } from "../orders/orders.serializers";

export const tableSummaryInclude = {
  sessions: {
    where: { status: { in: ["ACTIVE", "BILL_PENDING"] } },
    orderBy: { startedAt: "desc" },
    take: 1,
    include: {
      orders: {
        select: { id: true, status: true, orderType: true, createdByAdminId: true, subtotal: true, total: true, createdAt: true },
      },
      invoices: {
        orderBy: { createdAt: "desc" },
        take: 2,
        select: { id: true, invoiceNumber: true, status: true, total: true, createdAt: true, paidAt: true },
      },
    },
  },
} satisfies Prisma.RestaurantTableInclude;

export const tableDetailInclude = {
  sessions: {
    where: { status: { in: ["ACTIVE", "BILL_PENDING"] } },
    orderBy: { startedAt: "desc" },
    take: 1,
    include: {
      orders: { include: orderInclude, orderBy: { createdAt: "asc" } },
      invoices: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true, invoiceNumber: true, status: true, subtotal: true, taxAmount: true,
          discountAmount: true, total: true, createdAt: true, paidAt: true, voidedAt: true,
        },
      },
    },
  },
} satisfies Prisma.RestaurantTableInclude;

export type TableWithSummary = Prisma.RestaurantTableGetPayload<{ include: typeof tableSummaryInclude }>;
export type TableWithDetail = Prisma.RestaurantTableGetPayload<{ include: typeof tableDetailInclude }>;

function minutesSince(value: Date): number {
  return Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60000));
}

function isPendingApproval(order: { orderType: string; status: string; createdByAdminId: string | null }): boolean {
  return order.orderType === "DINE_IN" && order.status === "PLACED" && !order.createdByAdminId;
}

function serializeInvoiceSummary(invoice: TableWithDetail["sessions"][number]["invoices"][number]) {
  return {
    id: invoice.id, invoiceNumber: invoice.invoiceNumber, status: invoice.status,
    subtotal: moneyNumber(invoice.subtotal), taxAmount: moneyNumber(invoice.taxAmount),
    discountAmount: moneyNumber(invoice.discountAmount), total: moneyNumber(invoice.total),
    createdAt: invoice.createdAt, paidAt: invoice.paidAt, voidedAt: invoice.voidedAt,
  };
}

export function serializeTableSummary(table: TableWithSummary) {
  const session = table.sessions[0] ?? null;
  const openInvoice = session?.invoices.find((invoice) => invoice.status === "UNPAID") ?? null;
  const orders = session?.orders ?? [];
  const pendingApprovalCount = orders.filter(isPendingApproval).length;
  const accepted = orders.filter((o) => o.status !== "CANCELLED" && !isPendingApproval(o));
  const subtotal = accepted.reduce((sum, order) => sum.add(order.subtotal), money(0));
  return {
    id: table.id, number: table.number, capacity: table.capacity,
    status: table.isActive ? table.status : "UNAVAILABLE", isActive: table.isActive,
    activeSession: session
      ? {
          id: session.id, status: session.status, startedAt: session.startedAt,
          occupantMinutes: minutesSince(session.startedAt),
          pendingApprovalCount,
          acceptedOrderCount: accepted.length,
          activeOrderCount: accepted.filter((o) => o.status !== "COMPLETED").length,
          orderCount: accepted.length, subtotal: moneyNumber(subtotal),
          openInvoice: openInvoice
            ? { id: openInvoice.id, invoiceNumber: openInvoice.invoiceNumber, status: openInvoice.status, total: moneyNumber(openInvoice.total), createdAt: openInvoice.createdAt }
            : null,
        }
      : null,
    createdAt: table.createdAt, updatedAt: table.updatedAt,
  };
}

export function serializeTableDetail(table: TableWithDetail) {
  const session = table.sessions[0] ?? null;
  const orders = session?.orders ?? [];
  const pendingApprovalCount = orders.filter(isPendingApproval).length;
  const accepted = orders.filter((o) => o.status !== "CANCELLED" && !isPendingApproval(o));
  const subtotal = accepted.reduce((sum, order) => sum.add(order.subtotal), money(0));
  const taxAmount = accepted.reduce((sum, order) => sum.add(order.taxAmount), money(0));
  const total = accepted.reduce((sum, order) => sum.add(order.total), money(0));
  return {
    id: table.id, number: table.number, capacity: table.capacity,
    status: table.isActive ? table.status : "UNAVAILABLE", isActive: table.isActive,
    activeSession: session
      ? {
          id: session.id, status: session.status, startedAt: session.startedAt,
          occupantMinutes: minutesSince(session.startedAt),
          pendingApprovalCount,
          acceptedOrderCount: accepted.length,
          orderCount: accepted.length,
          activeOrderCount: accepted.filter((o) => o.status !== "COMPLETED").length,
          orders: orders.map((order) => serializeOrder(order)),
          invoices: session.invoices.map(serializeInvoiceSummary),
          subtotal: moneyNumber(subtotal), taxAmount: moneyNumber(taxAmount), total: moneyNumber(total),
        }
      : null,
    createdAt: table.createdAt, updatedAt: table.updatedAt,
  };
}
