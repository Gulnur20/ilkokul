// Çarpım Pazarı: çarpma ve kalansız bölme. Parametre: [sayı, sınır]
(function (O) {
  const binlik = n => (n > 9999 ? String(n).replace(/\B(?=(\d{3})+$)/g, ' ') : String(n));
  const sinirla = (n, s) => (n > s ? O.hata('Tezgâha sığmadı, sayı çok büyüdü!') : n);
  const tipler = {
    kat: { kim: ['Ada', 'Efe'], rozet: ([x]) => `×${x}`, kural: ([x]) => `${x} ile çarpar`, uygula: (n, [x, s]) => sinirla(n * x, s) },
    bol: { kim: ['Defne', 'Arda'], rozet: ([x]) => `÷${x}`, kural: ([x]) => `${x} eş parçaya böler`, uygula: (n, [x]) => (n % x ? O.hata(`${binlik(n)} sayısı ${x} ile kalansız bölünmez!`) : n / x) },
    ekle: { kim: ['Mert'], rozet: ([x]) => `+${x}`, kural: ([x]) => `${x} ekler`, uygula: (n, [x, s]) => sinirla(n + x, s) },
    cikar: { kim: ['Lale'], rozet: ([x]) => `−${x}`, kural: ([x]) => `${x} çıkarır`, uygula: (n, [x]) => (n < x ? O.hata(`${binlik(n)} sayısından ${x} çıkmaz!`) : n - x) },
  };
  const kisaYol = x => x === 10 || x === 100;
  const coklu = (tip, sayilar, s) => sayilar.map(x => [tip, [x, s]]);

  O.oyunEkle({
    id: 'carpim', ad: 'Çarpım Pazarı', ders: 'matematik', simge: '🍎',
    ozet: 'Çarp, böl, pazarın hesabını tuttur.',
    birimler: [
      { id: 's2', sinif: 2, ad: '2, 3, 4 ve 5 ile çarpma, bölme', en: [2, 10], sinir: 50, bolSinir: 20, hikaye: 'Pazarda elmalar eş gruplara ayrılıyor. İkişer, üçer, beşer!',
        kazanim: 'MAT.2.2.5 Çarpma ve bölme işlemlerinin sonuçlarını zihinden işlem yaparak bulma',
        kisiler: [...coklu('kat', [2, 3, 4, 5], 50), ...coklu('bol', [2, 3, 4, 5], 50), ...coklu('ekle', [1, 2, 3, 4], 50), ...coklu('cikar', [1, 2, 3], 50)] },
      { id: 's3', sinif: 3, ad: 'Çarpım tablosu ve bölme', en: [2, 20], sinir: 1000, bolSinir: 99, hikaye: 'Tezgâhlar kuruldu. Kasalar, torbalar, tablolar... Hepsi çarpım tablosunda.',
        kazanim: 'MAT.3.2.3 ve MAT.3.2.4 Çarpma ve bölme işlemlerini çözümleyebilme',
        kisiler: [...coklu('kat', [2, 3, 4, 5, 6, 7, 8, 9], 1000), ...coklu('bol', [2, 3, 4, 5, 6, 7, 8, 9], 1000), ...coklu('ekle', [4, 6, 8, 10, 12], 1000), ...coklu('cikar', [2, 5, 6, 10], 1000)] },
      { id: 's4', sinif: 4, ad: '10, 100 ile kısa yoldan çarpma, bölme', en: [3, 90], sinir: 99999, bolSinir: 9999, carpSinir: 999, hikaye: 'Büyük hâlde kamyonlar boşalıyor. Sıfırlar havada uçuşuyor!',
        kazanim: 'MAT.4.2.4 Çarpma ve bölme işlemlerinin kısa yollarını kullanma',
        kisiler: [...coklu('kat', [10, 100, 10, 100, 2, 3, 5, 25], 99999), ...coklu('bol', [10, 100, 10, 2, 4, 5], 99999), ...coklu('ekle', [10, 20, 50, 100], 99999), ...coklu('cikar', [5, 10, 50, 100], 99999)] },
    ],
    tipler,
    basla: (birim, R) => R.arasi(...birim.en),
    // Sayılar sınıfın çarpma ve bölme sınırını aşmasın (10 ve 100 kısa yoldan yapılır); her birimde çarpma ve bölme öne çıksın.
    havuz(birim, n, R) {
      const olur = birim.kisiler.filter(([t, [x]]) => kisaYol(x) || t === 'kat' && n <= (birim.carpSinir || 999) || t !== 'bol' && t !== 'kat' || t === 'bol' && n <= birim.bolSinir)
        .filter(([t, [x]]) => t !== 'bol' || (n % x === 0 && n > x));
      return R.sans(0.6) ? olur.filter(([t]) => t === 'kat' || t === 'bol') : olur;
    },
    ara: n => n > 0, hedefUygun: n => n > 1,
    benzer: (n, birim, R) => { const x = n + R.sec([-4, -3, -2, -1, 1, 2, 3, 4]); return x > 0 ? x : null; },
    anahtar: String, oku: String,
    ciz: (n, { onceki } = {}) => `<span class="sayi ${onceki !== undefined && onceki !== n ? 'deg' : ''}">${binlik(n)}</span>`,
  });
})(globalThis.Okul);
