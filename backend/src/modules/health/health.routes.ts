import { Router } from "express";
import { prisma } from "../../db/prisma";
import { asyncHandler } from "../../lib/async-handler";
import { sendError, sendSuccess } from "../../lib/response";

export const healthRouter = Router();

healthRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      sendSuccess(res, { status: "ok", database: "up", timestamp: new Date().toISOString() });
    } catch {
      sendError(res, 503, "DATABASE_UNAVAILABLE", "Database is not reachable");
    }
  }),
);
