import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { app, getAdminToken } from "./helpers/api";
import { getItemBySlug, resetOrdersAndCarts } from "./helpers/db";
import {
  addDineInOrder,
  advanceOrder,
  cleanupPosTables,
  createPosTable,
  posAuth,
  startTableSession,
} from "./helpers/pos";

let token = "";
const auth = () => posAuth(token);

describe("POS dine-in orders", () => {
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

  it("blocks sessions on unavailable tables", async () => {
    const table = await createPosTable(token);
    await request(app).patch(`/api/v1/admin/tables/${table.id}/status`).set(auth()).send({ status: "UNAVAILABLE" });
    const response = await request(app)
      .post("/api/v1/admin/table-sessions")
      .set(auth())
      .send({ tableId: table.id });
    expect(response.status).toBe(400);
  });

  it("requires an active session for dine-in orders and attaches snapshots", async () => {
    const table = await createPosTable(token);
    expect((await addDineInOrder(token, table.id)).status).toBe(400);
    await startTableSession(token, table.id);
    const item = await getItemBySlug("gujarati-thali");
    const variant = item.variants.find((entry) => entry.name === "Kathiyawadi style")!;
    const addOn = item.addOns[0]!.addOn;
    const created = await addDineInOrder(token, table.id, {
      quantity: 2,
      variantId: variant.id,
      addOnIds: [addOn.id],
      notes: "Less spicy",
    });
    expect(created.status).toBe(201);
    const order = created.body.data;
    expect(order.orderType).toBe("DINE_IN");
    expect(order.status).toBe("PLACED");
    expect(order.table.number).toBe(table.number);
    expect(order.tableSessionId).toBeTruthy();
    expect(order.items[0].variantName).toBe("Kathiyawadi style");
    expect(order.items[0].addOns[0].name).toBe(addOn.name);
    expect(order.notes).toBe("Less spicy");
    const detail = await request(app).get(`/api/v1/admin/tables/${table.id}`).set(auth());
    expect(detail.body.data.activeSession.orders).toHaveLength(1);
    expect(detail.body.data.activeSession.orders[0].reference).toBe(order.reference);
    expect(detail.body.data.activeSession.orderCount).toBe(1);
    expect(detail.body.data.activeSession.subtotal).toBe(order.subtotal);
    expect((await addDineInOrder(token, "missing-table")).status).toBe(404);
  });

  it("enforces DINE_IN-only status flow and allows cancellation before billing", async () => {
    const table = await createPosTable(token);
    await startTableSession(token, table.id);
    const order = (await addDineInOrder(token, table.id)).body.data;
    const wrongReady = await request(app)
      .patch(`/api/v1/admin/orders/${order.id}/status`)
      .set(auth())
      .send({ status: "READY_FOR_PICKUP" });
    expect(wrongReady.status).toBe(400);
    const skipped = await request(app)
      .patch(`/api/v1/admin/orders/${order.id}/status`)
      .set(auth())
      .send({ status: "READY" });
    expect(skipped.status).toBe(400);
    const completed = await advanceOrder(token, order.id, ["CONFIRMED", "PREPARING", "READY", "COMPLETED"]);
    expect(completed.status).toBe("COMPLETED");
    expect(completed.statusHistory).toHaveLength(5);
    const second = (await addDineInOrder(token, table.id)).body.data;
    const cancelled = await request(app).post(`/api/v1/admin/orders/${second.id}/cancel`).set(auth()).send({});
    expect(cancelled.status).toBe(200);
    expect(cancelled.body.data.status).toBe("CANCELLED");
  });
});
