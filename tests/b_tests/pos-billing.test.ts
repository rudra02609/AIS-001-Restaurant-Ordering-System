import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { app, getAdminToken } from "./helpers/api";
import { getItemBySlug, resetOrdersAndCarts } from "./helpers/db";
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

describe("POS billing lifecycle", () => {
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

  it("generates a snapshot invoice, rejects duplicates, voids and regenerates", async () => {
    const table = await createSessionTable(token);
    const item = await getItemBySlug("gujarati-thali");
    const variant = item.variants.find((entry) => entry.name === "Kathiyawadi style")!;
    const addOn = item.addOns[0]!.addOn;
    const firstOrder = (await addDineInOrder(token, table.id, { quantity: 2, variantId: variant.id, addOnIds: [addOn.id] })).body.data;
    const secondOrder = (await addDineInOrder(token, table.id, { quantity: 1 })).body.data;
    const sessionId = firstOrder.tableSessionId;
    const generated = await generateBill(sessionId);
    expect(generated.status).toBe(201);
    const invoice = generated.body.data;
    expect(invoice.status).toBe("UNPAID");
    expect(invoice.table.id).toBe(table.id);
    expect(invoice.orders).toHaveLength(2);
    expect(invoice.items).toHaveLength(2);
    const firstLine = invoice.items.find((line: { orderReference: string }) => line.orderReference === firstOrder.reference);
    expect(firstLine.variantName).toBe("Kathiyawadi style");
    expect(firstLine.quantity).toBe(2);
    expect(firstLine.addOns[0].name).toBe(addOn.name);
    expect(invoice.subtotal).toBe(Number((firstOrder.subtotal + secondOrder.subtotal).toFixed(2)));
    expect(invoice.total).toBe(Number((firstOrder.total + secondOrder.total).toFixed(2)));
    expect(invoice.taxPercent).toBe(5);
    expect(invoice.restaurant.logoUrl).toMatch(/^\/logo\//);
    expect(invoice.createdBy.name).toBeTruthy();
    const duplicate = await generateBill(sessionId);
    expect(duplicate.status).toBe(409);
    const cancelBlocked = await request(app).post(`/api/v1/admin/orders/${firstOrder.id}/cancel`).set(auth()).send({});
    expect(cancelBlocked.status).toBe(400);
    const orderDetail = await request(app).get(`/api/v1/admin/orders/${firstOrder.id}`).set(auth());
    expect(orderDetail.body.data.invoiceId).toBe(invoice.id);
    expect(orderDetail.body.data.invoice.status).toBe("UNPAID");
    const billedTable = await request(app).get(`/api/v1/admin/tables/${table.id}`).set(auth());
    expect(billedTable.body.data.status).toBe("BILL_PENDING");
    expect(billedTable.body.data.activeSession.invoices[0].status).toBe("UNPAID");
    const voided = await request(app)
      .post(`/api/v1/admin/billing/invoices/${invoice.id}/void`)
      .set(auth())
      .send({ reason: "Order changed" });
    expect(voided.status).toBe(200);
    expect(voided.body.data.status).toBe("VOID");
    expect(voided.body.data.voidReason).toBe("Order changed");
    expect(voided.body.data.voidedBy.name).toBeTruthy();
    const afterVoid = await request(app).get(`/api/v1/admin/orders/${firstOrder.id}`).set(auth());
    expect(afterVoid.body.data.invoiceId).toBeNull();
    const restoredTable = await request(app).get(`/api/v1/admin/tables/${table.id}`).set(auth());
    expect(restoredTable.body.data.status).toBe("OCCUPIED");
    expect(restoredTable.body.data.activeSession.status).toBe("ACTIVE");
    const regenerated = await generateBill(sessionId);
    expect(regenerated.status).toBe(201);
    expect(regenerated.body.data.id).not.toBe(invoice.id);
  });

  it("requires exact payment, blocks duplicates and closes after completion", async () => {
    const table = await createSessionTable(token);
    const order = (await addDineInOrder(token, table.id)).body.data;
    const invoice = (await generateBill(order.tableSessionId)).body.data;
    const wrongAmount = await request(app)
      .post(`/api/v1/admin/billing/invoices/${invoice.id}/payment`)
      .set(auth())
      .send({ method: "CASH", amount: 1 });
    expect(wrongAmount.status).toBe(400);
    const paid = await request(app)
      .post(`/api/v1/admin/billing/invoices/${invoice.id}/payment`)
      .set(auth())
      .send({ method: "CASH", amount: invoice.total });
    expect(paid.status).toBe(200);
    expect(paid.body.data.status).toBe("PAID");
    expect(paid.body.data.paidAt).toBeTruthy();
    expect(paid.body.data.payments).toHaveLength(1);
    expect(paid.body.data.payments[0]).toMatchObject({
      method: "CASH",
      status: "PAID",
      amount: invoice.total,
      provider: "manual",
    });
    expect(paid.body.data.payments[0].recordedBy.name).toBeTruthy();
    const duplicate = await request(app)
      .post(`/api/v1/admin/billing/invoices/${invoice.id}/payment`)
      .set(auth())
      .send({ method: "UPI", amount: invoice.total });
    expect(duplicate.status).toBe(409);
    const voidPaid = await request(app)
      .post(`/api/v1/admin/billing/invoices/${invoice.id}/void`)
      .set(auth())
      .send({ reason: "Attempt" });
    expect(voidPaid.status).toBe(400);
    const closeActive = await request(app)
      .post(`/api/v1/admin/table-sessions/${order.tableSessionId}/close`)
      .set(auth());
    expect(closeActive.status).toBe(400);
    await advanceOrder(token, order.id, ["CONFIRMED", "PREPARING", "READY", "COMPLETED"]);
    const closed = await request(app)
      .post(`/api/v1/admin/table-sessions/${order.tableSessionId}/close`)
      .set(auth());
    expect(closed.status).toBe(200);
    expect(closed.body.data.status).toBe("AVAILABLE");
    expect(closed.body.data.activeSession).toBeNull();
    const again = await request(app)
      .post(`/api/v1/admin/table-sessions/${order.tableSessionId}/close`)
      .set(auth());
    expect(again.status).toBe(409);
    const paidDetail = await request(app).get(`/api/v1/admin/billing/invoices/${invoice.id}`).set(auth());
    expect(paidDetail.body.data.status).toBe("PAID");
  });
});
