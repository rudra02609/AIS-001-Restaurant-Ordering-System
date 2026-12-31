import { z } from "zod";

export const tableIdSchema = z.object({ id: z.string().trim().min(1) });

export const createTableSchema = z.object({
  number: z.string().trim().min(1).max(20),
  capacity: z.coerce.number().int().min(1).max(50).default(2),
});

export const updateTableSchema = z
  .object({
    number: z.string().trim().min(1).max(20).optional(),
    capacity: z.coerce.number().int().min(1).max(50).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, "Provide at least one field to update");

export const tableStatusSchema = z.object({
  status: z.enum(["AVAILABLE", "UNAVAILABLE"]),
});

export const tableQuerySchema = z.object({
  status: z.enum(["AVAILABLE", "OCCUPIED", "BILL_PENDING", "UNAVAILABLE"]).optional(),
  search: z.string().trim().min(1).max(40).optional(),
  includeInactive: z.enum(["true", "false"]).transform((value) => value === "true").optional(),
});

export type CreateTableInput = z.infer<typeof createTableSchema>;
export type UpdateTableInput = z.infer<typeof updateTableSchema>;
export type TableQuery = z.infer<typeof tableQuerySchema>;
