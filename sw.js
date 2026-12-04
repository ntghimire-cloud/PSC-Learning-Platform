const CACHE_PREFIX = 'psc-study-shell-';
const CACHE_VERSION='v12';
const CACHE = CACHE_PREFIX + CACHE_VERSION;
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './public-config.js', './cloud-sync.js', './ai-assistant.js', './upasachiv-study.js', './upasachiv-note-integration.js', './psc-content-ops.json'];
async function withContentOps(response) {
  if (!response || !response.ok) return response;
  const html = await response.text();
  const opsResponse = await caches.match('./psc-content-ops.json') || await fetch('./psc-content-ops.json');
  if (!opsResponse || !opsResponse.ok) return new Response(html, { status: response.status, statusText: response.statusText, headers: response.headers });
  const extra = await opsResponse.json();
  const marker = '<script type="application/json" id="seed">';
  const start = html.indexOf(marker);
  const end = start < 0 ? -1 : html.indexOf('</script>', start + marker.length);
  if (start < 0 || end < 0) return new Response(html, { status: response.status, statusText: response.statusText, headers: response.headers });
  const seed = JSON.parse(html.slice(start + marker.length, end));
  const existing = new Set((seed.ops || []).map(op => op.key));
  seed.ops = (seed.ops || []).concat((extra.ops || []).filter(op => !existing.has(op.key)));
  seed.ver = Math.max(Number(seed.ver || 0), Number(extra.ver || 0));
  const injected = JSON.stringify(seed).replace(/<\\//g, '<\\\\/');
  const output = html.slice(0, start + marker.length) + injected + html.slice(end);
  const headers = new Headers(response.headers);
  headers.delete('content-length');
  headers.delete('content-encoding');
  headers.set('content-type', 'text/html; charset=utf-8');
  return new Response(output, { status: response.status, statusText: response.statusText, headers });
}
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(req);
        const transformed = await withContentOps(fresh);
        const cache = await caches.open(CACHE);
        await cache.put('./index.html', transformed.clone());
        return transformed;
      } catch (_) {
        const cached = (await caches.match('./index.html')) || (await caches.match('./'));
        return cached ? withContentOps(cached) : Response.error();
      }
    })());
    return;
  }
  event.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
    if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(cache => cache.put(req, copy)); }
    return res;
  })));
});
