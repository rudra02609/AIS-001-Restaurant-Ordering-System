import type { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

export async function seedAdmin(prisma: PrismaClient) {
  const email = process.env.SEED_ADMIN_EMAIL ?? "admin@ais001.local";
  const password = process.env.SEED_ADMIN_PASSWORD ?? "ChangeMe123!";
  const name = process.env.SEED_ADMIN_NAME ?? "AIS Admin";
  const rounds = Number(process.env.BCRYPT_ROUNDS ?? 10);
  const passwordHash = await bcrypt.hash(password, rounds);
  await prisma.adminUser.upsert({
    where: { email },
    update: {},
    create: { email, name, passwordHash, role: "SUPER_ADMIN" },
  });
  return email;
}
