// Fısıltı motoru: bütün oyunların ortak kuralları.
// Bir "durum" (sayı, kelime, saat, şekil...) arkadaştan arkadaşa geçer; dokunulan herkes onu kendi kuralıyla değiştirir.
// Oyuncu arkadaşlarına birer birer dokunur, durum o anda değişir. Hedefe varınca bölüm biter.
//
// Tarayıcıda <script> ile, Node'da require ile çalışır. Her oyun kendini O.oyunEkle ile tanıtır:
//   id, ad, ders, simge, ozet      menüde görünenler
//   birimler                       müfredattaki yerine göre bölüm kümeleri: { id, sinif, ad, kazanim, hikaye, okumasiz, plan }
//   tipler                         kişi kuralları: { kim: [adlar], rozet(p), kural(p), uygula(durum, p) }; 1. sınıfta geçenlerde resim(p)
//   basla(birim, R, siki)          rastgele bir başlangıç durumu
//   havuz(birim, durum, R, siki)   o duruma uyabilecek kişiler: [[tip, p], ...]
//   anahtar(durum)                 iki durumu karşılaştırmaya yarayan yazı
//   oku(durum)                     sesli okunacak yazı
//   ciz(durum, { onceki, destek, resimli, kart }) ekrandaki görünüş (HTML); kart: 'simdi' ya da 'hedef' kartında
// İsteğe bağlı: yol (kendi çözüm yolunu kurar), ara (ara durum uygun mu), hedefUygun, yasak, metin (uzun okunuş).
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

  // Bütün sıraları dener. toplam: sıra sayısı, cozum: hedefe ulaşan sıra sayısı, yasak: yolda uygunsuz bir kelime çıkıyor mu
  function dene(oyun, bas, kisiler, yer, hedef) {
    let cozum = 0, yasak = false, toplam = 1;
    for (let i = 0; i < yer; i++) toplam *= kisiler.length - i;
    (function ilerle(durum, kalan, adim) {
      if (adim === yer) { if (O.ayni(oyun, durum, hedef)) cozum++; return; }
      kalan.forEach((k, i) => {
        const yeni = uygula(oyun, durum, k);
        if (yeni.hata) return;
        if (oyun.yasak?.(yeni)) yasak = true;
        ilerle(yeni, kalan.filter((_, j) => j !== i), adim + 1);
      });
    })(bas, kisiler, 0);
    return { toplam, cozum, yasak };
  }

  // Bu durumdan hedefe en kısa yol: dokunulacak kişilerin numaraları; en çok `hak` adımda varılamıyorsa null.
  O.yolBul = function (b, durum, kullanilan, hak) {
    for (let boy = 1; boy <= hak; boy++) {
      const yol = (function ara(x, kullanildi, kalan) {
        if (!kalan) return O.ayni(b.oyun, x, b.hedef) ? [] : null;
        for (const [i, k] of b.kisiler.entries()) {
          if (kullanildi.includes(i)) continue;
          const yeni = uygula(b.oyun, x, k);
          if (yeni.hata || O.ayni(b.oyun, yeni, x)) continue;
          const devam = ara(yeni, [...kullanildi, i], kalan - 1);
          if (devam) return [i, ...devam];
        }
        return null;
      })(durum, kullanilan, boy);
      if (yol) return yol;
    }
    return null;
  };

  // Şimdi dokunulması gereken arkadaş: duraklar görünüyorsa sıradaki durağa, gizliyse hedefe götüren. Yol yoksa null.
  O.siradaki = function (b, durum, dokunulan) {
    if (b.gizli) return O.yolBul(b, durum, dokunulan, b.yer - dokunulan.length)?.[0] ?? null;
    const i = b.kisiler.findIndex((k, j) => { if (dokunulan.includes(j)) return false; const y = uygula(b.oyun, durum, k); return !y.hata && O.ayni(b.oyun, y, b.duraklar[dokunulan.length]); });
    return i < 0 ? null : i;
  };

  // ---------- Bölüm planı ----------
  // Bir birimdeki sekiz bölüm [kaç arkadaş gerekir, kaç arkadaş fazla, ara duraklar gizli mi] diye yazılır.
  // 1. sınıfta hepsi tek dokunuştur. Sonra her dokunuşun kendi hedefi (durağı) olur, çocuk her an tek soru çözer;
  // yalnızca 3 ve 4. sınıfın son iki bölümünde duraklar gizlidir.
  const planla = l => l.map(([yer, fazla, gizli], i) => ({ yer, fazla, gizli: !!gizli, destek: i < 3 }));
  const PLANLAR = [
    planla([[1, 1], [1, 1], [1, 1], [1, 2], [1, 2], [1, 2], [1, 3], [1, 3]]),
    planla([[1, 1], [1, 2], [1, 2], [2, 1], [2, 1], [2, 2], [3, 1], [3, 1]]),
    planla([[1, 2], [1, 2], [2, 1], [2, 2], [3, 1], [3, 2], [2, 2, true], [3, 1, true]]),
  ];
  O.plan = birim => PLANLAR[Math.min(birim.sinif, 3) - 1];

  // ---------- Bölüm üretimi ----------
  const ayniKisi = (a, b) => a.tip === b.tip && String(a.p) === String(b.p);
  const sigar = (oyun, liste, k) => !liste.some(x => ayniKisi(x, k)) && liste.filter(x => x.tip === k.tip).length < oyun.tipler[k.tip].kim.length;

  // “50’den küçükse…” gibi koşullu kurallar zor gelir: 3. sınıftan önce ve bir konunun ilk üç bölümünde yoktur.
  const havuz = (oyun, birim, ayar, durum, R, siki) => oyun.havuz(birim, durum, R, siki).filter(([tip]) => !oyun.tipler[tip].kosul || (birim.sinif > 2 && !ayar.destek));

  // Başlangıçtan rastgele yürür: her adım durumu gerçekten değiştirir, hiçbir duruma ikinci kez uğramaz.
  function yuru(oyun, birim, ayar, R, siki) {
    const bas = oyun.basla(birim, R, siki);
    let durum = bas;
    const kisiler = [], gorulen = new Set([oyun.anahtar(bas)]);
    while (kisiler.length < ayar.yer) {
      let bulundu = false;
      for (const [tip, p] of R.karistir(havuz(oyun, birim, ayar, durum, R, siki))) {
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
    const { yer, fazla, gizli } = ayar, resimli = birim.sinif === 1, R = O.rastgele(tohum), DENEME = 900;
    const sinir = yer === 1 || yer === 2 && !fazla ? 0.5 : 0.34;
    let yedek = null, yedekKusur = Infinity;
    for (let d = 0; d < DENEME; d++) {
      const siki = d < DENEME * 0.6;
      const yol = oyun.yol ? oyun.yol(birim, yer, R, siki) : yuru(oyun, birim, ayar, R, siki);
      if (!yol) continue;
      const adimlar = O.fisilda(oyun, yol.bas, yol.kisiler), hedef = adimlar.at(-1);
      if (hedef.hata || O.ayni(oyun, yol.bas, hedef) || oyun.hedefUygun?.(hedef, birim, siki, yol.bas) === false) continue;
      const imza = `${oyun.anahtar(yol.bas)}>${oyun.anahtar(hedef)}`;
      if (gorulen.has(imza)) continue;

      const kisiler = yol.kisiler.slice();
      for (const durum of R.karistir(adimlar)) {
        for (const [tip, p] of R.karistir(havuz(oyun, birim, ayar, durum, R, false))) {
          if (kisiler.length === yer + fazla) break;
          if (sigar(oyun, kisiler, { tip, p })) kisiler.push({ tip, p });
        }
      }
      if (kisiler.length < yer + fazla) continue;

      // Kişiler listede çözüm sırasıyla durmasın.
      const dizi = R.karistir(kisiler.map((_, i) => i)), sayac = {};
      const b = {
        oyun, birim, yer, gizli, duraklar: adimlar.slice(1), resimli, destek: resimli || !!ayar.destek, bas: yol.bas, hedef, imza, cozum: yol.kisiler.map((_, i) => dizi.indexOf(i)),
        kisiler: dizi.map(i => kisiler[i]).map(k => { const n = sayac[k.tip] = (sayac[k.tip] ?? -1) + 1; return { ...k, kim: oyun.tipler[k.tip].kim[n] }; }),
      };
      const z = dene(oyun, b.bas, b.kisiler, yer, hedef);
      if (z.yasak || oyun.yasak?.(b.bas)) continue;
      const kisa = O.yolBul(b, b.bas, [], yer).length < yer;
      let kusur;
      if (gizli) {
        // Rastgele dokunarak çözülmesin.
        const oran = z.cozum / z.toplam;
        kusur = (oran > sinir ? oran : 0) + (kisa ? 0.4 : 0);
      } else {
        // Her durağa götüren tek bir arkadaş olsun; fazla arkadaşlardan en az biri de gerçekten yanıltsın.
        const cift = adimlar.slice(1).filter((durak, n) => b.kisiler.filter((k, i) => { const y = uygula(oyun, adimlar[n], k); return !b.cozum.slice(0, n).includes(i) && !y.hata && O.ayni(oyun, y, durak); }).length > 1).length;
        const yaniltan = b.kisiler.some((k, i) => { const y = uygula(oyun, b.bas, k); return !b.cozum.includes(i) && !y.hata && !O.ayni(oyun, y, b.bas); });
        kusur = cift * 2 + (kisa ? 1 : 0) + (yaniltan ? 0 : 0.5);
      }
      if (!kusur) return b;
      if (kusur < yedekKusur) [yedek, yedekKusur] = [b, kusur];
    }
    return yedek;
  };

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
      const b = O.kur(oyun, birim, { ...R.sec(O.plan(birim)), destek: false }, `${tohum} ${i}`);
      if (b) return Object.assign(b, { alistirma: true });
    }
    return O.bolumler(oyun, birim)[0];
  };

  // ---------- Günün sorusu ----------
  const ikiHane = n => String(n).padStart(2, '0');
  O.gunKodu = t => `${t.getFullYear()}-${ikiHane(t.getMonth() + 1)}-${ikiHane(t.getDate())}`;
  O.sinifBirimleri = sinif => O.oyunlar.flatMap(oyun => oyun.birimler.filter(b => b.sinif === sinif).map(birim => ({ oyun, birim })));
  // Yalnızca tarihten ve sınıftan üretilir: internet gerekmez, sınıftaki herkes aynı bulmacayı görür.
  O.gunluk = function (gun, sinif) {
    const R = O.rastgele(`gun ${gun} ${sinif}`), birimler = O.sinifBirimleri(sinif), okumasiz = birimler.filter(x => x.birim.okumasiz);
    // 1. sınıfta herkes oynayabilsin diye yalnızca okuma gerektirmeyen konulardan gelir.
    const { oyun, birim } = R.sec(okumasiz.length ? okumasiz : birimler);
    const ayar = { ...R.sec(O.plan(birim).slice(2)), destek: false };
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

  // ---------- Ortak yardımcılar ----------
  O.esc = s => String(s).replace(/[&<>"']/g, ch => `&#${ch.charCodeAt(0)};`);
  O.buyuk = s => s.toLocaleUpperCase('tr');
  // Kural resimlerinin parçası. sinif: yeni (eklenen), degis (değişen), sil (atılan), bos (dokunulmayan)
  O.kutu = (sinif, ic = '') => `<i class="kutu ${sinif}">${ic}</i>`;
  O.basBuyuk = s => O.buyuk(s[0]) + s.slice(1);
})(globalThis.Okul ??= {});
