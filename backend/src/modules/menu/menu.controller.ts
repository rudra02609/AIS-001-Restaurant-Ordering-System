import type { Request, Response } from "express";
import { asyncHandler } from "../../lib/async-handler";
import { sendSuccess } from "../../lib/response";
import { getInput } from "../../middleware/validate";
import type { ListItemsQuery } from "./menu.schemas";
import { getAvailability, getMenuItem, getPopularItems, listCategories, listItems } from "./menu.service";

export const handleListCategories = asyncHandler(async (_req, res) => {
  const categories = await listCategories();
  sendSuccess(res, categories);
});

export const handleListItems = asyncHandler(async (_req: Request, res: Response) => {
  const { query } = getInput<{ query: ListItemsQuery }>(res);
  const { items, total } = await listItems(query);
  sendSuccess(res, items, 200, {
    page: query.page,
    limit: query.limit,
    total,
    totalPages: Math.ceil(total / query.limit),
  });
});

export const handleGetItem = asyncHandler(async (req, res) => {
  const item = await getMenuItem(req.params.idOrSlug as string);
  sendSuccess(res, item);
});

export const handlePopular = asyncHandler(async (_req, res) => {
  const { query } = getInput<{ query: { limit: number } }>(res);
  const items = await getPopularItems(query.limit);
  sendSuccess(res, items);
});

export const handleAvailability = asyncHandler(async (req, res) => {
  const availability = await getAvailability(req.params.idOrSlug as string);
  sendSuccess(res, availability);
});
