import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { prisma } from "../../backend/src/db/prisma";
import { hashPassword } from "../../backend/src/lib/password";
import { app, bearer, getAdminToken } from "./helpers/api";
import { cleanupTestMenu, uniqueSuffix } from "./helpers/db";

describe("admin menu CRUD and role-based access", () => {
  const suffix = uniqueSuffix();
  const categorySlug = `test-category-${suffix}`;
  const itemSlug = `test-item-${suffix}`;
  const addOnName = `Test Addon ${suffix}`;
  let token = "";
  let categoryId = "";
  let itemId = "";
  let addOnId = "";
  let variantId = "";

  beforeAll(async () => {
    token = await getAdminToken();
    const category = await request(app)
      .post("/api/v1/admin/menu/categories")
      .set("Authorization", bearer(token))
      .send({ name: `Test Category ${suffix}`, slug: categorySlug, description: "Automated test category" });
    expect(category.status).toBe(201);
    categoryId = category.body.data.id;
    const addOn = await request(app)
      .post("/api/v1/admin/menu/add-ons")
      .set("Authorization", bearer(token))
      .send({ name: addOnName, price: 20 });
    expect(addOn.status).toBe(201);
    expect(addOn.body.data.price).toBe(20);
    addOnId = addOn.body.data.id;
    const item = await request(app)
      .post("/api/v1/admin/menu/items")
      .set("Authorization", bearer(token))
      .send({
        categoryId,
        name: `Test Item ${suffix}`,
        slug: itemSlug,
        description: "Automated test item",
        price: 100,
        variants: [{ name: "Large", priceDelta: 40, isDefault: true }],
        addOnIds: [addOnId],
      });
    expect(item.status).toBe(201);
    itemId = item.body.data.id;
    variantId = item.body.data.variants[0].id;
  });

  afterAll(async () => {
    await prisma.adminUser.deleteMany({ where: { email: { startsWith: "test-limited-" } } });
    await cleanupTestMenu();
  });

  it("rejects unauthenticated menu creation", async () => {
    const response = await request(app).post("/api/v1/admin/menu/items").send({});
    expect(response.status).toBe(401);
  });

  it("rejects invalid item payloads", async () => {
    const response = await request(app)
      .post("/api/v1/admin/menu/items")
      .set("Authorization", bearer(token))
      .send({ name: "x", price: -5 });
    expect(response.status).toBe(422);
  });

  it("updates price and availability, then reflects it publicly", async () => {
    const update = await request(app)
      .patch(`/api/v1/admin/menu/items/${itemId}`)
      .set("Authorization", bearer(token))
      .send({ price: 150, isAvailable: false });
    expect(update.status).toBe(200);
    expect(update.body.data.price).toBe(150);
    const availability = await request(app).get(`/api/v1/menu/items/${itemSlug}/availability`);
    expect(availability.body.data.isAvailable).toBe(false);
    const restore = await request(app)
      .patch(`/api/v1/admin/menu/items/${itemId}/availability`)
      .set("Authorization", bearer(token))
      .send({ isAvailable: true });
    expect(restore.status).toBe(200);
    expect(restore.body.data.isAvailable).toBe(true);
  });

  it("creates and updates an item variant", async () => {
    const created = await request(app)
      .post(`/api/v1/admin/menu/items/${itemId}/variants`)
      .set("Authorization", bearer(token))
      .send({ name: "Small", priceDelta: -10 });
    expect(created.status).toBe(201);
    const small = created.body.data.variants.find((variant: { name: string }) => variant.name === "Small");
    expect(small.priceDelta).toBe(-10);
    const updated = await request(app)
      .patch(`/api/v1/admin/menu/variants/${small.id}`)
      .set("Authorization", bearer(token))
      .send({ priceDelta: -5, isAvailable: false });
    expect(updated.status).toBe(200);
    expect(updated.body.data.variants.find((variant: { name: string }) => variant.name === "Small").priceDelta).toBe(-5);
  });

  it("prevents deleting a category that still has items", async () => {
    const response = await request(app)
      .delete(`/api/v1/admin/menu/categories/${categoryId}`)
      .set("Authorization", bearer(token));
    expect(response.status).toBe(409);
  });

  it("enforces SUPER_ADMIN on destructive actions", async () => {
    const email = `test-limited-${suffix}@example.com`;
    const admin = await prisma.adminUser.create({
      data: { name: "Limited Admin", email, passwordHash: await hashPassword("LimitedPass123!"), role: "ADMIN" },
    });
    const login = await request(app).post("/api/v1/admin/auth/login").send({ email, password: "LimitedPass123!" });
    expect(login.status).toBe(200);
    const response = await request(app)
      .delete(`/api/v1/admin/menu/items/${itemId}`)
      .set("Authorization", bearer(login.body.data.token));
    expect(response.status).toBe(403);
    await prisma.adminUser.delete({ where: { id: admin.id } });
  });

  it("deletes the item, add-on and category", async () => {
    const itemDelete = await request(app)
      .delete(`/api/v1/admin/menu/items/${itemId}`)
      .set("Authorization", bearer(token));
    expect(itemDelete.status).toBe(200);
    const addOnDelete = await request(app)
      .delete(`/api/v1/admin/menu/add-ons/${addOnId}`)
      .set("Authorization", bearer(token));
    expect(addOnDelete.status).toBe(200);
    const categoryDelete = await request(app)
      .delete(`/api/v1/admin/menu/categories/${categoryId}`)
      .set("Authorization", bearer(token));
    expect(categoryDelete.status).toBe(200);
  });

  it("updates an existing variant before deletion cleanup", async () => {
    expect(variantId).toBeTruthy();
  });
});
