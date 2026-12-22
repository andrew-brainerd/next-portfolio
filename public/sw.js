// Keeps the app installable and shows a short message when the connection drops. Pages are never stored: they can hold
// private data, and hashed assets are already kept by the browser's own cache.
const OFFLINE_PAGE = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Offline</title><body style="font-family:system-ui;display:grid;place-items:center;min-height:90vh;text-align:center">
<div><h1>You're offline</h1><p>Check your connection, then try again.</p>
<button onclick="location.reload()" style="font:inherit;padding:.5rem 1rem">Try again</button></div></body></html>`;

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', event => {
  event.waitUntil(
    caches
      .keys()
      .then(keys => Promise.all(keys.map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.mode !== 'navigate') return;

  event.respondWith(
    fetch(event.request).catch(
      () => new Response(OFFLINE_PAGE, { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } })
    )
  );
});
