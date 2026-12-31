import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { app, bearer, getAdminToken } from "./helpers/api";
import { getItemBySlug, resetOrdersAndCarts } from "./helpers/db";

let token = "";
const auth = () => ({ Authorization: bearer(token) });

async function createOrder(quantity: number, orderType: "DELIVERY" | "PICKUP") {
  const item = await getItemBySlug("fafda-jalebi");
  const response = await request(app).post("/api/v1/orders").send({
    customerName: "Analytics Customer",
    customerPhone: "9876500000",
    orderType,
    ...(orderType === "DELIVERY" ? { deliveryAddress: "5 Analytics Road, Ahmedabad" } : {}),
    paymentMethod: "COD",
    items: [{ menuItemId: item.id, quantity }],
  });
  expect(response.status).toBe(201);
  return response.body.data;
}

describe("database-driven analytics", () => {
  beforeAll(async () => {
    token = await getAdminToken();
  });

  beforeEach(async () => {
    await resetOrdersAndCarts();
  });

  it("calculates overview metrics and popular items from real records", async () => {
    const completed = await createOrder(2, "PICKUP");
    const paid = await request(app)
      .patch(`/api/v1/admin/orders/payments/${completed.payments[0].id}`)
      .set(auth())
      .send({ status: "PAID" });
    expect(paid.status).toBe(200);
    for (const status of ["CONFIRMED", "PREPARING", "READY_FOR_PICKUP", "COMPLETED"]) {
      const response = await request(app)
        .patch(`/api/v1/admin/orders/${completed.id}/status`)
        .set(auth())
        .send({ status });
      expect(response.status).toBe(200);
    }
    const cancelled = await createOrder(5, "DELIVERY");
    const cancelResponse = await request(app)
      .post(`/api/v1/admin/orders/${cancelled.id}/cancel`)
      .set(auth())
      .send({ note: "Test cancellation" });
    expect(cancelResponse.status).toBe(200);
    const pending = await createOrder(1, "PICKUP");

    const overview = await request(app).get("/api/v1/admin/analytics/overview").set(auth());
    expect(overview.status).toBe(200);
    const data = overview.body.data;
    expect(data.totalOrders).toBe(3);
    expect(data.pendingOrders).toBe(1);
    expect(data.completedOrders).toBe(1);
    expect(data.cancelledOrders).toBe(1);
    expect(data.recordedRevenue).toBe(354.9);
    expect(data.recentOrders).toHaveLength(3);
    const references = data.recentOrders.map((order: { reference: string }) => order.reference);
    expect(references).toContain(completed.reference);
    expect(references).toContain(cancelled.reference);
    expect(references).toContain(pending.reference);

    const popular = await request(app).get("/api/v1/admin/analytics/popular-items").set(auth());
    expect(popular.status).toBe(200);
    const top = popular.body.data.find((entry: { name: string }) => entry.name === "Fafda-Jalebi");
    expect(top.quantitySold).toBe(3);
    expect(top.revenue).toBe(507);
  });

  it("honors the popular-items limit and rejects out-of-range limits", async () => {
    const item = await getItemBySlug("fafda-jalebi");
    const other = await getItemBySlug("nylon-khaman");
    const first = await request(app).post("/api/v1/orders").send({
      customerName: "Popularity One",
      customerPhone: "9876500001",
      orderType: "PICKUP",
      paymentMethod: "COD",
      items: [{ menuItemId: item.id, quantity: 4 }],
    });
    const second = await request(app).post("/api/v1/orders").send({
      customerName: "Popularity Two",
      customerPhone: "9876500002",
      orderType: "PICKUP",
      paymentMethod: "COD",
      items: [{ menuItemId: other.id, quantity: 1 }],
    });
    expect(first.status).toBe(201);
    expect(second.status).toBe(201);

    const limited = await request(app)
      .get("/api/v1/admin/analytics/popular-items?limit=1")
      .set(auth());
    expect(limited.status).toBe(200);
    expect(limited.body.data).toHaveLength(1);
    expect(limited.body.data[0].name).toBe("Fafda-Jalebi");

    const invalid = await request(app)
      .get("/api/v1/admin/analytics/popular-items?limit=0")
      .set(auth());
    expect(invalid.status).toBe(422);
  });

  it("returns zeroed analytics when no orders exist", async () => {
    const overview = await request(app).get("/api/v1/admin/analytics/overview").set(auth());
    expect(overview.body.data.totalOrders).toBe(0);
    expect(overview.body.data.recordedRevenue).toBe(0);
    expect(overview.body.data.recentOrders).toHaveLength(0);
    const popular = await request(app).get("/api/v1/admin/analytics/popular-items").set(auth());
    expect(popular.body.data).toHaveLength(0);
  });
});
