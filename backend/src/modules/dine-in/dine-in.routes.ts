import { Router } from "express";
import { validate } from "../../middleware/validate";
import { handleCreateDineInOrder } from "./dine-in.controller";
import { createDineInOrderSchema } from "./dine-in.schemas";

export const dineInRouter = Router();

dineInRouter.post("/orders", validate({ body: createDineInOrderSchema }), handleCreateDineInOrder);
