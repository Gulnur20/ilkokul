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

  // ---------- Ana ekran: okul binası ----------
  function anaCiz() {
    document.title = 'Fısıltı Okulu';
    const s = kayit.sinif, bugun = O.gunKodu(new Date());
    if (!s) {
      ekran.innerHTML = `<div class="karsila"><div class="karsila-yuzler" aria-hidden="true">${['Ada', 'Efe', 'Suna', 'Lale', 'Umut'].map(O.yuz).join('')}</div>
        <h1 tabindex="-1">Fısıltı Okulu</h1><p>Doğru arkadaşına dokun, hedefe ulaş!</p>
        <h2>Kaçıncı sınıftasın?</h2><div class="sinif-sec buyuk">${[1, 2, 3, 4].map(n => `<button data-sinif="${n}"><b>${n}</b>. sınıf</button>`).join('')}</div></div>`;
      return;
    }
    const gunYildiz = kayit.yildiz[`gun-${bugun}-${s}`], seri = O.seri(kayit.gunluk, bugun);
    const tarih = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });
    ekran.innerHTML = `<header class="tabela"><div><h1 tabindex="-1">Fısıltı Okulu</h1><p>Doğru arkadaşına dokun, hedefe ulaş!</p></div>${sesDugme()}</header>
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
          <div class="bolumler">${O.plan(birim).map((_, i) => {
            const y = kayit.yildiz[O.bolumId(oyun, birim, i)] || 0, acik = O.bolumAcik(oyun, birim, i, kayit.yildiz);
            return acik ? `<a class="bolum ${y ? 'cozuldu' : ''}" href="${kok}/${i + 1}" aria-label="Bölüm ${i + 1}, ${y ? `${y} yıldız` : 'çözülmedi'}"><b>${i + 1}</b>${yildizYazi(y)}</a>`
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
  // Arkadaşa dokununca "Şimdi" kartı o anda değişir. adimlar: geçilen durumlar, dokunulan: arkadaşların numaraları
  let d = null, dolasim = 0;
  const simdi = () => d.adimlar.at(-1);
  const dokun = i => O.fisilda(d.b.oyun, simdi(), [d.b.kisiler[i]])[1];
  const degisir = x => !x.hata && !O.ayni(d.b.oyun, x, simdi());
  // Kalan dokunuş. Hiçbir arkadaş artık bir şey değiştiremiyorsa hak kalsa da yol bitmiştir.
  const kalan = () => (d.b.kisiler.some((_, i) => !d.dokunulan.includes(i) && degisir(dokun(i))) ? d.b.yer - d.dokunulan.length : 0);
  const vardi = () => O.ayni(d.b.oyun, simdi(), d.b.hedef);
  const SAYI = ['', 'Bir', 'İki', 'Üç'];

  function bolumAc(b, { baslik, geri, sonraki }) {
    d = { b, geri, sonraki, adimlar: [b.bas], dokunulan: [], yanlis: 0, ipucu: 0, yardim: false };
    document.title = `${b.oyun.ad} · Fısıltı Okulu`;
    ekran.innerHTML = `${ust(geri, 'Geri dön', b.oyun.ad, baslik)}<div class="tahta" id="tahta"></div>`;
    tahtaCiz();
    if (b.resimli) O.anlat(gorevSoz());
  }

  // Her an tek cümle: şimdi ne yapmalı?
  const gorev = () => (vardi() ? 'Hedefe ulaştın!' : !kalan() ? 'Bu hedef değil. Geri al, başkasını dene.'
    : d.dokunulan.length ? `Değişti! ${SAYI[kalan()]} arkadaşa daha dokun.` : `Hedefteki gibi yap! ${SAYI[kalan()]} arkadaşa dokun.`);
  const uzunOku = x => (d.b.oyun.metin || d.b.oyun.oku).call(d.b.oyun, x);
  const gorevSoz = () => `Şimdi: ${uzunOku(simdi())}. Hedef: ${d.b.oyun.oku(d.b.hedef)}. ${gorev()}`;
  // El, dokunulacak yeri gösterir: her konunun ilk bölümünde, iki yanlıştan sonra ve ipucu istenince.
  function elNerede() {
    const { b } = d;
    if (vardi() || !((b.no === 0 && !kayit.yildiz[b.id]) || d.yanlis > 1 || d.yardim)) return null;
    const yol = O.yolBul(b, simdi(), d.dokunulan, kalan());
    return yol ? `k${yol[0]}` : 'geri';
  }

  function tahtaCiz(odak) {
    const { b } = d, { oyun } = b, oldu = vardi(), son = d.dokunulan.at(-1);
    const kart = (ad, durum, tur, onceki) => `<div class="kart ${tur} ${oldu ? 'oldu' : ''}"><div class="kart-ust"><span>${ad}</span>${oyun.id !== 'saat' ? dinle(tur === 'simdi' ? uzunOku(durum) : oyun.oku(durum), `${tur === 'simdi' ? 'Şimdi' : 'Hedef'}: sesli oku`) : ''}</div><div class="durum">${oyun.ciz(durum, { onceki, destek: b.destek, resimli: b.resimli, kart: tur })}</div></div>`;
    const kisiler = b.kisiler.map((k, i) => {
      const s = d.dokunulan.indexOf(i), kural = O.kural(oyun, k), no = `<span class="no">${s >= 0 ? '✓' : ''}</span>`;
      const ic = b.resimli ? `${O.yuz(k.kim)}<span class="soz"><span class="kural-resim" aria-hidden="true">${O.resim(oyun, k)}</span><small>${k.kim}: ${esc(kural)}</small></span>${no}`
        : `${O.yuz(k.kim)}<span class="soz"><b>${k.kim}</b><span>${esc(kural)}</span></span><span class="rozet" aria-hidden="true">${O.rozet(oyun, k)}</span>${no}`;
      return `<li><button class="kisi ${b.resimli ? 'resimli' : ''} ${s >= 0 ? 'secili' : ''}" data-kisi="${i}" data-odak="k${i}" ${s >= 0 || !kalan() || oldu ? 'disabled' : ''}>${ic}</button>${dinle(`${k.kim}. ${kural}`, `${k.kim}: kuralı sesli oku`)}</li>`;
    }).join('');
    // Kaç dokunuş kaldığı: dokunulan arkadaşların yüzleri, kalanlar boş yuvarlak
    const adimlar = b.yer > 1 ? `<span class="haklar" aria-hidden="true">${Array.from({ length: b.yer }, (_, i) => (i < d.dokunulan.length ? O.yuz(b.kisiler[d.dokunulan[i]].kim) : '<i></i>')).join('')}</span>` : '';
    document.getElementById('tahta').innerHTML = `<div class="sol"><div class="gorev ${oldu ? 'iyi' : kalan() ? '' : 'olmadi'}"><b aria-live="polite">${gorev()}</b>${adimlar}${dinle(gorevSoz(), 'Görevi sesli oku')}</div>
        <div class="kartlar">${kart(`${son === undefined ? '' : O.yuz(b.kisiler[son].kim)}Şimdi`, simdi(), 'simdi', d.adimlar.at(-2))}<span class="gecis" aria-hidden="true">➜</span>${kart(`${O.yuz('Suna')}Hedef`, b.hedef, 'hedef')}</div></div>
      <ul class="kisiler">${kisiler}</ul>
      <div class="cubuk"><button class="btn ikinci" data-is="ipucu" ${oldu ? 'disabled' : ''}>💡 İpucu</button><button class="btn ${oldu || kalan() ? 'ikinci' : 'ana'}" data-is="geri" data-odak="geri" ${son === undefined || oldu ? 'disabled' : ''}>↩ Geri al</button></div>`;
    const el = elNerede();
    if (el) document.querySelector(`[data-odak="${el}"]`)?.classList.add('goster');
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
    const oldu = vardi(), bitti = !oldu && !kalan();
    if (bitti) d.yanlis++;
    if (bitti) O.cal('olmadi'); else O.cal('mirilti', k.kim);
    tahtaCiz(bitti ? 'geri' : `k${i}`);
    if (b.resimli) O.anlat(`${O.kural(oyun, k)}. Şimdi: ${oyun.oku(yeni)}.${bitti ? ` ${gorev()}` : ''}`);
    if (!oldu) return;
    const benim = ++dolasim;
    await bekle(b.resimli ? 1600 : 1000);
    if (benim === dolasim) sonucGoster();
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
    document.getElementById('tahta').innerHTML = `<div class="sonuc" id="sonuc">${O.yuz('Suna')}<div><h2 tabindex="-1">${ALKIS[(b.no ?? b.kisiler.length) % ALKIS.length]}</h2><p class="buyuk-yildiz" role="img" aria-label="${y} yıldız">${yildizYazi(y)}</p>
        <div class="dugmeler"><a class="btn ikinci" href="${d.geri}" aria-label="Bölümler">🏠</a>${d.sonraki ? `<a class="btn ana" href="${d.sonraki.adres}" ${d.sonraki.adres === location.hash ? 'data-is="yenile"' : ''}>${d.sonraki.ad} ▶</a>` : ''}</div></div></div>
      <ol class="zincir" aria-label="Ne oldu?"><li class="ilk"><div class="balon">${ciz(b.bas)}</div></li>${d.dokunulan.map((i, n) => `<li>${O.yuz(b.kisiler[i].kim)}<div class="balon">${
        b.resimli ? `<span class="kural-resim" aria-hidden="true">${O.resim(oyun, b.kisiler[i])}</span>` : `<small><b>${b.kisiler[i].kim}</b> · ${esc(O.kural(oyun, b.kisiler[i]))}</small>`}${ciz(d.adimlar[n + 1], d.adimlar[n])}</div></li>`).join('')}</ol>`;
    window.scrollTo(0, 0);
    document.querySelector('#sonuc h2').focus({ preventScroll: true });
  }

  // ---------- Nasıl oynanır ----------
  function nasilAc() {
    pencere.innerHTML = `<h2>Nasıl oynanır?</h2>
      <div class="ornek" role="img" aria-label="Örnek: Şimdi 3, hedef 5. Ada 2 ekler, 5 olur."><b>3</b>➜<span>${O.yuz('Ada')}<i>+2</i></span>➜<b>5</b></div>
      <ol class="adimlar">
        <li><b>Şimdi</b> ne var, bak.</li>
        <li><b>Hedef</b> ne, bak.</li>
        <li>Onu hedefe çevirecek <b>arkadaşına dokun!</b></li>
      </ol>
      <p>Yanlış olursa <b>Geri al</b>. Takılırsan <b>İpucu</b> iste.</p>
      <button class="btn ana" data-is="kapat" autofocus>Anladım</button>`;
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
