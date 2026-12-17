import type { AdminRole } from "@prisma/client";
import type { RequestHandler } from "express";
import { prisma } from "../db/prisma";
import { asyncHandler } from "../lib/async-handler";
import { forbidden, unauthorized } from "../lib/errors";
import { verifyAdminToken } from "../lib/jwt";

export type AuthenticatedAdmin = {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
};

export const authenticate: RequestHandler = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    throw unauthorized("Missing bearer token");
  }
  const payload = verifyAdminToken(header.slice(7).trim());
  const admin = await prisma.adminUser.findUnique({
    where: { id: payload.sub },
    select: { id: true, name: true, email: true, role: true, isActive: true, tokenVersion: true },
  });
  if (!admin || !admin.isActive) {
    throw unauthorized("Admin account is not active");
  }
  if (admin.tokenVersion !== payload.ver) {
    throw unauthorized("Session has been revoked, please sign in again");
  }
  res.locals.admin = { id: admin.id, name: admin.name, email: admin.email, role: admin.role };
  next();
});

export function requireRole(...roles: AdminRole[]): RequestHandler {
  return (_req, res, next) => {
    const admin = res.locals.admin as AuthenticatedAdmin | undefined;
    if (!admin) return next(unauthorized());
    if (!roles.includes(admin.role)) return next(forbidden("Insufficient role permissions"));
    next();
  };
}

export function currentAdmin(res: { locals: Record<string, unknown> }): AuthenticatedAdmin {
  return res.locals.admin as AuthenticatedAdmin;
}
