import { Router } from "express";
import { validate } from "../../middleware/validate";
import { handleCreateOrder, handleTrackOrder } from "./orders.controller";
import { createOrderSchema, trackingParamSchema } from "./orders.schemas";

export const ordersRouter = Router();

ordersRouter.post("/", validate({ body: createOrderSchema }), handleCreateOrder);
ordersRouter.get(
  "/track/:trackingToken",
  validate({ params: trackingParamSchema }),
  handleTrackOrder,
);
