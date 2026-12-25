// Sitede okunabilecek bütün cümleler: sorular, açıklamalar, Hatırla notları, metinler, 1 ve 2. sınıfın seçenekleri ve hazır sözler.
// 3 ve 4. sınıfın rastgele alıştırma soruları sınırsız olduğu için burada yoktur; onları cihazın sesi okur.
// { cümle: en küçük sınıf } döner. araclar/seslendir.mjs ve araclar/kontrol.cjs kullanır.
module.exports = function (O) {
  const hepsi = new Map();
  const ekle = (sinif, metin) => { for (const c of O.cumleler(metin ?? '')) hepsi.set(c, Math.min(sinif, hepsi.get(c) ?? 9)); };
  const { SOZ } = O;
  [SOZ.bildin, SOZ.simdiOldu, SOZ.dogrusu, SOZ.esDegil, SOZ.siradaYok, SOZ.sariTas, SOZ.kutuDegil, SOZ.hepsi, SOZ.zorlandin].forEach(x => ekle(1, x));
  for (const kim of O.COCUKLAR) { ekle(1, SOZ.yanildi(kim)); ekle(1, SOZ.diyor(kim, '')); }
  for (let n = 0; n <= 100; n++) ekle(1, SOZ.sayiDegil(n));
  for (let t = 2; t <= O.SORU_SAYISI; t++) for (let n = 1; n < t; n++) ekle(1, SOZ.kaci(t, n));
  for (const k of O.konular) {
    ekle(k.sinif, k.hatirla);
    k.metinler?.forEach(m => ekle(k.sinif, m.yazi));
    const sorular = Array.from({ length: O.bolumSayisi(k) }, (_, i) => O.bolum(k, i)).flat();
    if (k.sinif < 3 && k.sorular) sorular.push(...O.havuz(k).flat());
    for (const q of sorular) {
      ekle(k.sinif, O.soruSoz(q));
      ekle(k.sinif, O.aciklamaSoz(q));
      if (k.sinif === 1) ekle(1, q.ipucu);
      const parcalar = q.tur === 'sec' ? q.secenekler : q.tur === 'esle' ? q.ciftler.flat() : q.tur === 'sirala' ? q.dizi : q.tur === 'ayir' ? q.ogeler.map(o => o[0]) : [];
      for (const x of parcalar) if (O.okunur(q, x)) ekle(k.sinif, O.okunus(x));
    }
  }
  return hepsi;
};
