import type { Prisma } from "@prisma/client";
import { prisma } from "../../db/prisma";
import { notFound } from "../../lib/errors";
import type { ListItemsQuery } from "./menu.schemas";
import { serializeCategory, serializeMenuItem, type MenuItemWithDetails } from "./menu.serializers";

export const itemInclude = {
  category: true,
  variants: true,
  addOns: { include: { addOn: true } },
} satisfies Prisma.MenuItemInclude;

export async function listCategories() {
  const categories = await prisma.menuCategory.findMany({
    where: { isActive: true },
    include: { _count: { select: { items: { where: { isAvailable: true } } } } },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
  return categories.map(serializeCategory);
}

export async function listItems(query: ListItemsQuery) {
  const where: Prisma.MenuItemWhereInput = { category: { isActive: true } };
  if (query.category) where.category = { isActive: true, slug: query.category };
  if (query.foodType) where.foodType = query.foodType;
  if (query.popular !== undefined) where.isPopular = query.popular;
  if (query.available !== undefined) where.isAvailable = query.available;
  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: "insensitive" } },
      { description: { contains: query.search, mode: "insensitive" } },
    ];
  }
  const skip = (query.page - 1) * query.limit;
  const [items, total] = await prisma.$transaction([
    prisma.menuItem.findMany({
      where,
      include: itemInclude,
      orderBy: [{ isPopular: "desc" }, { name: "asc" }],
      skip,
      take: query.limit,
    }),
    prisma.menuItem.count({ where }),
  ]);
  return { items: items.map((item) => serializeMenuItem(item as MenuItemWithDetails)), total };
}

export async function getMenuItem(idOrSlug: string) {
  const item = await prisma.menuItem.findFirst({
    where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }] },
    include: itemInclude,
  });
  if (!item) throw notFound("Menu item not found");
  return serializeMenuItem(item as MenuItemWithDetails);
}

export async function getPopularItems(limit: number) {
  const items = await prisma.menuItem.findMany({
    where: { isPopular: true, isAvailable: true, category: { isActive: true } },
    include: itemInclude,
    orderBy: { updatedAt: "desc" },
    take: limit,
  });
  return items.map((item) => serializeMenuItem(item as MenuItemWithDetails));
}

export async function getAvailability(idOrSlug: string) {
  const item = await prisma.menuItem.findFirst({
    where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }] },
    include: { variants: true, addOns: { include: { addOn: true } } },
  });
  if (!item) throw notFound("Menu item not found");
  return {
    id: item.id,
    name: item.name,
    isAvailable: item.isAvailable,
    variants: item.variants.map((variant) => ({
      id: variant.id,
      name: variant.name,
      isAvailable: variant.isAvailable,
    })),
    addOns: item.addOns.map((link) => ({
      id: link.addOn.id,
      name: link.addOn.name,
      isAvailable: link.addOn.isAvailable,
    })),
  };
}
