import request from "supertest";
import { createApp } from "../../../backend/src/app";

export const app = createApp();

export const adminCredentials = {
  email: process.env.SEED_ADMIN_EMAIL ?? "admin@ais001.local",
  password: process.env.SEED_ADMIN_PASSWORD ?? "ChangeMe123!",
};

export async function getAdminToken(): Promise<string> {
  const response = await request(app).post("/api/v1/admin/auth/login").send(adminCredentials);
  if (response.status !== 200) {
    throw new Error(`Admin login failed: ${response.status} ${JSON.stringify(response.body)}`);
  }
  return response.body.data.token as string;
}

export function bearer(token: string): string {
  return `Bearer ${token}`;
}
