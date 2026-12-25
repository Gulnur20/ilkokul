// Örüntü Boncukları. 1. sınıfta tekrar eden resimler, sonra artan ve azalan sayılar.
// Durum ya tekrar eden parçadır: ['yıldız', 'kalp'], ya da sayı örüntüsünün başı ve adımı: { i: 3, a: 2 }
(function (O) {
  const RESIM = { çiçek: ['🌸', 'Çiçeklerin'], yaprak: ['🍀', 'Yaprakların'], yıldız: ['⭐', 'Yıldızların'], kalp: ['💙', 'Kalplerin'], güneş: ['🌞', 'Güneşlerin'] };
  const adlar = Object.keys(RESIM), r = x => RESIM[x][0], { kutu } = O;
  const TANE = 6, TERIM = 4;
  // Çiçek-kalp-çiçek-kalp ile çiçek-kalp aynı örüntüdür: en kısa parçaya indirilir.
  const sade = d => { for (let n = 1; n < d.length; n++) if (d.length % n === 0 && d.every((x, i) => x === d[i % n])) return d.slice(0, n); return d; };
  const terimler = ({ i, a }) => Array.from({ length: TERIM }, (_, n) => i + n * a);
  const sinirla = (d, s) => (terimler(d).some(x => x > s) ? O.hata(`${s} sayısını geçtik!`) : terimler(d).some(x => x < 0) ? O.hata('Sayılar bitti!') : d);
  const isaret = a => `${a > 0 ? '+' : '−'}${Math.abs(a)}`;

  const tipler = {
    degis: { kim: ['Mert', 'Ece'], rozet: ([a, b]) => `${r(a)}→${r(b)}`, resim: ([a, b]) => `${kutu('eski', r(a))}➜${kutu('degis', r(b))}`, kural: ([a, b]) => `${RESIM[a][1]} yerine ${b} koyar`, uygula: (d, [a, b]) => sade(d.map(x => (x === a ? b : x))) },
    parcaEkle: { kim: ['Ada', 'Efe'], rozet: x => `🔁…${r(x)}`, resim: x => `🔁${kutu('bos')}${kutu('bos')}${kutu('yeni', r(x))}`, kural: x => `Tekrar eden parçanın sonuna ${x} ekler`, uygula: (d, x) => (d.length > 2 ? O.hata('Parça çok uzadı!') : sade([...d, x])) },
    parcaAt: { kim: ['Umut'], rozet: () => '🔁✂️…', resim: () => `🔁${kutu('sil')}${kutu('bos')}${kutu('bos')}`, kural: () => 'Tekrar eden parçanın ilkini çıkarır', uygula: d => (d.length < 2 ? O.hata('Parçada tek resim kaldı!') : sade(d.slice(1))) },
    hepsiEkle: { kim: ['Defne', 'Arda'], rozet: ([x]) => `hepsi +${x}`, kural: ([x]) => `Her sayıya ${x} ekler`, uygula: (d, [x, s]) => sinirla({ i: d.i + x, a: d.a }, s) },
    hepsiCikar: { kim: ['Elif'], rozet: ([x]) => `hepsi −${x}`, kural: ([x]) => `Her sayıdan ${x} çıkarır`, uygula: (d, [x, s]) => sinirla({ i: d.i - x, a: d.a }, s) },
    adimBuyut: { kim: ['Can', 'Lale'], rozet: ([x]) => `adım ${x} büyür`, kural: ([x]) => `Baştaki sayı aynı kalır, adımı ${x} büyütür`, uygula: (d, [x, s]) => sinirla({ i: d.i, a: d.a + Math.sign(d.a) * x }, s) },
    adimKucult: { kim: ['Selin'], rozet: ([x]) => `adım ${x} küçülür`, kural: ([x]) => `Baştaki sayı aynı kalır, adımı ${x} küçültür`, uygula: (d, [x, s]) => (Math.abs(d.a) <= x ? O.hata('Adım kalmadı!') : sinirla({ i: d.i, a: d.a - Math.sign(d.a) * x }, s)) },
    ilerlet: { kim: ['Toprak'], rozet: () => '✂️… +1 adım', kural: () => 'Baştaki sayıyı atar, sona sıradaki sayıyı ekler', uygula: (d, [, s]) => sinirla({ i: d.i + d.a, a: d.a }, s) },
    tersle: { kim: ['Nil'], rozet: () => '⇄', kural: () => 'Sayıları tersten söyler', uygula: d => ({ i: d.i + (TERIM - 1) * d.a, a: -d.a }) },
    katla: { kim: ['Kaan', 'İpek'], rozet: ([x]) => `hepsi ×${x}`, kural: ([x]) => `Her sayıyı ${x} ile çarpar`, uygula: (d, [x, s]) => sinirla({ i: d.i * x, a: d.a * x }, s) },
  };
  const sayili = (s, ekle, adim, kat) => [
    ...ekle.flatMap(x => [['hepsiEkle', [x, s]], ['hepsiCikar', [x, s]]]), ...adim.flatMap(x => [['adimBuyut', [x, s]], ['adimKucult', [x, s]]]),
    ['ilerlet', [0, s]], ['ilerlet', [0, s]], ['tersle', [0, s]], ['tersle', [0, s]], ...kat.map(x => ['katla', [x, s]]),
  ];

  O.oyunEkle({
    id: 'oruntu', ad: 'Örüntü Boncukları', ders: 'matematik', simge: '📿',
    ozet: 'Ne tekrar ediyor? Sayılar kaçar kaçar gidiyor?',
    birimler: [
      { id: 's1', sinif: 1, ad: 'Tekrar eden örüntüler', tekrar: true, okumasiz: true, hikaye: 'Boncuklar ipe dizildi: yıldız, kalp, yıldız, kalp… Sırada ne var?',
        kazanim: 'MAT.1.1.6 Sayı ve şekil örüntülerini çözümleyebilme: tekrar eden şekil örüntüleri' },
      { id: 's2', sinif: 2, ad: '100’e kadar artan ve azalan', bas: [1, 40], adim: [2, 3, 4, 5, 10], hikaye: 'Merdivenler çıkıyor, merdivenler iniyor. Her basamakta kaç artıyor?',
        kazanim: 'MAT.2.1.5 Sayı örüntülerine dayalı çıkarım yapabilme', kisiler: sayili(100, [1, 2, 5, 10], [1, 2], []) },
      { id: 's3', sinif: 3, ad: '1000’e kadar artan ve azalan', bas: [5, 300], kat: 5, adim: [5, 10, 20, 25, 50, 100], hikaye: 'Bisiklet yolunda levhalar var: 100, 150, 200… Sıradaki levhada ne yazar?',
        kazanim: 'MAT.3.1.7 Sayı örüntülerine dayalı çıkarım yapabilme', kisiler: sayili(1000, [10, 25, 50, 100], [5, 10, 20], [2]) },
      { id: 's4', sinif: 4, ad: 'Örüntünün kuralını değiştir', bas: [10, 900], kat: 10, adim: [10, 20, 25, 50, 100, 150, 200], hikaye: 'Gizli kasanın şifresi bir örüntü. Kuralı bulan kapıyı açar.',
        kazanim: 'MAT.4.1.5 Artan ve azalan sayı örüntülerindeki değişimi genelleyebilme', kisiler: sayili(9999, [50, 100, 250, 500], [10, 25, 50], [2, 3, 5]) },
    ],
    tipler,
    basla(birim, R) {
      if (birim.tekrar) return R.karistir(adlar).slice(0, 2);
      const k = birim.kat || 1;
      return { i: R.arasi(birim.bas[0] / k, birim.bas[1] / k) * k, a: R.sec(birim.adim) };
    },
    havuz(birim, d, R) {
      if (!birim.tekrar) return birim.kisiler;
      const [a, b] = R.karistir(adlar.filter(x => !d.includes(x)));
      return [['degis', [R.sec(d), a]], ['parcaEkle', R.sans(0.5) ? b : R.sec(d)], ['parcaAt', '']];
    },
    ara: (d, birim) => (birim.tekrar ? d.length > 1 : terimler(d).every(x => x > 0)), hedefUygun: (d, birim) => (birim.tekrar ? d.length > 1 : terimler(d).every(x => x > 0)),
    benzer(d, birim, R) { const k = birim.kat || 1; return { i: Math.max(k, d.i + R.sec([-2, -1, 0, 1, 2]) * k), a: R.sans(0.5) ? d.a : R.sec(birim.adim) }; },
    anahtar: d => (Array.isArray(d) ? d.join(' ') : `${d.i}/${d.a}`),
    oku: d => (Array.isArray(d) ? Array.from({ length: TANE }, (_, i) => d[i % d.length]) : terimler(d)).join(', '),
    ciz(d, { onceki, destek } = {}) {
      if (Array.isArray(d)) return `<span class="boncuklar" role="img" aria-label="${d.join(', ')}, böyle tekrar eder">${Array.from({ length: TANE }, (_, i) => `<b class="${i < d.length ? 'parca' : ''}">${r(d[i % d.length])}</b>`).join('')}</span>`;
      const eski = onceki && !onceki.hata ? terimler(onceki) : null;
      return `<span class="terimler">${terimler(d).map((x, i) => `<b class="${eski && eski[i] !== x ? 'deg' : ''}">${x}</b>`).join('')}<span>…</span></span>${destek ? `<small class="tutar">adım ${isaret(d.a)}</small>` : ''}`;
    },
  });
})(globalThis.Okul);
