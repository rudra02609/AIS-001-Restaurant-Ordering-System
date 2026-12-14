import { asyncHandler } from "../../lib/async-handler";
import { sendSuccess } from "../../lib/response";
import { getOverview, getPopularItems } from "./analytics.service";

export const handleOverview = asyncHandler(async (_req, res) => {
  sendSuccess(res, await getOverview());
});

export const handlePopularItems = asyncHandler(async (_req, res) => {
  sendSuccess(res, await getPopularItems(5));
});
