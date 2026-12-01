# Restaurante Estação Araguaya – project rules

## About
One-page landing site (linked from Instagram) for Restaurante Estação Araguaya, a family restaurant in Araguaya, Marechal Floriano, Espírito Santo, Brazil. Owners: Glaucia Christo and Fabiano Krebel. Founded 2006 as a burger/hot dog eatery; Brazilian buffet restaurant since 2014; eatery closed in 2020. Serves buffet and take-out marmitas.

## Language
- All website text: Brazilian Portuguese.
- Talk to me (Fabiana) in English. I'm a beginner with Claude Code and the terminal (Windows, PowerShell in VS Code): explain simply, one step at a time.

## Tech rules
- Plain HTML, CSS and vanilla JavaScript. No frameworks, no build tools.
- Hosting: Netlify free plan. Editable content (texts, prices, photos) stored in Netlify Blobs, read/written through Netlify Functions.
- Admin page protected by a password stored ONLY in a Netlify environment variable (ADMIN_PASSWORD). Never ask me to paste passwords, tokens or secrets.
- No videos on the site. Photos only (about 6-8), converted from HEIC to WebP (with JPG fallback if needed), resized and compressed. Original HEIC files must never be committed to Git.
- Mobile-first: most visitors come from Instagram on phones. Keep the page light and fast.
- Never deploy before the local test passes. Never commit or push unless I ask.

## Design
Brand colors: red and green (Italian heritage of the village), on a warm light background. Feel: warm, family, homemade food, clean and simple, not crowded.
- Color inspiration from the restaurant's interior: deep red walls, a light green wall and exposed brick.
- Use the restaurant's real red-and-white checkered (gingham) tablecloth pattern as a small accent only (for example thin dividers between sections), never as a full background.

## Page sections
Hero (name + photo), Sobre (family history), photos, buffet info, cardápio/prices, order form, hours, location (map link), Instagram link, and a small "Araguaya" section about the village.

## Photos (in images/)
- hero.webp: Hero (top of the page)
- sobre.webp: Sobre section
- buffet-polenta.webp, buffet-saladas.webp: Buffet section
- marmita.webp: next to the order form
- vila-estacao.webp, vila-eu-amo-araguaya.webp: the small "Araguaya" village section
- A family photo (Glaucia, Fabiano, David) will be added to the Sobre section later.
- Sizes: hero max 1400px wide and under 300 KB; others max 1000px wide and under 180 KB. Re-create from the HEIC originals in pictures/ if needed.

