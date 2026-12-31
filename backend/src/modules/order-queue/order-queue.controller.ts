import { asyncHandler } from "../../lib/async-handler";
import { sendSuccess } from "../../lib/response";
import { getInput } from "../../middleware/validate";
import type { OrderQueueQuery } from "./order-queue.schemas";
import { listOrderQueue } from "./order-queue.service";

export const handleListOrderQueue = asyncHandler(async (_req, res) => {
  const { query } = getInput<{ query: OrderQueueQuery }>(res);
  sendSuccess(res, await listOrderQueue(query));
});
