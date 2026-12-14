import { asyncHandler } from "../../lib/async-handler";
import { sendCreated, sendSuccess } from "../../lib/response";
import { getInput } from "../../middleware/validate";
import { createCategory, deleteCategory, listAllCategories, updateCategory } from "./admin-category.service";
import type { CreateCategoryInput, UpdateCategoryInput } from "./admin-menu.schemas";

export const handleListCategories = asyncHandler(async (_req, res) => {
  sendSuccess(res, await listAllCategories());
});

export const handleCreateCategory = asyncHandler(async (_req, res) => {
  const { body } = getInput<{ body: CreateCategoryInput }>(res);
  sendCreated(res, await createCategory(body));
});

export const handleUpdateCategory = asyncHandler(async (req, res) => {
  const { body } = getInput<{ body: UpdateCategoryInput }>(res);
  sendSuccess(res, await updateCategory(req.params.id as string, body));
});

export const handleDeleteCategory = asyncHandler(async (req, res) => {
  await deleteCategory(req.params.id as string);
  sendSuccess(res, { deleted: true });
});