## Marmita order form → WhatsApp
- Every marmita includes arroz + macarrão.
- Size: Média (1 meat) or Grande (2 meats).
- Feijão (pick 1): caldo or tropeiro.
- Prices: Média caldo R$ 22,00 · Média tropeiro R$ 25,00 · Grande caldo R$ 25,00 · Grande tropeiro R$ 30,00.
- Meats: boi assado, costela de porco, peito de frango, frango assado.
- Meats are chosen with dropdowns: Média has one ("Carne"); Grande has two ("1ª carne" and "2ª carne"). Any combination is allowed, including the same meat twice. Switching Grande → Média just hides the 2nd dropdown.
- In the WhatsApp message: same meat twice → "Carnes: 2x boi assado"; different → "Carnes: boi assado, frango assado".
- Fritura (pick 1): batata frita or banana frita.
- Salada (pick 1): alface, repolho, seleta de legumes, maionese.
- Adicionais (optional, per marmita, each at most once, added to that marmita's price): Peixe frito R$ 4,00 · Linguiça de porco caseira (2 unid.) R$ 4,00 · Ovo frito R$ 3,00 · Macarrão caseiro R$ 2,00 · Lasanha R$ 5,00 · Salada de maçã R$ 2,00. Section "Adicionais (opcional)" between Salada and Observações.
- Bebidas (optional, for the whole order, with flavor and quantity, removable from the cart): Suco natural 500ml R$ 20,00 (Laranja, Manga, Acerola, Graviola, Maracujá, Goiaba) · Refrigerante lata R$ 8,00 (Coca-Cola, Guaraná, Fanta Laranja, Fanta Uva, Sprite) · Refrigerante 600ml R$ 10,00 (Guaraná, Coca-Cola) · Refrigerante 2L R$ 18,00 (Guaraná Antarctica, Guaraná Kuat, Coca-Cola).
- Adicionais and Bebidas names/prices live in SITE_CONTENT.menu.extras / menu.drinks (editable by admin later). At least 1 marmita is required; no drinks-only orders.
- WhatsApp message: "Adicionais: ovo frito, lasanha" line under that marmita; a "Bebidas:" block (e.g. "2x Refrigerante lata – Coca-Cola · R$ 16,00") before the Total.
- Each marmita has a quantity. Customer can add several different marmitas to one order ("Adicionar ao pedido"), see the list and the total, then choose pickup or delivery and enter name and time.
- Pickup AND delivery: "Retirada ou entrega" (Retirar no restaurante, default / Entrega). Entrega shows Área de entrega (radio), Endereço (required) and Ponto de referência (optional); the time label becomes "Horário de entrega". The cart shows a "Taxa de entrega" line ("Grátis" when 0) included in the total.
- Delivery areas and fees live in SITE_CONTENT.delivery.areas (editable by admin later): Araguaya grátis · Até o campo de Santa Maria R$ 3,00. The buffet section shows a line built from this data ("Entregamos em Araguaya (grátis) e até o campo de Santa Maria (R$ 3,00).").
- Button "Faça seu pedido" opens the owner's WhatsApp Business via a wa.me link with the full order already written (items, choices, subtotals, total, time, name). For Entrega, an "Entrega:" block (área, endereço, ponto de referência if filled, taxa de entrega) comes before the Total; the last line says "Retirada: …" or "Entrega: …" with the time and name.
- WhatsApp Business number for orders: +55 27 99995-1668 (wa.me format: 5527999951668). Keep it in one easy-to-change place in the code.

## Admin page
Password-protected admin.html (noindex, not linked from the site) where the owner edits texts, marmita prices, adicionais/bebidas prices, delivery fees, and swaps photos. Adding/removing menu items is NOT in the admin: do that in js/content.js.

How it works:
- js/content.js is the master copy and the fallback. The admin saves only the editable values (JSON) in Netlify Blobs (store "content", key "site").
- js/load-content.js (used by index.html and admin.html) fetches GET /api/content and merges it over SITE_CONTENT: only keys that exist in content.js, same type; paragraph lists replaced; item lists keep their size (items with "name" matched by name, others by position). If the fetch fails, times out (3 s) or returns 404, the site uses content.js as is.
- The delivery line ("Entregamos em…") is built from the delivery fees; address.mapsQuery is set from address.line on save.
- Photos: resized in the browser (max 1600px, WebP 0.8, JPEG fallback when the browser can't make WebP), uploaded to Blobs store "photos" with a new key each time, served by GET /api/photo/<key> with a 1-year cache. A new photo goes live only after "Salvar alterações".
- Password: ADMIN_PASSWORD environment variable on Netlify, checked only in the functions (header x-admin-password, URL-encoded). Wrong password → 401 after 1 s. The browser keeps it only in sessionStorage.

Files: netlify.toml (publish ".", no build), package.json (@netlify/blobs), netlify/functions/content.mjs, photo.mjs, login.mjs, netlify/lib/admin.mjs (shared password check), admin.html, js/admin.js, css/admin.css.

Routes:
- GET /api/content (Cache-Control: no-store; 404 if nothing saved) · POST /api/content 🔒 (JSON object, max 100 KB)
- POST /api/photo?slot=<name> 🔒 (image/webp or image/jpeg, max 1.5 MB) → { url } · GET /api/photo/<key>
- POST /api/login 🔒 → 204 or 401

Test locally (the Python preview server has no /api, so the site just uses content.js there):
1. `npm install` (once).
2. Create a `.env` file (git-ignored) with a local TEST password: `ADMIN_PASSWORD=some-test-password`. Never the real one.
3. `netlify dev` → open http://localhost:8888 (site) and http://localhost:8888/admin.html. Local Blobs data is kept in .netlify/ (git-ignored).
On Netlify: set ADMIN_PASSWORD in Site configuration → Environment variables before using the admin.
