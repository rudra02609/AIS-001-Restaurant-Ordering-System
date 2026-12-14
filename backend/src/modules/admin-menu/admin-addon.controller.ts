import { asyncHandler } from "../../lib/async-handler";
import { moneyNumber } from "../../lib/money";
import { sendCreated, sendSuccess } from "../../lib/response";
import { getInput } from "../../middleware/validate";
import { createAddOn, deleteAddOn, listAddOns, updateAddOn } from "./admin-addon.service";
import type { CreateAddOnInput, UpdateAddOnInput } from "./admin-menu.schemas";

const serialize = (addOn: { id: string; name: string; price: unknown; isAvailable: boolean }) => ({
  id: addOn.id,
  name: addOn.name,
  price: moneyNumber(addOn.price as number),
  isAvailable: addOn.isAvailable,
});

export const handleListAddOns = asyncHandler(async (_req, res) => {
  sendSuccess(res, (await listAddOns()).map(serialize));
});

export const handleCreateAddOn = asyncHandler(async (_req, res) => {
  const { body } = getInput<{ body: CreateAddOnInput }>(res);
  sendCreated(res, serialize(await createAddOn(body)));
});

export const handleUpdateAddOn = asyncHandler(async (req, res) => {
  const { body } = getInput<{ body: UpdateAddOnInput }>(res);
  sendSuccess(res, serialize(await updateAddOn(req.params.id as string, body)));
});

export const handleDeleteAddOn = asyncHandler(async (req, res) => {
  await deleteAddOn(req.params.id as string);
  sendSuccess(res, { deleted: true });
});
