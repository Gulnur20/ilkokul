// Harf Treni: 1. sınıf ilk okuma yazma. Birimler MEB'in beş harf grubunu izler;
// bir birimde yalnızca o gruba kadar öğrenilen harfler geçer.
(function (O) {
  const gruplar = O.HARF_GRUPLARI, { kutu } = O;
  const bilinen = n => gruplar.slice(0, n).join('');
  const sozluk = gruplar.map((_, i) => [...O.KELIMELER.keys()].filter(k => k.length <= (i ? 4 : 3) && [...k].every(h => bilinen(i + 1).includes(h))));
  const resimli = k => !!O.KELIMELER.get(k)?.resim;
  const yeniVar = (k, n) => n === 1 || [...k].some(h => gruplar[n - 1].includes(h));

  const ekle = 'Kelime çok uzadı!';
  const tipler = {
    basEkle: { kim: ['Ada', 'Efe'], rozet: h => `${h}…`, resim: h => kutu('yeni', h) + kutu('bos'), kural: h => `Başa “${h}” harfini koyar`, uygula: (k, h) => (k.length >= 8 ? O.hata(ekle) : h + k) },
    sonEkle: { kim: ['Defne', 'Arda'], rozet: h => `…${h}`, resim: h => kutu('bos') + kutu('yeni', h), kural: h => `Sona “${h}” harfini koyar`, uygula: (k, h) => (k.length >= 8 ? O.hata(ekle) : k + h) },
    basDegis: { kim: ['Mert', 'Ece'], rozet: h => `▢→${h}`, resim: h => kutu('degis', h) + kutu('bos'), kural: h => `İlk harfi “${h}” yapar`, uygula: (k, h) => h + k.slice(1) },
    sonDegis: { kim: ['Elif', 'Can'], rozet: h => `▢→${h}`, resim: h => kutu('bos') + kutu('degis', h), kural: h => `Son harfi “${h}” yapar`, uygula: (k, h) => k.slice(0, -1) + h },
    basAt: { kim: ['Umut'], rozet: () => '✂️▢…', resim: () => kutu('sil') + kutu('bos'), kural: () => 'İlk harfi atar', uygula: k => (k.length < 2 ? O.hata('Tek harf kaldı, atamam!') : k.slice(1)) },
    sonAt: { kim: ['Lale'], rozet: () => '…▢✂️', resim: () => kutu('bos') + kutu('sil'), kural: () => 'Son harfi atar', uygula: k => (k.length < 2 ? O.hata('Tek harf kaldı, atamam!') : k.slice(0, -1)) },
  };
  const hikaye = [
    'Harf treni ilk istasyonda! Vagonlarda a, n, e, t, i, l harfleri var.',
    'Trene o, k, u, r, ı, m harfleri de bindi. Kelimeler çoğalıyor.',
    'Yeni yolcular geldi: ü, s, ö, y, d, z. Bakalım hangi kelimeye varacağız?',
    'ç, b, g, c, ş harfleri el sallıyor. Tren onları da aldı.',
    'Son istasyon! p, h, v, ğ, f, j de bindi. Artık bütün harfler burada.',
  ];

  O.oyunEkle({
    id: 'harf', ad: 'Harf Treni', ders: 'okuma', simge: '🚂',
    ozet: 'Harfleri tak, çıkar, değiştir. Yeni kelimeye ulaş.',
    birimler: gruplar.map((g, i) => ({
      id: `g${i + 1}`, sinif: 1, ad: `${i + 1}. grup: ${[...g].join(', ')}`, grup: i + 1, hikaye: hikaye[i],
      kazanim: 'T.O.1.1 Okuma sürecini yönetebilme: harf, hece ve sözcükleri doğru seslendirme',
    })),
    tipler,
    basla: (birim, R) => R.sec(sozluk[birim.grup - 1]),
    havuz(birim, k, R, siki) {
      const liste = [['basAt', ''], ['sonAt', '']];
      for (const h of bilinen(birim.grup)) for (const t of ['basEkle', 'sonEkle', 'basDegis', 'sonDegis']) liste.push([t, h]);
      const gercek = liste.filter(([t, h]) => { const y = tipler[t].uygula(k, h); return !y.hata && O.kelimeMi(y); });
      // Çeldirici kişiler ararken gerçek kelime vermeyenler de sona eklenir.
      return siki || !R.sans(0.3) ? gercek : R.karistir(liste);
    },
    ara: (k, birim, siki) => k.length <= 4 && (!siki || O.kelimeMi(k)),
    // Kelimelerden en az birinin resmi olsun: çocuk ne okuduğunu resimden doğrular.
    hedefUygun: (k, birim, siki, bas) => O.kelimeMi(k) && yeniVar(k, birim.grup) && (!siki || resimli(k) || resimli(bas)),
    yasak: O.uygunsuz,
    benzer: (k, birim, R) => R.sec(sozluk[birim.grup - 1].filter(x => Math.abs(x.length - k.length) <= 1)),
    anahtar: k => k, oku: k => k,
    ciz: (k, { onceki } = {}) => O.kelimeCiz(k, onceki),
  });

  // Kelimeyi, varsa resmiyle yazar; önceki hâline göre değişen harfleri işaretler.
  O.kelimeCiz = function (k, onceki) {
    const resim = O.KELIMELER.get(k)?.resim;
    let a = 0, z = 0;
    if (onceki !== undefined && onceki !== k) {
      while (a < k.length && k[a] === onceki[a]) a++;
      while (z < k.length - a && z < onceki.length - a && k.at(-1 - z) === onceki.at(-1 - z)) z++;
    } else a = k.length;
    const orta = k.slice(a, k.length - z);
    return `<span class="kelime">${O.esc(k.slice(0, a))}${orta ? `<i class="deg">${O.esc(orta)}</i>` : ''}${O.esc(k.slice(k.length - z))}</span>${resim ? `<span class="resim" aria-hidden="true">${resim}</span>` : ''}`;
  };
})(globalThis.Okul);
