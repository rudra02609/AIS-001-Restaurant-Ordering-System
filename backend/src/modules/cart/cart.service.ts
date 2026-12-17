import type { OrderType, Prisma } from "@prisma/client";
import { prisma } from "../../db/prisma";
import { notFound } from "../../lib/errors";
import { randomToken } from "../../lib/tokens";
import {
  calculateTotals,
  getPricingSettings,
  priceItems,
  serializeLines,
  type PriceRequestItem,
} from "../pricing/pricing.service";
import type { AddCartItemInput, UpdateCartItemInput } from "./cart.schemas";

export const cartInclude = {
  items: {
    include: { menuItem: true, variant: true, addOns: { include: { addOn: true } } },
    orderBy: { createdAt: "asc" },
  },
} satisfies Prisma.CartInclude;

export type CartWithItems = Prisma.CartGetPayload<{ include: typeof cartInclude }>;

export async function createCart() {
  return prisma.cart.create({ data: { token: randomToken(24) }, include: cartInclude });
}

export async function getCartRecord(token: string) {
  const cart = await prisma.cart.findUnique({ where: { token }, include: cartInclude });
  if (!cart) throw notFound("Cart not found");
  return cart;
}

export async function resolveCart(token?: string) {
  return token ? getCartRecord(token) : createCart();
}

export function cartRequestItems(cart: CartWithItems): PriceRequestItem[] {
  return cart.items.map((item) => ({
    menuItemId: item.menuItemId,
    variantId: item.variantId,
    quantity: item.quantity,
    addOnIds: item.addOns.map((link) => link.addOnId),
    instructions: item.instructions,
  }));
}

export async function quoteCart(cart: CartWithItems, orderType: OrderType) {
  const lines = await priceItems(cartRequestItems(cart));
  const settings = await getPricingSettings();
  return { lines, pricing: calculateTotals(lines, settings, orderType) };
}

export async function getCart(token: string, orderType: OrderType) {
  const cart = await getCartRecord(token);
  const { lines, pricing } = await quoteCart(cart, orderType);
  const serialized = serializeLines(lines);
  const items = cart.items.map((cartItem, index) => {
    const line = serialized[index];
    if (!line) throw new Error("Cart pricing mismatch");
    return {
      id: cartItem.id,
      slug: cartItem.menuItem.slug,
      imageUrl: cartItem.menuItem.imageUrl,
      ...line,
    };
  });
  return { token: cart.token, items, pricing };
}

export async function addCartItem(token: string | undefined, input: AddCartItemInput, orderType: OrderType) {
  const cart = await resolveCart(token);
  const addOnIds = [...new Set(input.addOnIds)];
  await priceItems([{ ...input, addOnIds }]);
  await prisma.cartItem.create({
    data: {
      cartId: cart.id,
      menuItemId: input.menuItemId,
      variantId: input.variantId ?? null,
      quantity: input.quantity,
      instructions: input.instructions ?? null,
      addOns: { create: addOnIds.map((addOnId) => ({ addOnId })) },
    },
  });
  return getCart(cart.token, orderType);
}

export async function updateCartItem(
  token: string,
  itemId: string,
  input: UpdateCartItemInput,
  orderType: OrderType,
) {
  const cart = await getCartRecord(token);
  const item = cart.items.find((entry) => entry.id === itemId);
  if (!item) throw notFound("Cart item not found");
  if (input.quantity === 0) {
    await prisma.cartItem.delete({ where: { id: item.id } });
  } else {
    await prisma.cartItem.update({
      where: { id: item.id },
      data: {
        quantity: input.quantity,
        ...(input.instructions !== undefined ? { instructions: input.instructions } : {}),
      },
    });
  }
  return getCart(token, orderType);
}

export async function removeCartItem(token: string, itemId: string, orderType: OrderType) {
  const cart = await getCartRecord(token);
  const item = cart.items.find((entry) => entry.id === itemId);
  if (!item) throw notFound("Cart item not found");
  await prisma.cartItem.delete({ where: { id: item.id } });
  return getCart(token, orderType);
}

export async function clearCart(token: string, orderType: OrderType) {
  const cart = await getCartRecord(token);
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  return getCart(token, orderType);
}
