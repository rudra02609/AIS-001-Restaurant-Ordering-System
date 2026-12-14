import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "./helpers/api";
import { getItemBySlug, resetOrdersAndCarts } from "./helpers/db";

describe("order creation and secure tracking", () => {
  beforeEach(async () => {
    await resetOrdersAndCarts();
  });

  it("creates a delivery order with server-calculated totals", async () => {
    const item = await getItemBySlug("fafda-jalebi");
    const chutney = item.addOns.find((link) => link.addOn.name === "Extra Chutney");
    const response = await request(app).post("/api/v1/orders").send({
      customerName: "Test Customer",
      customerPhone: "9876543210",
      orderType: "DELIVERY",
      deliveryAddress: "12 Test Street, Ahmedabad",
      paymentMethod: "COD",
      items: [{ menuItemId: item.id, quantity: 2, addOnIds: [chutney?.addOn.id] }],
    });
    expect(response.status).toBe(201);
    const order = response.body.data;
    expect(order.subtotal).toBe(270);
    expect(order.taxAmount).toBe(13.5);
    expect(order.deliveryFee).toBe(30);
    expect(order.total).toBe(313.5);
    expect(order.status).toBe("PLACED");
    expect(order.reference).toMatch(/^AIS-\d{8}-[A-F0-9]{8}$/);
    expect(order.trackingToken.length).toBeGreaterThanOrEqual(32);
    expect(order.payments[0].method).toBe("COD");
    expect(order.payments[0].status).toBe("PENDING");
    expect(order.payments[0].amount).toBe(313.5);
    expect(order.statusHistory[0].status).toBe("PLACED");
  });

  it("tracks an order by its unpredictable token only", async () => {
    const item = await getItemBySlug("khaman");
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

  it("applies zero delivery fee for pickup orders", async () => {
    const item = await getItemBySlug("khaman");
    const response = await request(app).post("/api/v1/orders").send({
      customerName: "Pickup Customer",
      customerPhone: "9000000001",
      orderType: "PICKUP",
      paymentMethod: "COD",
      items: [{ menuItemId: item.id, quantity: 1 }],
    });
    expect(response.status).toBe(201);
    expect(response.body.data.deliveryFee).toBe(0);
    expect(response.body.data.total).toBe(63);
  });

  it("places an order from a cart and clears it", async () => {
    const item = await getItemBySlug("khaman");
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
    expect(response.body.data.total).toBe(63);
    const cartAfter = await request(app).get("/api/v1/cart").set("x-cart-token", cartToken);
    expect(cartAfter.body.data.items).toHaveLength(0);
  });
});
