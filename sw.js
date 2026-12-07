// 健康群島：離線瀏覽（Service Worker）
// 第一次打開網站時，把整個網站存進這台裝置的瀏覽器（約 800 KB）。
// 之後網路斷了，也能在島和遊戲之間切換。
// 有網路時一律先拿最新版；網路太慢（4 秒內沒回應）或斷線，才用存起來的版本。
// 只在網址是 https:// 或 localhost 時才會啟用；直接開檔（file://）本來就不需要網路。
//
// 新增遊戲時：把網址加進下面的 FILES，離線時也能玩。沒加的話，要先在有網路時打開過一次。
const CACHE = 'chs-v1';
const FILES = [
  './',
  'index.html',
  'island.html',
  'favicon.ico',
  'data/islands.js',
  'shared/styles.css',
  'shared/icons.js',
  'shared/art.js',
  'shared/site.js',
  'games/food-groups/index.html',
  'games/health-meaning/index.html',
  'games/dawson/index.html',
  'games/dawson-rpg/index.html',
  'games/driver-day/index.html',
  'games/banquet/index.html'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(networkFirst(req));
});

async function networkFirst(req) {
  const net = fetch(req).then((res) => {
    if (res && res.ok) {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy));
    }
    return res;
  });
  try {
    return await Promise.race([net, new Promise((_, reject) => setTimeout(() => reject(new Error('slow')), 4000))]);
  } catch (err) {
    const hit = await caches.match(req, { ignoreSearch: true });
    if (hit) return hit;
    return net;
  }
}
