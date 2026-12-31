import { asyncHandler } from "../../lib/async-handler";
import { sendCreated, sendSuccess } from "../../lib/response";
import { currentAdmin } from "../../middleware/auth";
import { getInput } from "../../middleware/validate";
import type { StartSessionInput } from "./table-sessions.schemas";
import { closeSession, startSession } from "./table-sessions.service";

export const handleStartSession = asyncHandler(async (_req, res) => {
  const { body } = getInput<{ body: StartSessionInput }>(res);
  sendCreated(res, await startSession(body.tableId, currentAdmin(res).id));
});

export const handleCloseSession = asyncHandler(async (req, res) => {
  sendSuccess(res, await closeSession(req.params.id as string, currentAdmin(res).id));
});
