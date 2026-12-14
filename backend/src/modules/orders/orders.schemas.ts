import { z } from "zod";

export const orderItemInputSchema = z.object({
  menuItemId: z.string().trim().min(1),
  variantId: z.string().trim().min(1).nullable().optional(),
  quantity: z.coerce.number().int().min(1).max(50),
  addOnIds: z.array(z.string().trim().min(1)).max(10).default([]),
  instructions: z.string().trim().max(300).nullable().optional(),
});

export const createOrderSchema = z
  .object({
    customerName: z.string().trim().min(2).max(80),
    customerPhone: z
      .string()
      .trim()
      .regex(/^[0-9+\-\s]{7,20}$/, "Enter a valid phone number"),
    orderType: z.enum(["DELIVERY", "PICKUP"]),
    deliveryAddress: z.string().trim().min(10).max(300).optional(),
    notes: z.string().trim().max(500).optional(),
    paymentMethod: z.enum(["COD", "SANDBOX_ONLINE"]).default("COD"),
    cartToken: z.string().trim().min(1).optional(),
    items: z.array(orderItemInputSchema).min(1).max(50).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.orderType === "DELIVERY" && !data.deliveryAddress) {
      ctx.addIssue({
        code: "custom",
        path: ["deliveryAddress"],
        message: "deliveryAddress is required for delivery orders",
      });
    }
  });

export const trackingParamSchema = z.object({
  trackingToken: z.string().trim().min(20).max(200),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
