import { Router } from "express";
import { validate } from "../../middleware/validate";
import {
  handleCancelOrder,
  handleGetOrder,
  handleListOrders,
  handleUpdatePayment,
  handleUpdateStatus,
} from "./admin-orders.controller";
import {
  adminOrderQuerySchema,
  cancelOrderSchema,
  updateOrderStatusSchema,
  updatePaymentStatusSchema,
} from "./admin-orders.schemas";
import { idParamSchema } from "../admin-menu/admin-menu.schemas";
import { z } from "zod";

const paymentParamSchema = z.object({ paymentId: z.string().trim().min(1) });

export const adminOrdersRouter = Router();

adminOrdersRouter.get("/", validate({ query: adminOrderQuerySchema }), handleListOrders);
adminOrdersRouter.get("/:id", validate({ params: idParamSchema }), handleGetOrder);
adminOrdersRouter.patch(
  "/:id/status",
  validate({ body: updateOrderStatusSchema, params: idParamSchema }),
  handleUpdateStatus,
);
adminOrdersRouter.post(
  "/:id/cancel",
  validate({ body: cancelOrderSchema, params: idParamSchema }),
  handleCancelOrder,
);
adminOrdersRouter.patch(
  "/payments/:paymentId",
  validate({ body: updatePaymentStatusSchema, params: paymentParamSchema }),
  handleUpdatePayment,
);
