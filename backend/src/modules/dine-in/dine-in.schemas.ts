import { z } from "zod";
import { orderItemInputSchema } from "../orders/orders.schemas";

export const createDineInOrderSchema = z.object({
  tableId: z.string().trim().min(1),
  customerName: z.string().trim().min(2).max(80).optional(),
  customerPhone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{7,20}$/, "Enter a valid phone number")
    .optional(),
  notes: z.string().trim().max(500).optional(),
  items: z.array(orderItemInputSchema).min(1).max(50),
});

export type CreateDineInOrderInput = z.infer<typeof createDineInOrderSchema>;
