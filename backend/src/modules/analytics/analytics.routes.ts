import { Router } from "express";
import { validate } from "../../middleware/validate";
import { handleOverview, handlePopularItems } from "./analytics.controller";
import { popularItemsQuerySchema } from "./analytics.schemas";

export const adminAnalyticsRouter = Router();

adminAnalyticsRouter.get("/overview", handleOverview);
adminAnalyticsRouter.get(
  "/popular-items",
  validate({ query: popularItemsQuerySchema }),
  handlePopularItems,
);
