import type { Request } from "express";
import { asyncHandler } from "../../lib/async-handler";
import { sendCreated, sendSuccess } from "../../lib/response";
import { getInput } from "../../middleware/validate";
import type { CreateCustomerDineInOrderInput } from "./customer-dine-in.schemas";
import { createCustomerDineInOrder, listSelectableDineInTables } from "./customer-dine-in.service";

function withCartToken(
  req: Request,
  body: CreateCustomerDineInOrderInput,
): CreateCustomerDineInOrderInput {
  if (body.cartToken || body.items?.length) return body;
  const headerToken = req.header("x-cart-token")?.trim();
  return headerToken ? { ...body, cartToken: headerToken } : body;
}

export const handleListDineInTables = asyncHandler(async (_req, res) => {
  sendSuccess(res, await listSelectableDineInTables());
});

export const handleCreateCustomerDineInOrder = asyncHandler(async (req, res) => {
  const { body } = getInput<{ body: CreateCustomerDineInOrderInput }>(res);
  const order = await createCustomerDineInOrder(withCartToken(req, body));
  sendCreated(res, order);
});
