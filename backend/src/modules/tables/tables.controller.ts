import { asyncHandler } from "../../lib/async-handler";
import { sendCreated, sendSuccess } from "../../lib/response";
import { getInput } from "../../middleware/validate";
import type { CreateTableInput, TableQuery, UpdateTableInput } from "./tables.schemas";
import {
  archiveTable,
  createTable,
  getTableDetail,
  listTables,
  restoreTable,
  setTableAvailability,
  updateTable,
} from "./tables.service";

export const handleListTables = asyncHandler(async (_req, res) => {
  const { query } = getInput<{ query: TableQuery }>(res);
  sendSuccess(res, await listTables(query));
});

export const handleGetTable = asyncHandler(async (req, res) => {
  sendSuccess(res, await getTableDetail(req.params.id as string));
});

export const handleCreateTable = asyncHandler(async (_req, res) => {
  const { body } = getInput<{ body: CreateTableInput }>(res);
  sendCreated(res, await createTable(body));
});

export const handleUpdateTable = asyncHandler(async (req, res) => {
  const { body } = getInput<{ body: UpdateTableInput }>(res);
  sendSuccess(res, await updateTable(req.params.id as string, body));
});

export const handleSetTableStatus = asyncHandler(async (req, res) => {
  const { body } = getInput<{ body: { status: "AVAILABLE" | "UNAVAILABLE" } }>(res);
  sendSuccess(res, await setTableAvailability(req.params.id as string, body.status));
});

export const handleArchiveTable = asyncHandler(async (req, res) => {
  sendSuccess(res, await archiveTable(req.params.id as string));
});

export const handleRestoreTable = asyncHandler(async (req, res) => {
  sendSuccess(res, await restoreTable(req.params.id as string));
});
