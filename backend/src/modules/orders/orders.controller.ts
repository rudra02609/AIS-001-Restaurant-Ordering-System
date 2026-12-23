import type { Request } from "express";
import { asyncHandler } from "../../lib/async-handler";
import { sendCreated, sendSuccess } from "../../lib/response";
import { getInput } from "../../middleware/validate";
import type { CreateOrderInput } from "./orders.schemas";
import { createOrder, trackOrder } from "./orders.service";

function withCartToken(req: Request, body: CreateOrderInput): CreateOrderInput {
  if (body.cartToken || body.items?.length) return body;
  const headerToken = req.header("x-cart-token")?.trim();
  return headerToken ? { ...body, cartToken: headerToken } : body;
}

export const handleCreateOrder = asyncHandler(async (req, res) => {
  const { body } = getInput<{ body: CreateOrderInput }>(res);
  const order = await createOrder(withCartToken(req, body));
  sendCreated(res, order);
});

export const handleTrackOrder = asyncHandler(async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const order = await trackOrder(req.params.trackingToken as string);
  sendSuccess(res, order);
});
