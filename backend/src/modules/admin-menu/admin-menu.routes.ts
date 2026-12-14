import { Router } from "express";
import { requireRole } from "../../middleware/auth";
import { validate } from "../../middleware/validate";
import {
  handleCreateCategory,
  handleDeleteCategory,
  handleListCategories,
  handleUpdateCategory,
} from "./admin-category.controller";
import {
  handleAvailability,
  handleCreateItem,
  handleCreateVariant,
  handleDeleteItem,
  handleDeleteVariant,
  handleGetItem,
  handleListItems,
  handleUpdateItem,
  handleUpdateVariant,
} from "./admin-item.controller";
import {
  handleCreateAddOn,
  handleDeleteAddOn,
  handleListAddOns,
  handleUpdateAddOn,
} from "./admin-addon.controller";
import {
  adminItemQuerySchema,
  availabilitySchema,
  createAddOnSchema,
  createCategorySchema,
  createItemSchema,
  idParamSchema,
  updateAddOnSchema,
  updateCategorySchema,
  updateItemSchema,
  updateVariantSchema,
  variantInputSchema,
} from "./admin-menu.schemas";

export const adminMenuRouter = Router();

adminMenuRouter.get("/categories", handleListCategories);
adminMenuRouter.post("/categories", validate({ body: createCategorySchema }), handleCreateCategory);
adminMenuRouter.patch(
  "/categories/:id",
  validate({ body: updateCategorySchema, params: idParamSchema }),
  handleUpdateCategory,
);
adminMenuRouter.delete(
  "/categories/:id",
  requireRole("SUPER_ADMIN"),
  validate({ params: idParamSchema }),
  handleDeleteCategory,
);

adminMenuRouter.get("/items", validate({ query: adminItemQuerySchema }), handleListItems);
adminMenuRouter.post("/items", validate({ body: createItemSchema }), handleCreateItem);
adminMenuRouter.get("/items/:id", validate({ params: idParamSchema }), handleGetItem);
adminMenuRouter.patch(
  "/items/:id",
  validate({ body: updateItemSchema, params: idParamSchema }),
  handleUpdateItem,
);
adminMenuRouter.delete(
  "/items/:id",
  requireRole("SUPER_ADMIN"),
  validate({ params: idParamSchema }),
  handleDeleteItem,
);
adminMenuRouter.patch(
  "/items/:id/availability",
  validate({ body: availabilitySchema, params: idParamSchema }),
  handleAvailability,
);
adminMenuRouter.post(
  "/items/:id/variants",
  validate({ body: variantInputSchema, params: idParamSchema }),
  handleCreateVariant,
);
adminMenuRouter.patch(
  "/variants/:id",
  validate({ body: updateVariantSchema, params: idParamSchema }),
  handleUpdateVariant,
);
adminMenuRouter.delete(
  "/variants/:id",
  requireRole("SUPER_ADMIN"),
  validate({ params: idParamSchema }),
  handleDeleteVariant,
);

adminMenuRouter.get("/add-ons", handleListAddOns);
adminMenuRouter.post("/add-ons", validate({ body: createAddOnSchema }), handleCreateAddOn);
adminMenuRouter.patch(
  "/add-ons/:id",
  validate({ body: updateAddOnSchema, params: idParamSchema }),
  handleUpdateAddOn,
);
adminMenuRouter.delete(
  "/add-ons/:id",
  requireRole("SUPER_ADMIN"),
  validate({ params: idParamSchema }),
  handleDeleteAddOn,
);
