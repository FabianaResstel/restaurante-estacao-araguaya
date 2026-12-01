/*
  GET  /api/content → the saved content (JSON), or 404 if nothing saved yet.
  POST /api/content → saves the content (password required).
  The public page merges this over js/content.js (see js/load-content.js).
*/
import { getStore } from "@netlify/blobs";
import { isAdmin, json, unauthorized, methodNotAllowed } from "../lib/admin.mjs";

const MAX_BYTES = 100 * 1024; // 100 KB is far more than the texts need
const NO_STORE = { "cache-control": "no-store" }; // owner sees changes right away

export default async (req) => {
  // "strong" = a read right after a save already sees the new content
  const store = getStore({ name: "content", consistency: "strong" });

  if (req.method === "GET") {
    const data = await store.get("site", { type: "json" });
    if (!data) return json({ error: "Nada salvo ainda." }, 404, NO_STORE);
    return json(data, 200, NO_STORE);
  }

  if (req.method === "POST") {
    if (!(await isAdmin(req))) return unauthorized();

    const text = await req.text();
    if (new TextEncoder().encode(text).length > MAX_BYTES) {
      return json({ error: "Conteúdo grande demais." }, 413);
    }
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      return json({ error: "JSON inválido." }, 400);
    }
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return json({ error: "O conteúdo precisa ser um objeto JSON." }, 400);
    }

    await store.setJSON("site", data);
    return json({ ok: true });
  }

  return methodNotAllowed();
};

export const config = { path: "/api/content" };
