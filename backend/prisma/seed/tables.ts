import type { PrismaClient } from "@prisma/client";

const DEFAULT_TABLES = [
  { number: "T1", capacity: 2 },
  { number: "T2", capacity: 2 },
  { number: "T3", capacity: 4 },
  { number: "T4", capacity: 4 },
  { number: "T5", capacity: 4 },
  { number: "T6", capacity: 6 },
  { number: "T7", capacity: 6 },
  { number: "T8", capacity: 8 },
];

export async function seedTables(prisma: PrismaClient) {
  for (const table of DEFAULT_TABLES) {
    await prisma.restaurantTable.upsert({
      where: { number: table.number },
      update: {},
      create: table,
    });
  }
  return { tables: DEFAULT_TABLES.length };
}
