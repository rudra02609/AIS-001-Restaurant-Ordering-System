import type { Response } from "express";

type Meta = Record<string, unknown>;

export function sendSuccess<T>(res: Response, data: T, status = 200, meta?: Meta) {
  const payload = meta ? { success: true, data, meta } : { success: true, data };
  return res.status(status).json(payload);
}

export function sendCreated<T>(res: Response, data: T) {
  return sendSuccess(res, data, 201);
}

export function sendError(
  res: Response,
  status: number,
  code: string,
  message: string,
  details?: unknown,
) {
  const error = details ? { code, message, details } : { code, message };
  return res.status(status).json({ success: false, error });
}
