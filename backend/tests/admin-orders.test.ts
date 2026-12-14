import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { app, bearer, getAdminToken } from "./helpers/api";
import { getItemBySlug, resetOrdersAndCarts } from "./helpers/db";

let token = "";

async function createOrder(orderType: "DELIVERY" | "PICKUP") {
  const item = await getItemBySlug("fafda-jalebi");
  const response = await request(app).post("/api/v1/orders").send({
    customerName: "Admin Flow Customer",
    customerPhone: "9876512345",
    orderType,
    ...(orderType === "DELIVERY" ? { deliveryAddress: "99 Admin Test Road, Ahmedabad" } : {}),
    paymentMethod: "COD",
    items: [{ menuItemId: item.id, quantity: 1 }],
  });
  expect(response.status).toBe(201);
  return response.body.data;
}

const auth = () => ({ Authorization: bearer(token) });

describe("admin order management", () => {
  beforeAll(async () => {
    token = await getAdminToken();
  });

  beforeEach(async () => {
    await resetOrdersAndCarts();
  });

  it("lists and filters orders by status and date", async () => {
    const order = await createOrder("PICKUP");
    const placed = await request(app).get("/api/v1/admin/orders?status=PLACED").set(auth());
    expect(placed.status).toBe(200);
    expect(placed.body.data.map((entry: { reference: string }) => entry.reference)).toContain(order.reference);
    const completed = await request(app).get("/api/v1/admin/orders?status=COMPLETED").set(auth());
    expect(completed.body.data).toHaveLength(0);
    const past = new Date(Date.now() - 86400000).toISOString();
    const future = new Date(Date.now() + 86400000).toISOString();
    const recent = await request(app).get(`/api/v1/admin/orders?from=${past}&to=${future}`).set(auth());
    expect(recent.body.meta.total).toBe(1);
    const none = await request(app).get(`/api/v1/admin/orders?from=${future}`).set(auth());
    expect(none.body.meta.total).toBe(0);
  });

  it("enforces valid pickup status transitions and history", async () => {
    const order = await createOrder("PICKUP");
    const skip = await request(app)
      .patch(`/api/v1/admin/orders/${order.id}/status`)
      .set(auth())
      .send({ status: "COMPLETED" });
    expect(skip.status).toBe(400);
    for (const status of ["CONFIRMED", "PREPARING", "READY_FOR_PICKUP", "COMPLETED"]) {
      const response = await request(app)
        .patch(`/api/v1/admin/orders/${order.id}/status`)
        .set(auth())
        .send({ status, note: `Moved to ${status}` });
      expect(response.status).toBe(200);
    }
    const detail = await request(app).get(`/api/v1/admin/orders/${order.id}`).set(auth());
    expect(detail.body.data.status).toBe("COMPLETED");
    expect(detail.body.data.statusHistory).toHaveLength(5);
    const reopen = await request(app)
      .patch(`/api/v1/admin/orders/${order.id}/status`)
      .set(auth())
      .send({ status: "CANCELLED" });
    expect(reopen.status).toBe(400);
  });

  it("enforces delivery-specific transitions", async () => {
    const order = await createOrder("DELIVERY");
    const wrong = await request(app)
      .patch(`/api/v1/admin/orders/${order.id}/status`)
      .set(auth())
      .send({ status: "READY_FOR_PICKUP" });
    expect(wrong.status).toBe(400);
    for (const status of ["CONFIRMED", "PREPARING", "OUT_FOR_DELIVERY", "COMPLETED"]) {
      const response = await request(app)
        .patch(`/api/v1/admin/orders/${order.id}/status`)
        .set(auth())
        .send({ status });
      expect(response.status).toBe(200);
    }
    expect((await request(app).get(`/api/v1/admin/orders/${order.id}`).set(auth())).body.data.status).toBe("COMPLETED");
  });

  it("cancels eligible orders and then blocks further updates", async () => {
    const order = await createOrder("PICKUP");
    const cancelled = await request(app)
      .post(`/api/v1/admin/orders/${order.id}/cancel`)
      .set(auth())
      .send({ note: "Customer requested cancellation" });
    expect(cancelled.status).toBe(200);
    expect(cancelled.body.data.status).toBe("CANCELLED");
    const blocked = await request(app)
      .patch(`/api/v1/admin/orders/${order.id}/status`)
      .set(auth())
      .send({ status: "CONFIRMED" });
    expect(blocked.status).toBe(400);
  });

  it("updates payment status through valid transitions", async () => {
    const order = await createOrder("PICKUP");
    const paymentId = order.payments[0].id;
    const paid = await request(app)
      .patch(`/api/v1/admin/orders/payments/${paymentId}`)
      .set(auth())
      .send({ status: "PAID" });
    expect(paid.status).toBe(200);
    expect(paid.body.data.status).toBe("PAID");
    const refunded = await request(app)
      .patch(`/api/v1/admin/orders/payments/${paymentId}`)
      .set(auth())
      .send({ status: "REFUNDED" });
    expect(refunded.body.data.status).toBe("REFUNDED");
    const invalid = await request(app)
      .patch(`/api/v1/admin/orders/payments/${paymentId}`)
      .set(auth())
      .send({ status: "PENDING" });
    expect(invalid.status).toBe(400);
  });
});
