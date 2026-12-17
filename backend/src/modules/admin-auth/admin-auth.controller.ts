import { asyncHandler } from "../../lib/async-handler";
import { sendSuccess } from "../../lib/response";
import { currentAdmin } from "../../middleware/auth";
import { getInput } from "../../middleware/validate";
import type { AdminLoginInput } from "./admin-auth.schemas";
import { adminLogin, adminLogout } from "./admin-auth.service";

export const handleLogin = asyncHandler(async (_req, res) => {
  const { body } = getInput<{ body: AdminLoginInput }>(res);
  const result = await adminLogin(body);
  sendSuccess(res, result);
});

export const handleLogout = asyncHandler(async (_req, res) => {
  const result = await adminLogout(currentAdmin(res).id);
  sendSuccess(res, result);
});

export const handleMe = asyncHandler(async (_req, res) => {
  sendSuccess(res, { admin: currentAdmin(res) });
});
