// Uygulama dosyası değişince sürümü artır.
const CACHE = 'antrenman-v1';
const FILES = ['./', './index.html', './manifest.webmanifest', './css/app.css',
  './js/app.js', './js/bodyweight.js', './js/chart.js', './js/dates.js', './js/edit.js', './js/program.js',
  './js/progression.js', './js/recovery.js', './js/store.js',
  './js/ui/progress.js', './js/ui/settings.js', './js/ui/today.js', './js/ui/util.js', './js/ui/weight.js', './js/ui/workout.js',
  './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE)
    .then(cache => cache.addAll(FILES.map(url => new Request(url, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('antrenman-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(caches.match(event.request, { ignoreSearch: true }).then(hit => hit ?? fetch(event.request)));
});
