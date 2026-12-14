import { asyncHandler } from "../../lib/async-handler";
import { sendSuccess } from "../../lib/response";
import { getInput } from "../../middleware/validate";
import { getPublicSettings, updateSettings } from "./settings.service";
import type { UpdateSettingsInput } from "./settings.schemas";

export const handleGetPublicSettings = asyncHandler(async (_req, res) => {
  sendSuccess(res, await getPublicSettings());
});

export const handleGetSettings = asyncHandler(async (_req, res) => {
  sendSuccess(res, await getPublicSettings());
});

export const handleUpdateSettings = asyncHandler(async (_req, res) => {
  const { body } = getInput<{ body: UpdateSettingsInput }>(res);
  sendSuccess(res, await updateSettings(body));
});
