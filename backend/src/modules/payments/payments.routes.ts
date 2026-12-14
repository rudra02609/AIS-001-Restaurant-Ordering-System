import { Router } from "express";
import { validate } from "../../middleware/validate";
import { handleConfirmSandbox, handleGetSandbox } from "./payments.controller";
import { confirmSandboxSchema, paymentParamSchema, sandboxQuerySchema } from "./payments.schemas";

export const paymentsRouter = Router();

paymentsRouter.post("/sandbox/confirm", validate({ body: confirmSandboxSchema }), handleConfirmSandbox);
paymentsRouter.get(
  "/sandbox/:paymentId",
  validate({ params: paymentParamSchema, query: sandboxQuerySchema }),
  handleGetSandbox,
);
