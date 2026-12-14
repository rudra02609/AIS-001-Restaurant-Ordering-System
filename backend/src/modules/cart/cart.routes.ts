import { Router } from "express";
import { validate } from "../../middleware/validate";
import {
  handleAddItem,
  handleClearCart,
  handleCreateCart,
  handleGetCart,
  handleRemoveItem,
  handleUpdateItem,
} from "./cart.controller";
import {
  addCartItemSchema,
  cartItemParamSchema,
  cartQuerySchema,
  updateCartItemSchema,
} from "./cart.schemas";

export const cartRouter = Router();

cartRouter.post("/", handleCreateCart);
cartRouter.get("/", validate({ query: cartQuerySchema }), handleGetCart);
cartRouter.delete("/", handleClearCart);
cartRouter.post("/items", validate({ body: addCartItemSchema, query: cartQuerySchema }), handleAddItem);
cartRouter.patch(
  "/items/:itemId",
  validate({ body: updateCartItemSchema, params: cartItemParamSchema, query: cartQuerySchema }),
  handleUpdateItem,
);
cartRouter.delete(
  "/items/:itemId",
  validate({ params: cartItemParamSchema, query: cartQuerySchema }),
  handleRemoveItem,
);
