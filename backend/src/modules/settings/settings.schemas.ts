import { z } from "zod";

export const updateSettingsSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().max(1000).optional(),
  logoUrl: z.string().trim().max(500).nullable().optional(),
  phone: z.string().trim().min(5).max(30).optional(),
  email: z.string().trim().email().optional(),
  addressLine: z.string().trim().min(5).max(200).optional(),
  city: z.string().trim().min(2).max(100).optional(),
  openingHours: z.string().trim().min(2).max(120).optional(),
  deliveryEnabled: z.boolean().optional(),
  pickupEnabled: z.boolean().optional(),
  taxPercent: z.coerce.number().min(0).max(100).optional(),
  deliveryFee: z.coerce.number().min(0).max(100000).optional(),
  currency: z.string().trim().length(3).optional(),
  paymentMethods: z.array(z.enum(["COD", "SANDBOX_ONLINE"])).min(1).optional(),
});

export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>;
