/*
  POST /api/photo?slot=hero → saves one photo (password required)
                              and returns { url: "/api/photo/hero-1733000000000.webp" }.
  GET  /api/photo/<key>     → serves that photo.

  Every upload gets a new key, so the photo can be cached "forever".
  The new URL is only used on the site after the admin clicks "Salvar alterações".
*/
import { getStore } from "@netlify/blobs";
import { isAdmin, json, unauthorized, methodNotAllowed } from "../lib/admin.mjs";

const MAX_BYTES = 1.5 * 1024 * 1024; // 1.5 MB
const TYPES = { "image/webp": "webp", "image/jpeg": "jpg" };
const KEY_PATTERN = /^[a-zA-Z]{1,30}-\d{13}\.(webp|jpg)$/;

// Checks the first bytes, so only real WebP/JPEG files are accepted
function looksLike(type, bytes) {
  if (type === "image/jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  const ascii = (start, end) => String.fromCharCode(...bytes.slice(start, end));
  return ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP";
}

export default async (req, context) => {
  const store = getStore("photos");

  if (req.method === "GET") {
    const key = context.params.key || "";
    if (!KEY_PATTERN.test(key)) return new Response("Not found", { status: 404 });
    const photo = await store.getWithMetadata(key, { type: "arrayBuffer" });
    if (!photo) return new Response("Not found", { status: 404 });
    return new Response(photo.data, {
      headers: {
        "content-type": photo.metadata.contentType || "image/webp",
        "cache-control": "public, max-age=31536000, immutable",
      },
    });
  }

  if (req.method === "POST") {
    if (!(await isAdmin(req))) return unauthorized();

    const slot = new URL(req.url).searchParams.get("slot") || "";
    if (!/^[a-zA-Z]{1,30}$/.test(slot)) return json({ error: "Foto inválida." }, 400);

    const type = (req.headers.get("content-type") || "").split(";")[0].trim();
    const ext = TYPES[type];
    if (!ext) return json({ error: "Envie uma foto WebP ou JPEG." }, 415);

    if (Number(req.headers.get("content-length")) > MAX_BYTES) {
      return json({ error: "Foto grande demais (máximo 1,5 MB)." }, 413);
    }
    const data = await req.arrayBuffer();
    if (data.byteLength > MAX_BYTES) {
      return json({ error: "Foto grande demais (máximo 1,5 MB)." }, 413);
    }
    if (data.byteLength < 12 || !looksLike(type, new Uint8Array(data, 0, 12))) {
      return json({ error: "O arquivo não é uma foto válida." }, 415);
    }

    const key = `${slot}-${Date.now()}.${ext}`;
    await store.set(key, data, { metadata: { contentType: type } });
    return json({ url: `/api/photo/${key}` });
  }

  return methodNotAllowed();
};

export const config = { path: ["/api/photo", "/api/photo/:key"] };
