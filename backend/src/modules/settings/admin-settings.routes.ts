import { Router } from "express";
import { validate } from "../../middleware/validate";
import { handleGetSettings, handleUpdateSettings } from "./settings.controller";
import { updateSettingsSchema } from "./settings.schemas";

export const adminSettingsRouter = Router();

adminSettingsRouter.get("/", handleGetSettings);
adminSettingsRouter.patch("/", validate({ body: updateSettingsSchema }), handleUpdateSettings);
