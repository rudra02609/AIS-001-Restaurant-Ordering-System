import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { app, getAdminToken } from "./helpers/api";
import { getItemBySlug, resetOrdersAndCarts } from "./helpers/db";
import { cleanupPosTables, posAuth } from "./helpers/pos";

let token = "";
const auth = () => posAuth(token);

describe("direct table selection and admin approval dine-in workflow", () => {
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

  async function findAndStartTable(number = "T1") {
    const tables = await request(app).get("/api/v1/admin/tables").set(auth());
    const table = tables.body.data.find((t: { number: string }) => t.number === number);
    const started = await request(app).post("/api/v1/admin/table-sessions").set(auth()).send({ tableId: table.id });
    expect(started.status).toBe(201);
    return { tableId: table.id as string, sessionId: started.body.data.activeSession.id as string };
  }

  it("exposes table eligibility without PII and rejects ineligible tables", async () => {
    const before = await request(app).get("/api/v1/dine-in/tables");
    expect(before.status).toBe(200);
    expect(before.body.data.every((t: { eligible: boolean }) => t.eligible === false)).toBe(true);
    const t1 = before.body.data.find((t: { number: string }) => t.number === "T1");
    expect(t1).toEqual({ id: expect.any(String), number: "T1", capacity: expect.any(Number), eligible: false });

    const khaman = await getItemBySlug("nylon-khaman");
    const blocked = await request(app).post("/api/v1/dine-in/orders").send({
      tableId: t1.id,
      customerName: "Walk In",
      customerPhone: "9876543210",
      items: [{ menuItemId: khaman.id, quantity: 1 }],
    });
    expect(blocked.status).toBe(400);

    await findAndStartTable("T1");
    const after = await request(app).get("/api/v1/dine-in/tables");
    expect(after.status).toBe(200);
    expect(after.body.data.find((t: { number: string }) => t.number === "T1").eligible).toBe(true);
    expect(after.body.data.find((t: { number: string }) => t.number === "T2").eligible).toBe(false);
  });

  it("holds customer dine-in orders for approval, excludes unapproved/rejected from billing, and combines accepted orders", async () => {
    const { tableId, sessionId } = await findAndStartTable("T2");
    const khaman = await getItemBySlug("nylon-khaman");
    const jalebi = await getItemBySlug("fafda-jalebi");

    const cartAdd = await request(app).post("/api/v1/cart/items").send({ menuItemId: khaman.id, quantity: 2 });
    const cartToken = cartAdd.body.data.token as string;
    const pendingOrder = await request(app).post("/api/v1/dine-in/orders").send({
      tableId, customerName: "Guest One", customerPhone: "9876543210", cartToken,
    });
    expect(pendingOrder.status).toBe(201);
    expect(pendingOrder.body.data.status).toBe("PLACED");
    expect(pendingOrder.body.data.awaitingApproval).toBe(true);
    expect(pendingOrder.body.data.deliveryFee).toBe(0);

    // Table subtotal excludes unapproved customer order
    const detailBefore = await request(app).get(`/api/v1/admin/tables/${tableId}`).set(auth());
    expect(detailBefore.body.data.activeSession.pendingApprovalCount).toBe(1);
    expect(detailBefore.body.data.activeSession.acceptedOrderCount).toBe(0);
    expect(detailBefore.body.data.activeSession.subtotal).toBe(0);

    // Billing blocked while pending approval exists
    const billBlocked = await request(app).post(`/api/v1/admin/billing/sessions/${sessionId}/generate`).set(auth());
    expect(billBlocked.status).toBe(400);

    // Second order gets rejected with reason
    const rejectedOrder = await request(app).post("/api/v1/dine-in/orders").send({
      tableId, customerName: "Guest Two", customerPhone: "9876543211", items: [{ menuItemId: jalebi.id, quantity: 1 }],
    });
    const rejected = await request(app)
      .post(`/api/v1/admin/orders/${rejectedOrder.body.data.id}/cancel`)
      .set(auth())
      .send({ note: "Not confirmed at table" });
    expect(rejected.status).toBe(200);
    expect(rejected.body.data.status).toBe("CANCELLED");

    // Accept first order -> atomic transition to CONFIRMED
    const accept = await request(app)
      .patch(`/api/v1/admin/orders/${pendingOrder.body.data.id}/status`)
      .set(auth())
      .send({ status: "CONFIRMED" });
    expect(accept.status).toBe(200);

    // Staff adds an order on the same session
    const staffOrder = await request(app).post("/api/v1/admin/dine-in/orders").set(auth()).send({
      tableId, items: [{ menuItemId: jalebi.id, quantity: 1 }],
    });
    expect(staffOrder.status).toBe(201);

    const staffConfirm = await request(app)
      .patch(`/api/v1/admin/orders/${staffOrder.body.data.id}/status`)
      .set(auth())
      .send({ status: "CONFIRMED" });
    expect(staffConfirm.status).toBe(200);

    for (const orderId of [pendingOrder.body.data.id, staffOrder.body.data.id]) {
      for (const status of ["PREPARING", "READY", "COMPLETED"]) {
        const res = await request(app).patch(`/api/v1/admin/orders/${orderId}/status`).set(auth()).send({ status });
        expect(res.status).toBe(200);
      }
    }

    // Combined bill includes ONLY accepted customer + staff orders (excludes rejected)
    const invoice = await request(app).post(`/api/v1/admin/billing/sessions/${sessionId}/generate`).set(auth());
    expect(invoice.status).toBe(201);
    expect(invoice.body.data.orders).toHaveLength(2);
    expect(invoice.body.data.items).toHaveLength(2);

    // Pay & close session
    const pay = await request(app)
      .post(`/api/v1/admin/billing/invoices/${invoice.body.data.id}/payment`)
      .set(auth())
      .send({ method: "CASH", amount: invoice.body.data.total });
    expect(pay.status).toBe(200);
    const closed = await request(app).post(`/api/v1/admin/table-sessions/${sessionId}/close`).set(auth());
    expect(closed.status).toBe(200);
  });
});
