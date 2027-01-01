import type { ErrorRequestHandler } from "express";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import { env } from "../config/env";
import { AppError } from "../lib/errors";
import { sendError } from "../lib/response";

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    const details = error.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    }));
    return sendError(res, 422, "VALIDATION_ERROR", "Invalid request input", details);
  }
  if (error instanceof AppError) {
    return sendError(res, error.statusCode, error.code, error.message, error.details);
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    const details = env.NODE_ENV === "production" ? undefined : error.meta;
    if (error.code === "P2002") {
      return sendError(res, 409, "CONFLICT", "A record with these values already exists", details);
    }
    if (error.code === "P2025") {
      return sendError(res, 404, "NOT_FOUND", "Resource not found");
    }
    if (error.code === "P2003") {
      return sendError(res, 400, "BAD_REQUEST", "Related record constraint failed", details);
    }
    return sendError(res, 400, "DATABASE_ERROR", "Database operation failed");
  }
  const httpStatus = (error as { status?: number }).status;
  if (typeof httpStatus === "number" && httpStatus >= 400 && httpStatus < 500) {
    const message =
      env.NODE_ENV === "production"
        ? "Invalid request"
        : error instanceof Error
          ? error.message
          : "Invalid request";
    return sendError(res, httpStatus, "REQUEST_ERROR", message);
  }
  console.error("Unhandled error:", error);
  const message = env.NODE_ENV === "production" ? "Something went wrong" : String(error);
  return sendError(res, 500, "INTERNAL_ERROR", message);
};
