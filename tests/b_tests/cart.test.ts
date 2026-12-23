import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { prisma } from "../../backend/src/db/prisma";
import { getItemBySlug, getItemBySlug as findItem, resetOrdersAndCarts } from "./helpers/db";
import { app } from "./helpers/api";

describe("guest cart and server-side pricing", () => {
  beforeEach(async () => {
    await resetOrdersAndCarts();
  });

  it("creates a cart, adds a variant and add-on, and prices it server-side", async () => {
    const item = await getItemBySlug("gujarati-thali");
    const premium = item.variants.find((variant) => variant.name === "Kathiyawadi style");
    const rotli = item.addOns.find((link) => link.addOn.name === "Extra rotli");
    const cart = await request(app).post("/api/v1/cart");
    expect(cart.status).toBe(201);
    const token = cart.body.data.token;
    expect(cart.body.data.pricing.subtotal).toBe(0);
    const added = await request(app)
      .post("/api/v1/cart/items")
      .set("x-cart-token", token)
      .send({
        menuItemId: item.id,
        variantId: premium?.id,
        quantity: 2,
        addOnIds: [rotli?.addOn.id],
        instructions: "Less spicy",
      });
    expect(added.status).toBe(201);
    expect(added.body.data.items).toHaveLength(1);
    expect(added.body.data.items[0].unitPrice).toBe(454);
    expect(added.body.data.items[0].lineTotal).toBe(908);
    expect(added.body.data.pricing.subtotal).toBe(908);
    expect(added.body.data.pricing.taxAmount).toBe(45.4);
    expect(added.body.data.pricing.deliveryFee).toBe(45);
    expect(added.body.data.pricing.total).toBe(998.4);
    return token;
  });

  it("recalculates pickup totals, updates quantity and removes items", async () => {
    const item = await getItemBySlug("tea");
    const cart = await request(app).post("/api/v1/cart");
    const token = cart.body.data.token;
    const added = await request(app)
      .post("/api/v1/cart/items")
      .set("x-cart-token", token)
      .send({ menuItemId: item.id, quantity: 1 });
    const itemId = added.body.data.items[0].id;
    const pickup = await request(app)
      .get("/api/v1/cart?orderType=PICKUP")
      .set("x-cart-token", token);
    expect(pickup.body.data.pricing.deliveryFee).toBe(0);
    expect(pickup.body.data.pricing.total).toBe(51.45);
    const updated = await request(app)
      .patch(`/api/v1/cart/items/${itemId}`)
      .set("x-cart-token", token)
      .send({ quantity: 3, instructions: "No chutney" });
    expect(updated.status).toBe(200);
    expect(updated.body.data.items[0].quantity).toBe(3);
    expect(updated.body.data.items[0].lineTotal).toBe(147);
    const removed = await request(app)
      .delete(`/api/v1/cart/items/${itemId}`)
      .set("x-cart-token", token);
    expect(removed.status).toBe(200);
    expect(removed.body.data.items).toHaveLength(0);
    expect(removed.body.data.pricing.subtotal).toBe(0);
  });

  it("creates a cart implicitly when an item is added without a token", async () => {
    const item = await getItemBySlug("samosa");
    const response = await request(app)
      .post("/api/v1/cart/items")
      .send({ menuItemId: item.id, quantity: 1 });
    expect(response.status).toBe(201);
    expect(typeof response.body.data.token).toBe("string");
    expect(response.body.data.items).toHaveLength(1);
  });

  it("rejects missing or unknown cart tokens", async () => {
    const missing = await request(app).get("/api/v1/cart");
    expect(missing.status).toBe(400);
    const unknown = await request(app).get("/api/v1/cart").set("x-cart-token", "unknown-token");
    expect(unknown.status).toBe(404);
  });

  it("rejects unavailable items and add-ons not offered for the item", async () => {
    const item = await findItem("vada-pav");
    const other = await findItem("gujarati-thali");
    const foreignAddOnId = other.addOns[0]?.addOn.id;
    const cart = await request(app).post("/api/v1/cart");
    const token = cart.body.data.token;
    const invalidAddOn = await request(app)
      .post("/api/v1/cart/items")
      .set("x-cart-token", token)
      .send({ menuItemId: item.id, addOnIds: [foreignAddOnId] });
    expect(invalidAddOn.status).toBe(400);
    await prisma.menuItem.update({ where: { id: item.id }, data: { isAvailable: false } });
    try {
      const unavailable = await request(app)
        .post("/api/v1/cart/items")
        .set("x-cart-token", token)
        .send({ menuItemId: item.id, quantity: 1 });
      expect(unavailable.status).toBe(400);
    } finally {
      await prisma.menuItem.update({ where: { id: item.id }, data: { isAvailable: true } });
    }
  });
});
