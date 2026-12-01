// ApexSofteck Jobs Service Worker (Monetag Push Ready + Safe Fallback)
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// NOTE: When MONETAG_PUSH_ZONE is configured in src/config/monetag.ts or public/monetag-config.json,
// scripts/postbuild-seo.ts emits the synchronous Monetag importScripts wrapper into dist/sw.js.
