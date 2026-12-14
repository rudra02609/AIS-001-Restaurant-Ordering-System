import { asyncHandler } from "../../lib/async-handler";
import { sendSuccess } from "../../lib/response";
import { getInput } from "../../middleware/validate";
import type { ConfirmSandboxInput } from "./payments.schemas";import { confirmSandboxPayment, getSandboxPayment } from "./payments.service";

export const handleConfirmSandbox = asyncHandler(async (_req, res) => {
  const { body } = getInput<{ body: ConfirmSandboxInput }>(res);
  const result = await confirmSandboxPayment(body);
  sendSuccess(res, result);
});

export const handleGetSandbox = asyncHandler(async (req, res) => {
  const { query } = getInput<{ query: { trackingToken: string } }>(res);
  const result = await getSandboxPayment(req.params.paymentId as string, query.trackingToken);
  sendSuccess(res, result);
});
