import { Router } from "express";
import { authenticate } from "../../middleware/auth";
import { validate } from "../../middleware/validate";
import { handleLogin, handleLogout, handleMe } from "./admin-auth.controller";
import { adminLoginSchema } from "./admin-auth.schemas";

export const adminAuthRouter = Router();

adminAuthRouter.post("/login", validate({ body: adminLoginSchema }), handleLogin);
adminAuthRouter.post("/logout", authenticate, handleLogout);
adminAuthRouter.get("/me", authenticate, handleMe);
