import { asyncHandler } from "../../lib/async-handler";
import { sendCreated, sendSuccess } from "../../lib/response";
import { currentAdmin } from "../../middleware/auth";
import { getInput } from "../../middleware/validate";
import { generateInvoice } from "./billing-generate.service";
import { recordInvoicePayment } from "./billing-payment.service";
import { getInvoice, listInvoices } from "./billing-query.service";
import { voidInvoice } from "./billing-void.service";
import type { BillingQuery, RecordInvoicePaymentInput, VoidInvoiceInput } from "./billing.schemas";

export const handleListInvoices = asyncHandler(async (_req, res) => {
  const { query } = getInput<{ query: BillingQuery }>(res);
  const { invoices, total } = await listInvoices(query);
  sendSuccess(res, invoices, 200, {
    page: query.page,
    limit: query.limit,
    total,
    totalPages: Math.ceil(total / query.limit),
  });
});

export const handleGetInvoice = asyncHandler(async (req, res) => {
  sendSuccess(res, await getInvoice(req.params.id as string));
});

export const handleGenerateInvoice = asyncHandler(async (req, res) => {
  sendCreated(res, await generateInvoice(req.params.sessionId as string, currentAdmin(res).id));
});

export const handleVoidInvoice = asyncHandler(async (req, res) => {
  const { body } = getInput<{ body: VoidInvoiceInput }>(res);
  sendSuccess(res, await voidInvoice(req.params.id as string, body, currentAdmin(res).id));
});

export const handleRecordPayment = asyncHandler(async (req, res) => {
  const { body } = getInput<{ body: RecordInvoicePaymentInput }>(res);
  sendSuccess(res, await recordInvoicePayment(req.params.id as string, body, currentAdmin(res).id));
});
