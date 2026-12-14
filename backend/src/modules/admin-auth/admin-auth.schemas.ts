import { z } from "zod";

export const adminLoginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z.string().min(8).max(72),
});

export type AdminLoginInput = z.infer<typeof adminLoginSchema>;
