import { z } from "zod";

export const addCartItemSchema = z.object({
  menuItemId: z.string().trim().min(1),
  variantId: z.string().trim().min(1).nullable().optional(),
  quantity: z.coerce.number().int().min(1).max(50).default(1),
  addOnIds: z.array(z.string().trim().min(1)).max(10).default([]),
  instructions: z.string().trim().max(300).nullable().optional(),
});

export const updateCartItemSchema = z.object({
  quantity: z.coerce.number().int().min(0).max(50),
  instructions: z.string().trim().max(300).nullable().optional(),
});

export const cartQuerySchema = z.object({
  orderType: z.enum(["DELIVERY", "PICKUP"]).default("DELIVERY"),
});

export const cartItemParamSchema = z.object({
  itemId: z.string().trim().min(1),
});

export type AddCartItemInput = z.infer<typeof addCartItemSchema>;
export type UpdateCartItemInput = z.infer<typeof updateCartItemSchema>;
