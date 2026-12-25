// Şekil Atölyesi: üçgen, kare, dikdörtgen, çember. Durum şekil dizisidir: [{ s: 'kare', r: 'mavi' }]
(function (O) {
  const RENK = { kırmızı: '#e5483d', mavi: '#2f7de1', sarı: '#f7bd1c', yeşil: '#2f9e5b' };
  const SEKIL = {
    üçgen: '<path d="M20 5 37 35H3z"/>', kare: '<path d="M6 6h28v28H6z"/>', dikdörtgen: '<path d="M2 11h36v18H2z"/>', çember: '<circle cx="20" cy="20" r="14" fill="none" stroke-width="5"/>',
  };
  const cokul = { üçgen: 'Üçgenleri', kare: 'Kareleri', dikdörtgen: 'Dikdörtgenleri', çember: 'Çemberleri' };
  const KOSE = { üçgen: 3, kare: 4, dikdörtgen: 4, çember: 0 };
  const yon = { kırmızı: 'kırmızıya', mavi: 'maviye', sarı: 'sarıya', yeşil: 'yeşile' };
  const svg = ({ s, r }, ek = '') => `<svg class="sekil ${ek}" viewBox="0 0 40 40" fill="${RENK[r]}" stroke="${RENK[r]}" stroke-width="2" stroke-linejoin="round">${SEKIL[s]}</svg>`;
  const yaz = d => d.map(x => `${x.r} ${x.s}`).join(', ');
  const kucuk = s => svg({ s, r: 'mavi' }, 'mini').replaceAll(RENK.mavi, 'currentColor');
  const nokta = r => `<span class="boya" style="background:${RENK[r]}"></span>`;
  const { kutu } = O;
  const cok = 'Masada yer kalmadı!', son = 'Tek şekil kaldı, kaldıramam!';

  const tipler = {
    ilkBoya: { kim: ['Ada'], rozet: r => `1. ${nokta(r)}`, resim: r => kutu('degis', nokta(r)) + kutu('bos'), kural: r => `İlk şekli ${yon[r]} boyar`, uygula: (d, r) => d.map((x, i) => (i ? x : { ...x, r })) },
    sonBoya: { kim: ['Efe'], rozet: r => `son ${nokta(r)}`, resim: r => kutu('bos') + kutu('degis', nokta(r)), kural: r => `Son şekli ${yon[r]} boyar`, uygula: (d, r) => d.map((x, i) => (i === d.length - 1 ? { ...x, r } : x)) },
    turBoya: { kim: ['Defne', 'Arda'], rozet: ([s, r]) => `${kucuk(s)} ${nokta(r)}`, resim: ([s, r]) => `${kucuk(s)}➜${svg({ s, r }, 'mini')}`, kural: ([s, r]) => `${cokul[s]} ${yon[r]} boyar`, uygula: (d, [s, r]) => d.map(x => (x.s === s ? { ...x, r } : x)) },
    donustur: { kim: ['Mert', 'Ece'], rozet: ([a, b]) => `${kucuk(a)}→${kucuk(b)}`, resim: ([a, b]) => `${kucuk(a)}➜${kucuk(b)}`, kural: ([a, b]) => `${cokul[a]} ${b} yapar`, uygula: (d, [a, b]) => d.map(x => (x.s === a ? { ...x, s: b } : x)) },
    basaKoy: { kim: ['Lale'], rozet: ([s, r]) => `${svg({ s, r }, 'mini')}…`, resim: ([s, r]) => kutu('yeni', svg({ s, r }, 'mini')) + kutu('bos'), kural: ([s, r]) => `Başa ${r} ${s} koyar`, uygula: (d, [s, r]) => (d.length > 5 ? O.hata(cok) : [{ s, r }, ...d]) },
    sonaKoy: { kim: ['Can'], rozet: ([s, r]) => `…${svg({ s, r }, 'mini')}`, resim: ([s, r]) => kutu('bos') + kutu('yeni', svg({ s, r }, 'mini')), kural: ([s, r]) => `Sona ${r} ${s} koyar`, uygula: (d, [s, r]) => (d.length > 5 ? O.hata(cok) : [...d, { s, r }]) },
    ilkAt: { kim: ['Umut'], rozet: () => '✂️ ilk', resim: () => kutu('sil') + kutu('bos'), kural: () => 'İlk şekli kaldırır', uygula: d => (d.length < 2 ? O.hata(son) : d.slice(1)) },
    dizTers: { kim: ['Toprak'], rozet: () => '⇄', kural: () => 'Sırayı tersine çevirir', uygula: d => d.slice().reverse() },
    koseBoya: { kim: ['Selin'], rozet: ([k, r]) => `${k} köşe ${nokta(r)}`, kural: ([k, r]) => `${k ? `${k} köşesi olanları` : 'Köşesi olmayanları'} ${yon[r]} boyar`, uygula: (d, [k, r]) => d.map(x => (KOSE[x.s] === k ? { ...x, r } : x)) },
    koseAt: { kim: ['Kaan'], rozet: () => '0 köşe ✂️', kural: () => 'Köşesi olmayanları kaldırır', uygula: d => { const y = d.filter(x => KOSE[x.s]); return y.length ? y : O.hata(son); } },
  };

  O.oyunEkle({
    id: 'sekil', ad: 'Şekil Atölyesi', ders: 'matematik', simge: '🔺',
    ozet: 'Şekilleri boya, dönüştür, sıraya diz.',
    birimler: [
      { id: 's1', sinif: 1, ad: 'Şekilleri tanı', boy: [2, 2], okumasiz: true, hikaye: 'Atölyede boya kokusu var. Üçgenler, kareler, çemberler sırada bekliyor.',
        kazanim: 'MAT.1.3.5 Biçimsel özelliklerine göre geometrik şekilleri sınıflandırabilme' },
      { id: 's2', sinif: 2, ad: 'Köşe ve kenar sayısı', boy: [3, 4], kose: true, hikaye: 'Bugün şekillere adıyla değil, köşe sayısıyla sesleniyoruz.',
        kazanim: 'MAT.2.3 Nesnelerin Geometrisi: üçgen, kare, dikdörtgen ve çember arasında ilişki kurma' },
    ],
    tipler,
    basla: (birim, R) => Array.from({ length: R.arasi(...birim.boy) }, () => ({ s: R.sec(Object.keys(SEKIL)), r: R.sec(Object.keys(RENK)) })),
    havuz(birim, d, R) {
      const S = Object.keys(SEKIL), r = () => R.sec(Object.keys(RENK)), [a, b] = R.karistir(S);
      const l = [['ilkBoya', r()], ['sonBoya', r()], ['turBoya', [R.sec(d).s, r()]], ['donustur', [R.sec(d).s, a]], ['basaKoy', [a, r()]], ['sonaKoy', [b, r()]], ['ilkAt', '']];
      if (birim.sinif > 1) l.push(['dizTers', '']);
      return birim.kose ? [['koseBoya', [R.sec([3, 4]), r()]], ['koseBoya', [0, r()]], ['koseAt', ''], ...l] : l;
    },
    ara: (d, birim) => d.length > 1 && d.length < (birim.sinif > 1 ? 6 : 4), hedefUygun: d => d.length > 1,
    benzer(d, birim, R) { const i = R.arasi(0, d.length - 1); return R.sans(0.3) ? d.slice().reverse() : d.map((x, j) => (j !== i ? x : R.sans(0.5) ? { ...x, r: R.sec(Object.keys(RENK)) } : { ...x, s: R.sec(Object.keys(SEKIL)) })); },
    anahtar: yaz, oku: yaz,
    ciz: (d, { onceki } = {}) => `<span class="sekiller" role="img" aria-label="${yaz(d)}">${d.map((x, i) => svg(x, onceki && yaz([onceki[i] || { s: '', r: '' }]) !== yaz([x]) ? 'deg' : '')).join('')}</span>`,
  });
})(globalThis.Okul);
