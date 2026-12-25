// Resimler ve öğrenciler. Çizimlerin kendisi resimler.js dosyasındadır.
(function (O) {
  // Emojiler her cihazda başka görünür; ekrana basılmadan önce hepsinin yerine aynı elden çıkmış çizim konur.
  const desen = new RegExp(`<[^>]*>|(${Object.keys(O.CIZIMLER).join('|')})\uFE0F?`, 'gu');
  O.cizim = html => html.replace(desen, (hepsi, emoji) => (emoji ? `<svg class="cizim" viewBox="4 4 64 64" aria-hidden="true">${O.CIZIMLER[emoji]}</svg>` : hepsi));
  O.yuz = ad => `<svg class="yuz" viewBox="40 30 710 710" aria-hidden="true">${O.YUZLER[ad]}</svg>`;
  // Mırıltı tonu: her çocuğun sesi kendine özgü
  O.TON = Object.fromEntries(Object.keys(O.YUZLER).map((k, i) => [k, k === 'Suna' ? 210 : 230 + (i * 47) % 190]));
})(globalThis.Okul);
