import { Router } from "express";
import { handleOverview, handlePopularItems } from "./analytics.controller";

export const adminAnalyticsRouter = Router();

adminAnalyticsRouter.get("/overview", handleOverview);
adminAnalyticsRouter.get("/popular-items", handlePopularItems);
