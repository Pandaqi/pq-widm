/* PQ WIDM service worker. De build vervangt __PQ_BUILD__ door een versie. */
const VERSIE = "pq-widm-__PQ_BUILD__";
const CACHE = `pq-widm-${VERSIE}`;
const CHUNKS = [];
const SHELL = [
  "./",
  "./index.html",
  "./app.css",
  "./app.js",
  "./manifest.webmanifest",
  "./icon.svg",
  "./pq-widm.html",
  ...CHUNKS,
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .catch(() => undefined)
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((sleutels) =>
        Promise.all(
          sleutels
            .filter((sleutel) => sleutel.startsWith("pq-widm-") && sleutel !== CACHE)
            .map((sleutel) => caches.delete(sleutel)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const verzoek = event.request;
  if (verzoek.method !== "GET") return;
  const url = new URL(verzoek.url);
  if (url.origin !== self.location.origin) return;

  if (verzoek.mode === "navigate") {
    event.respondWith(
      fetch(verzoek)
        .then((antwoord) => {
          const kopie = antwoord.clone();
          caches.open(CACHE).then((cache) => cache.put(verzoek, kopie));
          return antwoord;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE);
          return (
            (await cache.match(verzoek)) ||
            (await cache.match("./index.html")) ||
            (await cache.match("./pq-widm.html")) ||
            new Response("Offline", { status: 503 })
          );
        }),
    );
    return;
  }

  event.respondWith(
    caches.match(verzoek).then((gecached) => {
      const netwerk = fetch(verzoek)
        .then((antwoord) => {
          if (antwoord.ok) {
            const kopie = antwoord.clone();
            caches.open(CACHE).then((cache) => cache.put(verzoek, kopie));
          }
          return antwoord;
        })
        .catch(() => gecached || Response.error());
      return gecached || netwerk;
    }),
  );
});
