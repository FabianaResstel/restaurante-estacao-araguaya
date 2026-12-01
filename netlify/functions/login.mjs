/*
  POST /api/login → 204 if the password is right, 401 if not.
  Used by the admin login screen. Saves nothing.
*/
import { isAdmin, unauthorized, methodNotAllowed } from "../lib/admin.mjs";

export default async (req) => {
  if (req.method !== "POST") return methodNotAllowed();
  if (!(await isAdmin(req))) return unauthorized();
  return new Response(null, { status: 204 });
};

export const config = { path: "/api/login" };
