import { z } from "zod";

export const invoiceIdSchema = z.object({ id: z.string().trim().min(1) });
export const sessionIdParamSchema = z.object({ sessionId: z.string().trim().min(1) });

export const billingQuerySchema = z.object({
  status: z.enum(["UNPAID", "PAID", "VOID"]).optional(),
  method: z.enum(["CASH", "UPI", "CARD"]).optional(),
  search: z.string().trim().min(1).max(80).optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const voidInvoiceSchema = z
  .object({ reason: z.string().trim().min(2).max(300).optional() })
  .default({});

export const recordInvoicePaymentSchema = z.object({
  method: z.enum(["CASH", "UPI", "CARD"]),
  amount: z.coerce.number().positive().max(10000000),
});

export type BillingQuery = z.infer<typeof billingQuerySchema>;
export type VoidInvoiceInput = z.infer<typeof voidInvoiceSchema>;
export type RecordInvoicePaymentInput = z.infer<typeof recordInvoicePaymentSchema>;
