// ArviHub service worker — caches the app shell so it installs and opens instantly.
// It NEVER caches Google Sheets API calls: those always go to the network so data stays live.
const CACHE = "arvihub-shell-v1";
const SHELL = ["./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  const url = e.request.url;
  // Always go to network for Google Apps Script / Sheets data — never serve stale business data.
  if (url.includes("script.google.com") || url.includes("script.googleusercontent.com")) {
    e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
    return;
  }
  // App shell: cache-first, falling back to network.
  e.respondWith(
    caches.match(e.request).then((cached) => cached || fetch(e.request))
  );
});
