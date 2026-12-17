import { prisma } from "../../db/prisma";
import { unauthorized } from "../../lib/errors";
import { signAdminToken } from "../../lib/jwt";
import { verifyPassword } from "../../lib/password";
import type { AdminLoginInput } from "./admin-auth.schemas";

export async function adminLogin(input: AdminLoginInput) {
  const admin = await prisma.adminUser.findUnique({ where: { email: input.email } });
  if (!admin || !admin.isActive) throw unauthorized("Invalid email or password");
  const matches = await verifyPassword(input.password, admin.passwordHash);
  if (!matches) throw unauthorized("Invalid email or password");
  const token = signAdminToken({
    sub: admin.id,
    email: admin.email,
    role: admin.role,
    ver: admin.tokenVersion,
  });
  return {
    token,
    tokenType: "Bearer",
    admin: { id: admin.id, name: admin.name, email: admin.email, role: admin.role },
  };
}

/**
 * Revokes every outstanding token for the admin by bumping their token version.
 * The presented token is the only one guaranteed to be invalidated with it, so
 * callers must still discard it locally.
 */
export async function adminLogout(adminId: string) {
  const admin = await prisma.adminUser.update({
    where: { id: adminId },
    data: { tokenVersion: { increment: 1 } },
    select: { id: true },
  });
  return { loggedOut: true, adminId: admin.id };
}
