import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { app, bearer, getAdminToken } from "./helpers/api";
import { getItemBySlug } from "./helpers/db";

let token = "";
let original: Record<string, unknown> = {};

const auth = () => ({ Authorization: bearer(token) });

describe("restaurant settings", () => {
  beforeAll(async () => {
    token = await getAdminToken();
    const response = await request(app).get("/api/v1/settings");
    original = response.body.data;
  });

  afterAll(async () => {
    await request(app).patch("/api/v1/admin/settings").set(auth()).send(original);
  });

  it("exposes public restaurant settings", async () => {
    const response = await request(app).get("/api/v1/settings");
    expect(response.status).toBe(200);
    expect(response.body.data.name).toBeTruthy();
    expect(typeof response.body.data.taxPercent).toBe("number");
    expect(Array.isArray(response.body.data.paymentMethods)).toBe(true);
  });

  it("blocks unauthenticated settings updates", async () => {
    const response = await request(app).patch("/api/v1/admin/settings").send({ taxPercent: 10 });
    expect(response.status).toBe(401);
  });

  it("validates and persists admin settings updates", async () => {
    const invalid = await request(app).patch("/api/v1/admin/settings").set(auth()).send({ taxPercent: 150 });
    expect(invalid.status).toBe(422);
    const update = await request(app)
      .patch("/api/v1/admin/settings")
      .set(auth())
      .send({ taxPercent: 8, deliveryFee: 55 });
    expect(update.status).toBe(200);
    expect(update.body.data.taxPercent).toBe(8);
    const publicSettings = await request(app).get("/api/v1/settings");
    expect(publicSettings.body.data.taxPercent).toBe(8);
    expect(publicSettings.body.data.deliveryFee).toBe(55);
  });

  it("blocks ordering when the selected fulfilment type is disabled", async () => {
    const disabled = await request(app)
      .patch("/api/v1/admin/settings")
      .set(auth())
      .send({ pickupEnabled: false });
    expect(disabled.status).toBe(200);
    const item = await getItemBySlug("khaman");
    const response = await request(app).post("/api/v1/orders").send({
      customerName: "Settings Customer",
      customerPhone: "9876501111",
      orderType: "PICKUP",
      paymentMethod: "COD",
      items: [{ menuItemId: item.id, quantity: 1 }],
    });
    expect(response.status).toBe(400);
    await request(app).patch("/api/v1/admin/settings").set(auth()).send({ pickupEnabled: true });
  });
});
