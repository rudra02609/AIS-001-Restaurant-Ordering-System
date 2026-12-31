import { Router } from "express";
import { validate } from "../../middleware/validate";
import { handleListOrderQueue } from "./order-queue.controller";
import { orderQueueQuerySchema } from "./order-queue.schemas";

export const orderQueueRouter = Router();

orderQueueRouter.get("/", validate({ query: orderQueueQuerySchema }), handleListOrderQueue);
