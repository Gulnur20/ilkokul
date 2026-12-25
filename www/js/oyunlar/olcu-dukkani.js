// Ölçü Dükkânı: uzunluk ve kütle birimleri. Durum en küçük birimle tutulur: { v: 150, u: 'cm' }
// Başlangıç "1 m 50 cm", hedef "150 cm" diye yazılır; çocuk birimleri birbirine çevirir.
(function (O) {
  const BIRIM = {
    cm: { ust: 'm', kat: 100, en: 1000, ad: ['metre', 'santimetre'] },
    mm: { ust: 'cm', kat: 10, en: 200, ad: ['santimetre', 'milimetre'] },
    g: { ust: 'kg', kat: 1000, en: 5000, ad: ['kilogram', 'gram'] },
  };
  const parca = (v, u, ust, alt) => { const { kat } = BIRIM[u], b = Math.floor(v / kat), k = v % kat; return [b && `${b} ${ust}`, (k || !b) && `${k} ${alt}`].filter(Boolean).join(' '); };
  const karisik = (v, u) => parca(v, u, BIRIM[u].ust, u);
  const sinirla = (v, u) => (v > BIRIM[u].en ? O.hata(`${karisik(BIRIM[u].en, u)} sınırını geçtik!`) : v <= 0 ? O.hata('Hiç kalmadı!') : { v, u });
  // [miktar, birim, 1 ise büyük birimle söylenir]
  const soyle = ([x, u, k]) => (k ? karisik(x, u) : `${x} ${u}`);
  const tipler = {
    ekle: { kim: ['Ada', 'Efe', 'Mert'], rozet: p => `+${soyle(p)}`, kural: p => `${soyle(p)} ekler`, uygula: (d, [x]) => sinirla(d.v + x, d.u) },
    cikar: { kim: ['Defne', 'Arda'], rozet: p => `−${soyle(p)}`, kural: p => `${soyle(p)} çıkarır`, uygula: (d, [x]) => sinirla(d.v - x, d.u) },
    iki: { kim: ['Nil'], rozet: () => '×2', kural: () => 'İki katına çıkarır', uygula: d => sinirla(d.v * 2, d.u) },
    yari: { kim: ['Toprak'], rozet: () => '½', kural: () => 'Yarısını ayırır', uygula: d => (d.v % 2 ? O.hata('Tam ikiye bölünmüyor!') : { v: d.v / 2, u: d.u }) },
    tamla: { kim: ['Selin'], rozet: u => `→ tam ${BIRIM[u].ust}`, kural: u => `Bir sonraki tam ${BIRIM[u].ad[0]} olana kadar ekler`, uygula: d => sinirla(Math.ceil(d.v / BIRIM[d.u].kat) * BIRIM[d.u].kat, d.u) },
  };
  const kisiler = (u, sade, buyuk) => [
    ...sade.flatMap(x => [['ekle', [x, u, 0]], ['cikar', [x, u, 0]]]), ...buyuk.flatMap(x => [['ekle', [x, u, 1]], ['cikar', [x, u, 1]]]),
    ['iki', ''], ['iki', ''], ['yari', ''], ['yari', ''], ['tamla', u],
  ];

  O.oyunEkle({
    id: 'olcu', ad: 'Ölçü Dükkânı', ders: 'matematik', simge: '📏',
    ozet: 'Ekle, kes, tart. 1 m 50 cm kaç cm eder?',
    birimler: [
      { id: 's3', sinif: 3, ad: 'Metre ve santimetre', u: 'cm', bas: [4, 40], kat: 10, hikaye: 'Terzi kurdele kesiyor. Metreyle mi ölçsün, santimetreyle mi?',
        kazanim: 'MAT.3.1.15 Uzunluk birimleri arasındaki ilişkileri kullanabilme: 1 m = 100 cm', kisiler: kisiler('cm', [20, 50, 80, 120, 150], [100, 120, 200]) },
      { id: 's4u', sinif: 4, ad: 'Santimetre ve milimetre', u: 'mm', bas: [3, 24], kat: 5, hikaye: 'Karınca adımı ölçüyoruz. Bu kadar küçük bir yol kaç milimetre?',
        kazanim: 'MAT.4.1.13 Uzunluk birimlerini kendi içinde birbirine dönüştürebilme: 1 cm = 10 mm', kisiler: kisiler('mm', [5, 15, 25, 40, 60], [10, 25, 30]) },
      { id: 's4k', sinif: 4, ad: 'Kilogram ve gram', u: 'g', bas: [2, 24], kat: 100, hikaye: 'Manavın terazisi durmuyor. Yarım kilo elma, bir kilo armut…',
        kazanim: 'MAT.4.1.13 Kütle birimlerini kendi içinde birbirine dönüştürebilme: 1 kg = 1000 g', kisiler: kisiler('g', [200, 250, 500, 750, 1200], [1000, 1500, 2000]) },
    ],
    tipler,
    basla: (birim, R) => ({ v: R.arasi(...birim.bas) * birim.kat, u: birim.u }),
    havuz: birim => birim.kisiler,
    // Hedefte çevrilecek bir büyük birim olsun.
    hedefUygun: (d, birim, siki) => !siki || d.v > BIRIM[d.u].kat,
    benzer: (d, birim, R) => { const v = d.v + R.sec([-3, -2, -1, 1, 2, 3]) * birim.kat; return v > 0 && v <= BIRIM[d.u].en ? { v, u: d.u } : null; },
    anahtar: d => `${d.v}${d.u}`, oku: d => parca(d.v, d.u, ...BIRIM[d.u].ad),
    ciz: (d, { onceki, kart } = {}) => `<span class="olcu"><b class="${onceki && onceki.v !== d.v ? 'deg' : ''}">${kart === 'hedef' ? `${d.v} ${d.u}` : karisik(d.v, d.u)}</b><i style="width:${Math.max(4, Math.round((d.v / BIRIM[d.u].en) * 100))}%"></i></span>`,
  });
})(globalThis.Okul);
