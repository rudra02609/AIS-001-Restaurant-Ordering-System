import { prisma } from "../../db/prisma";
import { conflict, notFound } from "../../lib/errors";
import { slugify } from "../../lib/tokens";
import { serializeCategory } from "../menu/menu.serializers";
import type { CreateCategoryInput, UpdateCategoryInput } from "./admin-menu.schemas";

export async function listAllCategories() {
  const categories = await prisma.menuCategory.findMany({
    include: { _count: { select: { items: true } } },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
  return categories.map(serializeCategory);
}

export async function createCategory(input: CreateCategoryInput) {
  return prisma.menuCategory.create({
    data: {
      name: input.name,
      slug: input.slug ?? slugify(input.name),
      description: input.description,
      imageUrl: input.imageUrl,
      sortOrder: input.sortOrder,
      isActive: input.isActive,
    },
  });
}

export async function updateCategory(id: string, input: UpdateCategoryInput) {
  const exists = await prisma.menuCategory.findUnique({ where: { id } });
  if (!exists) throw notFound("Category not found");
  return prisma.menuCategory.update({
    where: { id },
    data: {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.slug !== undefined ? { slug: input.slug } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.imageUrl !== undefined ? { imageUrl: input.imageUrl } : {}),
      ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
    },
  });
}

export async function deleteCategory(id: string) {
  const category = await prisma.menuCategory.findUnique({
    where: { id },
    include: { _count: { select: { items: true } } },
  });
  if (!category) throw notFound("Category not found");
  if (category._count.items > 0) {
    throw conflict("Move or delete the category items before deleting this category");
  }
  await prisma.menuCategory.delete({ where: { id } });
}
