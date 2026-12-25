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
let sayi = 0, kisayol = 0;

function denetle(b, ad) {
  const { oyun } = b, bekle = (kosul, mesaj) => { if (!kosul) hatalar.push(`${ad}: ${mesaj}`); };
  sayi++;
  const adimlar = O.fisilda(oyun, b.bas, b.cozum.map(i => b.kisiler[i]));
  bekle(O.ayni(oyun, adimlar.at(-1), b.hedef), 'yazılı çözüm hedefe ulaşmıyor');
  bekle(!O.ayni(oyun, b.bas, b.hedef), 'başlangıç zaten hedef');
  adimlar.slice(1).forEach((a, i) => bekle(!O.ayni(oyun, a, adimlar[i]), `${i + 1}. kişi bir şey değiştirmiyor`));
  bekle(new Set(b.kisiler.map(k => `${k.kim}`)).size === b.kisiler.length, 'aynı ad iki kişide');
  bekle(b.kisiler.every(k => k.kim), 'adsız kişi');
  bekle(b.yer <= 3 && b.kisiler.length <= 5, 'kalabalık bölüm');
  if (b.birim.sinif === 1) {
    // Okuma bilmeyen çocuk için kurallar resimli olmalı.
    for (const k of b.kisiler) bekle(oyun.tipler[k.tip].resim && !/undefined|NaN|null/.test(O.resim(oyun, k)), `resimsiz kural: ${k.tip}`);
    for (const a of adimlar) bekle(!/undefined|NaN|null/.test(oyun.ciz(a, { onceki: b.bas, resimli: true })), 'resimli çizimde boş değer');
    if (b.gun) bekle(b.birim.okumasiz, 'günün sorusu okuma istiyor');
  }
  // İpucu her adımda bir sonraki doğru arkadaşı göstererek hedefe götürmeli.
  const dokunulan = [];
  let durum = b.bas;
  while (dokunulan.length < b.yer && !O.ayni(oyun, durum, b.hedef)) {
    const i = O.siradaki(b, durum, dokunulan);
    if (i === null) break;
    dokunulan.push(i); durum = O.fisilda(oyun, durum, [b.kisiler[i]])[1];
  }
  bekle(O.ayni(oyun, durum, b.hedef), 'ipuçları hedefe götürmüyor');
  if (O.yolBul(b, b.bas, [], b.yer).length < b.yer) kisayol++;
  bekle(b.birim.sinif > 1 || b.yer === 1, '1. sınıfta birden çok dokunuş');
  // Duraklar görünürken her durağa tek bir arkadaş götürmeli.
  if (!b.gizli) b.duraklar.forEach((durak, n) => {
    const uyan = b.kisiler.filter((k, i) => !b.cozum.slice(0, n).includes(i) && O.ayni(oyun, O.fisilda(oyun, adimlar[n], [k])[1], durak));
    bekle(uyan.length === 1, `${n + 1}. durağa ${uyan.length} arkadaş götürüyor`);
  });
  // Hangi sırayla dokunursa dokunsun uygunsuz bir kelime çıkmasın.
  (function gez(x, kullanildi) {
    if (oyun.yasak?.(x)) hatalar.push(`${ad}: uygunsuz kelime çıkabiliyor`);
    if (kullanildi.length < b.yer) b.kisiler.forEach((k, i) => { if (kullanildi.includes(i)) return; const y = O.fisilda(oyun, x, [k])[1]; if (!y.hata) gez(y, [...kullanildi, i]); });
  })(b.bas, []);
  for (const a of adimlar) bekle(!/undefined|NaN|null/.test(oyun.ciz(a, { onceki: b.bas, destek: true }) + ['simdi', 'hedef'].map(kart => oyun.ciz(a, { kart })).join('') + oyun.oku(a)), 'çizimde boş değer');
  for (const k of b.kisiler) bekle(!/undefined|NaN|null/.test(O.kural(oyun, k) + O.rozet(oyun, k)), 'kuralda boş değer');
  if (goster) {
    console.log(`  ${ad} [${b.yer}/${b.kisiler.length}${b.gizli ? ' gizli' : ''}]  ${oyun.oku(b.bas)}${b.cozum.map((i, s) => ` →[${O.kural(oyun, b.kisiler[i])}] ${oyun.oku(adimlar[s + 1])}`).join('')}${b.kisiler.length > b.yer ? `  | fazla: ${b.kisiler.filter((_, i) => !b.cozum.includes(i)).map(k => O.kural(oyun, k)).join('; ')}` : ''}`);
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
// Sayfada geçen her emojinin çizimi olmalı (oklar yazı karakteri olarak kalır).
if (!secilen.length) {
  require(join(www, 'js/resimler.js'));
  for (const d of [...dosyalar, 'js/arayuz.js']) for (const e of readFileSync(join(www, d), 'utf8').match(/\p{Extended_Pictographic}\uFE0F?(?:\u200D\p{Extended_Pictographic}\uFE0F?)*/gu) ?? []) {
    if (!'↔↩'.includes(e) && !O.CIZIMLER[e]) hatalar.push(`çizimi yok: ${e} (${d}); araclar/resimler.mjs çalıştırılmalı`);
  }
}
console.log(`${sayi} bulmaca denetlendi, ${kisayol} tanesinin daha kısa yolu var, ${hatalar.length} hata.`);
if (hatalar.length) { console.error(hatalar.slice(0, 40).join('\n')); process.exit(1); }
