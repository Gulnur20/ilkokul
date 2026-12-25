// www/ses klasöründeki okuma kayıtlarını ve www/js/sesler.js listesini üretir. Yeni ya da değişen cümle olunca çalıştırılır;
// kaydı olan cümle yeniden üretilmez, artık kullanılmayan kayıt silinir.
// Ses modeli Supertonic 3 (Supertone, OpenRAIL-M). Boş bir klasöre kurulur, o klasörde çalıştırılır:
//   npm i onnxruntime-node @breezystack/lamejs
//   huggingface.co/Supertone/supertonic-3 deposunun onnx ve voice_styles klasörleri model/ altına indirilir
//   node <depo>/araclar/seslendir.mjs [--surec 3] [--sinif 1] [--adet 50]
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SES = 'F3', ADIM = 10, HZ = 24000, KBPS = 48;
const burasi = dirname(fileURLToPath(import.meta.url)), www = join(burasi, '..', 'www'), MODEL = join(process.cwd(), 'model');
const secenek = (ad, yoksa) => { const i = process.argv.indexOf(`--${ad}`); return i < 0 ? yoksa : process.argv[i + 1]; };
const kitap = createRequire(import.meta.url);
[...readFileSync(join(www, 'index.html'), 'utf8').matchAll(/<script src="(js\/(?!arayuz|ses|yuzler|resimler)[\w\-/]+\.js)"/g)].forEach(m => kitap(join(www, m[1])));
const O = globalThis.Okul, yol = kod => join(www, 'ses', kod[0], `${kod}.mp3`);

// Modelin doğru söylemesi için: tek harf adıyla, büyük harfli sözcük ve kısaltma okunduğu gibi yazılır.
const HARF = { b: 'be', c: 'ce', ç: 'çe', d: 'de', f: 'fe', g: 'ge', ğ: 'yumuşak ge', h: 'he', j: 'je', k: 'ke', l: 'le', m: 'me', n: 'ne', p: 'pe', r: 're', s: 'se', ş: 'şe', t: 'te', v: 've', y: 'ye', z: 'ze' };
const soylenis = c => c.replace(/TBMM/g, 'te be me me').replace(/UNESCO/g, 'Unesko').replace(/(?<=\p{L})-(?=\p{L})/gu, ' ')
  .replace(/\p{Lu}{2,}/gu, x => x[0] + x.slice(1).toLocaleLowerCase('tr'))
  .replace(/(?<!\p{L})\p{L}(?!\p{L})/gu, x => HARF[x.toLocaleLowerCase('tr')] ?? x);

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
  const T = (d, s) => new ort.Tensor('float32', d, s), json = f => JSON.parse(readFileSync(join(MODEL, f), 'utf8'));
  const [sure, yazi, tahmin, sesci] = await Promise.all(['duration_predictor', 'text_encoder', 'vector_estimator', 'vocoder'].map(f => ort.InferenceSession.create(join(MODEL, 'onnx', `${f}.onnx`), { intraOpNumThreads: 2, interOpNumThreads: 1 })));
  const ayar = json('onnx/tts.json'), harfler = json('onnx/unicode_indexer.json'), stil = json(`voice_styles/${SES}.json`);
  const hz = ayar.ae.sample_rate, parca = ayar.ae.base_chunk_size * ayar.ttl.chunk_compress_factor, D = ayar.ttl.latent_dim * ayar.ttl.chunk_compress_factor;
  const [stilYazi, stilSure] = ['style_ttl', 'style_dp'].map(a => T(Float32Array.from(stil[a].data.flat(Infinity)), stil[a].dims));

  async function soyle(cumle, tohum) {
    const m = `<tr>${soylenis(cumle).replace(/[’‘]/g, "'").normalize('NFKD')}</tr>`, kod = Array.from({ length: m.length }, (_, i) => harfler[m.charCodeAt(i)]);
    if (kod.some(x => x === undefined || x < 0)) throw new Error(`Modelin bilmediği harf: ${cumle}`);
    const n = kod.length, metin = new ort.Tensor('int64', BigInt64Array.from(kod, BigInt), [1, n]), maske = T(new Float32Array(n).fill(1), [1, 1, n]);
    const sn = (await sure.run({ text_ids: metin, style_dp: stilSure, text_mask: maske })).duration.data[0];
    const { text_emb } = await yazi.run({ text_ids: metin, style_ttl: stilYazi, text_mask: maske });
    const uz = Math.ceil(Math.floor(sn * hz) / parca), R = O.rastgele(`${cumle} ${tohum}`), u = () => R.arasi(1, 2 ** 30) / 2 ** 30;
    let x = Float32Array.from({ length: D * uz }, () => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u()));
    const xMaske = T(new Float32Array(uz).fill(1), [1, 1, uz]);
    for (let i = 0; i < ADIM; i++) x = (await tahmin.run({ noisy_latent: T(x, [1, D, uz]), text_emb, style_ttl: stilYazi, text_mask: maske, latent_mask: xMaske, total_step: T(Float32Array.of(ADIM), [1]), current_step: T(Float32Array.of(i), [1]) })).denoised_latent.data;
    return (await sesci.run({ latent: T(x, [1, D, uz]) })).wav_tts.data.slice(0, Math.floor(sn * hz));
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
    let s, hiz;
    // Okuma hızı olağan dışıysa model hece yutmuş ya da uzatmıştır: başka tohumla yeniden dener.
    for (let t = Number(secenek('tohum', 0)), i = 0; i < 3; i++, t++) {
      s = kirp(await soyle(cumle, t));
      hiz = cumle.length / (s.length / hz);
      if (s.length > hz * 0.25 && (cumle.length < 12 || (hiz > 7 && hiz < 22))) break;
      if (i === 2) console.log(`dinlenmeli (${hiz.toFixed(1)} harf/sn): ${kod} ${cumle}`);
    }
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
