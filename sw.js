/* Service worker: lưu đệm vỏ ứng dụng để chạy ngoại tuyến */
const CACHE = 'dlkt-v1';
const SHELL = ['./', './index.html', './css/app.css', './js/calendar.js', './js/data.js', './js/analysis.js', './js/app.js',
  './manifest.webmanifest', './icons/icon.svg', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return; // thời tiết (Open-Meteo) luôn lấy từ mạng
  // network-first cho mã nguồn để luôn nhận bản mới, rơi về cache khi ngoại tuyến
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});
