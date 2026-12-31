import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { seedAdmin } from "./seed/admin";
import { seedMenu } from "./seed/menu";
import { seedSettings } from "./seed/settings";
import { seedTables } from "./seed/tables";

const prisma = new PrismaClient();

async function main() {
  const email = await seedAdmin(prisma);
  await seedSettings(prisma);
  const stats = await seedMenu(prisma);
  const tableStats = await seedTables(prisma);
  console.log(`Seed complete. Admin: ${email}`);
  console.log(`Seeded ${stats.categories} categories, ${stats.items} items, ${stats.addOns} add-ons, ${tableStats.tables} tables.`);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
