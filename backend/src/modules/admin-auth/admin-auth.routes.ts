import { Router } from "express";
import { authenticate } from "../../middleware/auth";
import { createRateLimiter } from "../../middleware/rate-limit";
import { validate } from "../../middleware/validate";
import { handleLogin, handleLogout, handleMe } from "./admin-auth.controller";
import { adminLoginSchema } from "./admin-auth.schemas";

const loginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  keyFn: (req) =>
    `${req.ip || "unknown"}:${String((req.body as { email?: string })?.email ?? "").toLowerCase()}`,
  message: "Too many login attempts. Please wait a moment and try again.",
});

const sessionLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 120,
  keyFn: (req) => req.ip || "unknown",
  message: "Too many requests. Please wait a moment and try again.",
});

export const adminAuthRouter = Router();

adminAuthRouter.post("/login", loginLimiter, validate({ body: adminLoginSchema }), handleLogin);
adminAuthRouter.post("/logout", sessionLimiter, authenticate, handleLogout);
adminAuthRouter.get("/me", sessionLimiter, authenticate, handleMe);
