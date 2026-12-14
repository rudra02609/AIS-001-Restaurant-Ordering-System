import type { PrismaClient } from "@prisma/client";
import { demoAddOns, menuSeed } from "./menu-data";
import type { SeedItem } from "./types";

async function syncVariants(prisma: PrismaClient, itemId: string, item: SeedItem) {
  for (const variant of item.variants ?? []) {
    await prisma.itemVariant.upsert({
      where: { menuItemId_name: { menuItemId: itemId, name: variant.name } },
      update: { priceDelta: variant.priceDelta, isDefault: variant.isDefault ?? false },
      create: {
        menuItemId: itemId,
        name: variant.name,
        priceDelta: variant.priceDelta,
        isDefault: variant.isDefault ?? false,
      },
    });
  }
}

async function syncAddOns(prisma: PrismaClient, itemId: string, names: string[]) {
  await prisma.menuItemAddOn.deleteMany({ where: { menuItemId: itemId } });
  if (names.length === 0) return;
  await prisma.menuItemAddOn.createMany({
    data: names.map((name) => ({ menuItemId: itemId, addOnId: name })),
    skipDuplicates: true,
  });
}

export async function seedMenu(prisma: PrismaClient) {
  const addOnIds = new Map<string, string>();
  for (const addOn of demoAddOns) {
    const saved = await prisma.addOn.upsert({
      where: { name: addOn.name },
      update: { price: addOn.price, isAvailable: true },
      create: { name: addOn.name, price: addOn.price },
    });
    addOnIds.set(saved.name, saved.id);
  }
  let itemCount = 0;
  for (const category of menuSeed) {
    const savedCategory = await prisma.menuCategory.upsert({
      where: { slug: category.slug },
      update: { name: category.name, description: category.description, sortOrder: category.sortOrder },
      create: {
        name: category.name,
        slug: category.slug,
        description: category.description,
        sortOrder: category.sortOrder,
        imageUrl: `/images/categories/${category.slug}.jpg`,
      },
    });
    for (const item of category.items) {
      const saved = await prisma.menuItem.upsert({
        where: { slug: item.slug },
        update: {
          categoryId: savedCategory.id,
          name: item.name,
          description: item.description,
          price: item.price,
          isPopular: item.popular ?? false,
          isAvailable: true,
          imageUrl: `/images/menu/${item.slug}.jpg`,
        },
        create: {
          categoryId: savedCategory.id,
          name: item.name,
          slug: item.slug,
          description: item.description,
          price: item.price,
          isPopular: item.popular ?? false,
          imageUrl: `/images/menu/${item.slug}.jpg`,
        },
      });
      await syncVariants(prisma, saved.id, item);
      await syncAddOns(prisma, saved.id, (item.addOns ?? []).map((name) => addOnIds.get(name) ?? name));
      itemCount += 1;
    }
  }
  return { categories: menuSeed.length, items: itemCount, addOns: demoAddOns.length };
}
