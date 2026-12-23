import { describe, expect, it } from "vitest";
import request from "supertest";
import { adminCredentials, app, bearer, getAdminToken } from "./helpers/api";

describe("authentication and access control", () => {
  it("reports a healthy database", async () => {
    const response = await request(app).get("/api/v1/health");
    expect(response.status).toBe(200);
    expect(response.body.data.database).toBe("up");
  });

  it("logs in the seeded admin without exposing password hashes", async () => {
    const response = await request(app).post("/api/v1/admin/auth/login").send(adminCredentials);
    expect(response.status).toBe(200);
    expect(typeof response.body.data.token).toBe("string");
    expect(response.body.data.admin.email).toBe(adminCredentials.email);
    expect(JSON.stringify(response.body)).not.toContain("passwordHash");
  });

  it("rejects an incorrect password", async () => {
    const response = await request(app)
      .post("/api/v1/admin/auth/login")
      .send({ email: adminCredentials.email, password: "wrong-password" });
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  it("rejects malformed login input", async () => {
    const response = await request(app)
      .post("/api/v1/admin/auth/login")
      .send({ email: "not-an-email", password: "short" });
    expect(response.status).toBe(422);
  });

  it("returns the current admin for a valid token", async () => {
    const token = await getAdminToken();
    const response = await request(app)
      .get("/api/v1/admin/auth/me")
      .set("Authorization", bearer(token));
    expect(response.status).toBe(200);
    expect(response.body.data.admin.email).toBe(adminCredentials.email);
  });

  it("revokes the presented token on logout", async () => {
    const token = await getAdminToken();
    const logout = await request(app)
      .post("/api/v1/admin/auth/logout")
      .set("Authorization", bearer(token));
    expect(logout.status).toBe(200);
    expect(logout.body.data.loggedOut).toBe(true);

    const afterLogout = await request(app)
      .get("/api/v1/admin/auth/me")
      .set("Authorization", bearer(token));
    expect(afterLogout.status).toBe(401);

    const fresh = await getAdminToken();
    const nextSession = await request(app)
      .get("/api/v1/admin/auth/me")
      .set("Authorization", bearer(fresh));
    expect(nextSession.status).toBe(200);
  });

  it("blocks admin routes without a token", async () => {
    const response = await request(app).get("/api/v1/admin/orders");
    expect(response.status).toBe(401);
  });

  it("blocks admin routes with an invalid token", async () => {
    const response = await request(app)
      .get("/api/v1/admin/orders")
      .set("Authorization", bearer("not-a-real-token"));
    expect(response.status).toBe(401);
  });

  it("returns a structured 404 for unknown routes", async () => {
    const response = await request(app).get("/api/v1/does-not-exist");
    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe("NOT_FOUND");
  });
});
