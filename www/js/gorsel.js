// Sorulardaki resimler: sayma nesneleri, onluk taban blokları, saat, para, kesir, şekil, cisim, tablo ve grafikler.
// Hepsi HTML/SVG metni döndürür; renkler stil.css'teki değişkenlerden gelir.
(function (O) {
  const g = O.g = {};
  const M = 'var(--murekkep)', R = 'var(--renk)', A = 'var(--acik)', S = 'var(--gunes)';
  const svg = (w, h, ic, sinif = '', ek = '') => `<svg class="${sinif}" viewBox="0 0 ${w} ${h}" aria-hidden="true" ${ek}>${ic}</svg>`;
  const cizgi = (x1, y1, x2, y2, k = 2, r = M, ek = '') => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${r}" stroke-width="${k}" stroke-linecap="round" fill="none" ${ek}/>`;
  const yazi = (x, y, s, b = 14, ek = '') => `<text x="${x}" y="${y}" font-size="${b}" font-weight="700" text-anchor="middle" fill="${M}" ${ek}>${s}</text>`;
  const cok = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  g.cok = cok;

  // ---------- Sayma ----------
  // Beşerli sıralar: çocuk parça parça sayabilsin.
  g.nesne = (e, n, sira = 5) => `<span class="nesneler ${n > 10 ? 'kucuk' : ''}" style="--n:${Math.min(n, sira)}">${cok(n, () => `<i>${e}</i>`)}</span>`;
  g.gruplar = (e, sayilar) => `<span class="gruplar">${sayilar.map(n => `<span class="grup">${g.nesne(e, n, n > 6 ? 5 : 3)}</span>`).join('')}</span>`;
  g.sirali = (dizi, no) => `<span class="sirali">${dizi.map((e, i) => `<i>${e}${no ? `<small>${i + 1}</small>` : ''}</i>`).join('')}</span>`;
  // Düzensiz yığın: tahmin soruları için
  g.yigin = (e, n, Z) => { const s = Math.ceil(Math.sqrt(n * 1.7)); return `<span class="yigin" style="--n:${s}">${cok(n, () => `<i style="transform:translate(${Z.arasi(-3, 3)}px,${Z.arasi(-3, 3)}px) rotate(${Z.arasi(-20, 20)}deg)">${e}</i>`)}</span>`; };
  // Onluk taban blokları
  g.blok = function (n) {
    const y = Math.floor(n / 100), o = Math.floor(n / 10) % 10, b = n % 10;
    let x = 2, ic = '';
    const kare = (kx, ky, a, w, h) => `<rect x="${kx}" y="${ky}" width="${a * w}" height="${a * h}" fill="${A}" stroke="${R}" stroke-width="1.6"/>${cok(w - 1, i => cizgi(kx + a * (i + 1), ky, kx + a * (i + 1), ky + a * h, 0.7, R))}${cok(h - 1, i => cizgi(kx, ky + a * (i + 1), kx + a * w, ky + a * (i + 1), 0.7, R))}`;
    for (let i = 0; i < y; i++) { ic += kare(x + (i % 5) * 54, 4 + Math.floor(i / 5) * 54, 5, 10, 10); }
    if (y) x += Math.min(y, 5) * 54 + 6;
    for (let i = 0; i < o; i++) ic += kare(x + i * 9, 4, 6, 1, 10);
    if (o) x += o * 9 + 8;
    for (let i = 0; i < b; i++) ic += kare(x + Math.floor(i / 5) * 10, 4 + (i % 5) * 10, 7, 1, 1);
    if (b) x += Math.ceil(b / 5) * 10;
    return svg(x + 2, y > 5 ? 114 : 68, ic, 'blok', `style="width:min(100%,${Math.round((x + 2) * 1.35)}px)"`);
  };
  // Sayı doğrusu: isaretler altında yazılır, gizli olan yerine ? konur, ok işaretlenen yeri gösterir
  g.dogru = function (dizi, { gizli = [], ok, kisa } = {}) {
    const a = 300 / (dizi.length - 1 || 1);
    return svg(340, 62, `${cizgi(6, 30, 334, 30, 2.4)}<path d="M328 25l7 5-7 5" fill="none" stroke="${M}" stroke-width="2.4"/>${dizi.map((n, i) => { const x = 18 + a * i, yaz = !kisa || i % kisa === 0; return `${cizgi(x, yaz ? 23 : 26, x, yaz ? 37 : 34)}${yaz ? yazi(x, 54, gizli.includes(n) ? '?' : O.s(n), dizi.length > 8 && !kisa ? 13 : 15, gizli.includes(n) ? 'style="fill:var(--kotu)"' : '') : ''}${ok === i ? `<path d="M${x} 2v15m-5-6 5 6 5-6" fill="none" stroke="var(--kotu)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` : ''}`; }).join('')}`, 'genis');
  };

  // ---------- Zaman ----------
  g.saat = function (s, d, kucuk) {
    const uc = (aci, r) => [50 + r * Math.sin(aci * Math.PI / 180), 50 - r * Math.cos(aci * Math.PI / 180)].map(x => x.toFixed(1));
    return svg(100, 100, `<circle cx="50" cy="50" r="46" fill="#fff" stroke="${M}" stroke-width="4"/>${cok(60, i => { const [x, y] = uc(i * 6, 43), [a, b] = uc(i * 6, i % 5 ? 41 : 39); return cizgi(x, y, a, b, i % 5 ? 0.7 : 1.6); })}${cok(12, i => { const [x, y] = uc((i + 1) * 30, 31.5); return yazi(x, Number(y) + 4, i + 1, 11); })}${cizgi(50, 50, ...uc((s % 12) * 30 + d / 2, 20), 5, R)}${cizgi(50, 50, ...uc(d * 6, 33), 3)}<circle cx="50" cy="50" r="3.4" fill="${M}"/>`, `saat ${kucuk ? 'kucuk' : ''}`);
  };
  const iki = n => String(n).padStart(2, '0');
  g.dijital = (s, d) => `<span class="dijital">${iki(s)}:${iki(d)}</span>`;
  // 1-7 arası gün sütunlu takvim
  g.takvim = (ad, gunSayisi, ilkGun, isaret) => `<table class="takvim"><caption>${ad}</caption><tr>${['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map(x => `<th>${x}</th>`).join('')}</tr>${cok(Math.ceil((gunSayisi + ilkGun) / 7), h => `<tr>${cok(7, i => { const n = h * 7 + i - ilkGun + 1; return `<td class="${n === isaret ? 'isaret' : ''}">${n > 0 && n <= gunSayisi ? n : ''}</td>`; })}</tr>`)}</table>`;

  // ---------- Para ----------
  // Değerler kuruştur: 25, 50, 100 madenî; 500 ve yukarısı kâğıt para
  g.para = k => (k < 500 ? `<span class="para madeni p${k}"><b>${k < 100 ? k : k / 100}</b><small>${k < 100 ? 'kuruş' : 'TL'}</small></span>` : `<span class="para banknot p${k}"><b>${k / 100}</b><small>TL</small></span>`);
  g.paralar = l => `<span class="paralar">${l.map(g.para).join('')}</span>`;

  // ---------- Kesir ----------
  const dilim = (i, n, r = 46) => { const a = x => [(50 + r * Math.sin(x * 2 * Math.PI / n)).toFixed(1), (50 - r * Math.cos(x * 2 * Math.PI / n)).toFixed(1)]; const [x1, y1] = a(i), [x2, y2] = a(i + 1); return `M50 50L${x1} ${y1}A${r} ${r} 0 ${n === 1 ? 1 : 0} 1 ${x2} ${y2}Z`; };
  g.pasta = (pay, payda) => svg(100, 100, payda === 1 ? `<circle cx="50" cy="50" r="46" fill="${pay ? S : '#fff'}" stroke="${M}" stroke-width="3"/>` : cok(payda, i => `<path d="${dilim(i, payda)}" fill="${i < pay ? S : '#fff'}" stroke="${M}" stroke-width="2.6" stroke-linejoin="round"/>`), 'pasta');
  g.serit = (pay, payda) => svg(204, 38, cok(payda, i => `<rect x="${(2 + i * 200 / payda).toFixed(1)}" y="2" width="${(200 / payda).toFixed(1)}" height="34" fill="${i < pay ? S : '#fff'}" stroke="${M}" stroke-width="2"/>`), 'serit');
  // Eşit olmayan parçalar: birim kesir olmayan örnek
  g.esitsiz = n => svg(204, 38, (() => { const w = Array.from({ length: n }, (_, i) => 1 + (i % 2) * 1.4 + (i ? 0 : 1)), t = w.reduce((a, b) => a + b); let x = 2; return w.map((y, i) => { const q = y * 200 / t, s = `<rect x="${x.toFixed(1)}" y="2" width="${q.toFixed(1)}" height="34" fill="${i ? '#fff' : S}" stroke="${M}" stroke-width="2"/>`; x += q; return s; }).join(''); })(), 'serit');
  g.bilesik = (pay, payda) => `<span class="yanyana">${cok(Math.ceil(pay / payda), i => g.pasta(Math.min(payda, pay - i * payda), payda))}</span>`;

  // ---------- Şekiller ----------
  const cokgen = (n, don = 0, r = 44) => `M${Array.from({ length: n }, (_, i) => { const a = (don + i * 360 / n) * Math.PI / 180; return `${(50 + r * Math.sin(a)).toFixed(1)} ${(50 - r * Math.cos(a)).toFixed(1)}`; }).join('L')}Z`;
  const YOL = {
    üçgen: 'M50 10L92 84H8Z', kare: 'M14 14H86V86H14Z', dikdörtgen: 'M4 26H96V74H4Z', daire: 'M50 6A44 44 0 1 1 49.9 6Z', çember: 'M50 6A44 44 0 1 1 49.9 6Z',
    beşgen: cokgen(5), altıgen: cokgen(6, 30), sekizgen: cokgen(8, 22.5), 'eşkenar üçgen': 'M50 12L94 88H6Z', 'ikizkenar üçgen': 'M50 4L76 94H24Z', 'çeşitkenar üçgen': 'M12 30L96 88H4Z',
    kalp: 'M50 88C0 50 12 12 34 12 44 12 50 22 50 28 50 22 56 12 66 12 88 12 100 50 50 88Z', yıldız: 'M50 6L61 38H95L67 58 78 92 50 71 22 92 33 58 5 38H39Z', yamuk: 'M26 22H74L96 80H4Z', oval: 'M50 24C110 24 110 76 50 76-10 76-10 24 50 24Z', yarım: 'M6 70A44 44 0 0 1 94 70Z', l: 'M22 10H46V66H84V90H22Z', ok: 'M8 38H54V16L94 50 54 84V62H8Z',
  };
  const RENK = { sarı: '#ffd84d', kırmızı: '#e25a4e', mavi: '#5b95d6', yeşil: '#58ad72', turuncu: '#f2994a', mor: '#a279c9' };
  g.RENKLER = Object.keys(RENK);
  g.sekil = (ad, { renk = 'sarı', don = 0, boy = 1 } = {}) => svg(100, 100, `<path d="${YOL[ad]}" fill="${ad === 'çember' ? 'none' : RENK[renk]}" stroke="${ad === 'çember' ? RENK[renk] : M}" stroke-width="${ad === 'çember' ? 9 : 3.5}" stroke-linejoin="round" transform="rotate(${don} 50 50) translate(${50 - 50 * boy} ${50 - 50 * boy}) scale(${boy})"/>`, 'sekil');
  const P = (d, f) => `<path d="${d}" fill="${f}" stroke="${M}" stroke-width="2.6" stroke-linejoin="round"/>`;
  const gizliCizgi = d => `<path d="${d}" fill="none" stroke="${M}" stroke-width="1.6" stroke-dasharray="4 4"/>`;
  const kutu = (w, h, k, gizli) => { const x = 50 - (w + k) / 2, y = 50 + (h + k) / 2; return `${P(`M${x} ${y}V${y - h}H${x + w}V${y}Z`, '#ffe9a0')}${P(`M${x} ${y - h}l${k} ${-k}h${w}l${-k} ${k}Z`, '#fff6d4')}${P(`M${x + w} ${y}l${k} ${-k}v${-h}l${-k} ${k}Z`, '#f3c94a')}${gizli ? gizliCizgi(`M${x} ${y}l${k} ${-k}m0 0v${-h}m0 ${h}h${w}`) : ''}`; };
  const CISIM = {
    küp: z => kutu(52, 52, 24, z), 'kare prizma': z => kutu(34, 64, 18, z), 'dikdörtgen prizma': z => kutu(66, 34, 22, z),
    'üçgen prizma': z => `${P('M8 82L34 26 58 82Z', '#ffe9a0')}${P('M34 26L68 14 94 68 58 82Z', '#f3c94a')}${z ? gizliCizgi('M8 82L44 68M44 68H94M44 68L68 14') : ''}`,
    silindir: z => `${P('M22 22V80A28 11 0 0 0 78 80V22Z', '#f3c94a')}<ellipse cx="50" cy="22" rx="28" ry="11" fill="#fff6d4" stroke="${M}" stroke-width="2.6"/>${z ? '<path d="M22 80A28 11 0 0 1 78 80" fill="none" stroke="var(--murekkep)" stroke-width="1.6" stroke-dasharray="4 4"/>' : ''}`,
    küre: () => `<circle cx="50" cy="50" r="42" fill="#ffe9a0" stroke="${M}" stroke-width="2.6"/><path d="M8 50A42 14 0 0 0 92 50" fill="none" stroke="${M}" stroke-width="1.8"/><path d="M8 50A42 14 0 0 1 92 50" fill="none" stroke="${M}" stroke-width="1.4" stroke-dasharray="4 4"/>`,
  };
  g.CISIMLER = Object.keys(CISIM);
  g.cisim = (ad, gizli) => svg(100, 100, CISIM[ad](gizli), 'sekil');
  // Eş küplerden yapı: her sütunun yüksekliği
  g.yapi = function (sutun) {
    const a = 24, k = 11, h = Math.max(...sutun);
    let ic = '';
    sutun.forEach((n, i) => { for (let j = 0; j < n; j++) { const x = 3 + i * a, y = h * a + k + 3 - j * a; ic += P(`M${x} ${y}V${y - a}H${x + a}V${y}Z`, '#ffe9a0'); if (!(sutun[i + 1] > j)) ic += P(`M${x + a} ${y}l${k} ${-k}v${-a}l${-k} ${k}Z`, '#f3c94a'); if (j === n - 1) ic += P(`M${x} ${y - a}l${k} ${-k}h${a}l${-k} ${k}Z`, '#fff6d4'); } });
    const w = sutun.length * a + k + 6, y = h * a + k + 6;
    return svg(w, y, ic, 'yapi', `style="width:${w * 1.5}px"`);
  };
  // Açınımlar: birim karelere yerleşen dikdörtgenler [x, y, en, boy], üçgen ve daireler
  const ACINIM = {
    küp: [[1, 0, 1, 1], [0, 1, 1, 1], [1, 1, 1, 1], [2, 1, 1, 1], [3, 1, 1, 1], [1, 2, 1, 1]],
    'kare prizma': [[1, 0, 1, 1], [0, 1, 1, 2], [1, 1, 1, 2], [2, 1, 1, 2], [3, 1, 1, 2], [1, 3, 1, 1]],
    'dikdörtgen prizma': [[0.7, 0, 1.6, 0.7], [0, 0.7, 0.7, 1.1], [0.7, 0.7, 1.6, 1.1], [2.3, 0.7, 0.7, 1.1], [3, 0.7, 1.6, 1.1], [0.7, 1.8, 1.6, 0.7]],
  };
  g.acinim = function (ad) {
    const a = 26;
    let ic, w, h;
    if (ACINIM[ad]) { const l = ACINIM[ad]; ic = l.map(([x, y, e, b]) => P(`M${2 + x * a} ${2 + y * a}h${e * a}v${b * a}h${-e * a}Z`, '#ffe9a0')).join(''); w = Math.max(...l.map(k => k[0] + k[2])) * a + 4; h = Math.max(...l.map(k => k[1] + k[3])) * a + 4; }
    else if (ad === 'üçgen prizma') { ic = `${cok(3, i => P(`M${2 + i * a} 26h${a}v44h${-a}Z`, '#ffe9a0'))}${P(`M${2 + a} 26l13 -22 13 22Z`, '#f3c94a')}${P(`M${2 + a} 70l13 22 13 -22Z`, '#f3c94a')}`; w = 3 * a + 4; h = 96; }
    else { ic = `${P('M2 30h84v36H2Z', '#ffe9a0')}<circle cx="44" cy="16" r="13.4" fill="#f3c94a" stroke="${M}" stroke-width="2.6"/><circle cx="44" cy="80" r="13.4" fill="#f3c94a" stroke="${M}" stroke-width="2.6"/>`; w = 88; h = 96; }
    return svg(w, h, ic, 'acinim');
  };
  // Kenar uzunlukları yazılı şekil: noktalar ve her kenarın yazısı
  g.kenarli = function (nokta, yazilar, sinif = '') {
    const mx = nokta.reduce((t, p) => t + p[0], 0) / nokta.length, my = nokta.reduce((t, p) => t + p[1], 0) / nokta.length;
    return svg(220, 150, `${P(`M${nokta.map(p => p.join(' ')).join('L')}Z`, '#fff0b8')}${yazilar.map((y, i) => { if (!y) return ''; const [a, b] = [nokta[i], nokta[(i + 1) % nokta.length]], x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, dx = x - mx, dy = z - my, u = Math.hypot(dx, dy) || 1; return yazi((x + dx / u * 24).toFixed(0), (z + dy / u * 14 + 5).toFixed(0), y, 14); }).join('')}`, `kenarli ${sinif}`);
  };
  g.dortgen = (ustYazi, yanYazi, kare) => (kare ? g.kenarli([[70, 30], [150, 30], [150, 110], [70, 110]], [ustYazi, yanYazi, '', '']) : g.kenarli([[45, 35], [175, 35], [175, 110], [45, 110]], [ustYazi, yanYazi, '', '']));
  g.aci = function (derece, don = 0) {
    const u = (a, r) => [(80 + r * Math.cos(a * Math.PI / 180)).toFixed(1), (80 - r * Math.sin(a * Math.PI / 180)).toFixed(1)], b = u(don, 66), s = u(don + derece, 66), k = u(don, 20), t = u(don + derece, 20);
    const yay = derece === 90 ? (() => { const p = u(don, 16), q = u(don + 90, 16), o = u(don + 45, 16 * Math.SQRT2); return `M${p.join(' ')}L${o.join(' ')}L${q.join(' ')}`; })() : `M${k.join(' ')}A20 20 0 0 0 ${t.join(' ')}`;
    return svg(160, 160, `<path d="M${b.join(' ')}L80 80L${s.join(' ')}" fill="none" stroke="${M}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><path d="${yay}" fill="none" stroke="var(--kotu)" stroke-width="3"/>`, 'aci');
  };
  // Şekil ve üzerinde kesik bir doğru: bu doğru simetri doğrusu mu? yon: d dikey, y yatay, c çapraz
  g.eksenli = (ad, yon, ek) => g.sekil(ad, ek).replace('</svg>', `<path d="${{ d: 'M50 -4V104', y: 'M-4 50H104', c: 'M4 4L96 96', k: 'M30 -4V104' }[yon]}" stroke="var(--kotu)" stroke-width="3.5" stroke-dasharray="7 5" fill="none"/></svg>`).replace('class="sekil"', 'class="sekil eksenli"');

  // ---------- Kareli kâğıt ----------
  // dolu: boyalı kareler "x,y"; eksen: 'd' dikey ya da 'y' yatay simetri doğrusu (ortada)
  g.kareli = function (w, h, dolu, { eksen, renk = '#5b95d6', simge = {}, a = 24, sinif = '' } = {}) {
    const ic = cok(h, y => cok(w, x => `<rect x="${2 + x * a}" y="${2 + y * a}" width="${a}" height="${a}" fill="${dolu.includes(`${x},${y}`) ? renk : '#fff'}" stroke="#9fb0c8" stroke-width="1.2"/>`))
      + (eksen === 'd' ? cizgi(2 + w * a / 2, 0, 2 + w * a / 2, h * a + 4, 3.4, 'var(--kotu)', 'stroke-dasharray="7 5"') : eksen === 'y' ? cizgi(0, 2 + h * a / 2, w * a + 4, 2 + h * a / 2, 3.4, 'var(--kotu)', 'stroke-dasharray="7 5"') : '');
    const ust = Object.entries(simge).map(([k, e]) => { const [x, y] = k.split(','); return `<i style="left:${(Number(x) + 0.5) * 100 / w}%;top:${(Number(y) + 0.5) * 100 / h}%">${e}</i>`; }).join('');
    return `<span class="kareli ${sinif}" style="--w:${w * a + 4}px">${svg(w * a + 4, h * a + 4, ic)}${ust}</span>`;
  };

  // ---------- Ölçme ----------
  // Cetvelin üstünde 0'dan başlayan bir nesne
  g.cetvel = function (uz, son = 10, bas = 0) {
    const a = 300 / son;
    return svg(320, 84, `${P(`M${10 + bas * a} 12h${(uz) * a - 12}l12 8-12 8H${10 + bas * a}Z`, '#f2994a')}<rect x="4" y="34" width="312" height="42" rx="4" fill="#fff0b8" stroke="${M}" stroke-width="2"/>${cok(son * 2 + 1, i => cizgi(10 + i * a / 2, 34, 10 + i * a / 2, i % 2 ? 41 : 47, 1.6))}${cok(son + 1, i => yazi(10 + i * a, 63, i, 13))}`, 'genis');
  };
  g.ataclar = (n, e) => { const a = 26; return svg(n * a + 8, 62, `${P(`M4 14h${n * a - 14}l14 9-14 9H4Z`, '#f2994a')}${cok(n, i => `<path d="M${8 + i * a} 50h${a - 9}a4 4 0 0 0 0-8H${11 + i * a}a2.6 2.6 0 0 0 0 5.4h${a - 13}" fill="none" stroke="${R}" stroke-width="2"/>`)}`, 'genis', `style="width:min(100%,${(n * a + 8) * 1.3}px)"`); };
  // yon: -1 sol ağır, 0 dengede, 1 sağ ağır
  g.terazi = function (yon, sol, sag) {
    const e = yon * 9, kefe = (x, y, s) => `<foreignObject x="${x - 42}" y="${y - 38}" width="84" height="40"><div xmlns="http://www.w3.org/1999/xhtml" class="kefe">${s}</div></foreignObject><path d="M${x - 38} ${y + 3}h76q-8 15-38 15t-38-15Z" fill="${A}" stroke="${M}" stroke-width="2.4"/>`;
    return svg(240, 118, `<path d="M120 36V104M92 108h56" stroke="${M}" stroke-width="5" stroke-linecap="round"/>${cizgi(50, 62 - e, 190, 62 + e, 4)}<circle cx="120" cy="62" r="5" fill="${S}" stroke="${M}" stroke-width="2"/>${kefe(50, 56 - e, sol)}${kefe(190, 56 + e, sag)}`, 'terazi');
  };
  // Ölçekli sürahi
  g.surahi = (litre, son) => svg(90, 120, `${P('M16 8h52v100a6 6 0 0 1-6 6H22a6 6 0 0 1-6-6Z', '#fff')}<rect x="17.5" y="${110 - litre * 92 / son}" width="49" height="${litre * 92 / son + 2}" fill="#8fc4ef"/>${cok(son + 1, i => `${cizgi(16, 110 - i * 92 / son, 28, 110 - i * 92 / son, 1.8)}${i ? yazi(40, 114 - i * 92 / son, i, 12) : ''}`)}<path d="M68 28h14v44H68" fill="none" stroke="${M}" stroke-width="3"/>`, 'surahi');

  // ---------- Veri ----------
  // satirlar: [ad, sayı] ya da iki grup için [ad, sayı, sayı]
  g.tablo = (baslik, satirlar) => `<table class="veri"><tr>${baslik.map(x => `<th>${x}</th>`).join('')}</tr>${satirlar.map(s => `<tr>${s.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table>`;
  g.cetele = n => { const w = Math.floor(n / 5) * 34 + (n % 5) * 7 + 4; return svg(Math.max(w, 6), 26, cok(n, i => { const b = Math.floor(i / 5) * 34, k = i % 5; return k < 4 ? cizgi(4 + b + k * 7, 4, 4 + b + k * 7, 22, 2.4) : cizgi(b + 1, 19, b + 29, 7, 2.4); }), 'cetele', `style="width:${Math.max(w, 6)}px"`); };
  g.nesneGrafik = (baslik, satirlar, e, kat = 1) => `<table class="veri grafik"><caption>${baslik}</caption>${satirlar.map(([ad, n]) => `<tr><th>${ad}</th><td>${cok(n / kat, () => `<i>${e}</i>`)}</td></tr>`).join('')}</table>${kat > 1 ? `<span class="aciklama">Her ${e} ${kat} kişiyi gösterir.</span>` : ''}`;
  g.noktaGrafik = function (satirlar, enCok = Math.max(...satirlar.map(s => s[1]))) {
    const a = 300 / satirlar.length;
    return svg(320, enCok * 17 + 40, `${cizgi(8, enCok * 17 + 12, 312, enCok * 17 + 12, 2.4)}${satirlar.map(([ad, n], i) => `${cok(n, j => `<circle cx="${(10 + a * (i + 0.5)).toFixed(1)}" cy="${enCok * 17 + 1 - j * 17}" r="6.6" fill="${R}"/>`)}${yazi((10 + a * (i + 0.5)).toFixed(1), enCok * 17 + 31, ad, 14)}`).join('')}`, 'genis');
  };
  g.kart = x => `<span class="kartlik">${typeof x === 'number' ? O.s(x) : O.bicim(x)}</span>`;
  g.kartlar = l => `<span class="yanyana">${l.map(g.kart).join('')}</span>`;
  g.islem = s => `<span class="islem">${O.bicim(s)}</span>`;
  // Alt alta işlem
  g.altalta = (a, isaret, b) => `<span class="altalta"><span>${O.s(a)}</span><span><i>${isaret}</i>${O.s(b)}</span></span>`;
  g.resim = e => `<span class="resim">${e}</span>`;
  g.yanyana = l => `<span class="yanyana">${l.join('')}</span>`;
})(globalThis.Okul ??= {});
