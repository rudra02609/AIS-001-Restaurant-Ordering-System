import { prisma } from "../../../backend/src/db/prisma";

export async function resetOrdersAndCarts() {
  await prisma.$executeRawUnsafe(
    'TRUNCATE TABLE "Order", "Cart", "Invoice", "TableSession" RESTART IDENTITY CASCADE',
  );
  await prisma.restaurantTable.updateMany({ data: { status: "AVAILABLE" } });
}

export async function getItemBySlug(slug: string) {
  const item = await prisma.menuItem.findUnique({
    where: { slug },
    include: { variants: true, addOns: { include: { addOn: true } } },
  });
  if (!item) throw new Error(`Seeded menu item not found: ${slug}`);
  return item;
}

export async function getCategoryBySlug(slug: string) {
  const category = await prisma.menuCategory.findUnique({ where: { slug } });
  if (!category) throw new Error(`Seeded category not found: ${slug}`);
  return category;
}

export function uniqueSuffix(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export async function cleanupTestMenu() {
  await prisma.menuItem.deleteMany({ where: { slug: { startsWith: "test-" } } });
  await prisma.menuCategory.deleteMany({ where: { slug: { startsWith: "test-" } } });
  await prisma.addOn.deleteMany({ where: { name: { startsWith: "Test " } } });
}
