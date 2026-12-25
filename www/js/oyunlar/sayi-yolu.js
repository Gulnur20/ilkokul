// Sayı Yolu: toplama ve çıkarma. 1. sınıfta 20'ye, 2. sınıfta 100'e, 3. sınıfta 1000'e kadar.
(function (O) {
  const fazla = s => ({ 10: '10’u', 20: '20’yi', 100: '100’ü', 1000: '1000’i' })[s];
  // Kuralın sınırı birime bağlı olduğu için sınır, kişinin parametresinde taşınır: [sayı, sınır]
  const sinirla = (n, s) => (n > s ? O.hata(`${fazla(s)} geçtik!`) : n);
  const eksilt = (n, x) => (n < x ? O.hata(`${n} sayısından ${x} çıkmaz!`) : n - x);
  const dan = e => ({ 10: '10’dan', 50: '50’den', 500: '500’den' })[e];
  // Okuma bilmeyen çocuk sayabilsin diye beşerli dizilmiş fındıklar
  const findik = (n, sinif = '') => `<span class="findik ${sinif}" style="--n:${Math.min(n, 5)}">${'<i>🌰</i>'.repeat(n)}</span>`;
  const tipler = {
    ekle: { kim: ['Ada', 'Efe'], rozet: ([x]) => `+${x}`, resim: ([x]) => `<b>+${x}</b>${findik(x, 'yeni')}`, kural: ([x]) => `${x} ekler`, uygula: (n, [x, s]) => sinirla(n + x, s) },
    cikar: { kim: ['Defne', 'Arda'], rozet: ([x]) => `−${x}`, resim: ([x]) => `<b>−${x}</b>${findik(x, 'sil')}`, kural: ([x]) => `${x} çıkarır`, uygula: (n, [x]) => eksilt(n, x) },
    ikiz: { kim: ['Nil'], rozet: () => 'n+n', resim: () => `${findik(1)}➜${findik(1)}${findik(1, 'yeni')}`, kural: () => 'Sayıyı kendisiyle toplar', uygula: (n, [, s]) => sinirla(n + n, s) },
    onla: { kim: ['Umut'], rozet: () => '→10', kural: () => '10’dan küçük sayıyı 10’a tamamlar', uygula: n => (n < 10 ? 10 : n) },
    kucukse: { kim: ['Mert'], rozet: ([x, , e]) => `<${e} ise +${x}`, kural: ([x, , e]) => `Sayı ${dan(e)} küçükse ${x} ekler`, uygula: (n, [x, s, e]) => (n < e ? sinirla(n + x, s) : n) },
    buyukse: { kim: ['Lale'], rozet: ([x, , e]) => `>${e} ise −${x}`, kural: ([x, , e]) => `Sayı ${dan(e)} büyükse ${x} çıkarır`, uygula: (n, [x, , e]) => (n > e ? eksilt(n, x) : n) },
    yuvarla: { kim: ['Toprak'], rozet: () => '≈10', kural: () => 'En yakın onluğa yuvarlar', uygula: (n, [, s]) => sinirla(Math.floor((n + 5) / 10) * 10, s) },
    yuzle: { kim: ['Selin'], rozet: () => '≈100', kural: () => 'En yakın yüzlüğe yuvarlar', uygula: (n, [, s]) => sinirla(Math.floor((n + 50) / 100) * 100, s) },
  };
  const coklu = (tip, sayilar, s, e) => sayilar.map(x => [tip, e ? [x, s, e] : [x, s]]);

  O.oyunEkle({
    id: 'sayi', ad: 'Sayı Yolu', ders: 'matematik', simge: '🐾',
    ozet: 'Topla, çıkar, hedef sayıya ulaş.',
    birimler: [
      // Yalnızca toplama ve çıkarmada sıra sonucu değiştirmez; bu yüzden bütün bölümler "kim gelsin?" sorusudur.
      { id: 's0', sinif: 1, ad: '10’a kadar toplama ve çıkarma', en: [1, 6], sinir: 10, okumasiz: true, hikaye: 'Sincap fındık topluyor. Kaç tane oldu? Say bakalım!',
        kazanim: 'MAT.1.2.1 ve MAT.1.2.2: günlük yaşamdaki toplama ve çıkarma işlemleri (nesnelerle, 10’a kadar)',
        kisiler: [...coklu('ekle', [1, 2, 3, 4], 10), ...coklu('cikar', [1, 2, 3], 10)],
        plan: [[1, 1], [1, 1], [1, 2], [1, 2], [2, 1], [2, 1], [2, 1], [2, 2]].map(([yer, fazla]) => ({ tur: 'fazla', yer, fazla })) },
      { id: 's1', sinif: 1, ad: '20’ye kadar toplama ve çıkarma', en: [2, 12], sinir: 20, okumasiz: true, hikaye: 'Sincaplar fındık topluyor. Kimi ekliyor, kimi yiyor!',
        kazanim: 'MAT.1.2 İşlemlerden Cebirsel Düşünmeye: 20’ye kadar sayılarla toplama ve çıkarma',
        kisiler: [...coklu('ekle', [1, 2, 3, 4, 5], 20), ...coklu('cikar', [1, 2, 3, 4, 5], 20), ['ikiz', [0, 20]], ['ikiz', [0, 20]], ['ikiz', [0, 20]]] },
      { id: 's2', sinif: 2, ad: '100’e kadar toplama, çıkarma, yuvarlama', en: [5, 60], sinir: 100, hikaye: 'Okul kütüphanesinde kitaplar sayılıyor. Raflar bir dolup bir boşalıyor.',
        kazanim: 'MAT.2.2 İşlemlerden Cebirsel Düşünmeye: 100’e kadar toplama ve çıkarma; onluğa yuvarlama',
        kisiler: [...coklu('ekle', [6, 7, 8, 9, 10, 12, 15, 20, 25], 100), ...coklu('cikar', [4, 5, 7, 8, 10, 12, 20], 100), ['ikiz', [0, 100]], ['yuvarla', [0, 100]], ['yuvarla', [0, 100]],
          ...coklu('kucukse', [10, 15, 20], 100, 50), ...coklu('buyukse', [10, 15, 20], 100, 50)] },
      { id: 's3', sinif: 3, ad: '1000’e kadar toplama, çıkarma, yuvarlama', en: [40, 600], sinir: 1000, hikaye: 'Şenlik biletleri satılıyor. Gişedeki sayı durmadan değişiyor.',
        kazanim: 'MAT.3.2.1 ve MAT.3.2.2: üç basamaklı sayılarla toplama ve çıkarma; MAT.3.1.3 onluğa ve yüzlüğe yuvarlama',
        kisiler: [...coklu('ekle', [25, 50, 75, 100, 120, 150, 200, 250], 1000), ...coklu('cikar', [15, 25, 40, 50, 100, 125, 150], 1000), ['ikiz', [0, 1000]], ['yuvarla', [0, 1000]], ['yuzle', [0, 1000]],
          ...coklu('kucukse', [50, 100, 200], 1000, 500), ...coklu('buyukse', [50, 100, 200], 1000, 500)] },
    ],
    tipler,
    basla: (birim, R) => R.arasi(...birim.en),
    havuz: birim => birim.kisiler,
    // Kural işe yaramıyorsa (50'den büyük sayıya "50'den küçükse") motor o adımı zaten atlar.
    ara: n => n > 0, hedefUygun: n => n > 0,
    benzer: (n, birim, R) => { const x = n + R.sec([-3, -2, -1, 1, 2, 3]) * (birim.sinif === 1 ? 1 : R.sec([1, 5, 10])); return x > 0 && x <= birim.sinir ? x : null; },
    anahtar: String, oku: String,
    ciz: (n, { onceki, resimli } = {}) => `${sayiYaz(n, onceki)}${resimli ? `<span class="findiklar">${n > onceki ? findik(onceki) + findik(n - onceki, 'yeni') : findik(n) + (n < onceki ? findik(onceki - n, 'sil') : '')}</span>` : ''}`,
  });
  const sayiYaz = (n, onceki) => `<span class="sayi ${onceki !== undefined && onceki !== n ? 'deg' : ''}">${n}</span>`;
})(globalThis.Okul);
