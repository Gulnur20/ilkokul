// Fısıltı Okulu arayüzü. Adresin # kısmı ekranı belirler: #/ ana ekran, #/harf oyun, #/harf/g1/3 bölüm,
// #/harf/g1/alistirma sınırsız alıştırma, #/gun günün fısıltısı, #/karne.
(function (O) {
  const { esc } = O;
  const ekran = document.getElementById('ekran'), pencere = document.getElementById('pencere');
  const az = matchMedia('(prefers-reduced-motion: reduce)');

  // ---------- Kayıt ----------
  // Yalnızca bu cihazda durur: { sinif, ses, yildiz: { bölüm: 1-3 }, gunluk: { tarih: yıldız }, alistirma: { birim: sayı } }
  const ANAHTAR = 'fisilti-okulu.1';
  const kayit = { sinif: 0, ses: true, yildiz: {}, gunluk: {}, alistirma: {} };
  try { Object.assign(kayit, JSON.parse(localStorage.getItem(ANAHTAR))); } catch { /* kayıt bozuksa baştan başlar */ }
  const kaydet = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(kayit)); } catch { /* gizli pencerede kayıt tutulamayabilir */ } };
  O.sesAcik = kayit.ses;

  // ---------- Küçük parçalar ----------
  const yildizYazi = n => `<span class="yildizlar" aria-hidden="true">${[1, 2, 3].map(i => `<i class="${i <= n ? 'dolu' : ''}">★</i>`).join('')}</span>`;
  const KILIT = '<svg class="kilit" viewBox="0 0 16 18" aria-hidden="true"><path d="M4 8V5a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/><rect x="1" y="8" width="14" height="10" rx="3" fill="currentColor"/></svg>';
  const OK = '<svg width="14" height="22" viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const HOPARLOR = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const dinle = (metin, ad = 'Sesli oku') => `<button class="dinle" data-dinle="${esc(metin)}" aria-label="${esc(ad)}">${HOPARLOR}</button>`;
  const ust = (geri, geriAd, baslik, alt, ek = '') => `<header class="ust"><a class="geri" href="${geri}" aria-label="${geriAd}">${OK}</a><div><h1 tabindex="-1">${baslik}</h1>${alt ? `<p>${alt}</p>` : ''}</div>${ek}${sesDugme()}</header>`;
  const sesDugme = () => `<button class="ses" data-is="ses" aria-pressed="${kayit.ses}" aria-label="Oyun sesi">${kayit.ses ? '🔔' : '🔕'}</button>`;
  const birimYildiz = (oyun, birim) => O.plan(birim).reduce((t, _, i) => t + (kayit.yildiz[O.bolumId(oyun, birim, i)] || 0), 0);
  const birimCozulen = (oyun, birim) => O.plan(birim).filter((_, i) => kayit.yildiz[O.bolumId(oyun, birim, i)]).length;
  const siniflar = oyun => [...new Set(oyun.birimler.map(b => b.sinif))];
  const OKUMASIZ = '<span class="okumasiz">Okuma gerekmez</span>';
  let bildirimSaati = 0;
  function bildir(metin) {
    const k = document.getElementById('bildirim');
    k.textContent = metin; k.classList.add('acik');
    clearTimeout(bildirimSaati);
    bildirimSaati = setTimeout(() => k.classList.remove('acik'), 2600);
  }

  // ---------- Ana ekran: okul binası ----------
  function anaCiz() {
    document.title = 'Fısıltı Okulu';
    const s = kayit.sinif, bugun = O.gunKodu(new Date());
    if (!s) {
      ekran.innerHTML = `<div class="karsila"><div class="karsila-yuzler" aria-hidden="true">${['Ada', 'Efe', 'Suna', 'Lale', 'Umut'].map(O.yuz).join('')}</div>
        <h1 tabindex="-1">Fısıltı Okulu</h1><p>Kulaktan kulağa oynanan ders oyunları</p>
        <h2>Kaçıncı sınıftasın?</h2><div class="sinif-sec buyuk">${[1, 2, 3, 4].map(n => `<button data-sinif="${n}"><b>${n}</b>. sınıf</button>`).join('')}</div></div>`;
      return;
    }
    const gunYildiz = kayit.yildiz[`gun-${bugun}-${s}`], seri = O.seri(kayit.gunluk, bugun);
    const tarih = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });
    ekran.innerHTML = `<header class="tabela"><div><h1 tabindex="-1">Fısıltı Okulu</h1><p>Bir söz dolaşıyor, herkes onu biraz değiştiriyor…</p></div>${sesDugme()}</header>
      <div class="sinif-sec" role="group" aria-label="Sınıfın">${[1, 2, 3, 4].map(n => `<button data-sinif="${n}" aria-pressed="${n === s}"><b>${n}</b>. sınıf</button>`).join('')}</div>
      <a class="gunluk" href="#/gun">${O.yuz('Suna')}<span><b>Günün fısıltısı</b><small>${tarih}${seri > 1 ? ` · ${seri} gün üst üste` : ''}</small></span><strong>${gunYildiz ? yildizYazi(gunYildiz) : 'Oyna'}</strong></a>
      <div class="bina ${s === 1 ? 'ilk' : ''}">
        <svg class="cati" viewBox="0 0 600 110" preserveAspectRatio="none" aria-hidden="true"><path d="M0 110 60 40h480l60 70z" fill="#c8402e"/><path d="M60 40h480l8 10H52z" fill="#a83223"/></svg>
        <svg class="can" viewBox="0 0 120 110" aria-hidden="true"><path d="M60 0v26" stroke="#1d2b53" stroke-width="4"/><path d="M60 3h30v18H60z" fill="#e5483d"/><path d="M22 58 60 24l38 34v52H22z" fill="#fff4d6"/><path d="M12 62 60 20l48 42" fill="none" stroke="#a83223" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><circle cx="60" cy="76" r="19" fill="#fff" stroke="#1d2b53" stroke-width="4"/><path d="M60 76V64M60 76l9 5" stroke="#1d2b53" stroke-width="3.5" stroke-linecap="round"/></svg>
        ${O.DERSLER.filter(ders => s > 1 || O.sinifBirimleri(1).some(x => x.oyun.ders === ders.id)).map(ders => `<section class="kat ${ders.id}"><h2>${ders.ad}</h2><div class="pencereler">${
          O.oyunlar.filter(x => x.ders === ders.id && (s > 1 || siniflar(x).includes(1))).map(oyun => {
            const benim = oyun.birimler.filter(b => b.sinif === s), var_ = benim.length > 0;
            const cozulen = benim.reduce((t, b) => t + birimCozulen(oyun, b), 0), toplam = benim.length * O.BOLUM_SAYISI;
            return `<a class="oda ${var_ ? '' : 'sonuk'}" href="#/${oyun.id}"><span class="simge" aria-hidden="true">${oyun.simge}</span><b>${oyun.ad}</b><small>${oyun.ozet}</small>${benim.some(b => b.okumasiz) ? OKUMASIZ : ''}<em>${var_ ? `${cozulen}/${toplam} bölüm` : `${siniflar(oyun).join(', ').replace(/, (\d)$/, ' ve $1')}. sınıf`}</em></a>`;
          }).join('')}</div></section>`).join('')}
        <div class="zemin"><button data-is="nasil">Nasıl oynanır?</button><a href="#/karne">Karnem</a></div>
      </div>
      <p class="dip">Türkiye Yüzyılı Maarif Modeli ilkokul öğretim programlarına göre hazırlandı. İlerleme yalnızca bu cihazda saklanır.</p>`;
  }

  // ---------- Oyun ekranı: birimler ve bölümler ----------
  function oyunCiz(oyun) {
    document.title = `${oyun.ad} · Fısıltı Okulu`;
    const birimler = oyun.birimler.slice().sort((a, b) => (b.sinif === kayit.sinif) - (a.sinif === kayit.sinif));
    ekran.innerHTML = `${ust('#/', 'Okula dön', `<span aria-hidden="true">${oyun.simge}</span> ${oyun.ad}`, oyun.ozet)}
      <div class="birimler">${birimler.map(birim => {
        const kok = `#/${oyun.id}/${birim.id}`, sayi = kayit.alistirma[`${oyun.id}-${birim.id}`] || 0;
        return `<section class="birim"><h2>${esc(birim.ad)}</h2><p class="etiketler"><span>${birim.sinif}. sınıf</span><span>${birimYildiz(oyun, birim)}/${O.BOLUM_SAYISI * 3} yıldız</span>${birim.okumasiz ? OKUMASIZ : ''}</p><div class="hikaye"><p>${esc(birim.hikaye)}</p>${dinle(birim.hikaye)}</div>
          <div class="bolumler">${O.plan(birim).map((a, i) => {
            const y = kayit.yildiz[O.bolumId(oyun, birim, i)] || 0, acik = O.bolumAcik(oyun, birim, i, kayit.yildiz);
            return acik ? `<a class="bolum ${y ? 'cozuldu' : ''}" href="${kok}/${i + 1}" aria-label="Bölüm ${i + 1}, ${O.TURLER[a.tur].ad}, ${y ? `${y} yıldız` : 'çözülmedi'}"><b>${i + 1}</b>${yildizYazi(y)}</a>`
              : `<span class="bolum kapali" role="img" aria-label="Bölüm ${i + 1}, kilitli"><b>${i + 1}</b>${KILIT}</span>`;
          }).join('')}</div>
          <a class="btn ikinci" href="${kok}/alistirma">Sınırsız alıştırma${sayi ? ` · ${sayi} çözdün` : ''}</a>
          <details><summary>Öğretmen ve veliler için</summary><p>${esc(birim.kazanim)}</p></details></section>`;
      }).join('')}</div>`;
  }

  // ---------- Karne ----------
  function karneCiz() {
    document.title = 'Karnem · Fısıltı Okulu';
    ekran.innerHTML = `${ust('#/', 'Okula dön', 'Karnem', 'Hangi konuda ne kadar yol aldın?')}
      ${[1, 2, 3, 4].sort((a, b) => (b === kayit.sinif) - (a === kayit.sinif)).map(s => `<section class="karne"><h2>${s}. sınıf</h2><table><thead><tr><th>Oyun</th><th>Konu</th><th>Bölüm</th><th>Yıldız</th></tr></thead><tbody>${
        O.DERSLER.flatMap(ders => O.sinifBirimleri(s).filter(x => x.oyun.ders === ders.id)).map(({ oyun, birim }) => `<tr><td><a href="#/${oyun.id}">${oyun.ad}</a></td><td>${esc(birim.ad)}<small>${esc(birim.kazanim)}</small></td><td>${birimCozulen(oyun, birim)}/${O.BOLUM_SAYISI}</td><td>${birimYildiz(oyun, birim)}/${O.BOLUM_SAYISI * 3}</td></tr>`).join('')}</tbody></table></section>`).join('')}
      <div class="dugmeler"><button class="btn ikinci" data-is="yazdir">Yazdır</button><button class="btn ikinci" data-is="sil">İlerlemeyi sil</button></div>`;
  }

  // ---------- Bölüm ----------
  // asama: kur (diziliyor), fisilti (laf dolaşıyor), sonuc
  let d = null, dolasim = 0;
  const siradaki = () => d.sira.map(i => (i === null ? null : d.b.kisiler[i]));
  const ters = () => d.b.tur === 'ters';
  const hazir = () => (ters() ? d.secim !== null : !d.sira.includes(null));

  function bolumAc(b, { baslik, geri, sonraki }) {
    d = { b, baslik, geri, sonraki, sira: b.sabit.slice(), secim: null, elenen: [], kilit: [], yanlis: 0, ipucu: 0, asama: 'kur' };
    document.title = `${b.oyun.ad} · Fısıltı Okulu`;
    ekran.innerHTML = `${b.resimli ? ust(geri, 'Geri dön', b.oyun.ad, gorev(), dinle(gorevSoz(), 'Görevi sesli oku')) : ust(geri, 'Geri dön', b.oyun.ad, baslik)}<div class="tahta" id="tahta"></div>`;
    tahtaCiz();
    if (b.resimli) O.anlat(gorevSoz());
    else if (!Object.keys(kayit.yildiz).length && !kayit.anlatildi) nasilAc();
  }

  const secenek = () => ({ destek: d.b.destek, resimli: d.b.resimli });
  // ---------- 1. sınıf: okuma bilmeden ----------
  // Kurallar resimle görünür, dokununca seslendirilir. İlk bölümde ve iki yanlıştan sonra el, dokunulacak yeri gösterir.
  const gorev = () => (d.b.tur === 'kayip' ? 'Boş yerleri doldur.' : d.b.tur === 'sira' ? 'Arkadaşları sıraya diz.' : `${{ 1: 'Bir', 2: 'İki', 3: 'Üç' }[d.b.yer]} arkadaş seç.`);
  const gorevSoz = () => `${gorev()} Başta ${d.b.oyun.oku(d.b.bas)} var. Öğretmen şunu istiyor: ${d.b.oyun.oku(d.b.hedef)}.`;
  function elNerede() {
    const { b } = d;
    if (!b.resimli || !((b.no === 0 && !kayit.yildiz[b.id]) || d.yanlis > 1)) return null;
    const ip = O.ipucu(b, d.sira, d.kilit);
    return !ip ? 'fisilda' : d.sira[ip.yer] === null ? `k${ip.kisi}` : `s${ip.yer}`;
  }
  function hedefKartlari() {
    const { b } = d, { oyun } = b;
    const kart = (ad, durum, sinif) => `<div class="kart ${sinif}"><div class="kart-ust"><span>${ad}</span>${durum && oyun.id !== 'saat' ? dinle(sinif === 'bas' && oyun.metin ? oyun.metin(durum) : oyun.oku(durum), `${sinif === 'bas' ? 'Başta' : 'Hedef'}: sesli oku`) : ''}</div><div class="durum">${durum ? oyun.ciz(durum, { ...secenek(), kart: sinif }) : '<b class="soru">?</b>'}</div></div>`;
    if (b.resimli) return `<div class="kartlar">${kart('💬 Başta', b.bas, 'bas')}<span class="gecis" aria-hidden="true">➜</span>${kart(`${O.yuz('Suna')} Hedef`, b.hedef, 'hedef')}</div>`;
    return `<div class="kartlar">${kart(ters() ? 'İlk söylenen' : 'Fısıldanan', ters() ? (d.secim === null ? null : b.secenekler[d.secim]) : b.bas, 'bas')}<span class="gecis" aria-hidden="true">➜</span>${kart('Hedef', b.hedef, 'hedef')}</div>`;
  }

  function tahtaCiz(odak) {
    const { b } = d, { oyun } = b, T = O.TURLER[b.tur];
    const dolu = !d.sira.includes(null);
    const serit = `<ol class="serit" aria-label="Sıra">${d.sira.map((i, s) => {
      if (i === null) return `<li><span class="yuz bos">${s + 1}</span></li>`;
      const k = b.kisiler[i], sabit = b.sabit[s] !== null || d.kilit.includes(s);
      return `<li>${sabit ? `<span class="yer sabit" title="${esc(k.kim)}">${O.yuz(k.kim)}<small>${k.kim}</small></span>`
        : `<button class="yer" data-cikar="${s}" data-odak="s${s}" aria-label="${s + 1}. sırada ${k.kim}, çıkar">${O.yuz(k.kim)}<small>${k.kim}</small></button>`}</li>`;
    }).join('')}<li class="son"><span class="yer sabit">${O.yuz('Suna')}<small>Öğretmen</small></span></li></ol>`;

    // Destekli bölümlerde laf, dizdikçe adım adım görünür.
    let ara = '';
    if (b.destek && !ters()) {
      const ilkBos = d.sira.indexOf(null), dizili = siradaki().slice(0, ilkBos < 0 ? undefined : ilkBos);
      const adim = O.fisilda(oyun, b.bas, dizili), son = adim.at(-1);
      ara = b.resimli ? `<div class="ara resimli" aria-live="polite">${dizili.length ? `${O.yuz(dizili[adim.length - 2].kim)}<div class="durum">${
        son.hata ? `<b class="takildi"><span aria-hidden="true">✋</span> ${esc(son.hata)}</b>` : oyun.ciz(son, { onceki: adim.at(-2), destek: true, resimli: true })}</div>` : '<span aria-hidden="true">👀</span>'}</div>`
        : `<div class="ara" aria-live="polite"><span>${dizili.length ? `${dizili[adim.length - 2].kim} ${son.hata ? 'takıldı' : 'şunu söyler'}` : 'Dizdikçe burada göreceksin'}</span>${
        dizili.length ? `<div class="durum">${son.hata ? `<b class="takildi">${esc(son.hata)}</b>` : oyun.ciz(son, { onceki: adim.at(-2), destek: true })}</div>` : ''}</div>`;
    }
    const kisiler = b.kisiler.map((k, i) => {
      const s = d.sira.indexOf(i), kural = O.kural(oyun, k), sabit = s >= 0 && (b.sabit[s] !== null || d.kilit.includes(s));
      const ic = b.resimli ? `${O.yuz(k.kim)}<span class="soz"><span class="kural-resim" aria-hidden="true">${O.resim(oyun, k)}</span><small>${k.kim}: ${esc(kural)}</small></span><span class="no">${s >= 0 ? s + 1 : '+'}</span>`
        : `${O.yuz(k.kim)}<span class="soz"><b>${k.kim}</b><span>${esc(kural)}</span></span><span class="rozet" aria-hidden="true">${O.rozet(oyun, k)}</span><span class="no">${s >= 0 ? s + 1 : '+'}</span>`;
      return `<li>${sabit ? `<div class="kisi sabit ${b.resimli ? 'resimli' : ''}">${ic}</div>`
        : `<button class="kisi ${b.resimli ? 'resimli' : ''} ${s >= 0 ? 'secili' : ''}" data-kisi="${i}" data-odak="k${i}" aria-pressed="${s >= 0}" ${s < 0 && dolu ? 'disabled' : ''}>${ic}</button>`}${dinle(`${k.kim}. ${kural}`, `${k.kim}: kuralı sesli oku`)}</li>`;
    }).join('');
    const secenekler = ters() ? `<div class="secenekler" role="group" aria-label="İlk söylenen hangisiydi?">${b.secenekler.map((x, i) =>
      `<button class="secenek" data-secenek="${i}" data-odak="o${i}" aria-pressed="${d.secim === i}" ${d.elenen.includes(i) ? 'disabled' : ''}><span class="durum">${oyun.ciz(x, { ...secenek(), kart: 'bas' })}</span></button>`).join('')}</div>` : '';

    document.getElementById('tahta').innerHTML = `<div class="sol">${b.resimli ? '' : `<p class="gorev"><b>${T.ad}</b> ${T.anlat}</p>`}${hedefKartlari()}${secenekler}${serit}${ara}</div>
      <ul class="kisiler">${kisiler}</ul>
      <div class="cubuk"><button class="btn ikinci" data-is="ipucu" ${b.resimli ? 'aria-label="İpucu"' : ''}>${b.resimli ? '💡' : 'İpucu'}</button><button class="btn ikinci" data-is="temizle" ${b.resimli ? 'aria-label="Temizle"' : ''}>${b.resimli ? '🧹' : 'Temizle'}</button><button class="btn ana" data-is="fisilda" data-odak="fisilda" ${hazir() ? '' : 'disabled'}>${b.resimli ? '<span><span aria-hidden="true">🤫</span> Fısılda!</span>' : 'Fısılda!'}</button></div>`;
    const el = elNerede();
    if (el) document.querySelector(`[data-odak="${el}"]`)?.classList.add('goster');
    if (odak) document.querySelector(`[data-odak="${odak}"]:not(:disabled)`)?.focus({ preventScroll: true });
  }

  function kisiSec(i) {
    const s = d.sira.indexOf(i);
    if (s >= 0) { d.sira[s] = null; O.cal('cikar'); } else if (d.sira.includes(null)) { d.sira[d.sira.indexOf(null)] = i; O.cal('tik'); if (d.b.resimli) O.anlat(O.kural(d.b.oyun, d.b.kisiler[i])); }
    tahtaCiz(hazir() ? 'fisilda' : `k${i}`);
  }

  function ipucuVer() {
    const { b } = d;
    if (ters()) {
      if (d.elenen.length) return bildir('İki seçenek kaldı. Birini dene!');
      const tutar = x => O.ayni(b.oyun, O.fisilda(b.oyun, x, siradaki()).at(-1), b.hedef);
      d.elenen = b.secenekler.map((_, i) => i).filter(i => !tutar(b.secenekler[i])).slice(0, 2);
      if (d.elenen.includes(d.secim)) d.secim = null;
      bildir('İki yanlış seçeneği eledim.');
    } else {
      const ip = O.ipucu(b, d.sira, d.kilit);
      if (!ip) return bildir('Sıran doğru! Fısılda düğmesine bas.');
      const eski = d.sira.indexOf(ip.kisi);
      if (eski >= 0) d.sira[eski] = null;
      d.sira[ip.yer] = ip.kisi;
      d.kilit.push(ip.yer);
      bildir(`${b.kisiler[ip.kisi].kim} ${ip.yer + 1}. sırada olmalı.`);
    }
    d.ipucu++;
    O.cal('ipucu');
    tahtaCiz();
  }

  // ---------- Fısıltı ----------
  const bekle = ms => new Promise(r => setTimeout(r, az.matches ? 0 : ms));
  async function fisilda() {
    const benim = ++dolasim, { b } = d, { oyun } = b, kisiler = siradaki();
    d.asama = 'fisilti';
    O.sus();
    d.adimlar = O.fisilda(oyun, ters() ? b.secenekler[d.secim] : b.bas, kisiler);
    document.getElementById('tahta').innerHTML = `<div class="sol">${hedefKartlari()}</div><ol class="zincir" id="zincir"></ol><div id="sonuc"></div>`;
    window.scrollTo({ top: 0 });
    const zincir = document.getElementById('zincir');
    for (const [i, k] of kisiler.slice(0, d.adimlar.length - 1).entries()) {
      const a = d.adimlar[i + 1];
      O.cal('mirilti', k.kim);
      zincir.insertAdjacentHTML('beforeend', `<li>${O.yuz(k.kim)}<div class="balon">${b.resimli ? `<span class="kural-resim" aria-hidden="true">${O.resim(oyun, k)}</span>` : `<small><b>${k.kim}</b> · ${esc(O.kural(oyun, k))}</small>`}<div class="durum">${
        a.hata ? `<b class="takildi">${esc(a.hata)}</b>` : oyun.ciz(a, { onceki: d.adimlar[i], destek: true, resimli: b.resimli })}</div></div></li>`);
      zincir.lastElementChild.scrollIntoView({ block: 'nearest', behavior: az.matches ? 'auto' : 'smooth' });
      await bekle(b.resimli ? 1300 : 850);
      if (benim !== dolasim) return;
    }
    sonucGoster();
  }

  const ALKIS = ['Harika!', 'Aferin!', 'Tam isabet!', 'Süpersin!'];
  function sonucGoster() {
    const { b } = d, { oyun } = b, son = d.adimlar.at(-1), kazandi = O.ayni(oyun, son, b.hedef);
    d.asama = 'sonuc';
    let ic;
    if (kazandi) {
      const y = O.yildizHesapla(d.yanlis, d.ipucu);
      if (b.alistirma) { const ad = `${oyun.id}-${b.birim.id}`; kayit.alistirma[ad] = (kayit.alistirma[ad] || 0) + 1; } else kayit.yildiz[b.id] = Math.max(y, kayit.yildiz[b.id] || 0);
      if (b.gun) kayit.gunluk[b.gun] = Math.max(y, kayit.gunluk[b.gun] || 0);
      kaydet();
      O.cal('kazan');
      ic = `<h2 tabindex="-1">${ALKIS[(d.yanlis + b.hedef.toString().length) % ALKIS.length]}</h2><p class="buyuk-yildiz" role="img" aria-label="${y} yıldız">${yildizYazi(y)}</p>
        ${b.resimli ? '' : `<p>Öğretmen Suna hedefi duydu.${y < 3 ? ' İlk denemede, ipucusuz çözersen 3 yıldız alırsın.' : ''}</p>`}
        <div class="dugmeler"><a class="btn ikinci" href="${d.geri}" ${b.resimli ? 'aria-label="Bölümler"' : ''}>${b.resimli ? '🏠' : 'Bölümler'}</a>${d.sonraki ? `<a class="btn ana" href="${d.sonraki.adres}" ${d.sonraki.adres === location.hash ? 'data-is="yenile"' : ''}>${d.sonraki.ad}${b.resimli ? ' ▶' : ''}</a>` : ''}</div>`;
    } else {
      d.yanlis++;
      O.cal('olmadi');
      ic = b.resimli ? `<h2 tabindex="-1">Az kaldı!</h2><div class="karsilastir"><div><b aria-label="Öğretmenin duyduğu">❌</b><div class="durum">${son.hata ? '✋' : oyun.ciz(son, { resimli: true })}</div></div><div><b aria-label="Hedef">✅</b><div class="durum">${oyun.ciz(b.hedef, { resimli: true })}</div></div></div>
        <div class="dugmeler"><button class="btn ana" data-is="tekrar"><span><span aria-hidden="true">🔄</span> Yeniden dene</span></button></div>`
        : `<h2 tabindex="-1">Az kaldı!</h2>${son.hata ? '<p>Laf yolda takıldı, öğretmene ulaşmadı.</p>'
        : `<p>Öğretmen Suna hedefi değil, bunu duydu:</p><div class="durum">${oyun.ciz(son, { onceki: b.hedef, destek: true })}</div>`}
        <p>${ters() ? 'Yukarıdaki adımlara bak. Başka bir seçenek dene.' : 'Yukarıdaki adımlara bak. Kim daha önce ya da daha sonra konuşmalı?'}</p>
        <div class="dugmeler"><button class="btn ana" data-is="tekrar">Yeniden dene</button></div>`;
    }
    if (b.resimli) O.anlat(kazandi ? `Aferin! Öğretmen duydu: ${oyun.oku(son)}.` : 'Az kaldı. Yeniden dene.');
    const kutu = document.getElementById('sonuc');
    kutu.innerHTML = `<div class="sonuc ${kazandi ? 'kazandi' : ''}">${O.yuz('Suna')}<div>${ic}</div></div>`;
    kutu.querySelector('h2').focus({ preventScroll: true });
    kutu.scrollIntoView({ block: 'nearest', behavior: az.matches ? 'auto' : 'smooth' });
  }

  // ---------- Nasıl oynanır ----------
  function nasilAc() {
    pencere.innerHTML = `<h2>Nasıl oynanır?</h2>
      <ol class="adimlar">
        <li>Bir söz kulaktan kulağa geçer. <b>Herkes onu kendi kuralıyla değiştirir.</b></li>
        <li>Arkadaşlarına dokun, sıraya girsinler. Sıradaki yüze dokunursan çıkar.</li>
        <li>Öğretmen Suna <b>hedefi</b> duyarsa kazanırsın!</li>
      </ol>
      <div class="ornek" role="img" aria-label="Örnek: 3 sayısına Ada 2 ekler, 5 olur. Efe 1 çıkarır, 4 olur. Öğretmen 4 duyar."><b>3</b>${O.yuz('Ada')}<i>+2</i><b>5</b>${O.yuz('Efe')}<i>−1</i><b>4</b>${O.yuz('Suna')}</div>
      <button class="btn ana" data-is="kapat" autofocus>Anladım</button>`;
    pencere.showModal();
    kayit.anlatildi = true;
    kaydet();
  }

  // ---------- Yönlendirme ----------
  function yonlendir() {
    dolasim++;
    O.sus();
    if (pencere.open) pencere.close();
    d = null;
    const [oyunId, birimId, no] = location.hash.replace(/^#\/?/, '').split('/');
    const oyun = O.oyun(oyunId), birim = oyun?.birimler.find(b => b.id === birimId);
    document.body.dataset.ders = oyun?.ders || '';
    document.body.dataset.ekran = oyunId === 'gun' || birim ? 'bolum' : oyun ? 'oyun' : oyunId === 'karne' ? 'karne' : 'ana';
    if (oyunId === 'karne') karneCiz();
    else if (oyunId === 'gun' && kayit.sinif) {
      const bugun = O.gunKodu(new Date()), b = O.gunluk(bugun, kayit.sinif);
      document.body.dataset.ders = b.oyun.ders;
      bolumAc(b, { baslik: `Günün fısıltısı · ${kayit.sinif}. sınıf`, geri: '#/', sonraki: null });
    } else if (birim && no === 'alistirma') {
      bolumAc(O.alistirma(oyun, birim, `alıştırma ${Date.now()}`), { baslik: `Sınırsız alıştırma · ${birim.sinif}. sınıf`, geri: `#/${oyun.id}`, sonraki: { ad: 'Yeni soru', adres: location.hash } });
    } else if (birim && O.bolumler(oyun, birim)[no - 1] && O.bolumAcik(oyun, birim, no - 1, kayit.yildiz)) {
      const i = Number(no), sonraki = i < O.BOLUM_SAYISI ? { ad: 'Sonraki bölüm', adres: `#/${oyun.id}/${birim.id}/${i + 1}` } : { ad: 'Alıştırma yap', adres: `#/${oyun.id}/${birim.id}/alistirma` };
      bolumAc(O.bolumler(oyun, birim)[i - 1], { baslik: `${birim.sinif}. sınıf · Bölüm ${i}`, geri: `#/${oyun.id}`, sonraki });
    } else if (oyun) oyunCiz(oyun);
    else anaCiz();
    window.scrollTo(0, 0);
    // Ekran okuyucu yeni ekranın başlığından başlasın.
    if (!pencere.open) ekran.querySelector('h1')?.focus({ preventScroll: true });
  }

  const ISLER = {
    ses() { kayit.ses = O.sesAcik = !kayit.ses; kaydet(); O.cal('tik'); document.querySelectorAll('.ses').forEach(x => { x.outerHTML = sesDugme(); }); },
    nasil: nasilAc,
    kapat: () => pencere.close(),
    ipucu: ipucuVer,
    temizle() { d.sira = d.sira.map((i, s) => (d.b.sabit[s] !== null || d.kilit.includes(s) ? i : null)); d.secim = null; O.cal('cikar'); tahtaCiz(); },
    fisilda,
    tekrar() { d.asama = 'kur'; tahtaCiz(); window.scrollTo(0, 0); },
    yazdir: () => window.print(),
    sil() {
      pencere.innerHTML = '<h2>İlerleme silinsin mi?</h2><p>Bu cihazdaki bütün yıldızlar silinir, geri gelmez.</p><div class="dugmeler"><button class="btn ikinci" data-is="kapat" autofocus>Vazgeç</button><button class="btn ana" data-is="silEvet">Sil</button></div>';
      pencere.showModal();
    },
    silEvet() { Object.assign(kayit, { yildiz: {}, gunluk: {}, alistirma: {} }); kaydet(); yonlendir(); bildir('İlerleme silindi.'); },
    yenile: yonlendir,
  };
  document.addEventListener('click', e => {
    const x = e.target.closest('[data-is],[data-dinle],[data-kisi],[data-cikar],[data-secenek],[data-sinif]');
    if (!x) return;
    const v = x.dataset;
    if (v.dinle !== undefined) O.seslendir(v.dinle);
    else if (v.kisi !== undefined) kisiSec(Number(v.kisi));
    else if (v.cikar !== undefined) { d.sira[v.cikar] = null; O.cal('cikar'); tahtaCiz(); }
    else if (v.secenek !== undefined) { d.secim = Number(v.secenek); O.cal('tik'); tahtaCiz(`o${v.secenek}`); }
    else if (v.sinif !== undefined) { kayit.sinif = Number(v.sinif); kaydet(); O.cal('tik'); anaCiz(); ekran.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true }); }
    else { if (x.tagName === 'A') e.preventDefault(); ISLER[v.is](); }
  });
  window.addEventListener('hashchange', yonlendir);
  yonlendir();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})(globalThis.Okul);
