/*
  Shared helpers for the Netlify Functions.
  The admin password lives ONLY in the ADMIN_PASSWORD environment variable.
  The admin page sends it in the "x-admin-password" header (URL-encoded,
  so accents like "ç" travel safely).
*/
import { createHash, timingSafeEqual } from "node:crypto";

function sha256(text) {
  return createHash("sha256").update(text).digest();
}

// true if the request carries the right password.
// A wrong password waits 1 second, to slow down guessing.
export async function isAdmin(req) {
  const expected = Netlify.env.get("ADMIN_PASSWORD") || "";
  let given = req.headers.get("x-admin-password") || "";
  try {
    given = decodeURIComponent(given);
  } catch {
    given = "";
  }
  // Comparing hashes keeps the comparison time the same for any input
  const ok = expected !== "" && timingSafeEqual(sha256(given), sha256(expected));
  if (!ok) await new Promise((resolve) => setTimeout(resolve, 1000));
  return ok;
}

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", ...headers },
  });
}

export function unauthorized() {
  return json({ error: "Senha incorreta." }, 401);
}

export function methodNotAllowed() {
  return json({ error: "Método não permitido." }, 405);
}
