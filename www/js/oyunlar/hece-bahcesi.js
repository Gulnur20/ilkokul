// Hece Bahçesi: heceleri ekleyip çıkararak kelime kurma. Durum bir hece dizisidir: ['el', 'ma'].
(function (O) {
  const hepsi = [...O.KELIMELER.values()];
  const yaz = d => d.join(''), { kutu } = O, resimli = d => !!O.KELIMELER.get(yaz(d))?.resim;
  const heceler = [...new Set(hepsi.flatMap(k => k.heceler))];
  const cokluk = k => k.heceler.length;
  // Komşusu olmayan kelimeyle başlanmasın diye: hangi hece hangi kelimede kaç kez geçiyor
  const sayim = {};
  for (const k of hepsi) if (cokluk(k) > 1) for (const h of k.heceler) sayim[h] = (sayim[h] || 0) + 1;
  const sik = heceler.filter(h => sayim[h] > 1);
  const uygun = hepsi.filter(k => k.heceler.some(h => sayim[h] > 2) && yaz(k.heceler).length <= 9);

  // 1. sınıfta kısa ve çoğu resimli kelimeler geçer.
  const kisa = uygun.filter(k => cokluk(k) <= 2 && yaz(k.heceler).length <= 5);

  const uzun = 'Kelime çok uzadı!', tek = 'Tek hece kaldı, atamam!';
  const tipler = {
    basEkle: { kim: ['Ada', 'Efe'], rozet: h => `${h}-…`, resim: h => kutu('yeni', h) + kutu('bos'), kural: h => `Başa “${h}” hecesini koyar`, uygula: (d, h) => (d.length > 4 ? O.hata(uzun) : [h, ...d]) },
    sonEkle: { kim: ['Defne', 'Arda'], rozet: h => `…-${h}`, resim: h => kutu('bos') + kutu('yeni', h), kural: h => `Sona “${h}” hecesini koyar`, uygula: (d, h) => (d.length > 4 ? O.hata(uzun) : [...d, h]) },
    basDegis: { kim: ['Mert', 'Ece'], rozet: h => `▢→${h}`, resim: h => kutu('degis', h) + kutu('bos'), kural: h => `İlk heceyi “${h}” yapar`, uygula: (d, h) => [h, ...d.slice(1)] },
    sonDegis: { kim: ['Elif', 'Can'], rozet: h => `▢→${h}`, resim: h => kutu('bos') + kutu('degis', h), kural: h => `Son heceyi “${h}” yapar`, uygula: (d, h) => [...d.slice(0, -1), h] },
    basAt: { kim: ['Umut'], rozet: () => '✂️▢-…', resim: () => kutu('sil') + kutu('bos'), kural: () => 'İlk heceyi atar', uygula: d => (d.length < 2 ? O.hata(tek) : d.slice(1)) },
    sonAt: { kim: ['Lale'], rozet: () => '…-▢✂️', resim: () => kutu('bos') + kutu('sil'), kural: () => 'Son heceyi atar', uygula: d => (d.length < 2 ? O.hata(tek) : d.slice(0, -1)) },
    dondur: { kim: ['Toprak'], rozet: () => '▢↷', kural: () => 'İlk heceyi sona taşır', uygula: d => (d.length < 2 ? O.hata('Tek hece var, taşıyamam!') : [...d.slice(1), d[0]]) },
  };

  // Bir kelimeden tek kişiyle varılabilen gerçek kelimeler; hesabı uzun olduğu için saklanır.
  const komsu = new Map();
  const hepsiListe = [['basAt', ''], ['sonAt', ''], ['dondur', ''], ...sik.flatMap(h => ['basEkle', 'sonEkle', 'basDegis', 'sonDegis'].map(t => [t, h]))];
  function komsular(d) {
    const ad = d.join('-');
    if (!komsu.has(ad)) komsu.set(ad, hepsiListe.filter(([t, h]) => { const y = tipler[t].uygula(d, h); return !y.hata && O.kelimeMi(yaz(y)); }));
    return komsu.get(ad);
  }

  O.oyunEkle({
    id: 'hece', ad: 'Hece Bahçesi', ders: 'okuma', simge: '🌻',
    ozet: 'Heceleri yan yana ek, yeni kelimeler büyüt.',
    birimler: [
      { id: 's1', sinif: 1, ad: 'Bir ve iki heceli kelimeler', enCok: 2, hikaye: 'Bahçede heceler filiz verdi. Yan yana gelince kelime açıyorlar.',
        kazanim: 'T.Y.1.1 Yazılı anlatım becerilerini yönetebilme: hece ve sözcük yazma' },
      { id: 's2', sinif: 2, ad: 'Üç heceye kadar', enCok: 4, hikaye: 'Bahçe büyüdü, kelimeler uzadı. Heceleri sayarak ilerle.',
        kazanim: 'T.O.2.1 Okuma sürecini yönetebilme: sözcükleri doğru ve akıcı okuma' },
    ],
    tipler,
    basla: (birim, R, siki) => R.sec(birim.sinif === 1 ? kisa.filter(k => !siki || k.resim) : uygun.filter(k => cokluk(k) <= birim.enCok)).heceler,
    havuz(birim, d, R, siki) {
      if (birim.sinif === 1) return komsular(d).filter(([t]) => t !== 'dondur');
      return siki || !R.sans(0.25) ? komsular(d) : [...komsular(d), ...Array.from({ length: 6 }, () => R.sec(hepsiListe))];
    },
    ara: (d, birim, siki) => d.length <= birim.enCok + 1 && (!siki || (d.length <= birim.enCok && O.kelimeMi(yaz(d)))),
    hedefUygun: (d, birim, siki) => d.length > 1 && d.length <= birim.enCok && O.kelimeMi(yaz(d)) && (birim.sinif > 1 || yaz(d).length <= 6 && (!siki || resimli(d))),
    yasak: d => O.uygunsuz(yaz(d)),
    benzer: (d, birim, R) => R.sec(uygun.filter(k => cokluk(k) === d.length)).heceler,
    anahtar: yaz, oku: yaz,
    ciz(d, { onceki } = {}) {
      const resim = O.KELIMELER.get(yaz(d))?.resim;
      const eski = onceki?.slice() ?? d.slice();
      const parca = d.map(h => { const i = eski.indexOf(h); if (i >= 0) { eski.splice(i, 1); return `<b>${O.esc(h)}</b>`; } return `<b class="deg">${O.esc(h)}</b>`; });
      return `<span class="heceler" role="img" aria-label="${O.esc(yaz(d))}">${parca.join('')}</span>${resim ? `<span class="resim" aria-hidden="true">${resim}</span>` : ''}`;
    },
  });
})(globalThis.Okul);
