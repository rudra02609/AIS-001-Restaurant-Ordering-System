import { z } from "zod";

export const orderStatusEnum = z.enum([
  "PLACED",
  "CONFIRMED",
  "PREPARING",
  "READY",
  "READY_FOR_PICKUP",
  "OUT_FOR_DELIVERY",
  "COMPLETED",
  "CANCELLED",
]);

export const adminOrderQuerySchema = z.object({
  status: orderStatusEnum.optional(),
  orderType: z.enum(["DELIVERY", "PICKUP", "DINE_IN"]).optional(),
  tableId: z.string().trim().min(1).optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  search: z.string().trim().min(1).max(80).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const updateOrderStatusSchema = z.object({
  status: orderStatusEnum,
  note: z.string().trim().max(300).optional(),
});

export const cancelOrderSchema = z.object({
  note: z.string().trim().max(300).optional(),
});

export const updatePaymentStatusSchema = z.object({
  status: z.enum(["PENDING", "PAID", "FAILED", "REFUNDED"]),
  failureReason: z.string().trim().max(200).optional(),
});

export type AdminOrderQuery = z.infer<typeof adminOrderQuerySchema>;
