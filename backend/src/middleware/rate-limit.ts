import type { NextFunction, Request, Response } from "express";
import { AppError } from "../lib/errors";

type Bucket = { count: number; resetAt: number };

export function createRateLimiter(options: {
  windowMs: number;
  max: number;
  keyFn?: (req: Request) => string;
  message?: string;
}) {
  const buckets = new Map<string, Bucket>();
  const keyFn =
    options.keyFn ??
    ((req: Request) => `${req.ip || "unknown"}:${String((req.body as { tableId?: string })?.tableId || "")}`);

  return (req: Request, _res: Response, next: NextFunction) => {
    const now = Date.now();
    if (buckets.size > 1000) {
      for (const [k, v] of buckets) {
        if (v.resetAt <= now) buckets.delete(k);
      }
    }
    const key = keyFn(req);
    const current = buckets.get(key);
    if (!current || current.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + options.windowMs });
      return next();
    }
    if (current.count >= options.max) {
      return next(
        new AppError(
          429,
          "RATE_LIMITED",
          options.message ?? "Too many attempts. Please wait a moment and try again.",
        ),
      );
    }
    current.count += 1;
    return next();
  };
}
