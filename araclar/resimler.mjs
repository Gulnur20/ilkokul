// www/js/resimler.js dosyasını üretir: konularda geçen emojilerin OpenMoji çizimleri ve öğrencilerin yüzleri.
// Yalnızca yeni bir resim eklenince çalıştırılır. Çizim paketleri boş bir klasöre kurulur, o klasörde çalıştırılır:
//   npm i openmoji @dicebear/core@9 @dicebear/adventurer@9 svgo@4
//   node <depo>/araclar/resimler.mjs
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const www = join(dirname(fileURLToPath(import.meta.url)), '..', 'www'), paket = join(process.cwd(), 'node_modules');
const al = ad => import(pathToFileURL(createRequire(join(process.cwd(), 'x.js')).resolve(ad)));
const { createAvatar } = await al('@dicebear/core'), adventurer = await al('@dicebear/adventurer'), { optimize } = await al('svgo');

// Çizimler aynı sayfada yan yana duracağı için kimlik ve stil etiketi kalmamalı.
const kucult = s => optimize(s, { floatPrecision: 1, plugins: [{ name: 'preset-default', params: { overrides: { cleanupNumericValues: { floatPrecision: 1 } } } }, 'removeXMLNS', { name: 'removeAttrs', params: { attrs: ['id', 'data-name'] } }] }).data;

const kaynaklar = ['js/sozluk.js', 'js/gorsel.js', 'js/arayuz.js', ...readdirSync(join(www, 'js/konular')).map(f => `js/konular/${f}`)].map(f => readFileSync(join(www, f), 'utf8')).join('\n');
const emojiler = [...new Set(kaynaklar.match(/\p{Extended_Pictographic}️?(?:‍\p{Extended_Pictographic}️?)*/gu))].filter(e => !'↔↩▶'.includes(e)).sort((a, b) => b.length - a.length);
const cizimler = {};
for (const e of emojiler) {
  const kod = [...e].map(c => c.codePointAt(0).toString(16).toUpperCase());
  const dosya = [kod, kod.filter(k => k !== 'FE0F')].map(k => join(paket, 'openmoji/color/svg', `${k.join('-')}.svg`)).find(existsSync);
  if (!dosya) throw new Error(`OpenMoji'de yok: ${e}`);
  cizimler[e] = kucult(readFileSync(dosya, 'utf8')).replace(/^.*?<svg[^>]*>|<\/svg>\s*$/g, '');
}

// OpenMoji'deki halka ekmek yerine susamlı simit
cizimler['🥯'] = `<circle cx="36" cy="36" r="19" fill="none" stroke="#000" stroke-width="17"/><circle cx="36" cy="36" r="19" fill="none" stroke="#b5651d" stroke-width="13"/><path fill="none" stroke="#ffe9b0" stroke-width="2.4" stroke-linecap="round" d="${Array.from({ length: 20 }, (_, i) => { const a = i * Math.PI / 10, r = i % 2 ? 22 : 16; return `M${(36 + r * Math.cos(a)).toFixed(1)} ${(36 + r * Math.sin(a)).toFixed(1)}l${(1.6 * Math.sin(a * 3)).toFixed(1)} 1.3`; }).join('')}"/>`;

const v = n => [`variant${String(n).padStart(2, '0')}`];
const ACIK = 'f2d3b1', KOYU = 'ecad80';
// ad: [saç biçimi, saç rengi, ten, göz, ağız, gözlük, küpe, çil]
const YUZLER = {
  Ada: ['long16', '6a4e35', ACIK, 26, 30], Efe: ['short16', '0e0e0e', KOYU, 26, 25], Defne: ['long07', 'b9a05f', ACIK, 24, 1], Arda: ['short10', '562306', KOYU, 25, 29, 2],
  Mert: ['short09', '6a4e35', KOYU, 24, 28], Ece: ['long01', '562306', ACIK, 26, 1, 3], Elif: ['long15', '562306', KOYU, 1, 30], Can: ['short07', 'cb6820', ACIK, 26, 27, 0, 0, 1],
  Umut: ['short18', '562306', ACIK, 24, 23], Lale: ['long17', '0e0e0e', ACIK, 1, 25], Toprak: ['short03', '0e0e0e', KOYU, 26, 28], Kaan: ['short02', 'ac6511', ACIK, 24, 25],
  Selin: ['long19', '0e0e0e', KOYU, 1, 1], Nil: ['long14', 'cb6820', ACIK, 26, 28, 0, 0, 1], İpek: ['long02', '562306', KOYU, 24, 25, 4], Suna: ['long11', 'ab2a18', ACIK, 1, 26, 5, 3],
};
const yuzler = {};
for (const [ad, [sac, renk, ten, goz, agiz, gozluk, kupe, cil]] of Object.entries(YUZLER)) {
  const s = createAvatar(adventurer, {
    seed: ad, hair: [sac], hairColor: [renk], skinColor: [ten], eyes: v(goz), mouth: v(agiz), eyebrows: v(10), hairProbability: 100,
    glasses: v(gozluk || 1), glassesProbability: gozluk ? 100 : 0, earrings: v(kupe || 1), earringsProbability: kupe ? 100 : 0, features: ['freckles'], featuresProbability: cil ? 100 : 0,
  }).toString();
  yuzler[ad] = kucult(s.replace(/<mask[\s\S]*?<\/mask>/, '').replace(/ mask="[^"]*"/, '')).replace(/^.*?<svg[^>]*>|<\/svg>\s*$/g, '');
}

writeFileSync(join(www, 'js/resimler.js'), `// araclar/resimler.mjs üretir, elle değiştirilmez.
// Resimler: OpenMoji (openmoji.org), CC BY-SA 4.0. Yüzler: Adventurer, Lisa Wischofsky, CC BY 4.0.
(function (O) {
  O.CIZIMLER = ${JSON.stringify(cizimler, null, 0).replace(/","/g, '",\n"')};
  O.YUZLER = ${JSON.stringify(yuzler, null, 0).replace(/","/g, '",\n"')};
})(globalThis.Okul);
`);
console.log(`${emojiler.length} resim, ${Object.keys(yuzler).length} yüz`);
