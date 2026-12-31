import { Router } from "express";
import { createRateLimiter } from "../../middleware/rate-limit";
import { validate } from "../../middleware/validate";
import { handleCreateCustomerDineInOrder, handleListDineInTables } from "./customer-dine-in.controller";
import { createCustomerDineInOrderSchema } from "./customer-dine-in.schemas";

const orderLimiter = createRateLimiter({
  windowMs: 5 * 60 * 1000,
  max: 20,
  message: "Too many dine-in order requests. Please wait a moment and try again.",
});

export const customerDineInRouter = Router();

customerDineInRouter.get("/tables", handleListDineInTables);
customerDineInRouter.post(
  "/orders",
  orderLimiter,
  validate({ body: createCustomerDineInOrderSchema }),
  handleCreateCustomerDineInOrder,
);
