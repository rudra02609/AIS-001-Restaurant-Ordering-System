import type { Prisma } from "@prisma/client";
import { prisma } from "../../db/prisma";
import { notFound } from "../../lib/errors";
import { slugify } from "../../lib/tokens";
import { itemInclude } from "../menu/menu.service";
import { serializeMenuItem, type MenuItemWithDetails } from "../menu/menu.serializers";
import type { AdminItemQuery, CreateItemInput, UpdateItemInput, VariantInput } from "./admin-menu.schemas";

export async function listAllItems(query: AdminItemQuery) {
  const where: Prisma.MenuItemWhereInput = {};
  if (query.categoryId) where.categoryId = query.categoryId;
  if (query.available !== undefined) where.isAvailable = query.available;
  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: "insensitive" } },
      { description: { contains: query.search, mode: "insensitive" } },
    ];
  }
  const [items, total] = await prisma.$transaction([
    prisma.menuItem.findMany({
      where,
      include: itemInclude,
      orderBy: [{ category: { sortOrder: "asc" } }, { name: "asc" }],
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    }),
    prisma.menuItem.count({ where }),
  ]);
  return { items: items.map((item) => serializeMenuItem(item as MenuItemWithDetails)), total };
}

export async function getAdminItem(id: string) {
  const item = await prisma.menuItem.findUnique({ where: { id }, include: itemInclude });
  if (!item) throw notFound("Menu item not found");
  return serializeMenuItem(item as MenuItemWithDetails);
}

async function replaceVariants(db: Prisma.TransactionClient, itemId: string, variants: VariantInput[]) {
  const keep = variants.map((variant) => variant.name);
  await db.itemVariant.deleteMany({ where: { menuItemId: itemId, name: { notIn: keep } } });
  for (const variant of variants) {
    await db.itemVariant.upsert({
      where: { menuItemId_name: { menuItemId: itemId, name: variant.name } },
      update: {
        priceDelta: variant.priceDelta,
        isDefault: variant.isDefault,
        isAvailable: variant.isAvailable,
      },
      create: { menuItemId: itemId, ...variant },
    });
  }
}

async function replaceAddOns(db: Prisma.TransactionClient, itemId: string, addOnIds: string[]) {
  await db.menuItemAddOn.deleteMany({ where: { menuItemId: itemId } });
  if (addOnIds.length === 0) return;
  await db.menuItemAddOn.createMany({
    data: [...new Set(addOnIds)].map((addOnId) => ({ menuItemId: itemId, addOnId })),
    skipDuplicates: true,
  });
}

export async function createItem(input: CreateItemInput) {
  const { variants, addOnIds, ...rest } = input;
  const item = await prisma.$transaction(async (tx) => {
    const created = await tx.menuItem.create({
      data: { ...rest, slug: input.slug ?? slugify(input.name) },
    });
    if (variants) await replaceVariants(tx, created.id, variants);
    if (addOnIds) await replaceAddOns(tx, created.id, addOnIds);
    return created;
  });
  return getAdminItem(item.id);
}

export async function updateItem(id: string, input: UpdateItemInput) {
  const exists = await prisma.menuItem.findUnique({ where: { id } });
  if (!exists) throw notFound("Menu item not found");
  const { variants, addOnIds, ...rest } = input;
  await prisma.$transaction(async (tx) => {
    await tx.menuItem.update({ where: { id }, data: rest });
    if (variants) await replaceVariants(tx, id, variants);
    if (addOnIds) await replaceAddOns(tx, id, addOnIds);
  });
  return getAdminItem(id);
}

export async function setItemAvailability(id: string, isAvailable: boolean) {
  await prisma.menuItem.update({ where: { id }, data: { isAvailable } });
  return getAdminItem(id);
}

export async function deleteItem(id: string) {
  await prisma.menuItem.delete({ where: { id } });
}

export async function createVariant(itemId: string, input: VariantInput) {
  await prisma.itemVariant.create({ data: { menuItemId: itemId, ...input } });
  return getAdminItem(itemId);
}

export async function updateVariant(variantId: string, input: Partial<VariantInput>) {
  const variant = await prisma.itemVariant.findUnique({ where: { id: variantId } });
  if (!variant) throw notFound("Variant not found");
  await prisma.itemVariant.update({ where: { id: variantId }, data: input });
  return getAdminItem(variant.menuItemId);
}

export async function deleteVariant(variantId: string) {
  const variant = await prisma.itemVariant.findUnique({ where: { id: variantId } });
  if (!variant) throw notFound("Variant not found");
  await prisma.itemVariant.delete({ where: { id: variantId } });
  return getAdminItem(variant.menuItemId);
}
