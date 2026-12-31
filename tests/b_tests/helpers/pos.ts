import request from "supertest";
import { prisma } from "../../../backend/src/db/prisma";
import { app, bearer } from "./api";
import { getItemBySlug } from "./db";

export function posAuth(token: string) {
  return { Authorization: bearer(token) };
}

export async function createPosTable(token: string, capacity = 4) {
  const suffix = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`.toUpperCase();
  const number = `ZT-${suffix}`;
  const response = await request(app)
    .post("/api/v1/admin/tables")
    .set(posAuth(token))
    .send({ number, capacity });
  if (response.status !== 201) throw new Error(`Create table failed: ${JSON.stringify(response.body)}`);
  return response.body.data;
}

export async function cleanupPosTables() {
  await prisma.restaurantTable.deleteMany({ where: { number: { startsWith: "ZT-" } } });
}

export async function startTableSession(token: string, tableId: string) {
  const response = await request(app)
    .post("/api/v1/admin/table-sessions")
    .set(posAuth(token))
    .send({ tableId });
  if (response.status !== 201) throw new Error(`Start session failed: ${JSON.stringify(response.body)}`);
  return response.body.data;
}

export async function createSessionTable(token: string) {
  const table = await createPosTable(token);
  await startTableSession(token, table.id);
  return table;
}

export async function addDineInOrder(
  token: string,
  tableId: string,
  options: { slug?: string; quantity?: number; variantId?: string; addOnIds?: string[]; notes?: string } = {},
) {
  const item = await getItemBySlug(options.slug ?? "gujarati-thali");
  return request(app)
    .post("/api/v1/admin/dine-in/orders")
    .set(posAuth(token))
    .send({
      tableId,
      ...(options.notes ? { notes: options.notes } : {}),
      items: [
        {
          menuItemId: item.id,
          quantity: options.quantity ?? 1,
          ...(options.variantId ? { variantId: options.variantId } : {}),
          ...(options.addOnIds ? { addOnIds: options.addOnIds } : {}),
        },
      ],
    });
}

export async function advanceOrder(token: string, orderId: string, statuses: string[]) {
  let response = null;
  for (const status of statuses) {
    response = await request(app)
      .patch(`/api/v1/admin/orders/${orderId}/status`)
      .set(posAuth(token))
      .send({ status });
    if (response.status !== 200) {
      throw new Error(`Advance to ${status} failed: ${JSON.stringify(response.body)}`);
    }
  }
  return response!.body.data;
}
