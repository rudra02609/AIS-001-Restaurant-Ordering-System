import { z } from "zod";

export const confirmSandboxSchema = z.object({
  paymentId: z.string().trim().min(1),
  trackingToken: z.string().trim().min(20).max(200),
  outcome: z.enum(["SUCCESS", "FAILURE"]),
  failureReason: z.string().trim().max(200).optional(),
});

export const sandboxQuerySchema = z.object({
  trackingToken: z.string().trim().min(20).max(200),
});

export const paymentParamSchema = z.object({
  paymentId: z.string().trim().min(1),
});

export type ConfirmSandboxInput = z.infer<typeof confirmSandboxSchema>;
