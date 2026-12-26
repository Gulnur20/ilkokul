// İnternetsiz de açılsın. Önce internete bakar ki güncelleme hemen gelsin,
// bağlantı yoksa ya da üç saniyede cevap gelmezse kayıtlı kopyayı verir.
const DEPO = 'fisilti-okulu';
const DOSYALAR = ['./', 'manifest.webmanifest', 'simge-192.png', 'css/stil.css', 'fonts/fonts.css',
  ...['600', '700'].flatMap(k => ['latin', 'latin-ext'].map(d => `fonts/mali-${d}-${k}-normal.woff2`)),
  ...['400', '700'].flatMap(k => ['latin', 'latin-ext'].map(d => `fonts/andika-${d}-${k}-normal.woff2`)),
  ...['motor', 'program', 'sozluk', 'gorsel', 'konular/mat1', 'konular/mat2', 'konular/mat3', 'konular/mat4', 'konular/tur1', 'konular/tur2',
    'konular/tur3', 'konular/tur4', 'konular/oku1', 'konular/oku2', 'konular/oku3', 'konular/oku4', 'resimler', 'yuzler', 'sesler', 'ses',
    'arayuz'].map(d => `js/${d}.js`),
];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(DEPO).then(d => d.addAll(DOSYALAR.map(x => new Request(x, { cache: 'reload' })))));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
// Ses kayıtları değişmez: bir kez inen kayıt hep depodan çalınır. Safari sesi parça parça ister, o parçayı burada keseriz.
async function kayit(request) {
  const depo = await caches.open(DEPO);
  let c = await depo.match(request.url);
  if (!c) {
    c = await fetch(request.url);
    if (!c.ok) return c;
    await depo.put(request.url, c.clone());
  }
  const parca = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get('range') ?? '');
  if (!parca) return c;
  const b = await c.arrayBuffer(), bas = Number(parca[1]), son = Math.min(parca[2] ? Number(parca[2]) : Infinity, b.byteLength - 1);
  return new Response(b.slice(bas, son + 1), { status: 206, headers: { 'Content-Type': 'audio/mpeg', 'Accept-Ranges': 'bytes', 'Content-Length': son - bas + 1, 'Content-Range': `bytes ${bas}-${son}/${b.byteLength}` } });
}
self.addEventListener('fetch', e => {
  const { request } = e, yol = new URL(request.url);
  if (request.method !== 'GET' || yol.origin !== location.origin) return;
  if (yol.pathname.endsWith('.mp3')) { e.respondWith(kayit(request)); return; }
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
