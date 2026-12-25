// Bütün bölümlerin kurulabildiğini, çözülebildiğini ve uygunsuz bir kelime çıkarmadığını denetler.
// Kullanım: node araclar/kontrol.cjs [oyun kimliği...] [--goster]
const { existsSync, readFileSync } = require('node:fs');
const { join } = require('node:path');
const www = join(__dirname, '..', 'www');
// Yüklenecek dosyalar sayfadakiyle aynı sırada ve aynı listeden gelsin.
const dosyalar = [...readFileSync(join(www, 'index.html'), 'utf8').matchAll(/<script src="(js\/(?:motor|sozluk|oyunlar\/[\w-]+)\.js)"/g)].map(m => m[1]);
dosyalar.forEach(d => require(join(www, d)));

const O = globalThis.Okul, secilen = process.argv.slice(2).filter(x => !x.startsWith('-')), goster = process.argv.includes('--goster');
const oyunlar = secilen.length ? secilen.map(id => O.oyun(id) ?? (() => { throw new Error(`Oyun yok: ${id}`); })()) : O.oyunlar;
const hatalar = [];
let sayi = 0;

function denetle(b, ad) {
  const { oyun } = b, bekle = (kosul, mesaj) => { if (!kosul) hatalar.push(`${ad}: ${mesaj}`); };
  sayi++;
  const adimlar = O.fisilda(oyun, b.bas, b.cozum.map(i => b.kisiler[i]));
  bekle(O.ayni(oyun, adimlar.at(-1), b.hedef), 'yazılı çözüm hedefe ulaşmıyor');
  bekle(!O.ayni(oyun, b.bas, b.hedef), 'başlangıç zaten hedef');
  adimlar.slice(1).forEach((a, i) => bekle(!O.ayni(oyun, a, adimlar[i]), `${i + 1}. kişi bir şey değiştirmiyor`));
  bekle(new Set(b.kisiler.map(k => `${k.kim}`)).size === b.kisiler.length, 'aynı ad iki kişide');
  bekle(b.kisiler.every(k => k.kim), 'adsız kişi');
  bekle(b.sabit.every((x, s) => x === null || x === b.cozum[s]), 'belli yer çözümle uyuşmuyor');
  if (b.birim.sinif === 1) {
    // Okuma bilmeyen çocuk için: kısa diziliş, adım adım görünen laf, resimli kural.
    bekle(b.yer <= 3 && b.tur !== 'ters' && b.destek, '1. sınıf için zor');
    for (const k of b.kisiler) bekle(oyun.tipler[k.tip].resim && !/undefined|NaN|null/.test(O.resim(oyun, k)), `resimsiz kural: ${k.tip}`);
    for (const a of adimlar) bekle(!/undefined|NaN|null/.test(oyun.ciz(a, { onceki: b.bas, resimli: true })), 'resimli çizimde boş değer');
    if (b.gun) bekle(b.birim.okumasiz, 'günün fısıltısı okuma istiyor');
  }
  const z = O.coz(b);
  bekle(!z.yasak, 'uygunsuz kelime çıkabiliyor');
  if (b.tur === 'ters') {
    const tutan = b.secenekler.filter(x => O.ayni(oyun, O.fisilda(oyun, x, b.cozum.map(i => b.kisiler[i])).at(-1), b.hedef));
    bekle(b.secenekler.length === 4 && tutan.length === 1, 'seçeneklerin tam biri doğru olmalı');
  } else {
    bekle(z.cozumler.length > 0, 'çözüm yok');
    bekle(z.cozumler.length < z.toplam, 'her diziliş doğru, düşünecek bir şey yok');
    // İpucu, boş sıradan başlayıp her seferinde bir kişi yerleştirerek mutlaka çözüme götürmeli.
    const sira = b.sabit.slice();
    for (let i = 0, ip; i < b.yer && (ip = O.ipucu(b, sira)); i++) sira[ip.yer] = ip.kisi;
    bekle(O.ayni(oyun, O.fisilda(oyun, b.bas, sira.map(i => b.kisiler[i])).at(-1), b.hedef), 'ipuçları çözüme götürmüyor');
  }
  for (const a of [...adimlar, ...(b.secenekler || [])]) bekle(!/undefined|NaN|null/.test(oyun.ciz(a, { onceki: b.bas, destek: true }) + ['bas', 'hedef'].map(kart => oyun.ciz(a, { kart })).join('') + oyun.oku(a)), 'çizimde boş değer');
  for (const k of b.kisiler) bekle(!/undefined|NaN|null/.test(O.kural(oyun, k) + O.rozet(oyun, k)), 'kuralda boş değer');
  if (goster) {
    const oran = b.tur === 'ters' ? '' : ` (${z.cozumler.length}/${z.toplam})`;
    console.log(`  ${ad} ${b.tur}${oran}  ${oyun.oku(b.bas)}${b.cozum.map((i, s) => ` →[${O.kural(oyun, b.kisiler[i])}] ${oyun.oku(adimlar[s + 1])}`).join('')}${b.kisiler.length > b.yer ? `  | fazla: ${b.kisiler.filter((_, i) => !b.cozum.includes(i)).map(k => O.kural(oyun, k)).join('; ')}` : ''}`);
  }
}

for (const oyun of oyunlar) for (const birim of oyun.birimler) {
  const bas = Date.now(), liste = O.bolumler(oyun, birim);
  if (goster) console.log(`\n${oyun.ad} · ${birim.sinif}. sınıf · ${birim.ad}`);
  liste.forEach((b, i) => { const ad = O.bolumId(oyun, birim, i); if (b) denetle(b, ad); else hatalar.push(`${ad}: kurulamadı`); });
  const uretim = Date.now() - bas;
  for (let i = 0; i < 12; i++) denetle(O.alistirma(oyun, birim, `deneme ${i}`), `${oyun.id}-${birim.id} alıştırma ${i}`);
  console.log(`${oyun.id}-${birim.id}: ${liste.filter(Boolean).length}/${liste.length} bölüm, ${uretim} ms`);
}
if (!secilen.length) {
  const t = new Date(2026, 8, 1, 12);
  for (let g = 0; g < 60; g++, t.setDate(t.getDate() + 5)) for (const s of [1, 2, 3, 4]) denetle(O.gunluk(O.gunKodu(t), s), `gün ${O.gunKodu(t)} ${s}. sınıf`);
}
// Sayfanın yüklediği her dosya var mı, internetsiz listesinde de geçiyor mu?
if (!secilen.length) {
  const sayfa = readFileSync(join(www, 'index.html'), 'utf8'), sw = readFileSync(join(www, 'sw.js'), 'utf8');
  const liste = new Function(`${sw.slice(sw.indexOf('const DOSYALAR'), sw.indexOf('self.'))}; return DOSYALAR;`)();
  const istenen = [...sayfa.matchAll(/(?:src|href)="([^":]+)"/g)].map(m => m[1]);
  for (const f of new Set([...istenen, ...liste])) if (f !== './' && !existsSync(join(www, f))) hatalar.push(`dosya yok: ${f}`);
  for (const f of istenen) if (!liste.includes(f)) hatalar.push(`sw.js listesinde yok: ${f}`);
}
console.log(`${sayi} bulmaca denetlendi, ${hatalar.length} hata.`);
if (hatalar.length) { console.error(hatalar.slice(0, 40).join('\n')); process.exit(1); }
