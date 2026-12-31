import { asyncHandler } from "../../lib/async-handler";
import { sendCreated } from "../../lib/response";
import { currentAdmin } from "../../middleware/auth";
import { getInput } from "../../middleware/validate";
import type { CreateDineInOrderInput } from "./dine-in.schemas";
import { createDineInOrder } from "./dine-in.service";

export const handleCreateDineInOrder = asyncHandler(async (_req, res) => {
  const { body } = getInput<{ body: CreateDineInOrderInput }>(res);
  sendCreated(res, await createDineInOrder(body, currentAdmin(res).id));
});
