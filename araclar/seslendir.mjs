// www/ses klasöründeki okuma kayıtlarını ve www/js/sesler.js listesini üretir. Yeni ya da değişen cümle olunca çalıştırılır;
// kaydı olan cümle yeniden üretilmez, artık kullanılmayan kayıt silinir.
// Ses modeli Ahenk Cep (ozgurguler, CC BY 4.0). Boş bir klasöre kurulur, o klasörde çalıştırılır:
//   npm i onnxruntime-node @breezystack/lamejs
//   huggingface.co/ozgurguler/ahenk-cep-tr deposunun onnx klasöründeki ahenk-cep.json, text, cond, step ve decoder.onnx ahenk-cep/ altına indirilir
//   node <depo>/araclar/seslendir.mjs [--surec 3] [--sinif 1] [--adet 50]
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ADIM = 16, KILAVUZ = 2, HZ = 24000, KBPS = 48;
// Çocuklar rahat izlesin diye okuma biraz yavaştır, kutlamalar neşelidir.
const YAVAS = { uslup: 'neutral', hiz: 0.88 }, NESELI = { uslup: 'cheerful', hiz: 1 };
// Modelin tek başına söylerken takıldığı sözcükler
const OZEL = { 'domates.': { uslup: 'calm', hiz: 1 } };
const burasi = dirname(fileURLToPath(import.meta.url)), www = join(burasi, '..', 'www'), MODEL = join(process.cwd(), 'ahenk-cep');
const secenek = (ad, yoksa) => { const i = process.argv.indexOf(`--${ad}`); return i < 0 ? yoksa : process.argv[i + 1]; };
const kitap = createRequire(import.meta.url);
[...readFileSync(join(www, 'index.html'), 'utf8').matchAll(/<script src="(js\/(?!arayuz|ses|yuzler|resimler)[\w\-/]+\.js)"/g)].forEach(m => kitap(join(www, m[1])));
const O = globalThis.Okul, yol = kod => join(www, 'ses', kod[0], `${kod}.mp3`);

// Modelin doğru söylemesi için: tek harf adıyla, büyük harfli sözcük ve kısaltma okunduğu gibi yazılır.
const HARF = { b: 'be', c: 'ce', ç: 'çe', d: 'de', f: 'fe', g: 'ge', ğ: 'yumuşak ge', h: 'he', j: 'je', k: 'ke', l: 'le', m: 'me', n: 'ne', p: 'pe', r: 're', s: 'se', ş: 'şe', t: 'te', v: 've', y: 'ye', z: 'ze' };
const SAPKASIZ = { â: 'a', î: 'i', û: 'u', '’': "'", '‘': "'", '“': '"', '”': '"' };
const soylenis = c => c.replace(/TBMM/g, 'te be me me').replace(/UNESCO/g, 'Unesko').replace(/(?<=\p{L})-(?=\p{L})/gu, ' ')
  .replace(/(?<!\p{L})\p{L}(?!\p{L})/gu, x => HARF[x.toLocaleLowerCase('tr')] ?? x)
  .toLocaleLowerCase('tr').replace(/[âîû’‘“”]/g, x => SAPKASIZ[x]).replace(/\s+/g, ' ').trim();
const kutlama = c => [O.SOZ.bildin, O.SOZ.simdiOldu, O.SOZ.hepsi].includes(c) || /ilk denemede bildin|kutlu olsun|kutlarım|^Tebrikler|^Mutlu yıllar/.test(c);
// Model tek başına heceleri söyleyemez, takılır: "el, ma." gibi hecelenmiş sözcük bütün olarak okunur.
// Hecede tek ünlü vardır; sayı ve harf dizileri hece değildir.
const SAYI = new Set(['bir', 'üç', 'dört', 'beş', 'on', 'kırk', 'yüz', 'bin']);
function heceliKelime(c) {
  const l = c.replace(/[.!?]$/, '').split(', ');
  return l.length > 1 && l.some(x => x.length > 1) && l.every(x => /^\p{Ll}{1,5}$/u.test(x) && !SAYI.has(x) && (x.match(/[aeıioöuü]/g) ?? []).length === 1) ? `${l.join('')}.` : null;
}

const kayitlar = new Map();
for (const [cumle, sinif] of kitap('./sozler.cjs')(O)) {
  const kod = O.sesKodu(cumle), eski = kayitlar.get(kod);
  if (eski && eski.cumle.toLocaleLowerCase('tr') !== cumle.toLocaleLowerCase('tr')) throw new Error(`Aynı kod: ${eski.cumle} / ${cumle}`);
  if (!eski || sinif < eski.sinif) kayitlar.set(kod, { cumle, sinif });
}
const enCok = Number(secenek('sinif', 4));
const eksik = [...kayitlar].filter(([kod, k]) => k.sinif <= enCok && !existsSync(yol(kod))).sort((a, b) => a[1].sinif - b[1].sinif || a[0].localeCompare(b[0])).slice(0, Number(secenek('adet', 1e6)));

