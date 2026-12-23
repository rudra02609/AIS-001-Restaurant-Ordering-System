import { describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "./helpers/api";

describe("customer menu APIs", () => {
  it("lists seeded categories", async () => {
    const response = await request(app).get("/api/v1/menu/categories");
    expect(response.status).toBe(200);
    expect(response.body.data.length).toBeGreaterThanOrEqual(6);
    const names = response.body.data.map((category: { name: string }) => category.name);
    expect(names).toContain("Gujarati Nasta");
    expect(names).toContain("Meals");
  });

  it("lists menu items with numeric prices and pagination metadata", async () => {
    const response = await request(app).get("/api/v1/menu/items?limit=10");
    expect(response.status).toBe(200);
    expect(response.body.data.length).toBe(10);
    expect(response.body.meta.total).toBeGreaterThanOrEqual(22);
    const item = response.body.data[0];
    expect(typeof item.price).toBe("number");
    expect(typeof item.isAvailable).toBe("boolean");
    expect(item.category.slug).toBeTruthy();
  });

  it("filters by category and food type", async () => {
    const drinks = await request(app).get("/api/v1/menu/items?category=drinks&foodType=VEG");
    expect(drinks.status).toBe(200);
    expect(drinks.body.data.length).toBeGreaterThan(0);
    for (const item of drinks.body.data) {
      expect(item.category.slug).toBe("drinks");
      expect(item.foodType).toBe("VEG");
    }
    const nonVeg = await request(app).get("/api/v1/menu/items?foodType=NON_VEG");
    expect(nonVeg.status).toBe(200);
    expect(nonVeg.body.data).toHaveLength(0);
  });

  it("searches items by name and description", async () => {
    const response = await request(app).get("/api/v1/menu/items?search=thali");
    expect(response.status).toBe(200);
    expect(response.body.data.length).toBeGreaterThan(0);
    for (const item of response.body.data) {
      const haystack = `${item.name} ${item.description}`.toLowerCase();
      expect(haystack).toContain("thali");
    }
  });

  it("returns popular items", async () => {
    const response = await request(app).get("/api/v1/menu/popular?limit=4");
    expect(response.status).toBe(200);
    expect(response.body.data.length).toBeGreaterThan(0);
    for (const item of response.body.data) expect(item.isPopular).toBe(true);
  });

  it("returns item details with variants and add-ons", async () => {
    const response = await request(app).get("/api/v1/menu/items/gujarati-thali");
    expect(response.status).toBe(200);
    expect(response.body.data.name).toBe("Gujarati Thali");
    expect(response.body.data.variants.length).toBeGreaterThan(0);
    expect(response.body.data.addOns.length).toBeGreaterThan(0);
    expect(typeof response.body.data.addOns[0].price).toBe("number");
  });

  it("reports availability for an item", async () => {
    const response = await request(app).get("/api/v1/menu/items/tea/availability");
    expect(response.status).toBe(200);
    expect(response.body.data.isAvailable).toBe(true);
  });

  it("validates query filters and returns 404 for unknown items", async () => {
    const invalid = await request(app).get("/api/v1/menu/items?foodType=PIZZA");
    expect(invalid.status).toBe(422);
    const missing = await request(app).get("/api/v1/menu/items/unknown-item");
    expect(missing.status).toBe(404);
  });
});
