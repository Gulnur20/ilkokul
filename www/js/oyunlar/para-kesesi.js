// Para Kesesi: paralarımızı tanıma, bozma ve bütünleme. Durum kesedeki paralardır, kuruş olarak büyükten küçüğe: [1000, 500]
(function (O) {
  const { kutu } = O;
  const ad = v => (v < 100 ? `${v} kuruş` : `${v / 100} lira`), adi = v => (v < 100 ? `${v} kuruşu` : `${v / 100} lirayı`);
  const SAYI = { 2: 'iki', 4: 'dört', 5: 'beş' };
  const sirala = d => d.slice().sort((a, b) => b - a);
  const kisa = v => (v < 100 ? `${v} kr` : `${v / 100} TL`);
  const para = (v, sinif = '') => `<i class="para ${v <= 100 ? 'madeni' : 'kagit'} p${v} ${sinif}"><b>${v < 100 ? v : v / 100}</b><small>${v < 100 ? 'kr' : 'TL'}</small></i>`;
  const cikar = (d, v, n = 1) => {
    const y = d.slice();
    for (let i = 0; i < n; i++) { const s = y.indexOf(v); if (s < 0) return O.hata(n > 1 ? `Kesede ${SAYI[n]} tane ${ad(v)} yok!` : `Kesede ${ad(v)} yok!`); y.splice(s, 1); }
    return y;
  };
  const ekle = (d, v, n = 1) => (d.hata ? d : d.length + n > 9 ? O.hata('Kese doldu!') : sirala([...d, ...Array(n).fill(v)]));
  const toplam = d => d.reduce((t, v) => t + v, 0);
  const tutar = t => [t >= 100 && `${Math.floor(t / 100)} TL`, t % 100 && `${t % 100} kr`].filter(Boolean).join(' ');

  const tipler = {
    koy: { kim: ['Ada', 'Efe'], rozet: v => `+${kisa(v)}`, resim: v => `👛${kutu('yeni', para(v))}`, kural: v => `Keseye ${ad(v)} koyar`, uygula: (d, v) => ekle(d, v) },
    al: { kim: ['Defne', 'Arda'], rozet: v => `−${kisa(v)}`, resim: v => `👛${kutu('sil', para(v))}`, kural: v => `Keseden ${ad(v)} alır`, uygula: (d, v) => cikar(d, v) },
    boz: { kim: ['Mert', 'Ece'], rozet: ([b, k, n]) => `${kisa(b)} → ${n}×${kisa(k)}`, resim: ([b, k, n]) => `${para(b)}➜${para(k).repeat(n)}`, kural: ([b, k, n]) => `Bir ${adi(b)} ${SAYI[n]} tane ${ad(k)} yapar`, uygula: (d, [b, k, n]) => ekle(cikar(d, b), k, n) },
    butunle: { kim: ['Elif', 'Can'], rozet: ([b, k, n]) => `${n}×${kisa(k)} → ${kisa(b)}`, resim: ([b, k, n]) => `${para(k).repeat(n)}➜${para(b)}`, kural: ([b, k, n]) => `${O.basBuyuk(SAYI[n])} tane ${adi(k)} bir ${ad(b)} yapar`, uygula: (d, [b, k, n]) => ekle(cikar(d, k, n), b) },
  };

  O.oyunEkle({
    id: 'para', ad: 'Para Kesesi', ders: 'matematik', simge: '👛',
    ozet: 'Paraları koy, al, boz. Kese aynı mı kaldı?',
    birimler: [
      { id: 's1', sinif: 1, ad: 'Liralarımız', okumasiz: true, hikaye: 'Pazara gidiyoruz! Kesede hangi paralar var, bir bak.',
        kazanim: 'MAT.1.1.9 Paraların temsil ettiği büyüklükleri tanıyabilme (en çok 50 TL)',
        paralar: [100, 500, 1000, 2000, 5000], bozuk: [[1000, 500, 2], [2000, 1000, 2]] },
      { id: 's2', sinif: 2, ad: 'Lira ve kuruş', hikaye: 'Kumbara açıldı, içinden bozuk paralar çıktı. İki 50 kuruş kaç lira eder?',
        kazanim: 'MAT.2.1.8 Paraları değerlerine göre ilişkilendirerek çözümleyebilme: 25 kuruş, 50 kuruş, 1 TL',
        paralar: [25, 50, 100], bozuk: [[100, 50, 2], [50, 25, 2], [100, 25, 4]] },
      { id: 's3', sinif: 3, ad: 'Bozma ve bütünleme', hikaye: 'Kantinde sıra uzun, kasada bozuk para kalmadı. Paraları değiştirmek gerekiyor.',
        kazanim: 'MAT.3.1.16 Madenî ve kâğıt paraları değerlerine göre dönüştürebilme (en çok 200 TL)',
        paralar: [50, 100, 500, 1000, 2000, 5000, 10000], bozuk: [[100, 50, 2], [500, 100, 5], [1000, 500, 2], [2000, 1000, 2], [2000, 500, 4], [10000, 5000, 2], [20000, 10000, 2], [10000, 2000, 5]] },
    ],
    tipler,
    basla: (birim, R) => sirala(Array.from({ length: R.arasi(2, birim.sinif + 1) }, () => R.sec(birim.paralar))),
    havuz: (birim, d, R) => [
      ...R.karistir(birim.paralar).slice(0, 2).map(v => ['koy', v]), ...R.karistir([...new Set(d)]).slice(0, 2).map(v => ['al', v]),
      ...birim.bozuk.flatMap(b => [['boz', b], ['butunle', b]]),
    ],
    ara: (d, birim) => d.length > 0 && d.length <= [4, 5, 7][birim.sinif - 1], hedefUygun: d => d.length > 0,
    benzer(d, birim, R) { const i = R.arasi(0, d.length - 1); return sirala(R.sans(0.3) ? [...d, R.sec(birim.paralar)] : d.map((v, j) => (j === i ? R.sec(birim.paralar) : v))); },
    anahtar: d => d.join(' '), oku: d => d.map(ad).join(', '),
    ciz(d, { onceki } = {}) {
      const eski = onceki?.slice() ?? d.slice();
      return `<span class="paralar">${d.map(v => { const i = eski.indexOf(v); if (i < 0) return para(v, 'deg'); eski.splice(i, 1); return para(v); }).join('')}</span><small class="tutar">${d.length ? tutar(toplam(d)) : 'Kese boş'}</small>`;
    },
  });
})(globalThis.Okul);
