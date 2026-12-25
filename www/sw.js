// İnternetsiz de açılsın. Önce internete bakar ki güncelleme hemen gelsin,
// bağlantı yoksa ya da üç saniyede cevap gelmezse kayıtlı kopyayı verir.
const DEPO = 'fisilti-okulu';
const DOSYALAR = ['./', 'manifest.webmanifest', 'simge-192.png', 'css/stil.css', 'fonts/fonts.css',
  ...['600', '700'].flatMap(k => ['latin', 'latin-ext'].map(d => `fonts/mali-${d}-${k}-normal.woff2`)),
  ...['400', '700'].flatMap(k => ['latin', 'latin-ext'].map(d => `fonts/andika-${d}-${k}-normal.woff2`)),
  ...['motor', 'sozluk', 'resimler', 'yuzler', 'ses', 'arayuz'].map(d => `js/${d}.js`),
  ...['resim-treni', 'ses-avi', 'harf-treni', 'hece-bahcesi', 'cumle-postasi', 'kelime-dostlari', 'cumle-atolyesi', 'haber-ajansi', 'sayi-yolu', 'carpim-pazari',
    'basamak-kulesi', 'oruntu-boncuklari', 'sekil-atolyesi', 'para-kesesi', 'saat-kulesi', 'olcu-dukkani', 'kesir-pastanesi'].map(d => `js/oyunlar/${d}.js`),
];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(DEPO).then(d => d.addAll(DOSYALAR.map(x => new Request(x, { cache: 'reload' })))));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  const ag = fetch(request.url, { cache: 'no-cache' }).then(async c => {
    if (c.ok) await (await caches.open(DEPO)).put(request.url, c.clone());
    return c;
  });
  e.waitUntil(ag.catch(() => {}));
  e.respondWith((async () => {
    const kayitli = await caches.match(request.url, { ignoreSearch: true });
    if (!kayitli) return ag;
    return Promise.race([ag.catch(() => kayitli), new Promise(r => setTimeout(r, 3000, kayitli))]);
  })());
});
