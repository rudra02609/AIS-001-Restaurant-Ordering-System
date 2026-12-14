import { Router } from "express";
import { validate } from "../../middleware/validate";
import {
  handleAvailability,
  handleGetItem,
  handleListCategories,
  handleListItems,
  handlePopular,
} from "./menu.controller";
import { listItemsQuerySchema, popularQuerySchema } from "./menu.schemas";

export const menuRouter = Router();

menuRouter.get("/categories", handleListCategories);
menuRouter.get("/items", validate({ query: listItemsQuerySchema }), handleListItems);
menuRouter.get("/items/:idOrSlug/availability", handleAvailability);
menuRouter.get("/items/:idOrSlug", handleGetItem);
menuRouter.get("/popular", validate({ query: popularQuerySchema }), handlePopular);
