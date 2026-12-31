import { asyncHandler } from "../../lib/async-handler";
import { sendSuccess } from "../../lib/response";
import { getInput } from "../../middleware/validate";
import type { PopularItemsQuery } from "./analytics.schemas";
import { getOverview, getPopularItems } from "./analytics.service";

export const handleOverview = asyncHandler(async (_req, res) => {
  sendSuccess(res, await getOverview());
});

export const handlePopularItems = asyncHandler(async (_req, res) => {
  const { query } = getInput<{ query: PopularItemsQuery }>(res);
  sendSuccess(res, await getPopularItems(query.limit));
});
