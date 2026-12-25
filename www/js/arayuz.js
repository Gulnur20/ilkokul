// Fısıltı Okulu arayüzü. Adresin # kısmı ekranı belirler: #/ ana ekran, #/harf oyun, #/harf/g1/3 bölüm,
// #/harf/g1/alistirma sınırsız alıştırma, #/gun günün sorusu, #/karne.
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
  const bas = (yer, html) => { yer.innerHTML = O.cizim(html); };
  const YILDIZ = '<svg viewBox="0 0 24 23" aria-hidden="true"><path d="M12.2 1.6 15 8.3l7.3.5-5.6 4.8 1.9 7.3-6.4-4.1-6.3 4.2 1.7-7.3L1.8 9l7.4-.7z" stroke-width="1.8" stroke-linejoin="round"/></svg>';
  const yildizYazi = n => `<span class="yildizlar" aria-hidden="true">${[1, 2, 3].map(i => `<i class="${i <= n ? 'dolu' : ''}">${YILDIZ}</i>`).join('')}</span>`;
  const KILIT = '<svg class="kilit" viewBox="0 0 16 18" aria-hidden="true"><path d="M4 8V5a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/><rect x="1" y="8" width="14" height="10" rx="3" fill="currentColor"/></svg>';
  const OK = '<svg width="14" height="22" viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const OKCUK = '<svg class="gecis" viewBox="0 0 40 24" aria-hidden="true"><path d="M3 13q15-5 32-1M26 4q4 6 10 8-7 3-10 9" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const GERI = '<svg class="im" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4 4 9l5 5M4.5 9H14q6 .5 6 5.5T14 20H9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const HOPARLOR = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const dinle = (metin, ad = 'Sesli oku') => `<button class="dinle" data-dinle="${esc(metin)}" aria-label="${esc(ad)}">${HOPARLOR}</button>`;
  const ust = (geri, geriAd, baslik, alt) => `<header class="ust"><a class="geri" href="${geri}" aria-label="${geriAd}">${OK}</a><div><h1 tabindex="-1">${baslik}</h1>${alt ? `<p>${alt}</p>` : ''}</div>${sesDugme()}</header>`;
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

  // ---------- Ana ekran: yazı tahtası ve sıradaki defterler ----------
  // Yazı tahtası: tebeşirle başlık ve sınıflar, önünde oturan çocuklar
  const TEBESIR = '<svg class="tebesir" viewBox="0 0 300 200" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M22 60 58 28l37 31M31 53l1 41 53-1V52M50 93l1-22 15-1v23"/><circle cx="238" cy="42" r="17"/><path d="M238 14V6M238 78v-8M266 42h8M202 42h8M257 23l6-6M213 67l6-6M257 61l6 6M213 17l6 6"/><path d="M196 140q8-20 20-2l-1 14m-19-6q2 12 18 2M232 112l1 40q22 4 20-13-3-15-20-6M286 130q-18-8-20 9 1 17 20 12"/><path d="M22 141h17m-9-8v17M58 128q14-7 14 4 0 8-15 20l17-1M88 137h15m-15 9h15M4 134l7-7v24M116 128q14-5 13 4-1 7-10 7 11 0 11 7-1 9-15 5"/></g></svg>';
  const sinifSec = s => [1, 2, 3, 4].map(n => `<button data-sinif="${n}" ${s ? `aria-pressed="${n === s}"` : ''}><b>${n}</b>. sınıf</button>`).join('');
  const karaTahta = ic => `<header class="kara-tahta">${TEBESIR}<div class="tahta-yazi"><h1 tabindex="-1">Fısıltı Okulu</h1><p>Hedefe bak, doğru arkadaşına dokun!</p>${ic}</div>${sesDugme()}<div class="siradakiler" aria-hidden="true">${['Ada', 'Toprak', 'Defne', 'Efe', 'Nil'].map(O.yuz).join('')}</div></header>`;
  function anaCiz() {
    document.title = 'Fısıltı Okulu';
    const s = kayit.sinif, bugun = O.gunKodu(new Date());
    if (!s) {
      bas(ekran, `${karaTahta(`<h2>Kaçıncı sınıftasın?</h2><div class="sinif-sec buyuk">${sinifSec(0)}</div>`)}`);
      return;
    }
    const gunYildiz = kayit.yildiz[`gun-${bugun}-${s}`], seri = O.seri(kayit.gunluk, bugun);
    const tarih = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });
    const defter = (oyun, benim) => {
      const cozulen = benim.reduce((t, b) => t + birimCozulen(oyun, b), 0), toplam = benim.length * O.BOLUM_SAYISI;
      return `<a class="defter" href="#/${oyun.id}"><span class="simge" aria-hidden="true">${oyun.simge}</span><span class="etiket"><b>${oyun.ad}</b><small>${oyun.ozet}</small>${benim.some(b => b.okumasiz) ? OKUMASIZ : ''}<em>${cozulen}/${toplam} bölüm</em></span></a>`;
    };
    const benimkiler = oyun => oyun.birimler.filter(b => b.sinif === s);
    const digerleri = O.oyunlar.filter(x => !benimkiler(x).length);
    bas(ekran, `${karaTahta(`<div class="sinif-sec" role="group" aria-label="Sınıfın">${sinifSec(s)}</div>`)}
      <a class="gunluk" href="#/gun">${O.yuz('Suna')}<span><b>Günün sorusu</b><small>${tarih}${seri > 1 ? ` · ${seri} gün üst üste` : ''}</small></span><strong>${gunYildiz ? yildizYazi(gunYildiz) : 'Çöz'}</strong></a>
      <div class="dersler">${O.DERSLER.map(ders => [ders, O.oyunlar.filter(x => x.ders === ders.id && benimkiler(x).length)]).filter(([, l]) => l.length).map(([ders, l]) => `<section class="ders ${ders.id}"><h2>${ders.ad}</h2><div class="defterler">${l.map(x => defter(x, benimkiler(x))).join('')}</div></section>`).join('')}</div>
      <nav class="alt"><button class="btn ikinci" data-is="nasil">Nasıl oynanır?</button><a class="btn ikinci" href="#/karne">Karnem</a></nav>
      ${s > 1 ? `<details class="diger"><summary>Öbür sınıfların defterleri</summary><p>${digerleri.map(x => `<a href="#/${x.id}">${x.ad} <small>${siniflar(x).join(', ').replace(/, (\d)$/, ' ve $1')}. sınıf</small></a>`).join('')}</p></details>` : ''}
      <p class="dip">Türkiye Yüzyılı Maarif Modeli ilkokul öğretim programlarına göre hazırlandı. İlerleme yalnızca bu cihazda saklanır.<br>Çizimler: <a href="https://openmoji.org">OpenMoji</a> (CC BY-SA 4.0). Yüzler: Lisa Wischofsky, Adventurer (<a href="https://creativecommons.org/licenses/by/4.0/deed.tr">CC BY 4.0</a>).</p>`);
  }

  // ---------- Oyun ekranı: birimler ve bölümler ----------
  function oyunCiz(oyun) {
    document.title = `${oyun.ad} · Fısıltı Okulu`;
    const birimler = oyun.birimler.slice().sort((a, b) => (b.sinif === kayit.sinif) - (a.sinif === kayit.sinif));
    bas(ekran, `${ust('#/', 'Okula dön', `<span aria-hidden="true">${oyun.simge}</span> ${oyun.ad}`, oyun.ozet)}
      <div class="birimler">${birimler.map(birim => {
        const kok = `#/${oyun.id}/${birim.id}`, sayi = kayit.alistirma[`${oyun.id}-${birim.id}`] || 0;
        return `<section class="birim kagit"><h2>${esc(birim.ad)}</h2><p class="etiketler"><span>${birim.sinif}. sınıf</span><span>${birimYildiz(oyun, birim)}/${O.BOLUM_SAYISI * 3} yıldız</span>${birim.okumasiz ? OKUMASIZ : ''}</p><div class="hikaye"><p>${esc(birim.hikaye)}</p>${dinle(birim.hikaye)}</div>
          <div class="bolumler">${O.plan(birim).map((_, i) => {
            const y = kayit.yildiz[O.bolumId(oyun, birim, i)] || 0, acik = O.bolumAcik(oyun, birim, i, kayit.yildiz);
            return acik ? `<a class="bolum ${y ? 'cozuldu' : ''}" href="${kok}/${i + 1}" aria-label="Bölüm ${i + 1}, ${y ? `${y} yıldız` : 'çözülmedi'}"><b>${i + 1}</b>${yildizYazi(y)}</a>`
              : `<span class="bolum kapali" role="img" aria-label="Bölüm ${i + 1}, kilitli"><b>${i + 1}</b>${KILIT}</span>`;
          }).join('')}</div>
          <a class="btn ikinci" href="${kok}/alistirma">Sınırsız alıştırma${sayi ? ` · ${sayi} çözdün` : ''}</a>
          <details><summary>Öğretmen ve veliler için</summary><p>${esc(birim.kazanim)}</p></details></section>`;
      }).join('')}</div>`);
  }

  // ---------- Karne ----------
  function karneCiz() {
    document.title = 'Karnem · Fısıltı Okulu';
    bas(ekran, `${ust('#/', 'Okula dön', 'Karnem', 'Hangi konuda ne kadar yol aldın?')}
      ${[1, 2, 3, 4].sort((a, b) => (b === kayit.sinif) - (a === kayit.sinif)).map(s => `<section class="karne kagit"><h2>${s}. sınıf</h2><table><thead><tr><th>Oyun</th><th>Konu</th><th>Bölüm</th><th>Yıldız</th></tr></thead><tbody>${
        O.DERSLER.flatMap(ders => O.sinifBirimleri(s).filter(x => x.oyun.ders === ders.id)).map(({ oyun, birim }) => `<tr><td><a href="#/${oyun.id}">${oyun.ad}</a></td><td>${esc(birim.ad)}<small>${esc(birim.kazanim)}</small></td><td>${birimCozulen(oyun, birim)}/${O.BOLUM_SAYISI}</td><td>${birimYildiz(oyun, birim)}/${O.BOLUM_SAYISI * 3}</td></tr>`).join('')}</tbody></table></section>`).join('')}
      <div class="dugmeler"><button class="btn ikinci" data-is="yazdir">Yazdır</button><button class="btn ikinci" data-is="sil">İlerlemeyi sil</button></div>`);
  }

  // ---------- Bölüm ----------
  // Arkadaşa dokununca "Şimdi" kartı o anda değişir. adimlar: geçilen durumlar, dokunulan: arkadaşların numaraları
  // Birden çok dokunuş isteyen bölümde her dokunuşun kendi hedefi vardır: b.duraklar. d.gecis: durağa yeni varıldı, sıradaki birazdan gelecek.
  let d = null, dolasim = 0;
  const simdi = () => d.adimlar.at(-1);
  const dokun = i => O.fisilda(d.b.oyun, simdi(), [d.b.kisiler[i]])[1];
  const degisir = x => !x.hata && !O.ayni(d.b.oyun, x, simdi());
  const vardi = () => O.ayni(d.b.oyun, simdi(), d.b.hedef);
  const sira = () => d.dokunulan.length;
  // Gizli duraklı bölümde yanlış, dokunuşlar bitince (ya da kimse bir şey değiştiremeyince) belli olur; ötekilerde hemen.
  const yanlisMi = () => !vardi() && (d.b.gizli ? sira() === d.b.yer || !d.b.kisiler.some((_, i) => !d.dokunulan.includes(i) && degisir(dokun(i)))
    : sira() > 0 && !O.ayni(d.b.oyun, simdi(), d.b.duraklar[sira() - 1]));
  const kalan = () => (yanlisMi() ? 0 : d.b.yer - sira());
  const hedefSimdi = () => (d.b.gizli || vardi() ? d.b.hedef : d.b.duraklar[d.gecis || yanlisMi() ? sira() - 1 : sira()]);
  const SAYI = ['', 'Bir', 'İki', 'Üç'];

  function bolumAc(b, { baslik, geri, sonraki }) {
    d = { b, geri, sonraki, adimlar: [b.bas], dokunulan: [], yanlis: 0, ipucu: 0, yardim: false, gecis: false };
    document.title = `${b.oyun.ad} · Fısıltı Okulu`;
    bas(ekran, `${ust(geri, 'Geri dön', b.oyun.ad, baslik)}<div class="tahta" id="tahta"></div>`);
    tahtaCiz();
    if (b.resimli) O.anlat(gorevSoz());
  }

  // Her an tek cümle: şimdi ne yapmalı?
  const gorev = () => (vardi() ? 'Hedefe ulaştın!' : d.gecis ? 'Oldu!' : yanlisMi() ? 'Bu hedef değil. Geri al, başkasını dene.'
    : d.b.gizli ? (sira() ? `${SAYI[kalan()]} arkadaşa daha dokun.` : `Duraklar gizli! Hedefe ${SAYI[kalan()].toLocaleLowerCase('tr')} arkadaşla ulaş.`)
      : sira() ? 'Yeni hedefe bak. Kime dokunalım?' : 'Hedefteki gibi yap! Kime dokunalım?');
  const uzunOku = x => (d.b.oyun.metin || d.b.oyun.oku).call(d.b.oyun, x);
  const gorevSoz = () => `Şimdi: ${uzunOku(simdi())}. Hedef: ${d.b.oyun.oku(hedefSimdi())}. ${gorev()}`;
  // El, dokunulacak yeri gösterir: her konunun ilk bölümünde, iki yanlıştan sonra ve ipucu istenince.
  function elNerede() {
    const { b } = d;
    if (vardi() || d.gecis || !((b.no === 0 && !kayit.yildiz[b.id]) || d.yanlis > 1 || d.yardim)) return null;
    const i = yanlisMi() ? null : O.siradaki(b, simdi(), d.dokunulan);
    return i === null ? 'geri' : `k${i}`;
  }

  // Yol: 3 → 5 → 6. Uzun durumlar (cümle, haber) yazılmaz, yalnızca numarası görünür.
  function yolCiz() {
    const { b } = d;
    if (b.yer < 2) return '';
    const yazi = [b.bas, ...b.duraklar].map(x => b.oyun.oku(x).replace(/^Saat /, '').replace(' bölü ', '/')), kisa = yazi.every(x => x.length <= 9);
    const nerede = vardi() ? b.yer : yanlisMi() || d.gecis ? sira() - (d.gecis ? 0 : 1) : sira();
    return `<ol class="yol" aria-hidden="true">${yazi.map((x, i) => (!i && !kisa ? '' : `<li class="${i <= nerede ? 'gecildi' : i === nerede + 1 ? 'sirada' : ''}">${b.gizli && i && i < b.yer ? '?' : kisa ? esc(x) : i}${i === b.yer ? '🏁' : ''}</li>`)).join('')}</ol>`;
  }

  function tahtaCiz(odak) {
    const { b } = d, { oyun } = b, son = d.dokunulan.at(-1), oldu = vardi() || d.gecis, yanlis = yanlisMi();
    const kart = (ad, durum, tur, onceki) => `<div class="kart ${tur} ${oldu ? 'oldu' : ''}"><div class="kart-ust"><span>${ad}</span>${oyun.id !== 'saat' ? dinle(tur === 'simdi' ? uzunOku(durum) : oyun.oku(durum), `${tur === 'simdi' ? 'Şimdi' : 'Hedef'}: sesli oku`) : ''}</div><div class="durum">${oyun.ciz(durum, { onceki, destek: b.destek, resimli: b.resimli, kart: tur })}</div></div>`;
    const kisiler = b.kisiler.map((k, i) => {
      const s = d.dokunulan.indexOf(i), kural = O.kural(oyun, k), hatali = yanlis && i === son, no = `<span class="no">${hatali ? '✗' : s >= 0 ? '✓' : ''}</span>`;
      const ic = b.resimli ? `<span class="soz"><span class="kural-resim" aria-hidden="true">${O.resim(oyun, k)}</span><small>${k.kim}: ${esc(kural)}</small></span>${no}`
        : `<span class="soz"><b>${k.kim}</b><span>${esc(kural)}</span></span><span class="rozet" aria-hidden="true">${O.rozet(oyun, k)}</span>${no}`;
      return `<li>${O.yuz(k.kim)}<button class="kisi ${b.resimli ? 'resimli' : ''} ${hatali ? 'hatali' : s >= 0 ? 'secili' : ''}" data-kisi="${i}" data-odak="k${i}" ${s >= 0 || yanlis || oldu ? 'disabled' : ''}>${ic}</button>${dinle(`${k.kim}. ${kural}`, `${k.kim}: kuralı sesli oku`)}</li>`;
    }).join('');
    bas(document.getElementById('tahta'), `<div class="sol"><div class="gorev ${oldu ? 'iyi' : yanlis ? 'olmadi' : ''}">${O.yuz('Suna')}<div><b aria-live="polite">${gorev()}</b>${dinle(gorevSoz(), 'Görevi sesli oku')}</div></div>${yolCiz()}
        <div class="kartlar">${kart('Şimdi', simdi(), 'simdi', d.adimlar.at(-2))}${OKCUK}${kart('Hedef', hedefSimdi(), 'hedef')}</div></div>
      <ul class="kisiler">${kisiler}</ul>
      <div class="cubuk"><button class="btn ikinci" data-is="ipucu" ${oldu ? 'disabled' : ''}>💡İpucu</button><button class="btn ${yanlis ? 'ana' : 'ikinci'}" data-is="geri" data-odak="geri" ${son === undefined || oldu ? 'disabled' : ''}>${GERI} Geri al</button></div>`);
    const el = elNerede(), yer = el && document.querySelector(`[data-odak="${el}"]`);
    if (yer) { yer.classList.add('goster'); yer.insertAdjacentHTML('beforeend', O.cizim('<span class="el" aria-hidden="true">👆</span>')); }
    if (odak) (document.querySelector(`[data-odak="${odak}"]:not(:disabled)`) || document.querySelector('.kisi:not(:disabled)'))?.focus({ preventScroll: true });
  }

  const bekle = ms => new Promise(r => setTimeout(r, az.matches ? 0 : ms));
  async function kisiSec(i) {
    const { b } = d, { oyun } = b, k = b.kisiler[i], yeni = dokun(i);
    // Bir şey değiştirmeyen dokunuş hak yemez.
    if (!degisir(yeni)) {
      const soz = yeni.hata || `${k.kim} burada bir şey değiştirmiyor.`;
      O.cal('cikar'); bildir(soz);
      if (b.resimli) O.anlat(soz);
      return;
    }
    d.adimlar.push(yeni); d.dokunulan.push(i); d.yardim = false;
    const oldu = vardi(), bitti = yanlisMi();
    d.gecis = !oldu && !bitti && !b.gizli;
    if (bitti) d.yanlis++;
    if (bitti) O.cal('olmadi'); else O.cal('mirilti', k.kim);
    tahtaCiz(bitti ? 'geri' : `k${i}`);
    if (b.resimli) O.anlat(`${O.kural(oyun, k)}. Şimdi: ${oyun.oku(yeni)}.${bitti ? ` ${gorev()}` : ''}`);
    if (!oldu && !d.gecis) return;
    const benim = ++dolasim;
    await bekle(b.resimli ? 1600 : 1100);
    if (benim !== dolasim) return;
    if (oldu) { sonucGoster(); return; }
    d.gecis = false;
    tahtaCiz('sonraki');
  }
  function geriAl() {
    d.yardim = false;
    d.adimlar.pop();
    const i = d.dokunulan.pop();
    O.cal('cikar');
    tahtaCiz(`k${i}`);
  }
  function ipucuVer() {
    if (!d.yardim) d.ipucu++;
    d.yardim = true;
    O.cal('ipucu');
    tahtaCiz();
    const el = document.querySelector('.goster');
    el?.scrollIntoView({ block: 'nearest', behavior: az.matches ? 'auto' : 'smooth' });
    if (el?.dataset.is === 'geri') bildir('Önce son dokunuşu geri al.');
  }

  const ALKIS = ['Harika!', 'Aferin!', 'Tam isabet!', 'Süpersin!'];
  function sonucGoster() {
    const { b } = d, { oyun } = b, y = O.yildizHesapla(d.yanlis, d.ipucu);
    if (b.alistirma) { const ad = `${oyun.id}-${b.birim.id}`; kayit.alistirma[ad] = (kayit.alistirma[ad] || 0) + 1; } else kayit.yildiz[b.id] = Math.max(y, kayit.yildiz[b.id] || 0);
    if (b.gun) kayit.gunluk[b.gun] = Math.max(y, kayit.gunluk[b.gun] || 0);
    kaydet();
    O.cal('kazan');
    if (b.resimli) O.anlat('Aferin! Hedefe ulaştın.');
    const ciz = (x, onceki) => `<div class="durum">${oyun.ciz(x, { onceki, destek: true, resimli: b.resimli })}</div>`;
    bas(document.getElementById('tahta'), `<div class="sonuc kagit" id="sonuc">${O.yuz('Suna')}<div><h2 tabindex="-1">${ALKIS[(b.no ?? b.kisiler.length) % ALKIS.length]}</h2><p class="buyuk-yildiz" role="img" aria-label="${y} yıldız">${yildizYazi(y)}</p>
        <div class="dugmeler"><a class="btn ikinci" href="${d.geri}" aria-label="Bölümler">🏠</a>${d.sonraki ? `<a class="btn ana" href="${d.sonraki.adres}" ${d.sonraki.adres === location.hash ? 'data-is="yenile"' : ''}>${d.sonraki.ad}</a>` : ''}</div></div></div>
      <ol class="zincir" aria-label="Ne oldu?"><li class="ilk"><div class="balon">${ciz(b.bas)}</div></li>${d.dokunulan.map((i, n) => `<li>${O.yuz(b.kisiler[i].kim)}<div class="balon">${
        b.resimli ? `<span class="kural-resim" aria-hidden="true">${O.resim(oyun, b.kisiler[i])}</span>` : `<small><b>${b.kisiler[i].kim}</b> · ${esc(O.kural(oyun, b.kisiler[i]))}</small>`}${ciz(d.adimlar[n + 1], d.adimlar[n])}</div></li>`).join('')}</ol>`);
    window.scrollTo(0, 0);
    document.querySelector('#sonuc h2').focus({ preventScroll: true });
  }

  // ---------- Nasıl oynanır ----------
  function nasilAc() {
    bas(pencere, `<h2>Nasıl oynanır?</h2>
      <div class="ornek" role="img" aria-label="Örnek: Şimdi 3, hedef 5. Efe 2 ekler, 5 olur."><b>3</b>${OKCUK}<span>${O.yuz('Efe')}<i>+2</i></span>${OKCUK}<b>5</b></div>
      <ol class="adimlar">
        <li><b>Şimdi</b> ne var, bak.</li>
        <li><b>Hedef</b> ne, bak.</li>
        <li>Onu hedefe çevirecek <b>arkadaşına dokun!</b></li>
      </ol>
      <p>Yanlış olursa <b>Geri al</b>. Takılırsan <b>İpucu</b> iste.</p>
      <button class="btn ana" data-is="kapat" autofocus>Anladım</button>`);
    pencere.showModal();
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
      bolumAc(b, { baslik: `Günün sorusu · ${kayit.sinif}. sınıf`, geri: '#/', sonraki: null });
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
    ses() { kayit.ses = O.sesAcik = !kayit.ses; kaydet(); O.cal('tik'); document.querySelectorAll('.ses').forEach(x => { x.outerHTML = O.cizim(sesDugme()); }); },
    nasil: nasilAc,
    kapat: () => pencere.close(),
    ipucu: ipucuVer,
    geri: geriAl,
    yazdir: () => window.print(),
    sil() {
      pencere.innerHTML = '<h2>İlerleme silinsin mi?</h2><p>Bu cihazdaki bütün yıldızlar silinir, geri gelmez.</p><div class="dugmeler"><button class="btn ikinci" data-is="kapat" autofocus>Vazgeç</button><button class="btn ana" data-is="silEvet">Sil</button></div>';
      pencere.showModal();
    },
    silEvet() { Object.assign(kayit, { yildiz: {}, gunluk: {}, alistirma: {} }); kaydet(); yonlendir(); bildir('İlerleme silindi.'); },
    yenile: yonlendir,
  };
  document.addEventListener('click', e => {
    const x = e.target.closest('[data-is],[data-dinle],[data-kisi],[data-sinif]');
    if (!x) return;
    const v = x.dataset;
    if (v.dinle !== undefined) O.seslendir(v.dinle);
    else if (v.kisi !== undefined) kisiSec(Number(v.kisi));
    else if (v.sinif !== undefined) { kayit.sinif = Number(v.sinif); kaydet(); O.cal('tik'); anaCiz(); ekran.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true }); }
    else { if (x.tagName === 'A') e.preventDefault(); ISLER[v.is](); }
  });
  window.addEventListener('hashchange', yonlendir);
  yonlendir();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})(globalThis.Okul);
