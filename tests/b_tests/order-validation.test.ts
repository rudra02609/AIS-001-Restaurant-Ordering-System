import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { prisma } from "../../backend/src/db/prisma";
import { app } from "./helpers/api";
import { getItemBySlug, resetOrdersAndCarts } from "./helpers/db";

const customer = {
  customerName: "Validation Customer",
  customerPhone: "9876543210",
  orderType: "PICKUP" as const,
  paymentMethod: "COD" as const,
};

describe("order validation and tracking security", () => {
  beforeEach(async () => {
    await resetOrdersAndCarts();
  });

  it("requires a delivery address for delivery orders", async () => {
    const item = await getItemBySlug("tea");
    const response = await request(app)
      .post("/api/v1/orders")
      .send({ ...customer, orderType: "DELIVERY", items: [{ menuItemId: item.id, quantity: 1 }] });
    expect(response.status).toBe(422);
  });

  it("rejects invalid phone numbers and empty item lists", async () => {
    const item = await getItemBySlug("tea");
    const phone = await request(app)
      .post("/api/v1/orders")
      .send({ ...customer, customerPhone: "abc", items: [{ menuItemId: item.id, quantity: 1 }] });
    expect(phone.status).toBe(422);
    const empty = await request(app).post("/api/v1/orders").send({ ...customer, items: [] });
    expect(empty.status).toBe(422);
  });

  it("ignores client-supplied prices and totals", async () => {
    const item = await getItemBySlug("fafda-jalebi");
    const response = await request(app)
      .post("/api/v1/orders")
      .send({
        ...customer,
        subtotal: 1,
        total: 1,
        items: [
          {
            menuItemId: item.id,
            quantity: 2,
            price: 1,
            unitPrice: 1,
            lineTotal: 1,
          },
        ],
      });
    expect(response.status).toBe(201);
    expect(response.body.data.subtotal).toBe(338);
    expect(response.body.data.total).toBe(354.9);
    expect(response.body.data.items[0].unitPrice).toBe(169);
  });

  it("rejects unavailable menu items", async () => {
    const item = await getItemBySlug("samosa");
    await prisma.menuItem.update({ where: { id: item.id }, data: { isAvailable: false } });
    try {
      const response = await request(app)
        .post("/api/v1/orders")
        .send({ ...customer, items: [{ menuItemId: item.id, quantity: 1 }] });
      expect(response.status).toBe(400);
    } finally {
      await prisma.menuItem.update({ where: { id: item.id }, data: { isAvailable: true } });
    }
  });

  it("does not allow tracking by order id or reference", async () => {
    const item = await getItemBySlug("tea");
    const created = await request(app)
      .post("/api/v1/orders")
      .send({ ...customer, items: [{ menuItemId: item.id, quantity: 1 }] });
    const order = created.body.data;
    const byId = await request(app).get(`/api/v1/orders/track/${order.id}`);
    expect(byId.status).toBe(404);
    const byReference = await request(app).get(`/api/v1/orders/track/${order.reference}`);
    expect(byReference.status).toBe(404);
    const unknown = await request(app).get("/api/v1/orders/track/abcdefghijklmnopqrstuvwxyz123456");
    expect(unknown.status).toBe(404);
    const malformed = await request(app).get("/api/v1/orders/track/short");
    expect(malformed.status).toBe(422);
  });
});
