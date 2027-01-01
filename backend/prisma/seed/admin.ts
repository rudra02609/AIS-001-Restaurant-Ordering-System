import type { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

export async function seedAdmin(prisma: PrismaClient) {
  const email = process.env.SEED_ADMIN_EMAIL ?? "admin@ais001.local";
  const password = process.env.SEED_ADMIN_PASSWORD ?? "ChangeMe123!";
  const name = process.env.SEED_ADMIN_NAME ?? "AIS Admin";
  const existing = await prisma.adminUser.findUnique({ where: { email }, select: { id: true } });
  if (existing) return email;
  if (process.env.NODE_ENV === "production" && (!process.env.SEED_ADMIN_PASSWORD || password === "ChangeMe123!")) {
    throw new Error("SEED_ADMIN_PASSWORD must be set to a strong value when creating a production admin");
  }
  const rounds = Number(process.env.BCRYPT_ROUNDS ?? 10);
  const passwordHash = await bcrypt.hash(password, rounds);
  await prisma.adminUser.create({
    data: { email, name, passwordHash, role: "SUPER_ADMIN" },
  });
  return email;
}
