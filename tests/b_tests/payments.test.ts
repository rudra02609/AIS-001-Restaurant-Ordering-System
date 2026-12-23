import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "./helpers/api";
import { getItemBySlug, resetOrdersAndCarts } from "./helpers/db";

async function createOrder(paymentMethod: "COD" | "SANDBOX_ONLINE") {
  const item = await getItemBySlug("fafda-jalebi");
  const response = await request(app).post("/api/v1/orders").send({
    customerName: "Payment Customer",
    customerPhone: "9876501234",
    orderType: "PICKUP",
    paymentMethod,
    items: [{ menuItemId: item.id, quantity: 1 }],
  });
  expect(response.status).toBe(201);
  return response.body.data;
}

describe("sandbox payment workflow", () => {
  beforeEach(async () => {
    await resetOrdersAndCarts();
  });

  it("creates a pending online payment and confirms success", async () => {
    const order = await createOrder("SANDBOX_ONLINE");
    expect(order.payments[0].status).toBe("PENDING");
    expect(order.payments[0].provider).toBe("sandbox");
    const paymentId = order.payments[0].id;
    const wrongToken = await request(app)
      .post("/api/v1/payments/sandbox/confirm")
      .send({ paymentId, trackingToken: "x".repeat(32), outcome: "SUCCESS" });
    expect(wrongToken.status).toBe(404);
    const confirmed = await request(app)
      .post("/api/v1/payments/sandbox/confirm")
      .send({ paymentId, trackingToken: order.trackingToken, outcome: "SUCCESS" });
    expect(confirmed.status).toBe(200);
    expect(confirmed.body.data.payment.status).toBe("PAID");
    const polled = await request(app)
      .get(`/api/v1/payments/sandbox/${paymentId}`)
      .query({ trackingToken: order.trackingToken });
    expect(polled.status).toBe(200);
    expect(polled.body.data.payment.status).toBe("PAID");
    const repeated = await request(app)
      .post("/api/v1/payments/sandbox/confirm")
      .send({ paymentId, trackingToken: order.trackingToken, outcome: "SUCCESS" });
    expect(repeated.status).toBe(400);
  });

  it("records failed sandbox payments with a reason", async () => {
    const order = await createOrder("SANDBOX_ONLINE");
    const response = await request(app)
      .post("/api/v1/payments/sandbox/confirm")
      .send({
        paymentId: order.payments[0].id,
        trackingToken: order.trackingToken,
        outcome: "FAILURE",
        failureReason: "Simulated card decline",
      });
    expect(response.status).toBe(200);
    expect(response.body.data.payment.status).toBe("FAILED");
    expect(response.body.data.payment.failureReason).toBe("Simulated card decline");
  });

  it("rejects sandbox confirmation for cash-on-delivery payments", async () => {
    const order = await createOrder("COD");
    const response = await request(app)
      .post("/api/v1/payments/sandbox/confirm")
      .send({ paymentId: order.payments[0].id, trackingToken: order.trackingToken, outcome: "SUCCESS" });
    expect(response.status).toBe(400);
  });
});
