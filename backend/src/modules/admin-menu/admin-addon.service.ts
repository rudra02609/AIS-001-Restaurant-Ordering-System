import { prisma } from "../../db/prisma";
import { notFound } from "../../lib/errors";
import type { CreateAddOnInput, UpdateAddOnInput } from "./admin-menu.schemas";

export function listAddOns() {
  return prisma.addOn.findMany({ orderBy: { name: "asc" } });
}

export function createAddOn(input: CreateAddOnInput) {
  return prisma.addOn.create({ data: input });
}

export async function updateAddOn(id: string, input: UpdateAddOnInput) {
  const exists = await prisma.addOn.findUnique({ where: { id } });
  if (!exists) throw notFound("Add-on not found");
  return prisma.addOn.update({ where: { id }, data: input });
}

export async function deleteAddOn(id: string) {
  const exists = await prisma.addOn.findUnique({ where: { id } });
  if (!exists) throw notFound("Add-on not found");
  await prisma.addOn.delete({ where: { id } });
}
