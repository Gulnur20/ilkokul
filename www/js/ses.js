// Ses efektleri Web Audio ile üretilir. Okuma, tarayıcının Türkçe sesiyle yapılır; bazı tarayıcıların sesi çevrim içidir,
// o zaman okunan cümle (yalnızca sorunun yazısı) tarayıcının ses hizmetine gider.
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
  const SESLER = {
    tik: () => nota(520, 0, 0.06, 0.3, 700),
    dogru: () => [659, 880].forEach((f, i) => nota(f, i * 0.1, 0.2)),
    // Yanlışta ceza gibi değil, "bir daha bakalım" gibi iki yumuşak nota
    olmadi: () => [392, 349].forEach((f, i) => nota(f, i * 0.16, 0.22, 0.3)),
    kazan: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, i * 0.11, i === 3 ? 0.5 : 0.18)),
  };
  O.cal = ad => { if (hazir()) SESLER[ad](); };

  // ---------- Sesli okuma ----------
  const konusma = window.speechSynthesis, bozuk = new Set();
  let turkce = null, saat = 0, sira = [], tur = 0;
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
  O.sus = () => { tur++; clearTimeout(saat); sira = []; konusma?.cancel(); };
  // Cümle cümle okur: aralarda doğal durak olur, uzun metin yarıda kesilmez.
  O.seslendir = function (metin, gecikme = 0) {
    if (!turkce) return;
    O.sus();
    const benim = tur, cumleler = O.konus(metin).match(/[^.!?:]+[.!?:]+/g) || [];
    const oku = bas => {
      sira = cumleler.slice(bas).map((c, i) => {
        const s = new SpeechSynthesisUtterance(c.trim());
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
    // Susturmanın hemen ardından gelen söz bazı tarayıcılarda ilk hecesini yutar.
    saat = setTimeout(oku, 60 + gecikme, 0);
  };
  // Çocuk düğmeye basmadan kendiliğinden okunanlar: oyun sesi kapalıysa susar.
  O.anlat = (metin, gecikme) => { if (O.sesAcik) O.seslendir(metin, gecikme); };
})(globalThis.Okul);
