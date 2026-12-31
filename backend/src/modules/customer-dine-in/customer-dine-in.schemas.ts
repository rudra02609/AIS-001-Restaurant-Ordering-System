import { z } from "zod";
import { orderItemInputSchema } from "../orders/orders.schemas";

export const createCustomerDineInOrderSchema = z.object({
  tableId: z.string().trim().min(1, "Select your assigned table"),
  customerName: z.string().trim().min(2).max(80),
  customerPhone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{7,20}$/, "Enter a valid phone number"),
  notes: z.string().trim().max(500).optional(),
  cartToken: z.string().trim().min(1).optional(),
  items: z.array(orderItemInputSchema).min(1).max(50).optional(),
});

export type CreateCustomerDineInOrderInput = z.infer<typeof createCustomerDineInOrderSchema>;
