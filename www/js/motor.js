// Fısıltı motoru. Öğretmen bir soru sorar, arkadaşlar cevap fısıldar; çocuk doğru söyleyene dokunur.
// Tarayıcıda <script> ile, Node'da require ile çalışır. Konular O.konuEkle ile tanıtılır:
//   O.konuEkle(sinif, ders, tema, [{ id, ad, simge, kod: ['MAT.1.1.1'], hatirla, sorular: [f, ...] ya da metinler: [...] }])
//   sorular   soru üreten işlevler: f(R, z) → soru. R tohumlu rastgelelik, z bölüm (0 kolay, 1 orta, 2 zor).
//             [z, f] yazılırsa f yalnızca z ve sonrasında kullanılır.
//   metinler  dinleme ve okuma konuları: her bölüm bir metin ve onun soruları. { baslik, yazi, dinle, sorular }
// Soru türleri: O.sec (arkadaşların fısıldadığı cevaplardan birini seç), O.esle, O.sirala, O.yaz (rakamla yaz), O.ayir (gruplara ayır).
// Yazılarda küçük işaretler: *vurgulu*, ___ (boş yer), □ (boş kutu), {3/4} ya da {1 3/4} (kesir).
(function (O) {
  // ---------- Rastgelelik ----------
  // Tohumlu sayı üreteci (mulberry32): aynı tohum her cihazda aynı soruyu verir.
  O.rastgele = function (tohum) {
    let h = 2166136261;
    for (const ch of tohum) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    const r = () => {
      h = (h + 0x6d2b79f5) | 0;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const R = {
      arasi: (a, b) => a + Math.floor(r() * (b - a + 1)),
      sec: d => d[Math.floor(r() * d.length)],
      sans: p => r() < p,
      karistir(d) {
        d = d.slice();
        for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
        return d;
      },
      al: (d, n) => R.karistir(d).slice(0, n),
    };
    return R;
  };

  // ---------- Yazı ve ses ----------
  O.esc = s => String(s).replace(/[&<>"']/g, ch => `&#${ch.charCodeAt(0)};`);
  O.buyuk = s => s.toLocaleUpperCase('tr');
  O.basBuyuk = s => O.buyuk(s[0]) + s.slice(1);
  // 5 ve daha çok basamaklı sayılar bölüklerine ayrılarak yazılır: 24 350
  O.s = n => (n > 9999 ? String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0') : String(n));
  const kesir = (_, tam, pay, payda) => `<span class="kesirli">${tam ? `<b>${tam.trim()}</b>` : ''}<span class="kesir"><b>${pay}</b><b>${payda}</b></span></span>`;
  O.bicim = s => O.esc(s).replace(/\{(\d+ )?(\d+|□)\/(\d+|□)\}/g, kesir).replace(/\*([^*]+)\*/g, '<mark>$1</mark>').replace(/_{3,}/g, '<span class="bosluk"></span>').replace(/□/g, '<span class="bosluk kutu"></span>')
    .replace(/[←↑→↓]/g, x => `<span class="yon y${'→↓←↑'.indexOf(x)}">${x}</span>`);

  const BIR = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'], ON = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
  const uclu = n => [n > 199 ? BIR[Math.floor(n / 100)] : '', n > 99 ? 'yüz' : '', ON[Math.floor(n / 10) % 10], BIR[n % 10]].filter(Boolean).join(' ');
  O.sayiOku = function (n) {
    if (!n) return 'sıfır';
    const bin = Math.floor(n / 1000);
    return [bin > 1 ? uclu(bin) : '', bin ? 'bin' : '', uclu(n % 1000)].filter(Boolean).join(' ');
  };
  const SIRA = { bir: 'birinci', iki: 'ikinci', üç: 'üçüncü', dört: 'dördüncü', beş: 'beşinci', altı: 'altıncı', yedi: 'yedinci', sekiz: 'sekizinci', dokuz: 'dokuzuncu', on: 'onuncu', yirmi: 'yirminci', otuz: 'otuzuncu', kırk: 'kırkıncı', elli: 'ellinci', altmış: 'altmışıncı', yetmiş: 'yetmişinci', seksen: 'sekseninci', doksan: 'doksanıncı', yüz: 'yüzüncü', bin: 'bininci', sıfır: 'sıfırıncı' };
  O.siraOku = n => O.sayiOku(n).replace(/\S+$/, x => SIRA[x]);
  const BIRIM = { cm: 'santimetre', mm: 'milimetre', m: 'metre', km: 'kilometre', mg: 'miligram', g: 'gram', kg: 'kilogram', t: 'ton', L: 'litre', TL: 'lira', dk: 'dakika', sn: 'saniye' };
  // Yazıyı, ses yanlış okumasın diye sözcüklere çevirir: "3 + □ = 5" → "üç artı kaç eşittir beş"
  O.konus = function (s) {
    let y = ` ${s} `.replace(/[“”"*«»]/g, '').replace(/\p{Extended_Pictographic}\uFE0F?/gu, ' ')
      .replace(/\{(\d+ )?(\d+|□)\/(\d+|□)\}/g, (_, t, a, b) => `${t ? `${t}tam ` : ''}${a} bölü ${b}`)
      .replace(/_{3,}/g, 'boşluk').replace(/□/g, 'kaç')
      .replace(/(\d)\u00a0(?=\d{3})/g, '$1')
      .replace(/\b(\d{1,2})\.(\d{2})\b/g, (_, a, b) => `${Number(a)} ${b === '00' ? '' : b[0] === '0' ? `sıfır ${b[1]}` : b}`)
      .replace(/ \((cm|mm|m|km|mg|g|kg|t|L|TL|dk|sn)\)/g, '')
      .replace(/(\d|kaç) (cm|mm|m|km|mg|g|kg|t|L|TL|dk|sn)(?!\p{L})/gu, (_, n, b) => `${n} ${BIRIM[b]}`)
      .replace(/lira’lik/g, 'liralık')
      .replace(/ \+ /g, ' artı ').replace(/ − /g, ' eksi ').replace(/ – /g, ', ').replace(/ × /g, ' çarpı ').replace(/ ÷ /g, ' bölü ').replace(/ = /g, ' eşittir ').replace(/ > /g, ' büyüktür ').replace(/ < /g, ' küçüktür ')
      .replace(/(\d+)\.(?=\s+\p{Ll})/gu, (_, n) => O.siraOku(Number(n)))
      .replace(/(\d+)['’](?=\p{L})/gu, (_, n) => O.sayiOku(Number(n)))
      .replace(/\d+/g, n => O.sayiOku(Number(n)))
      .replace(/[()]/g, ', ').replace(/…/g, ', ').replace(/→/g, ', ').replace(/\s*\n\s*/g, ' ');
    y = y.replace(/\s+/g, ' ').replace(/\s+([.,!?:;])/g, '$1').replace(/([.!?:])[.,]+/g, '$1').replace(/,+(?=[.!?:])/g, '').replace(/,{2,}/g, ',').replace(/^[\s,]+|[\s,]+$/g, '');
    // Boş kutulu işlem bir sorudur; sonu soru gibi yükselsin.
    if (/ kaç\.?$/.test(y)) return `${y.replace(/\.$/, '')}?`;
    return y && !/[.!?:]$/.test(y) ? `${y}.` : y;
  };
  // Okuma cümle cümle yapılır: her cümlenin ayrı ses kaydı vardır, aralarda doğal durak olur.
  O.cumleler = metin => (O.konus(metin).match(/[^.!?:]+[.!?:]+/g) || []).map(c => c.trim());
  // Cümlenin kaydı www/ses klasöründe bu adla durur.
  O.sesKodu = function (cumle) {
    let h = 2166136261;
    for (const ch of cumle.toLocaleLowerCase('tr')) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
    h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
    return ((h ^ (h >>> 13)) >>> 0).toString(36).padStart(7, '0');
  };
  // Sorunun ve açıklamanın okunuşu; seçeneğin okunup okunmayacağı (1 ve 2. sınıf, okunması cevabı ele vermiyorsa)
  O.soruSoz = q => q.soz ?? q.soru;
  O.aciklamaSoz = q => q.aciklaSoz ?? q.acikla ?? '';
  O.okunur = (q, x) => q.konu.sinif <= 2 && !q.sessiz && !(typeof x === 'object' && q.konu.ders === 'matematik') && !!O.okunus(x);
  // Arayüzün söylediği hazır sözler
  O.SOZ = {
    bildin: 'Bildin!', simdiOldu: 'Şimdi oldu!', dogrusu: 'Doğrusu bu!',
    diyor: (kim, x) => `${kim} diyor ki: ${x}`,
    yanildi: kim => `${kim} yanıldı. Bir daha düşün.`,
    esDegil: 'Bu ikisi eş değil. Başkasını dene.',
    siradaYok: 'Sırada o yok. Başkasını dene.',
    sariTas: 'Sarı çerçeveli taşa dokun.',
    sayiDegil: n => `${O.s(n)} değil. Bir daha dene.`,
    kutuDegil: 'O kutuya girmez. Başka kutuyu dene.',
    hepsi: 'Hepsini ilk denemede bildin!',
    kaci: (toplam, dogru) => `${toplam} sorudan ${dogru} tanesini ilk denemede bildin.`,
    zorlandin: 'Zorlandın ama hepsini bitirdin. Hatırla notuna bakıp bir daha dene.',
  };

  // Bir seçenek ya da taş: yazı, sayı ya da { h: görünüş, o: okunuş }
  O.deger = x => (typeof x === 'object' ? x.h : O.bicim(typeof x === 'number' ? O.s(x) : x));
  O.okunus = x => (typeof x === 'object' ? x.o ?? '' : typeof x === 'number' ? O.s(x) : x);
  O.anahtar = x => (typeof x === 'object' ? x.o || x.h : typeof x === 'number' ? O.s(x) : String(x));

  // ---------- Soru türleri ----------
  // ek: { gorsel (HTML), acikla, ipucu, soz (sorunun okunuşu, yazıdan farklıysa), buyuk (cevaplar resim) }
  O.sec = (soru, dogru, yanlislar, ek) => ({ tur: 'sec', soru, dogru, yanlislar, ...ek });
  O.esle = (soru, ciftler, ek) => ({ tur: 'esle', soru, ciftler, ...ek });
  O.sirala = (soru, dizi, ek) => ({ tur: 'sirala', soru, dizi, ...ek });
  O.yaz = (soru, cevap, ek) => ({ tur: 'yaz', soru, cevap, ...ek });
  O.ayir = (soru, kutular, ogeler, ek) => ({ tur: 'ayir', soru, kutular, ogeler, ...ek });
  O.TURLER = ['sec', 'esle', 'sirala', 'yaz', 'ayir'];
  // Elle yazılmış sorulardan birini seçer: f(oge, R, z, dizi)
  O.banka = (dizi, f) => (R, z) => f(R.sec(dizi), R, z, dizi);
  // Doğru cevaba yakın, birbirinden farklı yanlış sayılar. farklar: denenecek uzaklıklar
  O.yakin = (R, n, farklar = [1, 2, 10], adet = 2, enAz = 0, enCok = Infinity) => {
    const aday = [...new Set(farklar.flatMap(f => [n - f, n + f]))].filter(x => x >= enAz && x <= enCok && x !== n);
    return R.al(aday, adet);
  };

  O.soruImza = q => [q.tur, q.imza ?? q.soru, q.tur === 'sec' ? O.anahtar(q.dogru) : q.tur === 'yaz' ? q.cevap
    : (q.ciftler || q.dizi || q.ogeler).map(x => (Array.isArray(x) ? x.map(y => (typeof y === 'number' ? y : O.anahtar(y))).join('=') : O.anahtar(x))).sort().join(',')].join('|');

  // Soruyu ekrana hazırlar: seçenekler karışır, arkadaşlar yerini alır.
  O.COCUKLAR = ['Ada', 'Efe', 'Defne', 'Arda', 'Mert', 'Ece', 'Elif', 'Can', 'Umut', 'Lale', 'Toprak', 'Kaan', 'Selin', 'Nil', 'İpek'];
  function hazirla(q, R) {
    if (q.tur === 'sec') {
      const gorulen = new Set([O.anahtar(q.dogru)]);
      const yanlis = q.yanlislar.filter(x => !gorulen.has(O.anahtar(x)) && gorulen.add(O.anahtar(x)));
      q.secenekler = q.sabit ? q.sabit.slice() : R.karistir([q.dogru, ...yanlis]);
      q.yer = q.secenekler.findIndex(x => O.anahtar(x) === O.anahtar(q.dogru));
      q.kimler = R.al(O.COCUKLAR, q.secenekler.length);
    } else if (q.tur === 'esle') {
      q.sol = R.karistir(q.ciftler.map((_, i) => i));
      do q.sag = R.karistir(q.sol); while (q.sag.every((x, i) => x === q.sol[i]));
    } else if (q.tur === 'sirala') {
      const ayni = d => d.every((x, i) => O.anahtar(q.dizi[x]) === O.anahtar(q.dizi[i]));
      do q.taslar = R.karistir(q.dizi.map((_, i) => i)); while (ayni(q.taslar));
    } else if (q.tur === 'ayir') q.ogeler = R.karistir(q.ogeler);
    return q;
  }

  // ---------- Konular ve bölümler ----------
  O.DERSLER = [{ id: 'okuma', ad: s => (s === 1 ? 'Okuma Yazma' : 'Okuma ve Dinleme') }, { id: 'turkce', ad: () => 'Türkçe' }, { id: 'matematik', ad: () => 'Matematik' }];
  O.ders = id => O.DERSLER.find(d => d.id === id);
  O.konular = [];
  O.konuEkle = (sinif, ders, tema, liste) => { for (const k of liste) O.konular.push({ sinif, ders, tema, ...k }); };
  O.konu = id => O.konular.find(k => k.id === id);
  O.konulari = (sinif, ders) => O.konular.filter(k => k.sinif === sinif && (!ders || k.ders === ders));
  O.SORU_SAYISI = 6;
  O.BOLUM_ADLARI = ['Isınma', 'Alıştırma', 'Ustalık'];
  O.bolumSayisi = k => (k.metinler ? k.metinler.length : 3);
  O.bolumAdi = (k, i) => (k.metinler ? k.metinler[i].baslik : O.BOLUM_ADLARI[i]);
  O.bolumId = (k, i) => `${k.id}-${i + 1}`;

  const uygunlar = (k, z) => k.sorular.filter(f => !Array.isArray(f) || f[0] <= z).map(f => (Array.isArray(f) ? f[1] : f));
  // Bir soru üretir; aynısı daha önce sorulduysa başka tohumla yeniden dener.
  function uret(k, f, z, tohum, gorulen, yasak) {
    let son = null;
    for (let i = 0; i < 60; i++) {
      const R = O.rastgele(`${tohum} ${i}`), q = f(R, z);
      const imza = O.soruImza(q);
      if (yasak.has(imza)) continue;
      son = [q, imza, R];
      if (!gorulen.has(imza)) break;
    }
    if (!son) return null;
    gorulen.add(son[1]); yasak.add(son[1]);
    return Object.assign(hazirla(son[0], son[2]), { konu: k });
  }
  const kasa = new Map();
  O.bolum = function (k, no) {
    if (!kasa.has(k.id)) {
      const gorulen = new Set();
      kasa.set(k.id, Array.from({ length: O.bolumSayisi(k) }, (_, z) => {
        const ad = `konu ${O.bolumId(k, z)}`;
        if (k.metinler) return k.metinler[z].sorular.map((q, i) => Object.assign(hazirla({ ...q }, O.rastgele(`${ad} ${i}`)), { konu: k, metin: k.metinler[z] }));
        const sorular = [], yasak = new Set();
        let sira = [];
        for (let i = 0; i < 40 && sorular.length < O.SORU_SAYISI; i++) {
          if (!sira.length) sira = O.rastgele(`${ad} sıra ${i}`).karistir(uygunlar(k, z));
          const q = uret(k, sira.pop(), z, `${ad} ${i}`, gorulen, yasak);
          if (q) sorular.push(q);
        }
        return sorular;
      }));
    }
    return kasa.get(k.id)[no];
  };
  // 1 ve 2. sınıfın alıştırma soruları, her biri önceden seslendirilebilsin diye konu başına 36 soruluk havuzdan gelir.
  const havuzlar = new Map();
  O.havuz = function (k) {
    if (!havuzlar.has(k.id)) {
      const gorulen = new Set(), yasak = new Set();
      havuzlar.set(k.id, [0, 1, 2].map(z => Array.from({ length: 12 }, (_, i) => {
        const f = uygunlar(k, z);
        return uret(k, f[i % f.length], z, `havuz ${k.id} ${z} ${i}`, gorulen, yasak);
      }).filter(Boolean)));
    }
    return havuzlar.get(k.id);
  };
  // Verilen konulardan karışık sorular: günün soruları, karışık tekrar ve alıştırma. 3 ve 4. sınıfta soru her seferinde yeniden üretilir.
  O.karisik = function (konular, tohum, adet, zorluk) {
    const R = O.rastgele(tohum), gorulen = new Set(), yasak = new Set(), sorular = [];
    let sira = [];
    for (let i = 0; i < adet * 4 && sorular.length < adet; i++) {
      if (!sira.length) sira = R.karistir(konular.filter(k => k.sorular));
      const k = sira.pop(), z = zorluk ?? R.arasi(0, 2);
      let q;
      if (k.sinif > 2) q = uret(k, R.sec(uygunlar(k, z)), z, `${tohum} ${i}`, gorulen, yasak);
      else {
        q = R.sec(O.havuz(k)[z].filter(x => !yasak.has(O.soruImza(x))));
        if (q) yasak.add(O.soruImza(q));
      }
      if (q) sorular.push(q);
    }
    return sorular;
  };

  // ---------- Günün soruları ----------
  const ikiHane = n => String(n).padStart(2, '0');
  O.gunKodu = t => `${t.getFullYear()}-${ikiHane(t.getMonth() + 1)}-${ikiHane(t.getDate())}`;
  // Yalnızca tarihten ve sınıftan üretilir: internet gerekmez, sınıftaki herkes aynı soruları görür.
  O.gunluk = (gun, sinif) => O.karisik(O.konulari(sinif), `gün ${gun} ${sinif}`, 5);
  O.seri = function (gunler, bugun) {
    const [y, a, g] = bugun.split('-').map(Number), t = new Date(y, a - 1, g, 12);
    if (!gunler[bugun]) t.setDate(t.getDate() - 1);
    let n = 0;
    while (gunler[O.gunKodu(t)]) { n++; t.setDate(t.getDate() - 1); }
    return n;
  };
  // İlk denemede bilinen soru sayısına göre 1-3 yıldız; bitiren herkes en az bir yıldız alır.
  O.yildizHesapla = (dogru, toplam) => (dogru === toplam ? 3 : dogru * 3 >= toplam * 2 ? 2 : 1);
})(globalThis.Okul ??= {});
