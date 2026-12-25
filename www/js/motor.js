// Fısıltı motoru: bütün oyunların ortak kuralları.
// Bir "durum" (sayı, kelime, saat, şekil...) kulaktan kulağa geçer; duyan herkes onu kendi kuralıyla değiştirir.
// Oyuncu kişileri doğru sıraya dizip sondaki öğretmenin hedefi duymasını sağlar.
//
// Tarayıcıda <script> ile, Node'da require ile çalışır. Her oyun kendini O.oyunEkle ile tanıtır:
//   id, ad, ders, simge, ozet      menüde görünenler
//   birimler                       müfredattaki yerine göre bölüm kümeleri: { id, sinif, ad, kazanim, hikaye, okumasiz, plan }
//   tipler                         kişi kuralları: { kim: [adlar], rozet(p), kural(p), uygula(durum, p) }; 1. sınıfta geçenlerde resim(p)
//   basla(birim, R, siki)          rastgele bir başlangıç durumu
//   havuz(birim, durum, R, siki)   o duruma uyabilecek kişiler: [[tip, p], ...]
//   anahtar(durum)                 iki durumu karşılaştırmaya yarayan yazı
//   oku(durum)                     sesli okunacak yazı
//   ciz(durum, { onceki, destek, resimli, kart }) ekrandaki görünüş (HTML); kart: 'bas' ya da 'hedef' kartında
// İsteğe bağlı: yol (kendi çözüm yolunu kurar), ara (ara durum uygun mu), hedefUygun, yasak, benzer (çeldirici).
(function (O) {
  // ---------- Rastgelelik ----------
  // Tohumlu sayı üreteci (mulberry32): aynı tohum her cihazda aynı bölümü verir.
  O.rastgele = function (tohum) {
    let h = 2166136261;
    for (const ch of tohum) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    const r = () => {
      h = (h + 0x6d2b79f5) | 0;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    return {
      arasi: (a, b) => a + Math.floor(r() * (b - a + 1)),
      sec: d => d[Math.floor(r() * d.length)],
      sans: p => r() < p,
      karistir(d) {
        d = d.slice();
        for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
        return d;
      },
    };
  };

  // ---------- Kurallar ----------
  O.hata = mesaj => ({ hata: mesaj });
  const uygula = (oyun, durum, k) => oyun.tipler[k.tip].uygula(durum, k.p);
  O.kural = (oyun, k) => oyun.tipler[k.tip].kural(k.p);
  O.rozet = (oyun, k) => oyun.tipler[k.tip].rozet(k.p);
  // Okuma bilmeyen çocuk için kuralın resmi
  O.resim = (oyun, k) => (oyun.tipler[k.tip].resim || oyun.tipler[k.tip].rozet)(k.p);

  // Lafı kişilerden geçirir. adimlar[0] başlangıçtır; biri kuralını uygulayamazsa zincir orada { hata } ile kopar.
  O.fisilda = function (oyun, bas, kisiler) {
    const adimlar = [bas];
    for (const k of kisiler) {
      const yeni = uygula(oyun, adimlar.at(-1), k);
      adimlar.push(yeni);
      if (yeni.hata) break;
    }
    return adimlar;
  };
  O.ayni = (oyun, a, b) => !a.hata && !b.hata && oyun.anahtar(a) === oyun.anahtar(b);

  // Bütün dizilişleri dener. Aynı başlangıcı paylaşan dizilişler bir kez hesaplanır.
  // toplam: diziliş sayısı, cozumler: hedefe ulaşanlar, yasak: yolda uygunsuz bir kelime çıkıyor mu
  O.coz = function (b) {
    const { oyun, kisiler, yer, sabit } = b, hedef = oyun.anahtar(b.hedef);
    const kullanildi = kisiler.map((_, i) => sabit.includes(i)), sira = [], cozumler = [];
    let yasak = false;
    (function ilerle(durum) {
      if (sira.length === yer) { if (oyun.anahtar(durum) === hedef) cozumler.push(sira.slice()); return; }
      const s = sabit[sira.length];
      for (const i of s === null ? kisiler.keys() : [s]) {
        if (s === null && kullanildi[i]) continue;
        const yeni = uygula(oyun, durum, kisiler[i]);
        if (yeni.hata) continue;
        if (oyun.yasak?.(yeni)) yasak = true;
        const eski = kullanildi[i];
        kullanildi[i] = true; sira.push(i);
        ilerle(yeni);
        kullanildi[i] = eski; sira.pop();
      }
    })(b.bas);
    const bos = sabit.filter(x => x === null).length, aday = kisiler.length - (yer - bos);
    let toplam = 1;
    for (let i = 0; i < bos; i++) toplam *= aday - i;
    return { toplam, cozumler, yasak };
  };

  // ---------- Bölüm türleri ----------
  O.TURLER = {
    sira: { ad: 'Sıraya diz', anlat: 'Herkes konuşacak. Doğru sırayı bul.' },
    fazla: { ad: 'Fazla kişi', anlat: 'Yerden çok kişi var. Gerekmeyeni dışarıda bırak.' },
    kayip: { ad: 'Boş yerler', anlat: 'Bazı yerler dolu. Boş yerlere kim gelmeli?' },
    ters: { ad: 'Geriye doğru', anlat: 'Sonucu biliyoruz. İlk söylenen neydi?' },
  };
  // Bir birimdeki sekiz bölüm kolaydan zora gider. destek: laf, dizdikçe adım adım görünür.
  // 1. sınıf henüz okumuyor: tek seçimle başlar, en çok üç kişi dizilir, laf hep adım adım görünür.
  const PLAN_ILK = [
    { tur: 'fazla', yer: 1, fazla: 1 }, { tur: 'fazla', yer: 1, fazla: 2 }, { tur: 'sira', yer: 2 }, { tur: 'sira', yer: 2 },
    { tur: 'fazla', yer: 2, fazla: 1 }, { tur: 'kayip', yer: 3, bos: 2 }, { tur: 'fazla', yer: 2, fazla: 1 }, { tur: 'sira', yer: 3 },
  ];
  const PLAN_KOLAY = [
    { tur: 'sira', yer: 2, destek: 1 }, { tur: 'fazla', yer: 2, fazla: 1, destek: 1 }, { tur: 'sira', yer: 3, destek: 1 },
    { tur: 'ters', yer: 2 }, { tur: 'fazla', yer: 3, fazla: 1, destek: 1 }, { tur: 'kayip', yer: 4, bos: 2 },
    { tur: 'ters', yer: 3 }, { tur: 'sira', yer: 4 },
  ];
  const PLAN_ZOR = [
    { tur: 'sira', yer: 3, destek: 1 }, { tur: 'fazla', yer: 3, fazla: 1, destek: 1 }, { tur: 'ters', yer: 3 },
    { tur: 'sira', yer: 4 }, { tur: 'kayip', yer: 4, bos: 2, fazla: 1 }, { tur: 'fazla', yer: 3, fazla: 2 },
    { tur: 'ters', yer: 4 }, { tur: 'fazla', yer: 4, fazla: 1 },
  ];
  O.plan = birim => birim.plan || (birim.sinif === 1 ? PLAN_ILK : birim.sinif === 2 ? PLAN_KOLAY : PLAN_ZOR);

  // ---------- Bölüm üretimi ----------
  const ayniKisi = (a, b) => a.tip === b.tip && String(a.p) === String(b.p);
  const sigar = (oyun, liste, k) => !liste.some(x => ayniKisi(x, k)) && liste.filter(x => x.tip === k.tip).length < oyun.tipler[k.tip].kim.length;

  // Başlangıçtan rastgele yürür: her adım durumu gerçekten değiştirir, hiçbir duruma ikinci kez uğramaz.
  function yuru(oyun, birim, yer, R, siki) {
    const bas = oyun.basla(birim, R, siki);
    let durum = bas;
    const kisiler = [], gorulen = new Set([oyun.anahtar(bas)]);
    while (kisiler.length < yer) {
      let bulundu = false;
      for (const [tip, p] of R.karistir(oyun.havuz(birim, durum, R, siki))) {
        const k = { tip, p };
        if (!sigar(oyun, kisiler, k)) continue;
        const yeni = uygula(oyun, durum, k);
        if (yeni.hata || gorulen.has(oyun.anahtar(yeni)) || oyun.ara?.(yeni, birim, siki) === false) continue;
        kisiler.push(k); durum = yeni; gorulen.add(oyun.anahtar(yeni)); bulundu = true;
        break;
      }
      if (!bulundu) return null;
    }
    return { bas, kisiler };
  }

  // Tek bir bölüm kurar. gorulen: aynı birimde tekrar olmasın diye önceki bölümlerin imzaları.
  O.kur = function (oyun, birim, ayar, tohum, gorulen = new Set()) {
    const { tur, yer, fazla = 0, bos = 0 } = ayar, resimli = birim.sinif === 1, destek = resimli || !!ayar.destek;
    const R = O.rastgele(tohum), DENEME = 900;
    const sinir = tur === 'ters' ? 1 : tur === 'kayip' || yer === 1 || yer === 2 && !fazla ? 0.5 : 0.34;
    let yedek = null, yedekOran = 1;
    for (let d = 0; d < DENEME; d++) {
      const siki = d < DENEME * 0.6;
      const yol = oyun.yol ? oyun.yol(birim, yer, R, siki) : yuru(oyun, birim, yer, R, siki);
      if (!yol) continue;
      const adimlar = O.fisilda(oyun, yol.bas, yol.kisiler), hedef = adimlar.at(-1);
      if (hedef.hata || O.ayni(oyun, yol.bas, hedef) || oyun.hedefUygun?.(hedef, birim, siki, yol.bas) === false) continue;
      const imza = `${oyun.anahtar(yol.bas)}>${oyun.anahtar(hedef)}`;
      if (gorulen.has(imza)) continue;

      const kisiler = yol.kisiler.slice();
      for (const durum of R.karistir(adimlar)) {
        for (const [tip, p] of R.karistir(oyun.havuz(birim, durum, R, false))) {
          if (kisiler.length === yer + fazla) break;
          if (sigar(oyun, kisiler, { tip, p })) kisiler.push({ tip, p });
        }
      }
      if (kisiler.length < yer + fazla) continue;

      // Kişiler listede çözüm sırasıyla durmasın.
      const dizi = tur === 'ters' ? kisiler.map((_, i) => i) : R.karistir(kisiler.map((_, i) => i));
      const cozum = yol.kisiler.map((_, i) => dizi.indexOf(i));
      const kapali = tur === 'kayip' ? R.karistir(cozum.map((_, s) => s)).slice(0, yer - bos) : tur === 'ters' ? cozum.map((_, s) => s) : [];
      const sayac = {};
      const b = {
        oyun, birim, tur, yer, destek, resimli, bas: yol.bas, hedef, cozum, imza,
        kisiler: dizi.map(i => kisiler[i]).map(k => { const n = sayac[k.tip] = (sayac[k.tip] ?? -1) + 1; return { ...k, kim: oyun.tipler[k.tip].kim[n] }; }),
        sabit: cozum.map((i, s) => (kapali.includes(s) ? i : null)),
      };
      const z = O.coz(b);
      if (z.yasak || oyun.yasak?.(b.bas)) continue;
      if (tur === 'ters') {
        b.secenekler = cildir(b, R);
        if (b.secenekler) return b;
        continue;
      }
      // Listedeki sıra zaten doğruysa düşünmeden çözülür.
      if (tur === 'sira' && z.cozumler.some(c => c.every((x, i) => x === i))) continue;
      const oran = z.cozumler.length / z.toplam;
      if (oran <= sinir) return b;
      if (oran < yedekOran) [yedek, yedekOran] = [b, oran];
    }
    return yedek;
  };

  // Geriye doğru bölümünde dört seçenek: yalnızca biri hedefe ulaşır.
  function cildir(b, R) {
    const { oyun, birim } = b, liste = [b.bas], var_ = new Set([oyun.anahtar(b.bas)]);
    for (let d = 0; d < 80 && liste.length < 4; d++) {
      const x = oyun.benzer ? oyun.benzer(b.bas, birim, R) : oyun.basla(birim, R, false);
      if (!x || x.hata || var_.has(oyun.anahtar(x)) || oyun.yasak?.(x)) continue;
      const adimlar = O.fisilda(oyun, x, b.cozum.map(i => b.kisiler[i]));
      if (O.ayni(oyun, adimlar.at(-1), b.hedef) || adimlar.some(a => !a.hata && oyun.yasak?.(a))) continue;
      var_.add(oyun.anahtar(x));
      liste.push(x);
    }
    return liste.length === 4 ? R.karistir(liste) : null;
  }

  // ---------- Oyunlar ve bölümler ----------
  O.oyunlar = [];
  O.oyunEkle = oyun => { O.oyunlar.push(oyun); };
  O.oyun = id => O.oyunlar.find(x => x.id === id);
  O.DERSLER = [
    { id: 'okuma', ad: 'Okuma Yazma' },
    { id: 'turkce', ad: 'Türkçe' },
    { id: 'matematik', ad: 'Matematik' },
  ];
  O.BOLUM_SAYISI = 8;
  O.bolumId = (oyun, birim, i) => `${oyun.id}-${birim.id}-${i + 1}`;
  const kasa = new Map();
  // Birimin bütün bölümleri. Tohum bölümün kimliğidir; ilk açılışta üretilir, sonra saklanır.
  O.bolumler = function (oyun, birim) {
    const ad = `${oyun.id}-${birim.id}`;
    if (!kasa.has(ad)) {
      const gorulen = new Set();
      kasa.set(ad, O.plan(birim).map((ayar, i) => {
        const b = O.kur(oyun, birim, ayar, `okul 1 ${O.bolumId(oyun, birim, i)}`, gorulen);
        if (!b) return null;
        gorulen.add(b.imza);
        return Object.assign(b, { id: O.bolumId(oyun, birim, i), no: i });
      }));
    }
    return kasa.get(ad);
  };
  // Sınırsız alıştırma: birimin planından rastgele bir tür, rastgele bir tohum.
  O.alistirma = function (oyun, birim, tohum) {
    const R = O.rastgele(tohum);
    for (let i = 0; i < 6; i++) {
      const b = O.kur(oyun, birim, { ...R.sec(O.plan(birim)), destek: 0 }, `${tohum} ${i}`);
      if (b) return Object.assign(b, { alistirma: true });
    }
    return O.bolumler(oyun, birim)[0];
  };

  // ---------- Günün fısıltısı ----------
  const ikiHane = n => String(n).padStart(2, '0');
  O.gunKodu = t => `${t.getFullYear()}-${ikiHane(t.getMonth() + 1)}-${ikiHane(t.getDate())}`;
  O.sinifBirimleri = sinif => O.oyunlar.flatMap(oyun => oyun.birimler.filter(b => b.sinif === sinif).map(birim => ({ oyun, birim })));
  // Yalnızca tarihten ve sınıftan üretilir: internet gerekmez, sınıftaki herkes aynı bulmacayı görür.
  O.gunluk = function (gun, sinif) {
    const R = O.rastgele(`gun ${gun} ${sinif}`), birimler = O.sinifBirimleri(sinif), okumasiz = birimler.filter(x => x.birim.okumasiz);
    // 1. sınıfta herkes oynayabilsin diye yalnızca okuma gerektirmeyen konulardan gelir.
    const { oyun, birim } = R.sec(okumasiz.length ? okumasiz : birimler);
    const ayar = { ...R.sec(O.plan(birim).slice(2)), destek: 0 };
    const b = O.kur(oyun, birim, ayar, `gun ${gun} ${sinif}`) || O.alistirma(oyun, birim, `gun ${gun} ${sinif}`);
    return Object.assign(b, { id: `gun-${gun}-${sinif}`, gun, alistirma: false });
  };
  O.seri = function (gunler, bugun) {
    const [y, a, g] = bugun.split('-').map(Number), t = new Date(y, a - 1, g, 12);
    if (!gunler[bugun]) t.setDate(t.getDate() - 1);
    let n = 0;
    while (gunler[O.gunKodu(t)]) { n++; t.setDate(t.getDate() - 1); }
    return n;
  };

  // ---------- İlerleme ----------
  // Çözülenler ve çözülmemiş ilk üç bölüm açıktır: takılan çocuk atlayıp devam edebilir.
  O.ACIK_BOLUM = 3;
  O.bolumAcik = function (oyun, birim, i, yildiz) {
    const cozulmemis = O.plan(birim).map((_, j) => j).filter(j => !yildiz[O.bolumId(oyun, birim, j)]);
    return !cozulmemis.includes(i) || cozulmemis.indexOf(i) < O.ACIK_BOLUM;
  };
  O.yildizHesapla = (yanlis, ipucu) => Math.max(1, 3 - yanlis - ipucu);

  // Eldeki dizilişe en yakın çözüme göre ilk yanlış yeri söyler: { yer, kisi }. Daha önce ipucuyla yerleşenler (kilit) yerinde kalır.
  O.ipucu = function (b, sira, kilit = []) {
    const uyum = c => c.filter((x, i) => x === sira[i]).length;
    const c = O.coz(b).cozumler.filter(x => kilit.every(i => x[i] === sira[i])).sort((x, y) => uyum(y) - uyum(x))[0];
    const yer = c.findIndex((x, i) => x !== sira[i]);
    return yer < 0 ? null : { yer, kisi: c[yer] };
  };

  // ---------- Ortak yardımcılar ----------
  O.esc = s => String(s).replace(/[&<>"']/g, ch => `&#${ch.charCodeAt(0)};`);
  O.buyuk = s => s.toLocaleUpperCase('tr');
  // Kural resimlerinin parçası. sinif: yeni (eklenen), degis (değişen), sil (atılan), bos (dokunulmayan)
  O.kutu = (sinif, ic = '') => `<i class="kutu ${sinif}">${ic}</i>`;
  O.basBuyuk = s => O.buyuk(s[0]) + s.slice(1);
})(globalThis.Okul ??= {});