function listeyiYaz() {
  const var_ = [];
  for (const d of existsSync(join(www, 'ses')) ? readdirSync(join(www, 'ses')) : []) for (const f of readdirSync(join(www, 'ses', d))) {
    const kod = f.replace('.mp3', '');
    if (kayitlar.has(kod)) var_.push(kod); else rmSync(join(www, 'ses', d, f));
  }
  writeFileSync(join(www, 'js/sesler.js'), `// araclar/seslendir.mjs üretir, elle değiştirilmez. www/ses klasöründeki kayıtların kodları (O.sesKodu), arka arkaya.\nglobalThis.Okul.sesler = new Set('${var_.sort().join('')}'.match(/.{7}/g));\n`);
  console.log(`${var_.length} kayıt var, ${kayitlar.size - var_.length} eksik.`);
}

// ---------- Ses üretimi (alt süreç) ----------
async function uret(pay, payda) {
  const paket = join(process.cwd(), 'node_modules'), ort = createRequire(join(paket, 'x.js'))('onnxruntime-node');
  const { Mp3Encoder } = await import(pathToFileURL(join(paket, '@breezystack/lamejs/dist/lamejs.js')));
  const T = (d, s) => new ort.Tensor('float32', Float32Array.from(d), s), N = (d, s) => new ort.Tensor('int64', BigInt64Array.from(d, BigInt), s);
  const ayar = JSON.parse(readFileSync(join(MODEL, 'ahenk-cep.json'), 'utf8')), { sample_rate: hz, hop, latent_dim: D, limits: SINIR } = ayar;
  const [yazi, kosul, adimla, sesci] = await Promise.all(['text', 'cond', 'step', 'decoder'].map(f => ort.InferenceSession.create(join(MODEL, `${f}.onnx`), { intraOpNumThreads: 2, interOpNumThreads: 1 })));
  const yuvarla = x => { const a = Math.floor(x), d = x - a; return d > 0.5 || (d === 0.5 && a % 2) ? a + 1 : a; };

  async function soyle(cumle, { uslup, hiz }) {
    let m = soylenis(cumle);
    if (!/[.!?]["')]*$/.test(m)) m = `${m.replace(/[,;:\- ]+$/, '')}.`;
    const harfler = [...m], n = harfler.length, kod = harfler.map(h => ayar.vocab.indexOf(h));
    if (kod.some(x => x < 0)) throw new Error(`Modelin bilmediği harf: ${cumle}`);
    // Her harfin hangi sözcükte olduğu ve o sözcüğün başladığı yer
    const baslar = harfler.flatMap((h, i) => (!i || (h !== ' ' && harfler[i - 1] === ' ') ? [i] : [])), sozcuk = harfler.map((_, i) => baslar.findLastIndex(b => b <= i));
    const { h, dur } = await yazi.run({ ids: N(kod, [1, n]), style: N([ayar.styles.indexOf(uslup)], [1]) });
    const sure = Float32Array.from(dur.data, x => x / hiz), toplam = baslar.map(() => 0), kare = [], yer = [];
    sure.forEach((x, i) => { toplam[sozcuk[i]] += x; });
    toplam.forEach((x, k) => { const u = Math.min(SINIR.max_word_frames, Math.max(1, yuvarla(x))); for (let j = 0; j < u; j++) { kare.push(k); yer.push(j / u); } });
    const uz = kare.length;
    const { cond } = await kosul.run({ h, dur: T(sure, [1, n]), cw: N(sozcuk, [1, n]), wstart: N(sozcuk.map(k => baslar[k]), [1, n]), fw: N(kare, [1, uz]), fp: T(yer, [1, uz]) });
    const R = O.rastgele(`${cumle} ${secenek('tohum', 0)}`), u = () => R.arasi(1, 2 ** 30) / 2 ** 30;
    let x = T(Float32Array.from({ length: uz * D }, () => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u())), [1, uz, D]);
    for (let i = 0; i < ADIM; i++) x = (await adimla.run({ x, cond, t: T([i / ADIM], [1]), dt: T([1 / ADIM], [1]), cfg: T([KILAVUZ], [1]) })).x_next;
    // Sese pencere pencere çevrilir; komşu kareler de verilir ki ek yerleri duyulmasın.
    const ses = new Float32Array(uz * hop);
    for (let a = 0; a < uz; a += SINIR.window) {
      const z = Math.min(uz, a + SINIR.window), b0 = Math.max(0, a - SINIR.context), b1 = Math.min(uz, z + SINIR.context), g = b1 - b0, dilim = new Float32Array(D * g);
      for (let i = 0; i < g; i++) for (let c = 0; c < D; c++) dilim[c * g + i] = x.data[(b0 + i) * D + c];
      ses.set((await sesci.run({ z: T(dilim, [1, D, g]) })).audio.data.subarray((a - b0) * hop, (z - b0) * hop), a * hop);
    }
    return ses;
  }
  // Baştaki ve sondaki sessizliği kırpar.
  function kirp(s) {
    let a = 0, z = s.length - 1;
    while (a < z && Math.abs(s[a]) < 0.006) a++;
    while (z > a && Math.abs(s[z]) < 0.006) z--;
    return s.slice(Math.max(0, a - Math.round(hz * 0.05)), z + Math.round(hz * 0.12));
  }
  // 24 kHz'e indirir (Hann pencereli sinc) ve bütün kayıtları aynı yüksekliğe getirir.
  function hazirla(s) {
    const o = hz / HZ, Y = Math.ceil(16 * o), y = new Float32Array(Math.floor(s.length / o));
    for (let i = 0; i < y.length; i++) {
      const m = i * o, b = Math.ceil(m - Y), c = Math.floor(m + Y);
      let t = 0;
      for (let j = Math.max(0, b); j <= Math.min(s.length - 1, c); j++) { const d = (j - m) / o * 0.94; t += s[j] * (d ? Math.sin(Math.PI * d) / (Math.PI * d) : 1) * (0.5 + 0.5 * Math.cos(Math.PI * (j - m) / Y)); }
      y[i] = t * 0.94 / o;
    }
    let g = 0, n = 0, tepe = 0;
    for (const v of y) { if (Math.abs(v) > 0.01) { g += v * v; n++; } tepe = Math.max(tepe, Math.abs(v)); }
    const k = Math.min(0.13 / Math.sqrt(g / Math.max(1, n)), 0.95 / tepe), kenar = Math.round(HZ * 0.008);
    return Int16Array.from(y, (v, i) => v * k * Math.min(1, i / kenar, (y.length - 1 - i) / kenar) * 32767);
  }
  function mp3(s) {
    const c = new Mp3Encoder(1, HZ, KBPS), l = [];
    for (let i = 0; i < s.length; i += 1152) l.push(Buffer.from(c.encodeBuffer(s.subarray(i, i + 1152))));
    l.push(Buffer.from(c.flush()));
    return Buffer.concat(l);
  }

  for (const [kod, { cumle }] of eksik.filter((_, i) => i % payda === pay)) {
    const metin = heceliKelime(cumle) ?? cumle, s = kirp(await soyle(metin, OZEL[metin] ?? (kutlama(cumle) ? NESELI : YAVAS)));
    if (s.length < hz * 0.2) console.log(`dinlenmeli (${(s.length / hz).toFixed(2)} sn): ${kod} ${cumle}`);
    mkdirSync(dirname(yol(kod)), { recursive: true });
    writeFileSync(`${yol(kod)}.yarim`, mp3(hazirla(s)));
    renameSync(`${yol(kod)}.yarim`, yol(kod));
    process.stdout.write(`+${(s.length / hz).toFixed(2)}\n`);
  }
  // onnxruntime Windows'ta kapanışta takılıyor.
  process.kill(process.pid, 'SIGKILL');
}

if (process.argv.includes('--pay')) { const [a, b] = secenek('pay').split('/').map(Number); await uret(a, b); }
else {
  const surec = Number(secenek('surec', 3)), basla = Date.now();
  let biten = 0, sn = 0;
  console.log(`${eksik.length} cümle seslendirilecek.`);
  if (eksik.length) await Promise.all(Array.from({ length: surec }, (_, i) => new Promise((tamam, hata) => {
    const p = spawn(process.execPath, [fileURLToPath(import.meta.url), ...process.argv.slice(2), '--pay', `${i}/${surec}`], { stdio: ['ignore', 'pipe', 'inherit'] });
    // Bilgisayar kullanılabilir kalsın.
    os.setPriority(p.pid, os.constants.priority.PRIORITY_BELOW_NORMAL);
    let son = '';
    p.stdout.on('data', d => { const l = (son + d).split('\n'); son = l.pop(); for (const x of l) if (x[0] === '+') { sn += Number(x); if (++biten % 100 === 0) console.log(`${biten}/${eksik.length}, ${(sn / 60).toFixed(1)} dk ses, ${((Date.now() - basla) / 60000).toFixed(1)} dk'da`); } else console.log(x); });
    p.on('close', kod => (biten || !kod ? tamam() : hata(new Error(`üretici durdu: ${kod}`))));
  })));
  listeyiYaz();
}
