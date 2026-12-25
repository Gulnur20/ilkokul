// Basamak Kulesi: basamak değeri. Durum rakam dizisidir: 352 → [3, 5, 2]
(function (O) {
  const ADLAR = ['birler', 'onlar', 'yüzler', 'binler', 'on binler'];
  const KISA = ['Bir', 'On', 'Yüz', 'Bin', 'On bin'];
  const ad = b => O.basBuyuk(ADLAR[b]);
  const sayi = d => Number(d.join(''));
  const yer = (d, b) => d.length - 1 - b;
  const koy = (d, b, f) => d.map((x, i) => (i === yer(d, b) ? f(x) : x));
  const dizi = (n, uzunluk) => String(n).padStart(uzunluk, '0').split('').map(Number);
  function yuvarla(d, b) {
    const t = 10 ** b, n = Math.floor((sayi(d) + t / 2) / t) * t;
    return String(n).length > d.length ? O.hata('Yeni bir basamak gerekti, kuleye sığmadı!') : dizi(n, d.length);
  }
  const takas = (d, a, b) => { const y = d.slice(); [y[yer(d, a)], y[yer(d, b)]] = [y[yer(d, b)], y[yer(d, a)]]; return y; };
  const bas0 = d => (d[0] === 0 ? O.hata('Sayı sıfırla başlamaz!') : d);

  // Parametreler: [basamak, miktar] ya da [basamak, basamak]
  const tipler = {
    artir: { kim: ['Ada', 'Efe'], rozet: ([b, x]) => `${ad(b)} +${x}`, kural: ([b, x]) => `${ad(b)} basamağını ${x} artırır`,
      uygula: (d, [b, x]) => (d[yer(d, b)] + x > 9 ? O.hata('Bir basamağa 9’dan büyük rakam sığmaz!') : koy(d, b, r => r + x)) },
    azalt: { kim: ['Defne', 'Arda'], rozet: ([b, x]) => `${ad(b)} −${x}`, kural: ([b, x]) => `${ad(b)} basamağını ${x} azaltır`,
      uygula: (d, [b, x]) => (d[yer(d, b)] < x ? O.hata(`${ad(b)} basamağında o kadar yok!`) : bas0(koy(d, b, r => r - x))) },
    takas: { kim: ['Mert', 'Ece'], rozet: ([a, b]) => `${ad(a)} ⇄ ${ad(b)}`, kural: ([a, b]) => `${ad(a)} ile ${ADLAR[b]} basamağının yerini değiştirir`,
      uygula: (d, [a, b]) => bas0(takas(d, a, b)) },
    sifirla: { kim: ['Umut'], rozet: ([b]) => `${ad(b)} = 0`, kural: ([b]) => `${ad(b)} basamağına 0 yazar`, uygula: (d, [b]) => koy(d, b, () => 0) },
    yuvarla: { kim: ['Toprak', 'Selin'], rozet: ([b]) => `≈${10 ** b}`, kural: ([b]) => `En yakın ${['', 'onluğa', 'yüzlüğe', 'binliğe'][b]} yuvarlar`, uygula: (d, [b]) => yuvarla(d, b) },
  };
  function kisiler(n, yuvarlak) {
    const l = [];
    for (let b = 0; b < n; b++) {
      for (const x of [1, 2, 3, 4]) l.push(['artir', [b, x]], ['azalt', [b, x]]);
      for (let a = 0; a < b; a++) for (let i = 0; i < 3; i++) l.push(['takas', [b, a]]);
      if (b < n - 1) l.push(['sifirla', [b]]);
    }
    for (const b of yuvarlak) for (let i = 0; i < 4; i++) l.push(['yuvarla', [b]]);
    return l;
  }

  O.oyunEkle({
    id: 'basamak', ad: 'Basamak Kulesi', ders: 'matematik', simge: '🗼',
    ozet: 'Birlik, onluk, yüzlük... Her rakam kendi katında.',
    birimler: [
      { id: 's2', sinif: 2, ad: 'Onluk ve birlik', n: [2, 2], yuvarlak: [1], hikaye: 'Kulenin iki katı var: onlar ve birler. Rakamlar kat değiştirip duruyor.',
        kazanim: 'MAT.2.1.2 İki basamaklı sayıları çözümleyebilme' },
      { id: 's3', sinif: 3, ad: 'Yüzlük, onluk, birlik', n: [3, 3], yuvarlak: [1, 2], hikaye: 'Kuleye bir kat daha çıkıldı: yüzler. Manzara harika!',
        kazanim: 'MAT.3.1.2 1000’e kadar olan sayıları çözümleyebilme' },
      { id: 's4', sinif: 4, ad: 'Beş basamağa kadar', n: [4, 5], yuvarlak: [1, 2, 3], hikaye: 'Kule bulutlara değdi. En üstte on binler oturuyor.',
        kazanim: 'MAT.4.1.2 En fazla altı basamaklı sayıları çözümleyebilme; MAT.4.1.3 yuvarlama' },
    ],
    tipler,
    basla: (birim, R) => Array.from({ length: R.arasi(...birim.n) }, (_, i) => R.arasi(i ? 0 : 1, 9)),
    // Programda yuvarlama en çok dört basamaklı sayılarla yapılır.
    havuz: (birim, d) => kisiler(d.length, d.length > 4 ? [] : birim.yuvarlak),
    benzer(d, birim, R) { const a = R.arasi(0, d.length - 1), b = R.arasi(0, d.length - 1), y = d.slice(); if (a === b) y[a] = R.arasi(1, 9); else [y[a], y[b]] = [y[b], y[a]]; return y[0] ? y : null; },
    anahtar: d => d.join(''), oku: d => String(sayi(d)),
    ciz: (d, { onceki } = {}) => `<span class="basamak" role="img" aria-label="${sayi(d)}">${d.map((x, i) =>
      `<span class="${onceki && onceki[i] !== x ? 'deg' : ''}"><small>${KISA[d.length - 1 - i]}</small><b>${x}</b></span>`).join('')}</span>`,
  });
})(globalThis.Okul);
