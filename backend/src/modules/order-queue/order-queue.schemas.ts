import { z } from "zod";

export const orderQueueQuerySchema = z.object({
  orderType: z.enum(["DINE_IN", "PICKUP", "DELIVERY"]).optional(),
  status: z.enum(["PLACED", "CONFIRMED", "PREPARING", "READY"]).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(100),
});

export type OrderQueueQuery = z.infer<typeof orderQueueQuerySchema>;
