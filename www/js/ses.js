// Ses efektleri Web Audio ile üretilir, okuma tarayıcının Türkçe sesiyle yapılır. Hiçbir şey dışarı gönderilmez.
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
  function nota(frekans, bas, sure, { tip = 'triangle', guc = 0.5, son = frekans, suzgec = 0 } = {}) {
    const t = ctx.currentTime + bas, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tip;
    o.frequency.setValueAtTime(frekans, t);
    o.frequency.exponentialRampToValueAtTime(son, t + sure);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(guc, t + Math.min(0.02, sure / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    o.connect(g);
    if (suzgec) {
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass'; f.frequency.value = suzgec; f.Q.value = 2;
      g.connect(f).connect(cikis);
    } else g.connect(cikis);
    o.start(t);
    o.stop(t + sure + 0.02);
  }
  const SESLER = {
    tik: () => nota(520, 0, 0.06, { son: 700, guc: 0.3 }),
    cikar: () => nota(420, 0, 0.07, { son: 260, guc: 0.3 }),
    ipucu: () => [660, 880].forEach((f, i) => nota(f, i * 0.09, 0.16, { guc: 0.3 })),
    kazan: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, i * 0.11, i === 3 ? 0.5 : 0.18)),
    // Yanlışta ceza gibi değil, "bir daha bakalım" gibi iki yumuşak nota
    olmadi: () => [392, 349].forEach((f, i) => nota(f, i * 0.16, 0.22, { guc: 0.3 })),
    mirilti: ad => [1, 1.18, 0.92, 1.08].forEach((x, i) =>
      nota(O.TON[ad] * x, i * 0.1, 0.09, { tip: 'sawtooth', guc: 0.8, son: O.TON[ad] * x * 0.9, suzgec: [700, 1100, 600, 900][i] })),
  };
  O.cal = (ad, ...a) => { if (hazir()) SESLER[ad](...a); };

  // ---------- Sesli okuma ----------
  const konusma = window.speechSynthesis;
  let turkce = null;
  function sesBul() {
    turkce = konusma?.getVoices().find(v => /^tr/i.test(v.lang)) || null;
    document.documentElement.classList.toggle('okur', !!turkce);
  }
  if (konusma) { sesBul(); konusma.addEventListener?.('voiceschanged', sesBul); }
  O.sus = () => konusma?.cancel();
  O.seslendir = function (metin) {
    if (!turkce) return;
    konusma.cancel();
    const s = new SpeechSynthesisUtterance(metin.replace(/[“”]/g, ''));
    s.voice = turkce; s.lang = 'tr-TR'; s.rate = 0.85;
    konusma.speak(s);
  };
  // Çocuk düğmeye basmadan kendiliğinden okunanlar: oyun sesi kapalıysa susar.
  O.anlat = metin => { if (O.sesAcik) O.seslendir(metin); };
})(globalThis.Okul);
