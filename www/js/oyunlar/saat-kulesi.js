// Saat Kulesi: tam, yarım, çeyrek (2. sınıf) ve dakikalar (3. sınıf). Durum: gece yarısından beri geçen dakika, 12 saatlik.
(function (O) {
  const GUN = 720;
  const kay = (d, x) => (d + x + GUN) % GUN;
  const saat = d => `${Math.floor(d / 60) || 12}.${String(d % 60).padStart(2, '0')}`;
  const sure = x => ({ 15: 'çeyrek saat', 30: 'yarım saat', 60: '1 saat', 120: '2 saat' })[x] || `${x} dakika`;
  const tipler = {
    ileri: { kim: ['Ada', 'Efe'], rozet: x => `+${x % 60 ? `${x} dk` : `${x / 60} sa`}`, kural: x => `Saati ${sure(x)} ileri alır`, uygula: (d, x) => kay(d, x) },
    geri: { kim: ['Defne', 'Arda'], rozet: x => `−${x % 60 ? `${x} dk` : `${x / 60} sa`}`, kural: x => `Saati ${sure(x)} geri alır`, uygula: (d, x) => kay(d, -x) },
    basa: { kim: ['Mert'], rozet: () => '▢.00', kural: () => 'Yelkovanı 12’nin üstüne getirir', uygula: d => d - d % 60 },
    bucuk: { kim: ['Lale'], rozet: () => '▢.30', kural: () => 'Yelkovanı 6’nın üstüne getirir', uygula: d => d - d % 60 + 30 },
    gecikmis: { kim: ['Umut'], rozet: () => 'buçuktan sonra → tam', kural: () => 'Yarımı geçtiyse sonraki tam saate alır', uygula: d => (d % 60 > 30 ? kay(d - d % 60, 60) : d) },
  };
  function yuz(d) {
    const kol = (aci, boy, kal, renk) => { const r = (aci - 90) * Math.PI / 180; return `<path d="M50 50L${(50 + Math.cos(r) * boy).toFixed(1)} ${(50 + Math.sin(r) * boy).toFixed(1)}" stroke="${renk}" stroke-width="${kal}" stroke-linecap="round"/>`; };
    const rakam = Array.from({ length: 12 }, (_, i) => { const r = ((i + 1) * 30 - 90) * Math.PI / 180; return `<text x="${(50 + Math.cos(r) * 35).toFixed(1)}" y="${(50 + Math.sin(r) * 35 + 4).toFixed(1)}">${i + 1}</text>`; }).join('');
    const cizgi = Array.from({ length: 60 }, (_, i) => `<path d="M50 4v${i % 5 ? 2 : 4}" transform="rotate(${i * 6} 50 50)" stroke="#1d2b53" stroke-width="${i % 5 ? 0.6 : 1.4}"/>`).join('');
    return `<svg class="saat" viewBox="0 0 100 100" role="img" aria-label="Saat ${saat(d)}"><circle cx="50" cy="50" r="47" fill="#fff" stroke="#1d2b53" stroke-width="4"/>${cizgi}<g font-size="11" font-weight="700" text-anchor="middle" fill="#1d2b53">${rakam}</g>${kol(d / 2, 21, 5.5, '#e5483d')}${kol((d % 60) * 6, 32, 3.5, '#2f7de1')}<circle cx="50" cy="50" r="3.5" fill="#1d2b53"/></svg>`;
  }
  const coklu = (tip, l) => l.map(x => [tip, x]);

  O.oyunEkle({
    id: 'saat', ad: 'Saat Kulesi', ders: 'matematik', simge: '🕰️',
    ozet: 'Akrep ile yelkovanı doğru yere getir.',
    birimler: [
      { id: 's2', sinif: 2, ad: 'Tam, yarım ve çeyrek saat', adim: 15, hikaye: 'Kasabanın saati şaşırdı. Kuleye çıkan herkes bir kez çeviriyor.',
        kazanim: 'MAT.2.1.9 Zaman ölçü birimlerini okuyabilme ve yazabilme: tam, yarım ve çeyrek saat',
        kisiler: [...coklu('ileri', [15, 30, 60, 120]), ...coklu('geri', [15, 30, 60]), ['basa', ''], ['basa', ''], ['bucuk', ''], ['bucuk', '']] },
      { id: 's3', sinif: 3, ad: 'Saat ve dakika', adim: 5, hikaye: 'Tren kaçta kalkıyor? Kuledeki saat beşer beşer oynuyor.',
        kazanim: 'MAT.3.1.12 Analog ve dijital saatlerde zamanı okuyabilme ve yazabilme',
        kisiler: [...coklu('ileri', [5, 10, 20, 25, 40, 45, 60]), ...coklu('geri', [5, 10, 15, 20, 35, 60]), ['basa', ''], ['basa', ''], ['bucuk', ''], ['bucuk', ''], ['gecikmis', ''], ['gecikmis', '']] },
    ],
    tipler,
    basla: (birim, R) => R.arasi(0, GUN / birim.adim - 1) * birim.adim,
    havuz: birim => birim.kisiler,
    benzer: (d, birim, R) => kay(d, R.sec([-60, -30, -15, 15, 30, 60, -birim.adim, birim.adim])),
    anahtar: String, oku: d => `Saat ${saat(d)}`,
    // Destekli bölümlerde rakamla da yazar; sonrakilerde çocuk saati kendisi okur.
    ciz: (d, { onceki, destek } = {}) => `<span class="saatli ${onceki !== undefined && onceki !== d ? 'deg' : ''}">${yuz(d)}${destek ? `<b>${saat(d)}</b>` : ''}</span>`,
  });
})(globalThis.Okul);
