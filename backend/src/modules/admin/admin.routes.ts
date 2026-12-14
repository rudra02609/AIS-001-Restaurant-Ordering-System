import { Router } from "express";
import { authenticate } from "../../middleware/auth";
import { adminAuthRouter } from "../admin-auth/admin-auth.routes";
import { adminMenuRouter } from "../admin-menu/admin-menu.routes";
import { adminOrdersRouter } from "../admin-orders/admin-orders.routes";
import { adminAnalyticsRouter } from "../analytics/analytics.routes";
import { adminSettingsRouter } from "../settings/admin-settings.routes";

export const adminRouter = Router();

adminRouter.use("/auth", adminAuthRouter);
adminRouter.use(authenticate);
adminRouter.use("/menu", adminMenuRouter);
adminRouter.use("/orders", adminOrdersRouter);
adminRouter.use("/analytics", adminAnalyticsRouter);
adminRouter.use("/settings", adminSettingsRouter);
