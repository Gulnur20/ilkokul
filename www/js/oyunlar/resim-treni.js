// Resim Treni: okuma yazmaya hazırlık. Harf bilmeden oynanır; baş, son ve soldan sağa sıralamayı pekiştirir.
// Durum vagonlardaki resimlerin dizisidir: ['kedi', 'elma']
(function (O) {
  // ad: [resim, "yerine" önündeki hâli]
  const RESIM = {
    kedi: ['🐱', 'Kedinin'], köpek: ['🐶', 'Köpeğin'], tavşan: ['🐰', 'Tavşanın'], balık: ['🐟', 'Balığın'], elma: ['🍎', 'Elmanın'],
    muz: ['🍌', 'Muzun'], yıldız: ['⭐', 'Yıldızın'], top: ['⚽', 'Topun'], araba: ['🚗', 'Arabanın'], çiçek: ['🌸', 'Çiçeğin'],
  };
  const adlar = Object.keys(RESIM), r = x => RESIM[x][0], { kutu } = O;
  const dolu = 'Trende yer kalmadı!', tek = 'Tek vagon kaldı!';
  const tipler = {
    basaKoy: { kim: ['Ada', 'Efe'], rozet: x => `${r(x)}…`, resim: x => `🚂${kutu('yeni', r(x))}${kutu('bos')}`, kural: x => `Başa ${x} koyar`, uygula: (d, x) => (d.length > 3 ? O.hata(dolu) : [x, ...d]) },
    sonaKoy: { kim: ['Defne', 'Arda'], rozet: x => `…${r(x)}`, resim: x => `🚂${kutu('bos')}${kutu('yeni', r(x))}`, kural: x => `Sona ${x} koyar`, uygula: (d, x) => (d.length > 3 ? O.hata(dolu) : [...d, x]) },
    degis: { kim: ['Mert', 'Ece'], rozet: ([a, b]) => `${r(a)}→${r(b)}`, resim: ([a, b]) => `${kutu('eski', r(a))}➜${kutu('degis', r(b))}`, kural: ([a, b]) => `${RESIM[a][1]} yerine ${b} koyar`, uygula: (d, [a, b]) => d.map(x => (x === a ? b : x)) },
    basAt: { kim: ['Umut'], rozet: () => '✂️…', resim: () => `🚂${kutu('sil')}${kutu('bos')}`, kural: () => 'Baştakini indirir', uygula: d => (d.length < 2 ? O.hata(tek) : d.slice(1)) },
    sonAt: { kim: ['Lale'], rozet: () => '…✂️', resim: () => `🚂${kutu('bos')}${kutu('sil')}`, kural: () => 'Sondakini indirir', uygula: d => (d.length < 2 ? O.hata(tek) : d.slice(0, -1)) },
  };

  O.oyunEkle({
    id: 'resim', ad: 'Resim Treni', ders: 'okuma', simge: '🚃',
    ozet: 'Resimleri vagonlara diz. Başa mı, sona mı?',
    birimler: [
      { id: 's1', sinif: 1, ad: 'Resimlerle baş ve son', okumasiz: true, hikaye: 'Tren kalkıyor! Kedi, elma, top… Herkes doğru vagona binsin.',
        kazanim: 'İlk okuma yazmaya hazırlık: dinleme, dikkat, soldan sağa sıralama; baş ve son kavramları' },
    ],
    tipler,
    basla: (birim, R) => R.karistir(adlar).slice(0, R.arasi(1, 2)),
    havuz(birim, d, R) {
      const [a, b, c] = R.karistir(adlar.filter(x => !d.includes(x)));
      return [['basaKoy', a], ['sonaKoy', R.sans(0.5) ? a : b], ['degis', [R.sec(d), c]], ...(d.length > 1 ? [['basAt', ''], ['sonAt', '']] : [])];
    },
    ara: d => d.length < 4 && new Set(d).size === d.length,
    anahtar: d => d.join(' '), oku: d => d.join(', '),
    ciz: (d, { onceki } = {}) => `<span class="tren" role="img" aria-label="${d.join(', ')}">🚂${d.map(x => `<b class="${onceki && !onceki.includes(x) ? 'deg' : ''}">${r(x)}</b>`).join('')}</span>`,
  });
})(globalThis.Okul);
