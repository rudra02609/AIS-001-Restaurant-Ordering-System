import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { app, getAdminToken } from "./helpers/api";
import { resetOrdersAndCarts } from "./helpers/db";
import { cleanupPosTables, createPosTable, posAuth, startTableSession } from "./helpers/pos";

let token = "";
const auth = () => posAuth(token);

describe("POS table and session management", () => {
  beforeAll(async () => {
    token = await getAdminToken();
  });

  beforeEach(async () => {
    await resetOrdersAndCarts();
    await cleanupPosTables();
  });

  afterAll(async () => {
    await resetOrdersAndCarts();
    await cleanupPosTables();
  });

  it("creates, edits, toggles availability, archives and restores tables", async () => {
    const table = await createPosTable(token, 2);
    expect(table.capacity).toBe(2);
    expect(table.status).toBe("AVAILABLE");
    const duplicate = await request(app)
      .post("/api/v1/admin/tables")
      .set(auth())
      .send({ number: table.number, capacity: 4 });
    expect(duplicate.status).toBe(409);
    const updated = await request(app)
      .patch(`/api/v1/admin/tables/${table.id}`)
      .set(auth())
      .send({ capacity: 6 });
    expect(updated.status).toBe(200);
    expect(updated.body.data.capacity).toBe(6);
    const unavailable = await request(app)
      .patch(`/api/v1/admin/tables/${table.id}/status`)
      .set(auth())
      .send({ status: "UNAVAILABLE" });
    expect(unavailable.status).toBe(200);
    expect(unavailable.body.data.status).toBe("UNAVAILABLE");
    const archived = await request(app).post(`/api/v1/admin/tables/${table.id}/archive`).set(auth());
    expect(archived.status).toBe(200);
    expect(archived.body.data.isActive).toBe(false);
    const activeList = await request(app).get(`/api/v1/admin/tables?search=${table.number}`).set(auth());
    expect(activeList.body.data).toHaveLength(0);
    const all = await request(app)
      .get(`/api/v1/admin/tables?search=${table.number}&includeInactive=true`)
      .set(auth());
    expect(all.body.data).toHaveLength(1);
    const restoreBlocked = await request(app)
      .patch(`/api/v1/admin/tables/${table.id}/status`)
      .set(auth())
      .send({ status: "AVAILABLE" });
    expect(restoreBlocked.status).toBe(400);
    const restored = await request(app).post(`/api/v1/admin/tables/${table.id}/restore`).set(auth());
    expect(restored.status).toBe(200);
    expect(restored.body.data).toMatchObject({ isActive: true, status: "AVAILABLE" });
    await request(app)
      .patch(`/api/v1/admin/tables/${table.id}`)
      .set(auth())
      .send({ number: `${table.number}-B` });
    const renamed = await request(app).get(`/api/v1/admin/tables/${table.id}`).set(auth());
    expect(renamed.status).toBe(200);
    expect(renamed.body.data.number).toBe(`${table.number}-B`);
  });

  it("starts exactly one live session and keeps table state synchronized", async () => {
    const table = await createPosTable(token);
    const started = await startTableSession(token, table.id);
    expect(started.status).toBe("OCCUPIED");
    expect(started.activeSession.status).toBe("ACTIVE");
    expect(started.activeSession.id).toBeTruthy();
    const duplicate = await request(app)
      .post("/api/v1/admin/table-sessions")
      .set(auth())
      .send({ tableId: table.id });
    expect(duplicate.status).toBe(409);
    const unavailable = await request(app)
      .patch(`/api/v1/admin/tables/${table.id}/status`)
      .set(auth())
      .send({ status: "UNAVAILABLE" });
    expect(unavailable.status).toBe(409);
    const archived = await request(app).post(`/api/v1/admin/tables/${table.id}/archive`).set(auth());
    expect(archived.status).toBe(409);
    const missing = await request(app)
      .post("/api/v1/admin/table-sessions")
      .set(auth())
      .send({ tableId: "missing-table" });
    expect(missing.status).toBe(404);
  });
});
