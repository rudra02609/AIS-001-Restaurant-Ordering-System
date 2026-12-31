import { Router } from "express";
import { validate } from "../../middleware/validate";
import { handleCloseSession, handleStartSession } from "./table-sessions.controller";
import { sessionIdSchema, startSessionSchema } from "./table-sessions.schemas";

export const tableSessionsRouter = Router();

tableSessionsRouter.post("/", validate({ body: startSessionSchema }), handleStartSession);
tableSessionsRouter.post("/:id/close", validate({ params: sessionIdSchema }), handleCloseSession);
