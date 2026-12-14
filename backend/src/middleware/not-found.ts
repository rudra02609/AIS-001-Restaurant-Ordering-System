import type { RequestHandler } from "express";
import { sendError } from "../lib/response";

export const notFoundHandler: RequestHandler = (req, res) => {
  return sendError(res, 404, "NOT_FOUND", `Route ${req.method} ${req.originalUrl} not found`);
};
