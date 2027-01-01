import jwt, { type SignOptions } from "jsonwebtoken";
import type { AdminRole } from "@prisma/client";
import { env } from "../config/env";
import { unauthorized } from "./errors";

export type AdminTokenPayload = {
  sub: string;
  email: string;
  role: AdminRole;
  ver: number;
};

export function signAdminToken(payload: AdminTokenPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, {
    algorithm: "HS256",
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  });
}

export function verifyAdminToken(token: string): AdminTokenPayload {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET, { algorithms: ["HS256"] });
    if (typeof decoded === "string" || !decoded.sub) throw new Error("Malformed token");
    return {
      sub: String(decoded.sub),
      email: String((decoded as jwt.JwtPayload).email ?? ""),
      role: (decoded as jwt.JwtPayload).role as AdminRole,
      ver: Number((decoded as jwt.JwtPayload).ver ?? 0),
    };
  } catch {
    throw unauthorized("Invalid or expired access token");
  }
}
