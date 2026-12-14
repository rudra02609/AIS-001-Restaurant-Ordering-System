import type { Prisma } from "@prisma/client";
import { moneyNumber } from "../../lib/money";

export type MenuItemWithDetails = Prisma.MenuItemGetPayload<{
  include: { category: true; variants: true; addOns: { include: { addOn: true } } };
}>;

export function serializeCategory(category: Prisma.MenuCategoryGetPayload<{ include: { _count: { select: { items: true } } } }>) {
  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description,
    imageUrl: category.imageUrl,
    sortOrder: category.sortOrder,
    isActive: category.isActive,
    itemCount: category._count.items,
  };
}

export function serializeVariant(variant: Prisma.ItemVariantGetPayload<object>) {
  return {
    id: variant.id,
    name: variant.name,
    priceDelta: moneyNumber(variant.priceDelta),
    isDefault: variant.isDefault,
    isAvailable: variant.isAvailable,
  };
}

export function serializeAddOn(addOn: Prisma.AddOnGetPayload<object>) {
  return {
    id: addOn.id,
    name: addOn.name,
    price: moneyNumber(addOn.price),
    isAvailable: addOn.isAvailable,
  };
}

export function serializeMenuItem(item: MenuItemWithDetails) {
  return {
    id: item.id,
    name: item.name,
    slug: item.slug,
    description: item.description,
    imageUrl: item.imageUrl,
    price: moneyNumber(item.price),
    foodType: item.foodType,
    isAvailable: item.isAvailable,
    isPopular: item.isPopular,
    category: { id: item.category.id, name: item.category.name, slug: item.category.slug },
    variants: [...item.variants]
      .sort((a, b) => Number(b.isDefault) - Number(a.isDefault))
      .map(serializeVariant),
    addOns: item.addOns.map((link) => serializeAddOn(link.addOn)),
  };
}
