// Ses efektleri Web Audio ile üretilir. Okuma, önceden hazırlanmış kayıtlardan çalınır (www/ses, araclar/seslendir.mjs üretir).
// Kaydı olmayan sözü (3 ve 4. sınıfın rastgele alıştırma soruları) tarayıcının Türkçe sesi okur; bazı tarayıcıların sesi
// çevrim içidir, o zaman okunan cümle (yalnızca sorunun yazısı) tarayıcının ses hizmetine gider.
(function (O) {
  let ctx = null, cikis = null;
  O.sesAcik = true;
  function hazir() {
    if (!O.sesAcik) return false;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    if (!ctx) {
      ctx = new AC();
      cikis = ctx.createGain();
      cikis.gain.value = 0.3;
      cikis.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }
  function nota(frekans, bas, sure, guc = 0.4, son = frekans) {
    const t = ctx.currentTime + bas, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(frekans, t);
    o.frequency.exponentialRampToValueAtTime(son, t + sure);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(guc, t + Math.min(0.02, sure / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    o.connect(g).connect(cikis);
    o.start(t);
    o.stop(t + sure + 0.02);
  }
  // El çırpma: tiz tarafı süzülmüş, çok kısa bir hışırtı
  function cirp() {
    const n = Math.round(ctx.sampleRate * 0.12), b = ctx.createBuffer(1, n, ctx.sampleRate), v = b.getChannelData(0), k = ctx.createBufferSource(), f = ctx.createBiquadFilter();
    for (let i = 0; i < n; i++) v[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.018));
    k.buffer = b;
    f.type = 'bandpass'; f.frequency.value = 1300; f.Q.value = 0.8;
    const g = ctx.createGain();
    g.gain.value = 2.2;
    k.connect(f).connect(g).connect(cikis);
    k.start();
  }
  const SESLER = {
    alkis: cirp,
    tik: () => nota(520, 0, 0.06, 0.3, 700),
    dogru: () => [659, 880].forEach((f, i) => nota(f, i * 0.1, 0.2)),
    // Yanlışta ceza gibi değil, "bir daha bakalım" gibi iki yumuşak nota
    olmadi: () => [392, 349].forEach((f, i) => nota(f, i * 0.16, 0.22, 0.3)),
    kazan: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, i * 0.11, i === 3 ? 0.5 : 0.18)),
  };
  O.cal = ad => { if (hazir()) SESLER[ad](); };

  // ---------- Kayıtlar ----------
  const kayitlar = O.sesler ?? new Set(), adres = c => { const k = O.sesKodu(c); return `ses/${k[0]}/${k}.mp3`; };
  const kayitVar = c => kayitlar.has(O.sesKodu(c));
  O.kayitli = metin => { const l = O.cumleler(metin); return !!l.length && l.every(kayitVar); };
  // İki çalar sırayla kullanılır: biri okurken öbürü sonraki cümleyi yükler.
  const calarlar = [new Audio(), new Audio()];
  calarlar.forEach(c => { c.preload = 'auto'; });
  // Telefonlar sese ancak bir dokunuştan sonra izin verir; ilk dokunuşta çalınan kısacık sessizlik bu izni alır.
  const SESSIZ = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==';
  document.addEventListener('click', () => calarlar.forEach(c => { if (!c.src) { c.src = SESSIZ; c.play().catch(() => {}); } }), { once: true, capture: true });
  // Sorunun kayıtlarını önceden indirir: düğmeye basınca beklemeden okunur, bağlantı kopsa da çalar.
  O.sesIndir = metin => { if (location.protocol !== 'file:') O.cumleler(metin).filter(kayitVar).forEach(c => fetch(adres(c)).catch(() => {})); };

  let saat = 0, tur = 0;
  // Cümleleri sırayla çalar. Kayıt açılamazsa kalanını cihazın sesi okur.
  function kayittanOku(cumleler, i = 0) {
    const benim = tur, c = calarlar[i % 2], sonraki = cumleler[i + 1];
    const sus = () => { c.onended = c.onerror = c.onplaying = null; clearTimeout(saat); };
    const olmadi = () => {
      if (benim !== tur) return;
      sus(); c.pause();
      if (turkce) cihazdanOku(cumleler.slice(i));
    };
    c.onended = () => {
      if (benim !== tur) return;
      sus();
      // İki nokta kısa, cümle sonu uzun duraktır.
      if (sonraki) saat = setTimeout(kayittanOku, /:$/.test(cumleler[i]) ? 120 : 330, cumleler, i + 1);
    };
    c.onerror = olmadi;
    c.onplaying = () => clearTimeout(saat);
    if (!c.src.endsWith(adres(cumleler[i]))) c.src = adres(cumleler[i]);
    c.currentTime = 0;
    saat = setTimeout(olmadi, 6000);
    // Dokunulmadan ses çalınmasına izin yoksa sessiz kalır.
    c.play().catch(e => { if (e.name === 'NotAllowedError' && benim === tur) sus(); });
    if (sonraki) calarlar[(i + 1) % 2].src = adres(sonraki);
  }

  // ---------- Cihazın sesi ----------
  const konusma = window.speechSynthesis, bozuk = new Set();
  let turkce = null, sira = [];
  // Cihazda birden çok Türkçe ses olabilir; en doğal olanı öne alınır.
  const puan = v => (/natural|neural|premium|enhanced|geliştirilmiş/i.test(v.name) ? 4 : 0) + (/emel|google|siri|yelda|online/i.test(v.name) ? 2 : 0) + (v.default ? 1 : 0);
  function sesBul() {
    const l = konusma.getVoices().filter(v => /^tr([-_]|$)/i.test(v.lang) && !bozuk.has(v.voiceURI));
    turkce = l.sort((a, b) => puan(b) - puan(a))[0] || null;
    document.documentElement.classList.toggle('okur', !!turkce);
  }
  if (konusma) {
    sesBul();
    konusma.addEventListener?.('voiceschanged', sesBul);
    // Telefonlar konuşmaya ancak bir dokunuştan sonra izin verir; ilk dokunuşta sessiz bir söz bu izni alır.
    document.addEventListener('click', () => { if (turkce && !konusma.speaking) konusma.speak(new SpeechSynthesisUtterance('')); }, { once: true, capture: true });
  }
  function cihazdanOku(cumleler) {
    const benim = tur;
    const oku = bas => {
      sira = cumleler.slice(bas).map((c, i) => {
        const s = new SpeechSynthesisUtterance(c);
        s.voice = turkce; s.lang = 'tr-TR'; s.rate = 0.9;
        // Çevrim içi ses bağlantı yokken çalışmaz; kalan cümleler cihazdaki öbür sesle okunur.
        s.onerror = e => {
          if (benim !== tur || bozuk.has(s.voice.voiceURI) || !/network|synthesis|unavailable/.test(e.error)) return;
          bozuk.add(s.voice.voiceURI);
          sesBul();
          konusma.cancel();
          if (turkce) saat = setTimeout(oku, 60, bas + i);
        };
        return s;
      });
      sira.forEach(s => konusma.speak(s));
    };
    oku(0);
  }

  // ---------- Okuma ----------
  O.sus = () => { tur++; clearTimeout(saat); calarlar.forEach(c => c.pause()); sira = []; konusma?.cancel(); };
  O.seslendir = function (metin, gecikme = 0) {
    O.sus();
    const cumleler = O.cumleler(metin), kayitlilar = cumleler.filter(kayitVar);
    // Bir sözün içinde iki ayrı ses duyulmasın: hepsinin kaydı yoksa hepsini cihaz okur.
    const kayittan = kayitlilar.length && (kayitlilar.length === cumleler.length || !turkce);
    if (!kayittan && !turkce) return;
    // Susturmanın hemen ardından gelen söz bazı tarayıcılarda ilk hecesini yutar.
    saat = setTimeout(() => (kayittan ? kayittanOku(kayitlilar) : cihazdanOku(cumleler)), 60 + gecikme);
  };
  // Çocuk düğmeye basmadan kendiliğinden okunanlar: oyun sesi kapalıysa susar.
  O.anlat = (metin, gecikme) => { if (O.sesAcik) O.seslendir(metin, gecikme); };
})(globalThis.Okul);
