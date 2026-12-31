import { Router } from "express";
import { adminRouter } from "./modules/admin/admin.routes";
import { cartRouter } from "./modules/cart/cart.routes";
import { customerDineInRouter } from "./modules/customer-dine-in/customer-dine-in.routes";
import { healthRouter } from "./modules/health/health.routes";
import { menuRouter } from "./modules/menu/menu.routes";
import { ordersRouter } from "./modules/orders/orders.routes";
import { paymentsRouter } from "./modules/payments/payments.routes";
import { settingsRouter } from "./modules/settings/settings.routes";

export const apiRouter = Router();

apiRouter.use("/health", healthRouter);
apiRouter.use("/menu", menuRouter);
apiRouter.use("/cart", cartRouter);
apiRouter.use("/orders", ordersRouter);
apiRouter.use("/dine-in", customerDineInRouter);
apiRouter.use("/payments", paymentsRouter);
apiRouter.use("/settings", settingsRouter);
apiRouter.use("/admin", adminRouter);
