import { Router } from "express";
import { authenticate } from "../../middleware/auth";
import { adminAuthRouter } from "../admin-auth/admin-auth.routes";
import { adminMenuRouter } from "../admin-menu/admin-menu.routes";
import { adminOrdersRouter } from "../admin-orders/admin-orders.routes";
import { adminAnalyticsRouter } from "../analytics/analytics.routes";
import { billingRouter } from "../billing/billing.routes";
import { dineInRouter } from "../dine-in/dine-in.routes";
import { orderQueueRouter } from "../order-queue/order-queue.routes";
import { adminSettingsRouter } from "../settings/admin-settings.routes";
import { tableSessionsRouter } from "../table-sessions/table-sessions.routes";
import { tablesRouter } from "../tables/tables.routes";

export const adminRouter = Router();

adminRouter.use("/auth", adminAuthRouter);
adminRouter.use(authenticate);
adminRouter.use("/menu", adminMenuRouter);
adminRouter.use("/orders", adminOrdersRouter);
adminRouter.use("/analytics", adminAnalyticsRouter);
adminRouter.use("/settings", adminSettingsRouter);
adminRouter.use("/tables", tablesRouter);
adminRouter.use("/table-sessions", tableSessionsRouter);
adminRouter.use("/dine-in", dineInRouter);
adminRouter.use("/order-queue", orderQueueRouter);
adminRouter.use("/billing", billingRouter);
