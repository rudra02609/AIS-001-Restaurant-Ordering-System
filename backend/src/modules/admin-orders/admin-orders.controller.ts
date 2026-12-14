import type { PaymentStatus, OrderStatus } from "@prisma/client";
import { asyncHandler } from "../../lib/async-handler";
import { sendSuccess } from "../../lib/response";
import { getInput } from "../../middleware/validate";
import type { AdminOrderQuery } from "./admin-orders.schemas";
import {
  getOrder,
  listOrders,
  updateOrderStatus,
  updatePaymentStatus,
} from "./admin-orders.service";

export const handleListOrders = asyncHandler(async (_req, res) => {
  const { query } = getInput<{ query: AdminOrderQuery }>(res);
  const { orders, total } = await listOrders(query);
  sendSuccess(res, orders, 200, {
    page: query.page,
    limit: query.limit,
    total,
    totalPages: Math.ceil(total / query.limit),
  });
});

export const handleGetOrder = asyncHandler(async (req, res) => {
  sendSuccess(res, await getOrder(req.params.id as string));
});

export const handleUpdateStatus = asyncHandler(async (req, res) => {
  const { body } = getInput<{ body: { status: OrderStatus; note?: string } }>(res);
  sendSuccess(res, await updateOrderStatus(req.params.id as string, body.status, body.note));
});

export const handleCancelOrder = asyncHandler(async (req, res) => {
  const { body } = getInput<{ body: { note?: string } }>(res);
  sendSuccess(res, await updateOrderStatus(req.params.id as string, "CANCELLED", body.note));
});

export const handleUpdatePayment = asyncHandler(async (req, res) => {
  const { body } = getInput<{ body: { status: PaymentStatus; failureReason?: string } }>(res);
  sendSuccess(res, await updatePaymentStatus(req.params.paymentId as string, body.status, body.failureReason));
});
