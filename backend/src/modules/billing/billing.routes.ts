import { Router } from "express";
import { validate } from "../../middleware/validate";
import {
  handleGenerateInvoice,
  handleGetInvoice,
  handleListInvoices,
  handleRecordPayment,
  handleVoidInvoice,
} from "./billing.controller";
import {
  billingQuerySchema,
  invoiceIdSchema,
  recordInvoicePaymentSchema,
  sessionIdParamSchema,
  voidInvoiceSchema,
} from "./billing.schemas";

export const billingRouter = Router();

billingRouter.get("/invoices", validate({ query: billingQuerySchema }), handleListInvoices);
billingRouter.get("/invoices/:id", validate({ params: invoiceIdSchema }), handleGetInvoice);
billingRouter.post(
  "/invoices/:id/void",
  validate({ params: invoiceIdSchema, body: voidInvoiceSchema }),
  handleVoidInvoice,
);
billingRouter.post(
  "/invoices/:id/payment",
  validate({ params: invoiceIdSchema, body: recordInvoicePaymentSchema }),
  handleRecordPayment,
);
billingRouter.post(
  "/sessions/:sessionId/generate",
  validate({ params: sessionIdParamSchema }),
  handleGenerateInvoice,
);
