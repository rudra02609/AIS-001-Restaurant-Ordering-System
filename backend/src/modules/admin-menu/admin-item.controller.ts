import { asyncHandler } from "../../lib/async-handler";
import { sendCreated, sendSuccess } from "../../lib/response";
import { getInput } from "../../middleware/validate";
import {
  createItem,
  createVariant,
  deleteItem,
  deleteVariant,
  getAdminItem,
  listAllItems,
  setItemAvailability,
  updateItem,
  updateVariant,
} from "./admin-item.service";
import type {
  AdminItemQuery,
  CreateItemInput,
  UpdateItemInput,
  VariantInput,
} from "./admin-menu.schemas";

export const handleListItems = asyncHandler(async (_req, res) => {
  const { query } = getInput<{ query: AdminItemQuery }>(res);
  const { items, total } = await listAllItems(query);
  sendSuccess(res, items, 200, {
    page: query.page,
    limit: query.limit,
    total,
    totalPages: Math.ceil(total / query.limit),
  });
});

export const handleGetItem = asyncHandler(async (req, res) => {
  sendSuccess(res, await getAdminItem(req.params.id as string));
});

export const handleCreateItem = asyncHandler(async (_req, res) => {
  const { body } = getInput<{ body: CreateItemInput }>(res);
  sendCreated(res, await createItem(body));
});

export const handleUpdateItem = asyncHandler(async (req, res) => {
  const { body } = getInput<{ body: UpdateItemInput }>(res);
  sendSuccess(res, await updateItem(req.params.id as string, body));
});

export const handleDeleteItem = asyncHandler(async (req, res) => {
  await deleteItem(req.params.id as string);
  sendSuccess(res, { deleted: true });
});

export const handleAvailability = asyncHandler(async (req, res) => {
  const { body } = getInput<{ body: { isAvailable: boolean } }>(res);
  sendSuccess(res, await setItemAvailability(req.params.id as string, body.isAvailable));
});

export const handleCreateVariant = asyncHandler(async (req, res) => {
  const { body } = getInput<{ body: VariantInput }>(res);
  sendCreated(res, await createVariant(req.params.id as string, body));
});

export const handleUpdateVariant = asyncHandler(async (req, res) => {
  const { body } = getInput<{ body: Partial<VariantInput> }>(res);
  sendSuccess(res, await updateVariant(req.params.id as string, body));
});

export const handleDeleteVariant = asyncHandler(async (req, res) => {
  await deleteVariant(req.params.id as string);
  sendSuccess(res, { deleted: true });
});
