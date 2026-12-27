const prefix = 'anatoly-music-';
const version = prefix+'2';
const pages = ['/games.html','/bass-simple/index.html'];
const isApp = url => url.origin === location.origin && pages.includes(url.pathname) && url.searchParams.get('app') === 'pwa';
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(version);
  const files = new Set(['/pwa/app.js','/pwa/app.css','/pwa/app.webmanifest','/pwa/icon-192.png','/pwa/icon-512.png','/pwa/icon-maskable.png','/pwa/apple-touch-icon.png',
    '/pwa/vendor/react.min.js','/pwa/vendor/react-dom.min.js','/pwa/vendor/babel.min.js']);
  for (const path of pages) {
    const response = await fetch(path+'?app=pwa',{cache:'reload'});
    if (!response.ok) throw Error(path);
    const html = await response.clone().text();
    await cache.put(path,response);
    for (const [,file] of html.matchAll(/(?:src|href|from)="(\.{1,2}\/[^"]+?\.(?:js|css|webp)(?:\?[^"]*)?)"/g))
      files.add(new URL(file,response.url).href);
  }
  await cache.addAll([...new Set([...files].map(f=>new URL(f,location.href).href))]);
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) if (key.startsWith(prefix) && key !== version) await caches.delete(key);
  await clients.claim();
})()));
self.addEventListener('fetch', event => {
  const req = event.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  const nav = req.mode === 'navigate';
  if (nav ? !isApp(url) : !req.referrer || !isApp(new URL(req.referrer)) || (!['script','style','image','manifest'].includes(req.destination) && url.pathname !== '/mascot.js')) return;
  event.respondWith(fetch(req).catch(async () => {
    const cached = await (await caches.open(version)).match(nav ? url.pathname : req);
    return cached || Response.error();
  }));
});
