import { Router } from "express";
import { validate } from "../../middleware/validate";
import {
  handleArchiveTable,
  handleCreateTable,
  handleGetTable,
  handleListTables,
  handleRestoreTable,
  handleSetTableStatus,
  handleUpdateTable,
} from "./tables.controller";
import {
  createTableSchema,
  tableIdSchema,
  tableQuerySchema,
  tableStatusSchema,
  updateTableSchema,
} from "./tables.schemas";

export const tablesRouter = Router();

tablesRouter.get("/", validate({ query: tableQuerySchema }), handleListTables);
tablesRouter.post("/", validate({ body: createTableSchema }), handleCreateTable);
tablesRouter.get("/:id", validate({ params: tableIdSchema }), handleGetTable);
tablesRouter.patch("/:id", validate({ body: updateTableSchema, params: tableIdSchema }), handleUpdateTable);
tablesRouter.patch(
  "/:id/status",
  validate({ body: tableStatusSchema, params: tableIdSchema }),
  handleSetTableStatus,
);
tablesRouter.post("/:id/archive", validate({ params: tableIdSchema }), handleArchiveTable);
tablesRouter.post("/:id/restore", validate({ params: tableIdSchema }), handleRestoreTable);
