import { Router } from "express";
import { authenticate } from "../../middleware/auth";
import { validate } from "../../middleware/validate";
import { handleLogin, handleMe } from "./admin-auth.controller";
import { adminLoginSchema } from "./admin-auth.schemas";

export const adminAuthRouter = Router();

adminAuthRouter.post("/login", validate({ body: adminLoginSchema }), handleLogin);
adminAuthRouter.get("/me", authenticate, handleMe);
