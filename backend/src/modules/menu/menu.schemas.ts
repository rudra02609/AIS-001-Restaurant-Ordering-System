import { z } from "zod";

export const listItemsQuerySchema = z.object({
  category: z.string().trim().min(1).optional(),
  foodType: z.enum(["VEG", "NON_VEG", "EGG"]).optional(),
  search: z.string().trim().min(1).max(100).optional(),
  popular: z.enum(["true", "false"]).transform((value) => value === "true").optional(),
  available: z.enum(["true", "false"]).transform((value) => value === "true").optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export type ListItemsQuery = z.infer<typeof listItemsQuerySchema>;

export const popularQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(6),
});

export const idParamSchema = z.object({
  idOrSlug: z.string().trim().min(1),
});
