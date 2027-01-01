import { Router } from "express";
import { ipKeyGenerator, rateLimit } from "express-rate-limit";
import { AppError } from "../../lib/errors";
import { authenticate } from "../../middleware/auth";
import { validate } from "../../middleware/validate";
import { handleLogin, handleLogout, handleMe } from "./admin-auth.controller";
import { adminLoginSchema } from "./admin-auth.schemas";

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) =>
    `${ipKeyGenerator(req.ip || "unknown")}:${String((req.body as { email?: string })?.email ?? "").toLowerCase()}`,
  handler: (_req, _res, next) => {
    next(new AppError(429, "RATE_LIMITED", "Too many login attempts. Please wait a moment and try again."));
  },
});

const sessionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 120,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, _res, next) => {
    next(new AppError(429, "RATE_LIMITED", "Too many requests. Please wait a moment and try again."));
  },
});

export const adminAuthRouter = Router();

adminAuthRouter.post("/login", loginLimiter, validate({ body: adminLoginSchema }), handleLogin);
adminAuthRouter.post("/logout", sessionLimiter, authenticate, handleLogout);
adminAuthRouter.get("/me", sessionLimiter, authenticate, handleMe);
