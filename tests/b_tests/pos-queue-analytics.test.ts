import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { app, getAdminToken } from "./helpers/api";
import { resetOrdersAndCarts } from "./helpers/db";
import {
  addDineInOrder,
  advanceOrder,
  cleanupPosTables,
  createSessionTable,
  posAuth,
} from "./helpers/pos";

let token = "";
const auth = () => posAuth(token);

async function generateBill(sessionId: string) {
  return request(app)
    .post(`/api/v1/admin/billing/sessions/${sessionId}/generate`)
    .set(auth())
    .send({});
}

describe("POS queue, billing history and analytics", () => {
  beforeAll(async () => {
    token = await getAdminToken();
  });

  beforeEach(async () => {
    await resetOrdersAndCarts();
    await cleanupPosTables();
  });

  afterAll(async () => {
    await resetOrdersAndCarts();
    await cleanupPosTables();
  });

  it("serves FIFO queue order with channel and status filters", async () => {
    const table = await createSessionTable(token);
    const first = (await addDineInOrder(token, table.id)).body.data;
    await new Promise((resolve) => setTimeout(resolve, 15));
    const second = (await addDineInOrder(token, table.id)).body.data;
    const queue = await request(app)
      .get("/api/v1/admin/order-queue?orderType=DINE_IN&status=PLACED")
      .set(auth());
    expect(queue.status).toBe(200);
    const references = queue.body.data.map((order: { reference: string }) => order.reference);
    expect(references.indexOf(first.reference)).toBeLessThan(references.indexOf(second.reference));
    await advanceOrder(token, first.id, ["CONFIRMED", "PREPARING", "READY"]);
    const ready = await request(app).get("/api/v1/admin/order-queue?status=READY").set(auth());
    expect(ready.status).toBe(200);
    expect(ready.body.data.map((order: { reference: string }) => order.reference)).toEqual([first.reference]);
    const pickup = await request(app).get("/api/v1/admin/order-queue?orderType=PICKUP").set(auth());
    expect(pickup.status).toBe(200);
    expect(pickup.body.data).toHaveLength(0);
    const invalid = await request(app).get("/api/v1/admin/order-queue?status=BOGUS").set(auth());
    expect(invalid.status).toBe(422);
  });

  it("filters billing history by status, method, search and exposes detail", async () => {
    const paidTable = await createSessionTable(token);
    const paidOrder = (await addDineInOrder(token, paidTable.id)).body.data;
    const paidInvoice = (await generateBill(paidOrder.tableSessionId)).body.data;
    await request(app)
      .post(`/api/v1/admin/billing/invoices/${paidInvoice.id}/payment`)
      .set(auth())
      .send({ method: "UPI", amount: paidInvoice.total });
    const voidTable = await createSessionTable(token);
    const voidOrder = (await addDineInOrder(token, voidTable.id)).body.data;
    const voidInvoice = (await generateBill(voidOrder.tableSessionId)).body.data;
    await request(app)
      .post(`/api/v1/admin/billing/invoices/${voidInvoice.id}/void`)
      .set(auth())
      .send({ reason: "Test void" });
    const filtered = await request(app)
      .get(`/api/v1/admin/billing/invoices?status=PAID&method=UPI&search=${paidTable.number}`)
      .set(auth());
    expect(filtered.status).toBe(200);
    expect(filtered.body.meta.total).toBe(1);
    expect(filtered.body.data[0].id).toBe(paidInvoice.id);
    const voided = await request(app)
      .get(`/api/v1/admin/billing/invoices?status=VOID&search=${voidInvoice.invoiceNumber}`)
      .set(auth());
    expect(voided.status).toBe(200);
    expect(voided.body.data.map((invoice: { id: string }) => invoice.id)).toContain(voidInvoice.id);
    const detail = await request(app).get(`/api/v1/admin/billing/invoices/${paidInvoice.id}`).set(auth());
    expect(detail.status).toBe(200);
    expect(detail.body.data.items.length).toBeGreaterThan(0);
    expect(detail.body.data.orders[0].reference).toBe(paidOrder.reference);
    const invalid = await request(app).get("/api/v1/admin/billing/invoices?status=BOGUS").set(auth());
    expect(invalid.status).toBe(422);
    const missing = await request(app).get("/api/v1/admin/billing/invoices/missing").set(auth());
    expect(missing.status).toBe(404);
  });

  it("blocks closing with an unpaid bill and validates invoice ids", async () => {
    const table = await createSessionTable(token);
    const order = (await addDineInOrder(token, table.id)).body.data;
    const invoice = (await generateBill(order.tableSessionId)).body.data;
    await advanceOrder(token, order.id, ["CONFIRMED", "PREPARING", "READY", "COMPLETED"]);
    const blocked = await request(app)
      .post(`/api/v1/admin/table-sessions/${order.tableSessionId}/close`)
      .set(auth());
    expect(blocked.status).toBe(400);
    const missing = await generateBill("missing-session");
    expect(missing.status).toBe(404);
    const missingPay = await request(app)
      .post("/api/v1/admin/billing/invoices/missing-invoice/payment")
      .set(auth())
      .send({ method: "UPI", amount: invoice.total });
    expect(missingPay.status).toBe(404);
  });

  it("reports live table occupancy and completed revenue in dashboard analytics", async () => {
    const table = await createSessionTable(token);
    const order = (await addDineInOrder(token, table.id)).body.data;
    const occupied = await request(app).get("/api/v1/admin/analytics/overview").set(auth());
    expect(occupied.body.data.totalTables).toBeGreaterThanOrEqual(8);
    expect(occupied.body.data.occupiedTables).toBeGreaterThanOrEqual(1);
    expect(occupied.body.data.pendingOrders).toBeGreaterThanOrEqual(1);
    expect(occupied.body.data.orderTypeBreakdown.dineIn).toBeGreaterThanOrEqual(1);
    expect(occupied.body.data.occupiedTables).toBe(occupied.body.data.tableStats.occupied);
    const invoice = (await generateBill(order.tableSessionId)).body.data;
    await request(app)
      .post(`/api/v1/admin/billing/invoices/${invoice.id}/payment`)
      .set(auth())
      .send({ method: "CASH", amount: invoice.total });
    await advanceOrder(token, order.id, ["CONFIRMED", "PREPARING", "READY", "COMPLETED"]);
    await request(app).post(`/api/v1/admin/table-sessions/${order.tableSessionId}/close`).set(auth());
    const after = await request(app).get("/api/v1/admin/analytics/overview").set(auth());
    expect(after.status).toBe(200);
    expect(after.body.data.completedToday).toBeGreaterThanOrEqual(1);
    expect(after.body.data.todayRevenue).toBe(invoice.total);
    expect(after.body.data.availableTables).toBe(after.body.data.totalTables);
    expect(after.body.data.recentOrders[0].table.number).toBe(table.number);
  });
});
