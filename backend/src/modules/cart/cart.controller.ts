import type { Request, Response } from "express";
import { asyncHandler } from "../../lib/async-handler";
import { badRequest } from "../../lib/errors";
import { sendCreated, sendSuccess } from "../../lib/response";
import { getInput } from "../../middleware/validate";
import type { AddCartItemInput, UpdateCartItemInput } from "./cart.schemas";
import { addCartItem, clearCart, createCart, getCart, quoteCart, removeCartItem, updateCartItem } from "./cart.service";

function tokenFrom(req: Request): string | undefined {
  return req.header("x-cart-token")?.trim() || undefined;
}

function requireToken(req: Request): string {
  const token = tokenFrom(req);
  if (!token) throw badRequest("Missing x-cart-token header");
  return token;
}

function orderTypeOf(_req: Request, res: Response): "DELIVERY" | "PICKUP" {
  const input = getInput<{ query?: { orderType: "DELIVERY" | "PICKUP" } }>(res);
  return input?.query?.orderType ?? "DELIVERY";
}

export const handleCreateCart = asyncHandler(async (_req, res) => {
  const cart = await createCart();
  const quote = await quoteCart(cart, "DELIVERY");
  sendCreated(res, { token: cart.token, items: [], pricing: quote.pricing });
});

export const handleGetCart = asyncHandler(async (req, res) => {
  const cart = await getCart(requireToken(req), orderTypeOf(req, res));
  sendSuccess(res, cart);
});

export const handleAddItem = asyncHandler(async (req, res) => {
  const { body } = getInput<{ body: AddCartItemInput }>(res);
  const cart = await addCartItem(tokenFrom(req), body, orderTypeOf(req, res));
  sendSuccess(res, cart, 201);
});

export const handleUpdateItem = asyncHandler(async (req, res) => {
  const { body } = getInput<{ body: UpdateCartItemInput }>(res);
  const cart = await updateCartItem(requireToken(req), req.params.itemId as string, body, orderTypeOf(req, res));
  sendSuccess(res, cart);
});

export const handleRemoveItem = asyncHandler(async (req, res) => {
  const cart = await removeCartItem(requireToken(req), req.params.itemId as string, orderTypeOf(req, res));
  sendSuccess(res, cart);
});

export const handleClearCart = asyncHandler(async (req, res) => {
  const cart = await clearCart(requireToken(req), orderTypeOf(req, res));
  sendSuccess(res, cart);
});
