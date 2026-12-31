import { z } from "zod";

export const startSessionSchema = z.object({
  tableId: z.string().trim().min(1),
});

export const sessionIdSchema = z.object({
  id: z.string().trim().min(1),
});

export type StartSessionInput = z.infer<typeof startSessionSchema>;
