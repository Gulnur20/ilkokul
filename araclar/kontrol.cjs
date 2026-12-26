// Bütün soruları üretir ve denetler: tek doğru cevap var mı, seçenekler farklı mı, işlemler doğru mu, okunuş temiz mi,
// her resmin çizimi ve her cümlenin ses kaydı var mı, programdaki hangi çıktının konusu yok?
// Kullanım: node araclar/kontrol.cjs [konu kimliğinin başı...] [--goster] [--kapsam]
const { existsSync, readFileSync, readdirSync } = require('node:fs');
const { join } = require('node:path');
const www = join(__dirname, '..', 'www');
// Yüklenecek dosyalar sayfadakiyle aynı sırada ve aynı listeden gelsin.
const dosyalar = [...readFileSync(join(www, 'index.html'), 'utf8').matchAll(/<script src="(js\/(?!arayuz|ses|yuzler)[\w\-/]+\.js)"/g)].map(m => m[1]);
dosyalar.forEach(d => require(join(www, d)));

const O = globalThis.Okul, secilen = process.argv.slice(2).filter(x => !x.startsWith('-')), goster = process.argv.includes('--goster');
const konular = secilen.length ? O.konular.filter(k => secilen.some(s => k.id.startsWith(s))) : O.konular;
const hatalar = [], sayac = {};
const duz = h => String(h).replace(/<svg[\s\S]*?<\/svg>/g, '▢').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const BOS = /undefined|NaN|null|\[object/;

// "12 + 5 = □" biçimindeki her soruyu ve açıklamalardaki her eşitliği bağımsız hesaplar.
const hesapla = s => { const y = s.replace(/\u00a0/g, '').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-'); return /^[\d\s+*/().-]+$/.test(y) && /\d/.test(y) ? Function(`return (${y})`)() : null; };
function esitlikler(metin, bekle, cevap) {
  for (const m of metin.replace(/\{[^}]*\}/g, 'K').matchAll(/(?:[\d\u00a0□(][\d\u00a0□]*\)?|\()(?: ?(?:[+−×÷=]) ?[(\d\u00a0□]+\)?)+/g)) {
    if (!m[0].includes('=')) continue;
    const parca = m[0].replace(/□/g, cevap ?? '□').split('=').map(x => hesapla(x.trim()));
    if (parca.every(x => x !== null)) bekle(parca.every(x => Math.abs(x - parca[0]) < 1e-9), `yanlış eşitlik: ${m[0]} (cevap ${cevap})`);
  }
}

function denetle(q, ad) {
  const bekle = (kosul, mesaj) => { if (!kosul) hatalar.push(`${ad}: ${mesaj} · ${q.soru}`); };
  sayac[q.tur] = (sayac[q.tur] || 0) + 1;
  bekle(O.TURLER.includes(q.tur), 'tür yok');
  bekle(typeof q.soru === 'string' && q.soru.length > 3 && !BOS.test(q.soru), 'soru yazısı bozuk');
  const yazilar = [q.soru, q.soz ?? '', q.acikla ?? '', q.ipucu ?? '', q.gorsel ?? ''];
  if (q.tur === 'sec') {
    const a = q.secenekler.map(O.anahtar), h = q.secenekler.map(O.deger);
    bekle(q.yer >= 0, 'doğru cevap seçeneklerde yok');
    bekle(a.length >= 2 && a.length <= 4, `${a.length} seçenek`);
    bekle(new Set(a).size === a.length && new Set(h).size === h.length, `aynı görünen iki seçenek: ${a.join(' / ')}`);
    bekle(!q.secenekler.some(x => typeof x === 'number' && (x < 0 || !Number.isInteger(x))), `olmayacak sayı: ${a.join(' / ')}`);
    bekle(q.acikla, 'açıklama yok');
    yazilar.push(...h, ...a);
    const say = typeof q.dogru === 'number' ? q.dogru : /^[\d\u00a0]+$/.test(q.dogru) ? Number(q.dogru.replace(/\u00a0/g, '')) : null;
    esitlikler(q.soru, bekle, say);
    // Seçenekler eşitlikse yalnızca biri doğru olmalı
    const es = q.secenekler.filter(x => typeof x === 'string' && /^[\d\u00a0 +−×÷=]+$/.test(x) && x.includes('='));
    if (es.length === a.length && /doğru|ailesin/i.test(q.soru)) { const d = es.filter(x => { const p = x.split('=').map(y => hesapla(y.trim())); return Math.abs(p[0] - p[1]) < 1e-9; }); bekle(d.length === (/yanlış/i.test(q.soru) ? a.length - 1 : 1), `${d.length} doğru eşitlik: ${es.join(' / ')}`); }
  } else if (q.tur === 'esle') {
    bekle(q.ciftler.length >= 2 && q.ciftler.length <= 5, `${q.ciftler.length} çift`);
    for (const i of [0, 1]) { const a = q.ciftler.map(c => O.deger(c[i])); bekle(new Set(a).size === a.length, `aynı iki taş: ${a.map(duz).join(' / ')}`); yazilar.push(...a); }
    for (const [a, b] of q.ciftler) if (typeof b === 'number' && typeof a === 'string') { const s = hesapla(a); if (s !== null) bekle(Math.abs(s - b) < 1e-9, `yanlış çift: ${a} = ${b}`); }
  } else if (q.tur === 'sirala') {
    bekle(q.dizi.length >= 3 && q.dizi.length <= 9, `${q.dizi.length} taş`);
    yazilar.push(...q.dizi.map(O.deger));
    const sayilar = q.dizi.every(x => typeof x === 'number') ? q.dizi : null;
    if (sayilar && /küçükten|Küçük sayıdan/.test(q.soru)) bekle(sayilar.every((x, i) => !i || x > sayilar[i - 1]), `sıra yanlış: ${sayilar}`);
    if (sayilar && /büyükten/i.test(q.soru)) bekle(sayilar.every((x, i) => !i || x < sayilar[i - 1]), `sıra yanlış: ${sayilar}`);
  } else if (q.tur === 'yaz') {
    bekle(Number.isInteger(q.cevap) && q.cevap >= 0 && q.cevap < 1e6, `cevap yazılamaz: ${q.cevap}`);
    esitlikler(q.soru, bekle, q.cevap);
    bekle(q.acikla, 'açıklama yok');
  } else {
    bekle(q.kutular.length >= 2 && q.kutular.length <= 4, 'kutu sayısı');
    bekle(q.ogeler.length >= 3 && q.ogeler.length <= 8 && q.ogeler.every(([, i]) => i >= 0 && i < q.kutular.length), 'öge kutusu yanlış');
    bekle(new Set(q.ogeler.map(o => o[1])).size >= 2, 'bütün ögeler aynı kutuda');
    yazilar.push(...q.ogeler.map(o => O.deger(o[0])), ...q.kutular);
  }
  if (q.acikla) esitlikler(q.acikla, bekle);
  yazilar.forEach(y => bekle(!BOS.test(y), `boş değer: ${duz(y).slice(0, 80)}`));
  // Akrabalık sözü addan sonra küçük yazılır: Ayşe teyze (TDK). Mektuptaki “Sevgili Teyzeciğim” bunun dışındadır.
  yazilar.forEach(y => bekle(!/\p{Lu}\p{Ll}+ (Teyze|Amca|Dayı|Hala|Abla|Ağabey|Dede|Nine)(?!\p{L})/u.test(duz(y)), `yazım: ${duz(y).slice(0, 80)}`));
  // Okunuşta sesin yanlış okuyacağı işaret kalmasın.
  for (const y of [q.soz ?? q.soru, q.aciklaSoz ?? q.acikla ?? '']) { const k = O.konus(y); bekle(!/[\d+×÷=<>*_{}/−□▢]|[.,!?]{2}/.test(k), `okunuş bozuk: ${k}`); }
  if (goster) console.log(`   ${q.tur.padEnd(6)} ${q.soru}  ⇒ ${q.tur === 'sec' ? `${duz(O.deger(q.dogru)) || O.anahtar(q.dogru)}  ✗ ${q.secenekler.filter((_, i) => i !== q.yer).map(x => (typeof x === 'object' ? x.o : O.anahtar(x))).join(' / ')}` : q.tur === 'yaz' ? q.cevap : q.tur === 'esle' ? q.ciftler.map(c => c.map(x => (typeof x === 'object' ? x.o : x)).join('=')).join('; ') : q.tur === 'sirala' ? q.dizi.map(x => (typeof x === 'object' ? x.o : x)).join(' | ') : q.ogeler.map(([x, i]) => `${typeof x === 'object' ? x.o : x}→${q.kutular[i]}`).join('; ')}${q.acikla ? `   (${q.acikla})` : ''}`);
}

const kimlik = new Set();
let bolum = 0, tekrar = 0;
for (const k of konular) {
  const sorun = m => hatalar.push(`${k.id}: ${m}`);
  if (kimlik.has(k.id)) sorun('aynı kimlik iki konuda');
  kimlik.add(k.id);
  if (!k.ad || !k.simge || !k.hatirla || !k.tema || !k.kod?.length) sorun('eksik bilgi');
  for (const kod of k.kod ?? []) if (!O.PROGRAM[kod]) sorun(`programda olmayan kod: ${kod}`); else if (kod.split('.')[kod[0] === 'M' ? 1 : 2] !== String(k.sinif)) sorun(`başka sınıfın kodu: ${kod}`);
  const imzalar = [];
  if (goster) console.log(`\n${k.sinif}. sınıf · ${k.ad} (${k.id})`);
  for (let i = 0; i < O.bolumSayisi(k); i++) {
    const l = O.bolum(k, i);
    bolum++;
    if (k.metinler ? l.length < 3 : l.length < O.SORU_SAYISI) sorun(`${i + 1}. bölümde ${l.length} soru var`);
    const im = l.map(O.soruImza);
    if (new Set(im).size < im.length) sorun(`${i + 1}. bölümde aynı soru iki kez`);
    imzalar.push(...im);
    if (goster) console.log(`  Bölüm ${i + 1}`);
    l.forEach((q, j) => denetle(q, `${O.bolumId(k, i)}/${j + 1}`));
  }
  tekrar += imzalar.length - new Set(imzalar).size;
  if (goster && imzalar.length > new Set(imzalar).size) console.log(`  ! ${imzalar.length - new Set(imzalar).size} soru başka bölümde tekrar ediyor`);
  if (k.sorular) for (let z = 0; z < 3; z++) O.karisik([k], `deneme ${z}`, 40, z).forEach((q, j) => denetleSessiz(q, `${k.id} alıştırma ${z}/${j}`));
}
function denetleSessiz(q, ad) { const y = console.log; if (goster) console.log = () => {}; try { denetle(q, ad); } finally { console.log = y; } }

if (!secilen.length) {
  const t = new Date(2026, 8, 1, 12);
  for (let i = 0; i < 40; i++, t.setDate(t.getDate() + 7)) for (const s of [1, 2, 3, 4]) { const l = O.gunluk(O.gunKodu(t), s); if (l.length !== 5) hatalar.push(`gün ${O.gunKodu(t)} ${s}. sınıf: ${l.length} soru`); l.forEach(q => denetleSessiz(q, `gün ${O.gunKodu(t)}`)); }
  // Sayfanın yüklediği her dosya var mı, internetsiz listesinde de geçiyor mu?
  const sayfa = readFileSync(join(www, 'index.html'), 'utf8'), sw = readFileSync(join(www, 'sw.js'), 'utf8');
  const liste = new Function(`${sw.slice(sw.indexOf('const DOSYALAR'), sw.indexOf('self.'))}; return DOSYALAR;`)();
  const istenen = [...sayfa.matchAll(/(?:src|href)="([^":]+)"/g)].map(m => m[1]);
  for (const f of new Set([...istenen, ...liste])) if (f !== './' && !existsSync(join(www, f))) hatalar.push(`dosya yok: ${f}`);
  for (const f of istenen) if (!liste.includes(f)) hatalar.push(`sw.js listesinde yok: ${f}`);
  // Sayfada geçen her emojinin çizimi olmalı.
  for (const d of [...dosyalar.filter(x => !x.includes('resimler')), 'js/arayuz.js']) for (const e of new Set(readFileSync(join(www, d), 'utf8').match(/\p{Extended_Pictographic}\uFE0F?(?:\u200D\p{Extended_Pictographic}\uFE0F?)*/gu) ?? [])) if (!'↔↩'.includes(e) && !O.CIZIMLER[e]) hatalar.push(`çizimi yok: ${e} (${d}); araclar/resimler.mjs çalıştırılmalı`);
  // Listedeki her kaydın dosyası olmalı. Kaydı olmayan cümleyi cihaz okur; bu yüzden hata değil, uyarıdır.
  require(join(www, 'js/sesler.js'));
  const kayitlar = new Set(readdirSync(join(www, 'ses')).flatMap(d => readdirSync(join(www, 'ses', d)).map(x => x.replace('.mp3', '')))), cumleler = [...require('./sozler.cjs')(O).keys()], kayitsiz = cumleler.filter(c => !O.sesler.has(O.sesKodu(c)));
  for (const kod of O.sesler) if (!kayitlar.has(kod)) hatalar.push(`ses kaydı yok: ${kod}`);
  console.log(`Ses: ${cumleler.length} cümlenin ${kayitsiz.length ? `${kayitsiz.length} tanesinin kaydı yok; araclar/seslendir.mjs çalıştırılmalı. Örnek: ${kayitsiz.slice(0, 3).join(' ')}` : 'hepsinin kaydı var.'}`);
  // Programdaki her çıktının konusu ya da kapsam dışı kalma nedeni olmalı.
  const islenen = new Set(O.konular.flatMap(k => k.kod));
  for (const kod of Object.keys(O.PROGRAM)) if (islenen.has(kod) === kod in O.KAPSAM_DISI) hatalar.push(`${kod}: ${islenen.has(kod) ? 'hem konusu var hem kapsam dışı' : 'konusu yok'} · ${O.PROGRAM[kod]}`);
  for (const s of [1, 2, 3, 4]) console.log(`${s}. sınıf: ${O.DERSLER.map(d => `${d.ad(s)} ${O.konulari(s, d.id).length} konu`).join(', ')}`);
  const say = o => ['MAT', 'T.'].map(b => Object.keys(o).filter(x => x.startsWith(b)).length);
  const [m, t2] = say(O.PROGRAM), [md, td] = say(O.KAPSAM_DISI);
  console.log(`Program: matematikte ${m} çıktının ${m - md} tanesi, Türkçede ${t2} çıktının ${t2 - td} tanesi işleniyor.`);
}
console.log(`${konular.length} konu, ${bolum} bölüm, ${Object.entries(sayac).map(([a, b]) => `${b} ${a}`).join(', ')}; ${tekrar} soru başka bölümde tekrar ediyor; ${hatalar.length} hata.`);
if (hatalar.length) { console.error(hatalar.slice(0, 40).join('\n')); process.exit(1); }
