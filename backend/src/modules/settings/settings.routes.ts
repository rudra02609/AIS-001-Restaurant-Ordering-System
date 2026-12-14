import { Router } from "express";
import { handleGetPublicSettings } from "./settings.controller";

export const settingsRouter = Router();

settingsRouter.get("/", handleGetPublicSettings);
