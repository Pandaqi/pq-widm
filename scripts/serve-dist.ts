/**
 * Kleine statische server voor de Playwright-test van de serviceworker.
 * Serveert alleen `dist` en zet caching uit, zodat een nieuwe sw.js direct
 * zichtbaar is.
 */
import { normalize, join } from "node:path";

const root = normalize(join(import.meta.dir, "..", "dist"));
const poort = Number(process.env.PORT ?? 4181);

Bun.serve({
  hostname: "127.0.0.1",
  port: poort,
  async fetch(verzoek) {
    const url = new URL(verzoek.url);
    let pad = decodeURIComponent(url.pathname);
    if (pad.endsWith("/")) pad += "index.html";
    const bestand = normalize(join(root, pad));
    if (!bestand.startsWith(root)) {
      return new Response("Niet gevonden", { status: 404 });
    }
    const file = Bun.file(bestand);
    if (!(await file.exists())) {
      return new Response("Niet gevonden", { status: 404 });
    }
    return new Response(file, {
      headers: { "cache-control": "no-store" },
    });
  },
});

console.log(`Statische server op http://127.0.0.1:${poort}/`);
