// Service Worker：PWA 離線快取與動態資源加速（支援 GitHub Pages 子路徑與根目錄部署）
const CACHE_STATIC = 'henan1942-static-v3.0';
const CACHE_RUNTIME = 'henan1942-runtime-v3.0';

const APP_SHELL = [
  './',
  './index.html',
  './offline.html',
  './styles.css',
  './manifest.webmanifest',
  './favicon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './app.js',
  './audio.js',
  './characters.js',
  './dashboards.js',
  './data.js',
  './geomap.js',
  './globe.js',
  './tactical-globe.js',
  './history-data.js',
  './icons.js',
  './illustrations.js',
  './loader.js',
  './prism.js',
  './sel-data.js',
  './sel.js',
  './textures.js',
  './world.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_STATIC)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== CACHE_STATIC && k !== CACHE_RUNTIME)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (!url.protocol.startsWith('http')) return;

  // 1. 網頁導覽請求：優先網路，斷網回退快取首頁或離線頁
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_STATIC).then((c) => c.put('./index.html', copy));
          return res;
        })
        .catch(async () => {
          const cached = await caches.match('./index.html');
          return cached || caches.match('./offline.html');
        })
    );
    return;
  }

  // 2. 同源教材模組與圖示：Stale-While-Revalidate（忽略查詢字串參數如 ?v=3.0）
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(req, { ignoreSearch: true }).then((cached) => {
        const net = fetch(req)
          .then((res) => {
            if (res && res.status === 200) {
              const copy = res.clone();
              caches.open(CACHE_STATIC).then((c) => c.put(req, copy));
            }
            return res;
          })
          .catch(() => cached);
        return cached || net;
      })
    );
    return;
  }

  // 3. 跨網域 3D/音訊函式庫與字型 CDN（jsDelivr / Google Fonts）：Cache-First 加速並支援離線重開
  const isCdnAsset =
    url.hostname.includes('jsdelivr.net') ||
    url.hostname.includes('googleapis.com') ||
    url.hostname.includes('gstatic.com');

  if (isCdnAsset) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res && (res.status === 200 || res.type === 'opaque')) {
            const copy = res.clone();
            caches.open(CACHE_RUNTIME).then((c) => c.put(req, copy));
          }
          return res;
        });
      })
    );
  }
});
