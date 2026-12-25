// Kesir Pastanesi: pay, payda (3. sınıf), denk kesir ve paydaları eşit kesirler (4. sınıf). Durum: [pay, payda]
(function (O) {
  const EN_COK = 16;
  const pay = (p, q) => (p > q ? O.hata('O kadar kremasız dilim yok!') : p < 0 ? O.hata('O kadar kremalı dilim yok!') : [p, q]);
  const tipler = {
    ekle: { kim: ['Ada', 'Efe'], rozet: x => `+${x} krema`, kural: x => `${x} dilime daha krema sürer`, uygula: ([p, q], x) => pay(p + x, q) },
    ye: { kim: ['Defne', 'Arda'], rozet: x => `−${x} krema`, kural: x => `${x} dilimin kremasını yer`, uygula: ([p, q], x) => pay(p - x, q) },
    degis: { kim: ['Mert'], rozet: () => '◐ → ◑', kural: () => 'Kremalı ile kremasız dilimleri değiştirir', uygula: ([p, q]) => [q - p, q] },
    yarisi: { kim: ['Lale'], rozet: () => 'yarısı', kural: () => 'Kremalı dilimlerin yarısını kremasız bırakır', uygula: ([p, q]) => (p % 2 ? O.hata(`${p} dilim ikiye eşit bölünmez!`) : [p / 2, q]) },
    bol: { kim: ['Selin', 'Can'], rozet: x => `her dilim ÷${x}`, kural: x => `Her dilimi ${x} eş parçaya keser`, uygula: ([p, q], x) => (q * x > EN_COK ? O.hata('Dilimler çok küçüldü, kesemem!') : [p * x, q * x]) },
    birlestir: { kim: ['Umut'], rozet: x => `${x} dilim → 1`, kural: x => `Dilimleri ${x}’şer birleştirir`.replace('2’şer', 'ikişer').replace('3’şer', 'üçer'),
      uygula: ([p, q], x) => (p % x || q % x ? O.hata('Dilimler tam birleşmiyor!') : [p / x, q / x]) },
  };
  const coklu = (tip, l) => l.map(x => [tip, x]);
  function pasta([p, q]) {
    const nokta = i => { const a = (i / q * 360 - 90) * Math.PI / 180; return `${(50 + Math.cos(a) * 45).toFixed(2)} ${(50 + Math.sin(a) * 45).toFixed(2)}`; };
    const dilim = q === 1 ? `<circle cx="50" cy="50" r="45" fill="${p ? '#ef6a8a' : '#fbe7c6'}"/>`
      : Array.from({ length: q }, (_, i) => `<path d="M50 50L${nokta(i)}A45 45 0 ${q === 1 ? 1 : 0} 1 ${nokta(i + 1)}Z" fill="${i < p ? '#ef6a8a' : '#fbe7c6'}"/>`).join('');
    return `<svg class="pasta" viewBox="0 0 100 100" aria-hidden="true"><g stroke="#8a4b2a" stroke-width="2.5" stroke-linejoin="round">${dilim}</g></svg>`;
  }

  O.oyunEkle({
    id: 'kesir', ad: 'Kesir Pastanesi', ders: 'matematik', simge: '🍰',
    ozet: 'Pastayı dilimle, kesri tuttur.',
    birimler: [
      { id: 's3', sinif: 3, ad: 'Pay ve payda', payda: [4, 5, 6, 8, 10], hikaye: 'Pastanede tek bir pasta var ama herkesin gözü onda.',
        kazanim: 'MAT.3.1.11 Bir kesrin payı ile paydası arasındaki ilişkiyi çözümleyebilme',
        kisiler: [...coklu('ekle', [1, 2, 3, 4]), ...coklu('ye', [1, 2, 3, 4]), ['degis', ''], ['degis', ''], ['yarisi', ''], ['yarisi', '']] },
      { id: 's4', sinif: 4, ad: 'Denk kesirler, toplama ve çıkarma', payda: [2, 3, 4, 5, 6, 8], hikaye: 'Usta pastacı dilimleri yeniden kesiyor. Pasta aynı pasta, dilimler değişti!',
        kazanim: 'MAT.4.1.7 Denk kesirler; MAT.4.1.11 Paydaları eşit kesirlerle toplama ve çıkarma',
        kisiler: [...coklu('ekle', [1, 2, 3, 5]), ...coklu('ye', [1, 2, 3, 5]), ['degis', ''], ['yarisi', ''], ...coklu('bol', [2, 2, 2, 3, 3]), ...coklu('birlestir', [2, 2, 3])] },
    ],
    tipler,
    basla: (birim, R) => { const q = R.sec(birim.payda); return [R.arasi(1, q - 1), q]; },
    havuz: birim => birim.kisiler,
    ara: ([p, q]) => p > 0 && q > 1, hedefUygun: ([p, q]) => p > 0 && p < q,
    benzer: ([p, q], birim, R) => { const y = R.sans(0.7) ? [p + R.sec([-2, -1, 1, 2]), q] : [p, R.sec(birim.payda)]; return y[0] > 0 && y[0] < y[1] ? y : null; },
    anahtar: d => d.join('/'), oku: ([p, q]) => `${p} bölü ${q}`,
    ciz: ([p, q], { onceki } = {}) => `<span class="kesirli" role="img" aria-label="${p} bölü ${q}">${pasta([p, q])}<span class="kesir"><b class="${onceki && onceki[0] !== p ? 'deg' : ''}">${p}</b><b class="${onceki && onceki[1] !== q ? 'deg' : ''}">${q}</b></span></span>`,
  });
})(globalThis.Okul);
