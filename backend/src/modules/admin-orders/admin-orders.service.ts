import type { OrderStatus, PaymentStatus, Prisma } from "@prisma/client";
import { prisma } from "../../db/prisma";
import { badRequest, conflict, notFound } from "../../lib/errors";
import { orderInclude, serializeOrder, serializePayment } from "../orders/orders.serializers";
import { assertTransition } from "./order-status";
import type { AdminOrderQuery } from "./admin-orders.schemas";

export async function listOrders(query: AdminOrderQuery) {
  const where: Prisma.OrderWhereInput = {};
  if (query.status) where.status = query.status;
  if (query.orderType) where.orderType = query.orderType;
  if (query.tableId) where.tableId = query.tableId;
  if (query.from || query.to) {
    where.createdAt = {
      ...(query.from ? { gte: query.from } : {}),
      ...(query.to ? { lte: query.to } : {}),
    };
  }
  if (query.search) {
    where.OR = [
      { reference: { contains: query.search, mode: "insensitive" } },
      { customerPhone: { contains: query.search } },
      { customerName: { contains: query.search, mode: "insensitive" } },
      { table: { is: { number: { contains: query.search, mode: "insensitive" } } } },
    ];
  }
  const [orders, total] = await prisma.$transaction([
    prisma.order.findMany({
      where,
      include: orderInclude,
      orderBy: { createdAt: "desc" },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    }),
    prisma.order.count({ where }),
  ]);
  return { orders: orders.map((order) => serializeOrder(order)), total };
}

export async function getOrder(id: string) {
  const order = await prisma.order.findUnique({ where: { id }, include: orderInclude });
  if (!order) throw notFound("Order not found");
  return serializeOrder(order);
}

export async function updateOrderStatus(id: string, status: OrderStatus, note?: string) {
  await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id },
      include: { tableSession: { select: { status: true } } },
    });
    if (!order) throw notFound("Order not found");
    assertTransition(order.status, status, order.orderType);
    if (status === "CANCELLED" && order.invoiceId) {
      throw badRequest("Void the current bill before cancelling a billed dine-in order");
    }
    if (order.orderType === "DINE_IN" && status === "CONFIRMED" && !order.createdByAdminId) {
      if (!order.tableSession || order.tableSession.status !== "ACTIVE") {
        throw conflict("Cannot accept an order for a table session that is no longer active");
      }
    }
    const updated = await tx.order.updateMany({
      where: { id, status: order.status },
      data: { status },
    });
    if (updated.count === 0) {
      throw conflict("Order status was already updated by another staff member");
    }
    await tx.orderStatusHistory.create({
      data: { orderId: id, status, note: note ?? `Status changed to ${status}` },
    });
  });
  return getOrder(id);
}

const PAYMENT_TRANSITIONS: Record<PaymentStatus, PaymentStatus[]> = {
  PENDING: ["PAID", "FAILED"],
  PAID: ["REFUNDED"],
  FAILED: ["PENDING"],
  REFUNDED: [],
};

export async function updatePaymentStatus(paymentId: string, status: PaymentStatus, failureReason?: string) {
  const payment = await prisma.payment.findUnique({ where: { id: paymentId } });
  if (!payment) throw notFound("Payment not found");
  if (!PAYMENT_TRANSITIONS[payment.status].includes(status)) {
    throw badRequest(`Cannot change payment status from ${payment.status} to ${status}`);
  }
  const updated = await prisma.payment.update({
    where: { id: paymentId },
    data: {
      status,
      ...(status === "PAID" ? { paidAt: new Date() } : {}),
      ...(status === "FAILED" ? { failureReason: failureReason ?? "Marked failed by admin" } : {}),
    },
  });
  return serializePayment(updated);
}
