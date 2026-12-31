import { z } from "zod";

export const popularItemsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(20).default(5),
});

export type PopularItemsQuery = z.infer<typeof popularItemsQuerySchema>;
