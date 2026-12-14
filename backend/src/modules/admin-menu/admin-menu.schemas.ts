import { z } from "zod";

const moneyField = z.coerce.number().min(0).max(100000);
const deltaField = z.coerce.number().min(-100000).max(100000);

export const createCategorySchema = z.object({
  name: z.string().trim().min(2).max(60),
  slug: z.string().trim().min(2).max(60).optional(),
  description: z.string().trim().max(500).optional(),
  imageUrl: z.string().trim().max(500).optional(),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});

export const updateCategorySchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  slug: z.string().trim().min(2).max(60).optional(),
  description: z.string().trim().max(500).nullable().optional(),
  imageUrl: z.string().trim().max(500).nullable().optional(),
  sortOrder: z.coerce.number().int().min(0).max(999).optional(),
  isActive: z.boolean().optional(),
});

export const variantInputSchema = z.object({
  name: z.string().trim().min(1).max(60),
  priceDelta: deltaField.default(0),
  isDefault: z.boolean().default(false),
  isAvailable: z.boolean().default(true),
});

export const updateVariantSchema = z.object({
  name: z.string().trim().min(1).max(60).optional(),
  priceDelta: deltaField.optional(),
  isDefault: z.boolean().optional(),
  isAvailable: z.boolean().optional(),
});

export const createItemSchema = z.object({
  categoryId: z.string().trim().min(1),
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(80).optional(),
  description: z.string().trim().min(1).max(1000),
  imageUrl: z.string().trim().max(500).optional(),
  price: moneyField,
  foodType: z.enum(["VEG", "NON_VEG", "EGG"]).default("VEG"),
  isAvailable: z.boolean().default(true),
  isPopular: z.boolean().default(false),
  variants: z.array(variantInputSchema).max(20).optional(),
  addOnIds: z.array(z.string().trim().min(1)).max(20).optional(),
});

export const updateItemSchema = z.object({
  categoryId: z.string().trim().min(1).optional(),
  name: z.string().trim().min(2).max(80).optional(),
  slug: z.string().trim().min(2).max(80).optional(),
  description: z.string().trim().min(1).max(1000).optional(),
  imageUrl: z.string().trim().max(500).nullable().optional(),
  price: moneyField.optional(),
  foodType: z.enum(["VEG", "NON_VEG", "EGG"]).optional(),
  isAvailable: z.boolean().optional(),
  isPopular: z.boolean().optional(),
  variants: z.array(variantInputSchema).max(20).optional(),
  addOnIds: z.array(z.string().trim().min(1)).max(20).optional(),
});

export const availabilitySchema = z.object({ isAvailable: z.boolean() });

export const adminItemQuerySchema = z.object({
  categoryId: z.string().trim().min(1).optional(),
  search: z.string().trim().min(1).max(100).optional(),
  available: z.enum(["true", "false"]).transform((value) => value === "true").optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export const createAddOnSchema = z.object({
  name: z.string().trim().min(2).max(60),
  price: moneyField,
  isAvailable: z.boolean().default(true),
});

export const updateAddOnSchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  price: moneyField.optional(),
  isAvailable: z.boolean().optional(),
});

export const idParamSchema = z.object({ id: z.string().trim().min(1) });

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type CreateItemInput = z.infer<typeof createItemSchema>;
export type UpdateItemInput = z.infer<typeof updateItemSchema>;
export type AdminItemQuery = z.infer<typeof adminItemQuerySchema>;
export type VariantInput = z.infer<typeof variantInputSchema>;
export type CreateAddOnInput = z.infer<typeof createAddOnSchema>;
export type UpdateAddOnInput = z.infer<typeof updateAddOnSchema>;
