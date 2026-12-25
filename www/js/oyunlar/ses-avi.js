// Ses Avı: 1. sınıfta harften önce sesi tanıma. Kelimenin başındaki ve sonundaki ses resimlerle aranır.
// Durum resimlerin dizisidir: ['at', 'balon']
(function (O) {
  const HAM = `ayı:🐻 at:🐴 aslan:🦁 araba:🚗 ağaç:🌳 balon:🎈 bebek:👶 böcek:🐞 köpek:🐶 kuş:🐦 kalem:✏️ kitap:📕 karpuz:🍉 kelebek:🦋 maymun:🐒 mum:🕯️ mısır:🌽 mantar:🍄
    tavuk:🐔 tavşan:🐰 timsah:🐊 saat:⌚ simit:🥯 çilek:🍓 çanta:🎒 çorap:🧦 ekmek:🍞 ev:🏠 eldiven:🧤 güneş:🌞 gül:🌹 gitar:🎸 gözlük:👓 yılan:🐍 yumurta:🥚 davul:🥁 dondurma:🍦 diş:🦷
    fare:🐭 fener:🔦 fok:🦭 havuç:🥕 hediye:🎁 panda:🐼 pasta:🎂 arı:🐝 balık:🐟 kedi:🐱 muz:🍌 top:⚽ süt:🥛 çiçek:🌸 elma:🍎 gemi:🚢 yıldız:⭐ deve:🐫 fil:🐘 horoz:🐓 peynir:🧀 uçak:✈️`;
  const RESIM = Object.fromEntries(HAM.trim().split(/\s+/).map(x => x.split(':')));
  // Sesi hatırlatan örnek kelimeler. Karıştırmasın diye oyundaki resimler arasında geçmezler.
  const BAS = { a: 'arı', b: 'balık', k: 'kedi', m: 'muz', t: 'top', s: 'süt', ç: 'çiçek', e: 'elma', g: 'gemi', y: 'yıldız', d: 'deve', f: 'fil', h: 'horoz', p: 'peynir' };
  const SON = { k: 'balık', t: 'süt', a: 'elma', l: 'fil', n: 'aslan', ş: 'kuş', z: 'muz', ı: 'arı', i: 'kedi', p: 'top', r: 'peynir', e: 'deve' };
  const kelimeler = Object.keys(RESIM), { kutu } = O;
  const ses = { bas: k => k[0], son: k => k.at(-1) };
  const ornek = { bas: BAS, son: SON };
  const adaylar = Object.fromEntries(['bas', 'son'].map(y => [y, kelimeler.filter(k => ornek[y][ses[y](k)] && !Object.values(ornek[y]).includes(k))]));
  const bos = 'Kimse kalmadı!';
  const suz = (d, uyar) => { const y = d.filter(uyar); return y.length ? y : O.hata(bos); };
  const sesResim = (yer, h, son) => `${yer === 'bas' ? kutu('ses', h) + kutu('bos') : kutu('bos') + kutu('ses', h)}${RESIM[ornek[yer][h]]}${son}`;
  const gibi = (yer, h, kal) => `${kal ? 'Yalnız ' : ''}“${kal ? ornek[yer][h] : O.basBuyuk(ornek[yer][h])}” gibi “${h}” sesiyle`;
  const tip = (kim, yer, kal) => ({
    kim, rozet: h => `${yer === 'bas' ? `${h}…` : `…${h}`} ${kal ? '✅' : '👋'}`, resim: h => sesResim(yer, h, kal ? '✅' : '👋'),
    kural: h => `${gibi(yer, h, kal)} ${yer === 'bas' ? 'başlayanları' : 'bitenleri'} ${kal ? 'tutar' : 'gönderir'}`,
    uygula: (d, h) => suz(d, k => (ses[yer](k) === h) === kal),
  });
  const tipler = {
    basGit: tip(['Umut', 'Lale'], 'bas', false), basKal: tip(['Mert'], 'bas', true),
    sonGit: tip(['Elif', 'Can'], 'son', false), sonKal: tip(['Ece'], 'son', true),
    getir: { kim: ['Ada', 'Efe'], rozet: k => `+${RESIM[k]}`, resim: k => kutu('bos') + kutu('yeni', RESIM[k]), kural: k => `Sona ${k} getirir`, uygula: (d, k) => (d.length > 4 ? O.hata('Yer kalmadı!') : [...d, k]) },
  };

  O.oyunEkle({
    id: 'ses', ad: 'Ses Avı', ders: 'okuma', simge: '👂',
    ozet: 'Hangisi “a” sesiyle başlıyor? Dinle ve bul.',
    birimler: [
      { id: 's1', sinif: 1, ad: 'Baştaki ses', yer: 'bas', okumasiz: true, hikaye: 'Adını söyle ve dinle: at, araba, ayı… Hepsi aynı sesle başlıyor!',
        kazanim: 'İlk okuma yazma, sesi hissetme ve tanıma: kelimenin başındaki sesi ayırt etme' },
      { id: 's2', sinif: 1, ad: 'Sondaki ses', yer: 'son', okumasiz: true, hikaye: 'Şimdi kelimenin sonunu dinle: top, kitap, çorap… Son ses ne?',
        kazanim: 'İlk okuma yazma, sesi hissetme ve tanıma: kelimenin sonundaki sesi ayırt etme' },
    ],
    tipler,
    // İçlerinden en az ikisi aynı sesi taşısın ki aranacak bir ses olsun.
    basla({ yer }, R) {
      const ilk = R.sec(adaylar[yer]), es = R.karistir(adaylar[yer].filter(k => k !== ilk && ses[yer](k) === ses[yer](ilk)));
      const baska = R.karistir(adaylar[yer].filter(k => ses[yer](k) !== ses[yer](ilk)));
      return R.karistir([ilk, ...es.slice(0, 1), ...baska.slice(0, 2 - Math.min(es.length, R.arasi(0, 1)))]);
    },
    havuz({ yer }, d, R) {
      const sesler = [...new Set(d.map(ses[yer]))].filter(h => ornek[yer][h]), yeni = R.karistir(adaylar[yer].filter(k => !d.includes(k)));
      return [...sesler.flatMap(h => [[`${yer}Git`, h], [`${yer}Git`, h], [`${yer}Kal`, h]]), ...yeni.filter(k => sesler.includes(ses[yer](k))).slice(0, 1).map(k => ['getir', k]), ['getir', yeni[0]]];
    },
    ara: d => d.length < 5 && new Set(d).size === d.length,
    anahtar: d => d.join(' '), oku: d => d.join(', '),
    ciz: (d, { onceki } = {}) => `<span class="sesler" role="img" aria-label="${d.join(', ')}">${d.map(k => `<b class="${onceki && !onceki.includes(k) ? 'deg' : ''}">${RESIM[k]}<small>${k}</small></b>`).join('')}</span>`,
  });
})(globalThis.Okul);
