// Fısıltı Okulu'nun öğrencileri ve Öğretmen Suna. Yüzler SVG ile çizilir, resim dosyası yoktur.
(function (O) {
  const G = {
    Ada: { ten: '#f2c29b', sac: '#7a3a1d', stil: 'kivircik', agiz: 'gulumse', zemin: '#ffd9a8' },
    Efe: { ten: '#d9a074', sac: '#2a2020', stil: 'diken', agiz: 'sirit', zemin: '#b9e4c9' },
    Defne: { ten: '#f5d0ae', sac: '#c98a2b', stil: 'uzun', agiz: 'gulumse', toka: '#e5483d', zemin: '#c9dcff' },
    Arda: { ten: '#e3ad83', sac: '#5a3420', stil: 'yana', agiz: 'duz', gozluk: 1, zemin: '#ffe58a' },
    Mert: { ten: '#cf9a70', sac: '#2f7de1', stil: 'kasket', agiz: 'sirit', zemin: '#ffd0c4' },
    Ece: { ten: '#f6d3b5', sac: '#3a2a1a', stil: 'bob', agiz: 'gulumse', gozluk: 1, zemin: '#bfe9e4' },
    Elif: { ten: '#e9b98f', sac: '#4b2d1a', stil: 'topuz', agiz: 'gulumse', toka: '#ffcf33', zemin: '#d5e8a4' },
    Can: { ten: '#efc7a3', sac: '#b5652c', stil: 'dagin', agiz: 'o', zemin: '#c4e3fb' },
    Umut: { ten: '#dba67d', sac: '#2f9e5b', stil: 'bere', agiz: 'gulumse', zemin: '#ffe0b8' },
    Lale: { ten: '#f3cba8', sac: '#1f1a1a', stil: 'dalgali', agiz: 'o', toka: '#ef6a8a', zemin: '#ffd3df' },
    Toprak: { ten: '#c68d62', sac: '#1f1a1a', stil: 'kivircik', agiz: 'sirit', zemin: '#d9e2ea' },
    Kaan: { ten: '#ecc09a', sac: '#8a4b2a', stil: 'diken', agiz: 'duz', kas: 1, zemin: '#cdeab9' },
    Selin: { ten: '#d9a074', sac: '#2a2020', stil: 'uzun', agiz: 'o', toka: '#2f7de1', zemin: '#ffe9a3' },
    Nil: { ten: '#f2c29b', sac: '#d9643a', stil: 'orgu', agiz: 'sirit', cil: 1, zemin: '#c3ecdf' },
    İpek: { ten: '#e6b08a', sac: '#5a3420', stil: 'orgu', agiz: 'gulumse', gozluk: 1, zemin: '#f7cfe0' },
    Suna: { ten: '#f0c8a4', sac: '#8f3f2b', stil: 'topuz', agiz: 'gulumse', gozluk: 1, kupe: '#ffcf33', zemin: '#ffcf33' },
  };
  const SAC = {
    kivircik: r => `<g fill="${r}"><circle cx="16" cy="22" r="10"/><circle cx="26" cy="13" r="11"/><circle cx="40" cy="13" r="11"/><circle cx="49" cy="23" r="10"/><circle cx="13" cy="34" r="7"/><circle cx="52" cy="35" r="7"/></g>`,
    diken: r => `<path fill="${r}" d="M14 28l2-14 6 7 4-12 6 9 5-11 4 11 6-8 2 12 3 6-38 4z"/>`,
    uzun: r => `<path fill="${r}" d="M12 54V30c0-14 9-20 20-20s20 6 20 20v24h-8V28c-4 2-16 2-24-4v30z"/>`,
    topuz: r => `<g fill="${r}"><circle cx="32" cy="9" r="7"/><path d="M13 30c0-12 8-18 19-18s19 6 19 18c-6-6-30-6-38 0z"/></g>`,
    bob: r => `<path fill="${r}" d="M10 46V29C10 15 20 9 32 9s22 6 22 20v17h-7V29c-10 1-20-1-25-7-2 4-3 6-5 8v16z"/>`,
    dagin: r => `<path fill="${r}" d="M13 30c-2-13 8-20 19-20s21 7 19 20c-4-5-8-7-12-7l-3 4-4-5-5 5-3-4c-4 1-8 3-11 7z"/><path d="M22 13l-4-7M32 11V3M42 13l4-7" stroke="${r}" stroke-width="4" stroke-linecap="round"/>`,
    bere: r => `<path fill="${r}" d="M12 27c0-12 9-17 20-17s20 5 20 17z"/><rect x="10" y="23" width="44" height="6" rx="3" fill="#fff"/><circle cx="32" cy="8" r="5" fill="#fff"/>`,
    yana: r => `<path fill="${r}" d="M12 32c-1-14 8-21 20-21 13 0 21 8 20 21-3-5-5-8-6-11-10 3-20 1-26-3-1 6-4 9-8 14z"/>`,
    dalgali: r => `<g fill="${r}"><path d="M12 32c0-14 9-21 20-21s20 7 20 21c-4-7-10-11-15-12-7 6-18 6-25 12z"/><circle cx="11" cy="36" r="5"/><circle cx="10" cy="45" r="6"/><circle cx="53" cy="36" r="5"/><circle cx="54" cy="45" r="6"/></g>`,
    kasket: r => `<path fill="${r}" d="M12 26c0-10 9-15 20-15s20 5 20 15zM30 26h26c0 3-4 4-8 4H30z"/>`,
    orgu: r => `<g fill="${r}"><path d="M13 31c0-13 8-20 19-20s19 7 19 20c-5-7-12-9-19-13-7 4-14 6-19 13z"/><circle cx="10" cy="38" r="5"/><circle cx="8" cy="46" r="4.5"/><circle cx="7" cy="53" r="3.5"/><circle cx="54" cy="38" r="5"/><circle cx="56" cy="46" r="4.5"/><circle cx="57" cy="53" r="3.5"/></g>`,
  };
  const AGIZ = {
    o: '<ellipse cx="32" cy="48" rx="3.4" ry="4.2" fill="#8c2a35"/>',
    duz: '<path d="M27 48.5h10" stroke="#8c2a35" stroke-width="2.4" stroke-linecap="round"/>',
    sirit: '<path d="M25 45q7 8 14 0z" fill="#fff" stroke="#8c2a35" stroke-width="2" stroke-linejoin="round"/>',
    gulumse: '<path d="M26 46q6 5 12 0" stroke="#8c2a35" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
  };
  O.yuz = function (ad) {
    const g = G[ad];
    const goz = '<g fill="#fff"><ellipse cx="25" cy="35" rx="4.5" ry="5"/><ellipse cx="39" cy="35" rx="4.5" ry="5"/></g><g fill="#1d2b53"><circle cx="25.5" cy="35.5" r="2.7"/><circle cx="38.5" cy="35.5" r="2.7"/></g>';
    return `<span class="yuz" style="background:${g.zemin}"><svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="38" rx="19" ry="20" fill="${g.ten}"/>${SAC[g.stil](g.sac)}${
      g.toka ? `<circle cx="46" cy="17" r="4" fill="${g.toka}"/>` : ''}${
      g.kas ? '<path d="M20 28h9M35 26l8-2" stroke="#1d2b53" stroke-width="2" stroke-linecap="round"/>' : ''}${goz}${
      g.gozluk ? '<g fill="none" stroke="#1d2b53" stroke-width="2"><circle cx="25" cy="35" r="7"/><circle cx="39" cy="35" r="7"/></g>' : ''}${
      g.cil ? '<g fill="#b8683f"><circle cx="19" cy="42" r="1"/><circle cx="22" cy="44" r="1"/><circle cx="42" cy="44" r="1"/><circle cx="45" cy="42" r="1"/></g>' : ''}${
      g.kupe ? `<g fill="${g.kupe}" stroke="#1d2b53"><circle cx="13" cy="47" r="2.6"/><circle cx="51" cy="47" r="2.6"/></g>` : ''}${AGIZ[g.agiz]}<ellipse cx="19" cy="44" rx="3" ry="2" fill="#ff7a6a" opacity=".45"/><ellipse cx="45" cy="44" rx="3" ry="2" fill="#ff7a6a" opacity=".45"/></svg></span>`;
  };
  // Mırıltı tonu: her çocuğun sesi kendine özgü
  O.TON = Object.fromEntries(Object.keys(G).map((k, i) => [k, k === 'Suna' ? 210 : 230 + (i * 47) % 190]));
})(globalThis.Okul);
