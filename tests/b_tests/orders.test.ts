import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { app, bearer, getAdminToken } from "./helpers/api";
import { getItemBySlug, resetOrdersAndCarts } from "./helpers/db";

let adminToken = "";

async function createPickupOrder() {
  const item = await getItemBySlug("tea");
  const response = await request(app).post("/api/v1/orders").send({
    customerName: "Tracking Customer",
    customerPhone: "9123456789",
    orderType: "PICKUP",
    paymentMethod: "COD",
    items: [{ menuItemId: item.id, quantity: 1 }],
  });
  return response.body.data;
}

describe("order creation and secure tracking", () => {
  beforeAll(async () => {
    adminToken = await getAdminToken();
  });

  beforeEach(async () => {
    await resetOrdersAndCarts();
  });

  it("creates a delivery order with server-calculated totals", async () => {
    const item = await getItemBySlug("fafda-jalebi");
    const response = await request(app).post("/api/v1/orders").send({
      customerName: "Test Customer",
      customerPhone: "9876543210",
      orderType: "DELIVERY",
      deliveryAddress: "12 Test Street, Ahmedabad",
      paymentMethod: "COD",
      items: [{ menuItemId: item.id, quantity: 2 }],
    });
    expect(response.status).toBe(201);
    const order = response.body.data;
    expect(order.subtotal).toBe(338);
    expect(order.taxAmount).toBe(16.9);
    expect(order.deliveryFee).toBe(45);
    expect(order.total).toBe(399.9);
    expect(order.status).toBe("PLACED");
    expect(order.reference).toMatch(/^AIS-\d{8}-[A-F0-9]{8}$/);
    expect(order.trackingToken.length).toBeGreaterThanOrEqual(32);
    expect(order.payments[0].method).toBe("COD");
    expect(order.payments[0].status).toBe("PENDING");
    expect(order.payments[0].amount).toBe(399.9);
    expect(order.statusHistory[0].status).toBe("PLACED");
  });

  it("tracks an order by its unpredictable token only", async () => {
    const item = await getItemBySlug("tea");
    const created = await request(app).post("/api/v1/orders").send({
      customerName: "Tracking Customer",
      customerPhone: "9123456789",
      orderType: "PICKUP",
      paymentMethod: "COD",
      items: [{ menuItemId: item.id, quantity: 1 }],
    });
    const tracking = await request(app).get(`/api/v1/orders/track/${created.body.data.trackingToken}`);
    expect(tracking.status).toBe(200);
    expect(tracking.body.data.reference).toBe(created.body.data.reference);
    expect(tracking.body.data.status).toBe("PLACED");
    expect(tracking.body.data.trackingToken).toBeUndefined();
  });

  it("returns the latest persisted status and history without caching", async () => {
    const order = await createPickupOrder();
    const update = await request(app)
      .patch(`/api/v1/admin/orders/${order.id}/status`)
      .set("Authorization", bearer(adminToken))
      .send({ status: "CONFIRMED", note: "Kitchen confirmed" });
    expect(update.status).toBe(200);
    expect(update.body.data.status).toBe("CONFIRMED");

    const tracking = await request(app).get(`/api/v1/orders/track/${order.trackingToken}`);
    expect(tracking.status).toBe(200);
    expect(tracking.body.data.status).toBe("CONFIRMED");
    expect(tracking.body.data.statusHistory.map((entry: { status: string }) => entry.status)).toEqual([
      "PLACED",
      "CONFIRMED",
    ]);
    expect(tracking.headers["cache-control"]).toContain("no-store");

    const missing = await request(app).get(`/api/v1/orders/track/${"x".repeat(32)}`);
    expect(missing.status).toBe(404);
  });

  it("applies zero delivery fee for pickup orders", async () => {
    const item = await getItemBySlug("tea");
    const response = await request(app).post("/api/v1/orders").send({
      customerName: "Pickup Customer",
      customerPhone: "9000000001",
      orderType: "PICKUP",
      paymentMethod: "COD",
      items: [{ menuItemId: item.id, quantity: 1 }],
    });
    expect(response.status).toBe(201);
    expect(response.body.data.deliveryFee).toBe(0);
    expect(response.body.data.total).toBe(51.45);
  });

  it("places an order from a cart and clears it", async () => {
    const item = await getItemBySlug("tea");
    const cart = await request(app).post("/api/v1/cart");
    const cartToken = cart.body.data.token;
    await request(app)
      .post("/api/v1/cart/items")
      .set("x-cart-token", cartToken)
      .send({ menuItemId: item.id, quantity: 1 });
    const response = await request(app)
      .post("/api/v1/orders")
      .set("x-cart-token", cartToken)
      .send({
        customerName: "Cart Customer",
        customerPhone: "9000000002",
        orderType: "PICKUP",
        paymentMethod: "COD",
      });
    expect(response.status).toBe(201);
    expect(response.body.data.total).toBe(51.45);
    const cartAfter = await request(app).get("/api/v1/cart").set("x-cart-token", cartToken);
    expect(cartAfter.body.data.items).toHaveLength(0);
  });
});
