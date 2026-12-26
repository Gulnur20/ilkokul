// Fısıltı Okulu arayüzü. Adresin # kısmı ekranı belirler: #/ ana ekran, #/2/matematik o sınıfın defteri,
// #/2/matematik/karisik karışık tekrar, #/m2-topla konu, #/m2-topla/3 bölüm, #/m2-topla/alistirma, #/gun, #/karne.
(function (O) {
  const { esc, bicim } = O;
  const ekran = document.getElementById('ekran'), pencere = document.getElementById('pencere');
  const az = matchMedia('(prefers-reduced-motion: reduce)');

  // ---------- Kayıt ----------
  // Yalnızca bu cihazda durur: { sinif, ses, son: konu, yildiz: { bölüm: 1-3 }, gunluk: { tarih: yıldız }, alistirma: { konu: sayı } }
  const ANAHTAR = 'fisilti-okulu.1';
  const kayit = { sinif: 0, ses: true, son: '', yildiz: {}, gunluk: {}, alistirma: {} };
  try { Object.assign(kayit, JSON.parse(localStorage.getItem(ANAHTAR))); } catch { /* kayıt bozuksa baştan başlar */ }
  const kaydet = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(kayit)); } catch { /* gizli pencerede kayıt tutulamayabilir */ } };
  O.sesAcik = kayit.ses;

  // ---------- Küçük parçalar ----------
  const bas = (yer, html) => { yer.innerHTML = O.cizim(html); };
  const YILDIZ = '<svg viewBox="0 0 24 23" aria-hidden="true"><path d="M12.2 1.6 15 8.3l7.3.5-5.6 4.8 1.9 7.3-6.4-4.1-6.3 4.2 1.7-7.3L1.8 9l7.4-.7z" stroke-width="1.8" stroke-linejoin="round"/></svg>';
  const yildizYazi = n => `<span class="yildizlar" aria-hidden="true">${[1, 2, 3].map(i => `<i class="${i <= n ? 'dolu' : ''}">${YILDIZ}</i>`).join('')}</span>`;
  const OK = '<svg width="14" height="22" viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const HOPARLOR = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  // Kaydı olan söz her cihazda okunur; olmayanın düğmesi yalnızca cihazda Türkçe ses varsa görünür (html.okur).
  const dinle = (metin, ad = 'Sesli oku') => `<button class="dinle ${O.kayitli(metin) ? 'kayitli' : ''}" data-dinle="${esc(metin)}" aria-label="${esc(ad)}">${HOPARLOR}</button>`;
  const sesDugme = () => `<button class="ses" data-is="ses" aria-pressed="${kayit.ses}" aria-label="Oyun sesi">${kayit.ses ? '🔔' : '🔕'}</button>`;
  const ust = (geri, geriAd, baslik, alt) => `<header class="ust"><a class="geri" href="${geri}" aria-label="${geriAd}">${OK}</a><a class="logo" href="#/" aria-label="Ana ekran"><img src="simge-192.png" alt="" width="48" height="48"></a><div><h1 tabindex="-1">${baslik}</h1>${alt ? `<p>${alt}</p>` : ''}</div>${sesDugme()}</header>`;
  let bildirimSaati = 0;
  function bildir(metin) {
    const k = document.getElementById('bildirim');
    k.textContent = metin; k.classList.add('acik');
    clearTimeout(bildirimSaati);
    bildirimSaati = setTimeout(() => k.classList.remove('acik'), 2600);
  }

  // ---------- İlerleme ----------
  const yildizi = (k, i) => kayit.yildiz[O.bolumId(k, i)] || 0;
  const bolumleri = k => Array.from({ length: O.bolumSayisi(k) }, (_, i) => i);
  const konuYildiz = k => bolumleri(k).reduce((t, i) => t + yildizi(k, i), 0);
  const cozulen = k => bolumleri(k).filter(i => yildizi(k, i)).length;
  const topla = (l, f) => l.reduce((t, k) => t + f(k), 0);
  const defterAdres = k => `#/${k.sinif}/${k.ders}`;
  // Kaldığı yer: son açılan konunun, o bittiyse aynı defterde ondan sonra gelen ilk eksik konunun sıradaki bölümü
  function sirada() {
    const son = O.konu(kayit.son);
    if (!son || son.sinif !== kayit.sinif) return null;
    const l = O.konulari(son.sinif, son.ders), y = l.indexOf(son), k = [...l.slice(y), ...l.slice(0, y)].find(x => cozulen(x) < O.bolumSayisi(x));
    return k ? [k, bolumleri(k).find(i => !yildizi(k, i))] : null;
  }

  // ---------- Ana ekran: yazı tahtası ve sıradaki defterler ----------
  const TEBESIR = '<svg class="tebesir" viewBox="0 0 300 200" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M22 60 58 28l37 31M31 53l1 41 53-1V52M50 93l1-22 15-1v23"/><circle cx="238" cy="42" r="17"/><path d="M238 14V6M238 78v-8M266 42h8M202 42h8M257 23l6-6M213 67l6-6M257 61l6 6M213 17l6 6"/><path d="M196 140q8-20 20-2l-1 14m-19-6q2 12 18 2M232 112l1 40q22 4 20-13-3-15-20-6M286 130q-18-8-20 9 1 17 20 12"/><path d="M22 141h17m-9-8v17M58 128q14-7 14 4 0 8-15 20l17-1M88 137h15m-15 9h15M4 134l7-7v24M116 128q14-5 13 4-1 7-10 7 11 0 11 7-1 9-15 5"/></g></svg>';
  const sinifSec = s => [1, 2, 3, 4].map(n => `<button data-sinif="${n}" ${s ? `aria-pressed="${n === s}"` : ''}><b>${n}</b>. sınıf</button>`).join('');
  const karaTahta = ic => `<header class="kara-tahta">${TEBESIR}<div class="tahta-yazi"><h1 tabindex="-1">Fısıltı Okulu</h1><p>Arkadaşların cevabı fısıldıyor. Doğru söyleyeni bul!</p>${ic}</div>${sesDugme()}<div class="siradakiler" aria-hidden="true">${['Ada', 'Toprak', 'Defne', 'Efe', 'Nil'].map(O.yuz).join('')}</div></header>`;
  const KAPAK = { okuma: '📖', turkce: '✏️', matematik: '🔢' };
  function anaCiz() {
    document.title = 'Fısıltı Okulu';
    const s = kayit.sinif, bugun = O.gunKodu(new Date());
    if (!s) {
      bas(ekran, `${karaTahta(`<h2>Kaçıncı sınıftasın?</h2><div class="sinif-sec buyuk">${sinifSec(0)}</div>`)}`);
      return;
    }
    const gunYildiz = kayit.yildiz[`gun-${bugun}-${s}`], seri = O.seri(kayit.gunluk, bugun), devam = sirada();
    const tarih = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });
    const defter = ders => {
      const l = O.konulari(s, ders.id);
      return `<a class="defter ${ders.id}" href="#/${s}/${ders.id}"><span class="simge" aria-hidden="true">${KAPAK[ders.id]}</span><span class="etiket"><b>${ders.ad(s)}</b><small>${l.length} konu</small><em>${topla(l, cozulen)}/${topla(l, O.bolumSayisi)} bölüm</em></span></a>`;
    };
    bas(ekran, `${karaTahta(`<div class="sinif-sec" role="group" aria-label="Sınıfın">${sinifSec(s)}</div>`)}
      <a class="gunluk" href="#/gun">${O.yuz('Suna')}<span><b>Günün 5 sorusu</b><small>${tarih}${seri > 1 ? ` · ${seri} gün üst üste` : ''}</small></span><strong>${gunYildiz ? yildizYazi(gunYildiz) : 'Çöz'}</strong></a>
      <div class="defterler">${O.DERSLER.map(defter).join('')}</div>
      ${devam ? `<a class="devam kagit" href="#/${devam[0].id}/${devam[1] + 1}"><span><small>Kaldığın yer</small><b>${bicim(devam[0].ad)}</b> ${bicim(O.bolumAdi(...devam))}</span><strong>Devam et</strong></a>` : ''}
      <nav class="alt"><button class="btn ikinci" data-is="nasil">Nasıl oynanır?</button><a class="btn ikinci" href="#/karne">Karnem</a></nav>
      <p class="dip">Türkiye Yüzyılı Maarif Modeli ilkokul Türkçe ve matematik programlarına göre hazırlandı. İlerleme yalnızca bu cihazda saklanır.<br>Çizimler: <a href="https://openmoji.org">OpenMoji</a> (CC BY-SA 4.0). Yüzler: Lisa Wischofsky, Adventurer (<a href="https://creativecommons.org/licenses/by/4.0/deed.tr">CC BY 4.0</a>).<br>Okuma sesi yapaydır: ozgurguler, <a href="https://huggingface.co/ozgurguler/ahenk-cep-tr">Ahenk Cep</a> (<a href="https://creativecommons.org/licenses/by/4.0/deed.tr">CC BY 4.0</a>).</p>`);
  }

  // ---------- Defter: bir sınıfın bir dersindeki konular ----------
  function defterCiz(sinif, ders) {
    const l = O.konulari(sinif, ders.id), temalar = [...new Set(l.map(k => k.tema))];
    document.title = `${sinif}. sınıf ${ders.ad(sinif)} · Fısıltı Okulu`;
    bas(ekran, `${ust('#/', 'Okula dön', ders.ad(sinif), `${sinif}. sınıf · ${topla(l, konuYildiz)}/${topla(l, O.bolumSayisi) * 3} yıldız`)}
      ${l.some(k => k.sorular) ? `<a class="btn ikinci karisik" href="#/${sinif}/${ders.id}/karisik">🎲 Karışık tekrar</a>` : ''}
      ${temalar.map(t => `<section class="tema"><h2>${esc(t)}</h2><ul>${l.filter(k => k.tema === t).map(k => { const y = konuYildiz(k), n = O.bolumSayisi(k); return `<li><a class="konu ${cozulen(k) === n ? 'bitti' : ''}" href="#/${k.id}"><span class="konu-simge" aria-hidden="true">${k.simge}</span><b>${bicim(k.ad)}</b><span class="puan" role="img" aria-label="${n * 3} yıldızdan ${y} tanesi"><i class="${y ? 'dolu' : ''}">${YILDIZ}</i>${y}/${n * 3}</span></a></li>`; }).join('')}</ul></section>`).join('')}`);
  }

  // ---------- Konu ----------
  const hatirlaKart = k => `<div class="hatirla"><h2>Hatırla</h2><p>${bicim(k.hatirla)}</p>${dinle(k.hatirla, 'Hatırla notunu sesli oku')}</div>`;
  function konuCiz(k) {
    const sayi = kayit.alistirma[k.id] || 0;
    document.title = `${k.ad} · Fısıltı Okulu`;
    bas(ekran, `${ust(defterAdres(k), 'Deftere dön', bicim(k.ad), `${k.sinif}. sınıf · ${esc(k.tema)}`)}
      <div class="konu-sayfa">${hatirlaKart(k)}
        <div><ol class="bolumler">${bolumleri(k).map(i => { const y = yildizi(k, i); return `<li><a class="bolum ${y ? 'cozuldu' : ''}" href="#/${k.id}/${i + 1}"><b>${i + 1}</b><span>${bicim(O.bolumAdi(k, i))}</span>${yildizYazi(y)}<span class="gizli">${y ? `${y} yıldız` : 'çözülmedi'}</span></a></li>`; }).join('')}</ol>
          ${k.sorular ? `<a class="btn ikinci tam" href="#/${k.id}/alistirma">♾️ Sınırsız alıştırma</a>${sayi ? `<p class="sayac">Alıştırmalarda ${sayi} soruyu ilk denemede bildin.</p>` : ''}` : ''}
          <details><summary>Öğretmen ve veliler için</summary><p>Bu konunun bağlı olduğu öğrenme çıktıları:</p><ul>${k.kod.map(c => `<li><b>${c}</b> ${esc(O.PROGRAM[c])}</li>`).join('')}</ul></details></div>
      </div>`);
  }

  // ---------- Karne ----------
  function karneCiz() {
    document.title = 'Karnem · Fısıltı Okulu';
    const s = kayit.sinif || 1, zor = O.konulari(s).filter(k => cozulen(k) && konuYildiz(k) < cozulen(k) * 2);
    bas(ekran, `${ust('#/', 'Okula dön', 'Karnem', `${s}. sınıf · hangi konuda ne kadar yol aldın?`)}
      ${zor.length ? `<section class="karne kagit"><h2>Bir daha bakmakta yarar var</h2><ul class="tekrarlar">${zor.map(k => `<li><a href="#/${k.id}">${bicim(k.ad)}</a></li>`).join('')}</ul></section>` : ''}
      ${O.DERSLER.map(ders => `<section class="karne kagit ${ders.id}"><h2>${ders.ad(s)}</h2><table><thead><tr><th>Konu</th><th>Bölüm</th><th>Yıldız</th></tr></thead><tbody>${
        O.konulari(s, ders.id).map(k => `<tr><td><a href="#/${k.id}">${bicim(k.ad)}</a><small>${k.kod.join(', ')}</small></td><td>${cozulen(k)}/${O.bolumSayisi(k)}</td><td>${konuYildiz(k)}/${O.bolumSayisi(k) * 3}</td></tr>`).join('')}</tbody></table></section>`).join('')}
      <div class="dugmeler"><button class="btn ikinci" data-is="yazdir">Yazdır</button><button class="btn ikinci" data-is="sil">İlerlemeyi sil</button></div>`);
  }

  // ---------- Sorular ----------
  // d: açık olan soru dizisi. d.h: o sorunun durumu; hata: yanlış sayısı, bitti: cevap ortaya çıktı mı
  let d = null;
  const soru = () => d.sorular[d.i];
  const bosDurum = () => ({ hata: 0, bitti: false, acildi: false, mesaj: '', yanlis: [], secili: null, eslesen: [], dizilen: 0, adimHata: 0, rakam: '', ayrilan: 0, titre: null });
  const { okunur, soruSoz, aciklamaSoz: aciklama, SOZ } = O;

  function basla(sorular, secenek) {
    d = { sorular, i: 0, sonuc: [], h: bosDurum(), ...secenek };
    document.title = `${secenek.baslik} · Fısıltı Okulu`;
    bas(ekran, `${ust(secenek.geri, 'Geri dön', bicim(secenek.baslik), bicim(secenek.alt))}<p class="gizli" id="duyuru" aria-live="polite"></p><div class="tahta" id="tahta"></div>`);
    const m = sorular[0].metin;
    if (m && !secenek.tekrar) metinGoster(m); else soruGoster();
  }

  const paragraf = m => m.yazi.split('\n').filter(Boolean).map(p => `<p>${bicim(p)}</p>`).join('');
  function metinGoster(m) {
    const yazi = `${m.resim ? `<span class="metin-resim" aria-hidden="true">${m.resim}</span>` : ''}${paragraf(m)}`;
    bas(document.getElementById('tahta'), `<article class="metin kagit"><h2>${bicim(m.baslik)}</h2>${m.dinle
      ? `<div class="kulak">${O.yuz('Suna')}<p>Dikkatle dinle. İstersen bir daha dinleyebilirsin.</p><button class="btn ana" data-dinle="${esc(m.yazi)}">${HOPARLOR} Dinle</button></div><details class="kulak-yazi"><summary>Yazısını göster</summary>${yazi}</details>`
      : `${dinle(m.yazi, 'Metni sesli oku')}${yazi}`}</article>
      <div class="cubuk"><button class="btn ana" data-is="sorular">Sorulara geç</button></div>`);
  }

  function soruGoster() {
    d.h = bosDurum();
    document.body.dataset.ders = soru().konu.ders;
    tahtaCiz();
    window.scrollTo(0, 0);
    O.sesIndir(`${soruSoz(soru())} ${aciklama(soru())}`);
    if (soru().konu.sinif === 1) O.anlat(soruSoz(soru()));
  }

  const TIK = '<span class="im" aria-hidden="true">✓</span>', CARPI = '<span class="im" aria-hidden="true">✗</span>';
  const kisaMi = l => (l.every(x => typeof x === 'number' || (x.h ?? x).length < 7) ? 'kisa' : '');
  // Uzun yazılı taşlar alt alta, kısalar yan yana durur.
  const uzunMu = l => l.some(x => typeof x === 'string' && x.length > 16);
  const CEVAPLAR = {
    sec(q, h) {
      return `<ul class="fisiltilar ${q.buyuk ? 'resimli' : ''} ${q.genis ? 'genisler' : ''}">${q.secenekler.map((x, i) => {
        const hatali = h.yanlis.includes(i), dogru = h.bitti && i === q.yer;
        return `<li class="${hatali || (h.bitti && !dogru) ? 'soluk' : ''}">${O.yuz(q.kimler[i])}<button class="fisilti ${dogru ? 'dogru' : hatali ? 'hatali' : ''}" data-sec="${i}" data-odak="sec${i}" ${hatali || h.bitti ? 'disabled' : ''}><span class="gizli">${q.kimler[i]}: ${typeof x === 'object' && !q.sessiz ? esc(O.konus(O.okunus(x))) : ''}</span><span class="cevap ${kisaMi(q.secenekler)}">${O.deger(x)}</span>${dogru ? TIK : hatali ? CARPI : ''}</button>${okunur(q, x) ? dinle(SOZ.diyor(q.kimler[i], O.okunus(x)), `${q.kimler[i]}: sesli oku`) : ''}</li>`;
      }).join('')}</ul>`;
    },
    esle(q, h) {
      const tas = (yan, i) => {
        const no = h.eslesen.indexOf(i), ad = `${yan}${i}`, x = q.ciftler[i][yan === 'l' ? 0 : 1];
        return `<li><button class="tas ${kisaMi(q.ciftler.map(c => c[yan === 'l' ? 0 : 1]))} ${no >= 0 ? `eslesti c${no}` : ''} ${h.secili === ad ? 'secili' : ''} ${h.titre?.includes(ad) ? 'hatali' : ''}" data-esle="${ad}" data-odak="${ad}" aria-pressed="${h.secili === ad}" ${no >= 0 ? 'disabled' : ''}>${typeof x === 'object' && !q.sessiz ? `<span class="gizli">${esc(O.konus(O.okunus(x)))}</span>` : ''}${O.deger(x)}</button></li>`;
      };
      return `<div class="eslestir"><ul>${q.sol.map(i => tas('l', i)).join('')}</ul><ul>${q.sag.map(i => tas('r', i)).join('')}</ul></div>`;
    },
    sirala(q, h) {
      const uzun = uzunMu(q.dizi) ? 'uzun' : '', yardim = h.adimHata > 1;
      return `<ol class="yuvalar ${uzun}">${q.dizi.map((x, i) => `<li class="${i < h.dizilen ? 'dolu' : ''}">${i < h.dizilen ? O.deger(x) : i + 1}</li>`).join('')}</ol>
        <ul class="taslar ${uzun}">${q.taslar.map((t, i) => { const x = q.dizi[t], gitti = h.yanlis.includes(i); return gitti && uzun ? '' : `<li><button class="tas ${kisaMi(q.dizi)} ${gitti ? 'gitti' : ''} ${h.titre === i ? 'hatali' : ''} ${yardim && !gitti && O.anahtar(x) === O.anahtar(q.dizi[h.dizilen]) ? 'goster' : ''}" data-sira="${i}" data-odak="sira${i}" ${gitti ? 'disabled' : ''}>${typeof x === 'object' && !q.sessiz ? `<span class="gizli">${esc(O.konus(O.okunus(x)))}</span>` : ''}${O.deger(x)}</button>${uzun && okunur(q, x) ? dinle(O.okunus(x)) : ''}</li>`; }).join('')}</ul>`;
    },
    yaz(q, h) {
      return `<div class="hesap"><output class="yazilan ${h.bitti ? 'dogru' : h.titre ? 'hatali' : ''}" aria-label="Cevabın">${h.bitti ? O.s(q.cevap) : h.rakam ? O.s(Number(h.rakam)) : '<i>?</i>'}</output>
        ${h.bitti ? '' : `<div class="rakamlar">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button data-rakam="${n}" data-odak="r${n}">${n}</button>`).join('')}<button class="yazili" data-rakam="sil" data-odak="rsil">Sil</button><button class="yazili tamam" data-rakam="tamam" data-odak="rtamam" ${h.rakam ? '' : 'disabled'}>Tamam</button></div>`}</div>`;
    },
    ayir(q, h) {
      const x = q.ogeler[h.ayrilan]?.[0];
      return `${h.bitti ? '' : `<div class="siradaki"><span class="oge">${O.deger(x)}</span>${okunur(q, x) ? dinle(O.okunus(x)) : ''}<small>${h.ayrilan + 1}/${q.ogeler.length}</small></div>`}
        <ul class="kutular k${q.kutular.length}">${q.kutular.map((k, i) => `<li><button class="kutu ${h.titre === i ? 'hatali' : ''}" data-kutu="${i}" data-odak="kutu${i}" ${h.bitti || h.yanlis.includes(i) ? 'disabled' : ''}><b>${bicim(k)}</b><span class="icinde">${q.ogeler.slice(0, h.ayrilan).filter(o => o[1] === i).map(o => `<span>${O.deger(o[0])}</span>`).join('')}</span></button></li>`).join('')}</ul>`;
    },
  };
  const NASIL = { esle: 'Önce bir taşa, sonra eşine dokun.', sirala: 'Taşlara sırasıyla dokun.', yaz: 'Cevabı rakamlarla yaz.', ayir: 'Hangi kutuya gireceğine dokun.' };
  const ALKIS = ['Harika!', 'Aferin!', 'Bildin!', 'Süpersin!'];

  // Hece alkışı: heceler sırayla parlar, her birinde el çırpılır. Hareket azaltılmışsa yalnızca renk değişir.
  const HECE_ARA = 560;
  let alkisSaati = 0;
  const heceYazi = l => `<p class="heceler" id="heceler">${l.map(x => `<span>${bicim(x)}</span>`).join('')}<button data-is="alkis" aria-label="Heceleri yeniden alkışla">👏</button></p><p>${l.length} hece.</p>`;
  function alkisla(gecikme = 0) {
    clearInterval(alkisSaati);
    const l = [...document.querySelectorAll('#heceler span')];
    let i = 0;
    const vur = () => {
      l.forEach((x, j) => x.classList.toggle('vurgu', j === i));
      if (i === l.length || !l[0]?.isConnected) return clearInterval(alkisSaati);
      l[i++].classList.add('sayildi');
      return O.cal('alkis');
    };
    l.forEach(x => x.classList.remove('vurgu', 'sayildi'));
    alkisSaati = setTimeout(() => { vur(); alkisSaati = setInterval(vur, HECE_ARA); }, gecikme);
    return gecikme + l.length * HECE_ARA;
  }

  function tahtaCiz(odak) {
    const q = soru(), { h } = d;
    const noktalar = `<ol class="ilerleme" aria-label="${d.sorular.length} sorunun ${d.i + 1}. sorusu">${d.sorular.map((_, i) => `<li class="${i < d.i || (i === d.i && h.bitti) ? (d.sonuc[i] ? 'dogru' : 'yanlis') : i === d.i ? 'simdi' : ''}"></li>`).join('')}</ol>`;
    const durum = h.bitti ? (h.acildi ? 'acildi' : 'iyi') : h.mesaj ? 'olmadi' : '';
    const panel = h.bitti ? `<h2>${h.acildi ? 'Doğrusu bu' : h.hata ? 'Şimdi oldu!' : ALKIS[d.i % ALKIS.length]}</h2>${q.heceler ? heceYazi(q.heceler) : q.acikla ? `<p>${bicim(q.acikla)}</p>` : ''}` : h.mesaj ? `<p>${bicim(h.mesaj)}</p>` : '';
    bas(document.getElementById('tahta'), `<div class="soru">${noktalar}
        <div class="gorev">${O.yuz('Suna')}<div><p tabindex="-1" id="soruYazi">${bicim(q.soru)}${NASIL[q.tur] ? `<small>${NASIL[q.tur]}</small>` : ''}</p>${dinle(soruSoz(q), 'Soruyu sesli oku')}</div></div>
        ${q.gorsel ? `<div class="gorsel">${q.gorsel}</div>` : ''}</div>
      <div class="cevaplar ${q.tur}">${CEVAPLAR[q.tur](q, h)}</div>
      <div class="cubuk ${durum}">${panel ? `<div class="panel">${panel}${q.acikla && h.bitti ? dinle(aciklama(q), 'Açıklamayı sesli oku') : ''}</div>` : ''}<div class="cubuk-dugme"><button class="btn ikinci" data-is="hatirla">💡 Hatırla</button>${q.metin ? `<button class="btn ikinci" data-is="metin">📖 Metin</button>` : ''}${h.bitti ? `<button class="btn ana" data-is="devam" data-odak="devam">${d.i + 1 < d.sorular.length ? 'Devam' : 'Bitir'}</button>` : ''}</div></div>`);
    if (odak) {
      const x = document.querySelector(`[data-odak="${odak}"]:not(:disabled)`) || document.querySelector('.cevaplar button:not(:disabled):not(.dinle)');
      x?.focus({ preventScroll: true });
    }
    h.titre = null;
  }
  const odakla = () => document.getElementById('soruYazi').focus({ preventScroll: true });
  const duyur = metin => { document.getElementById('duyuru').textContent = metin; };

  function bitir(acildi) {
    const q = soru(), { h } = d;
    h.bitti = true; h.acildi = !!acildi; h.mesaj = '';
    d.sonuc[d.i] = !h.hata;
    O.cal(acildi ? 'olmadi' : 'dogru');
    tahtaCiz('devam');
    const soz = `${acildi ? SOZ.dogrusu : h.hata ? SOZ.simdiOldu : SOZ.bildin} ${aciklama(q)}`;
    duyur(O.konus(soz));
    const bekle = q.heceler ? alkisla(450) : 450;
    if (q.konu.sinif === 1) O.anlat(soz, bekle);
  }
  function olmadi(mesaj, odak) {
    const { h } = d;
    h.hata++;
    h.mesaj = mesaj;
    O.cal('olmadi');
    tahtaCiz(odak);
    duyur(O.konus(mesaj));
    if (soru().konu.sinif === 1) O.anlat(mesaj, 450);
  }
  const ipuclu = (q, soz) => `${soz} ${q.ipucu ?? ''}`.trim();

  // Dokunuşlar: her soru türünün kendi kuralı
  const DOKUN = {
    sec(v) {
      const q = soru(), { h } = d, i = Number(v);
      if (i === q.yer) return bitir();
      h.yanlis.push(i);
      // Geriye tek seçenek kaldıysa sormanın anlamı yok: doğrusu gösterilir.
      if (h.yanlis.length > 1 || q.secenekler.length === 2) { h.hata++; return bitir(true); }
      return olmadi(ipuclu(q, SOZ.yanildi(q.kimler[i])), 'sec0');
    },
    esle(v) {
      const q = soru(), { h } = d, i = Number(v.slice(1)), x = q.ciftler[i][v[0] === 'l' ? 0 : 1];
      if (h.secili === v) { h.secili = null; O.cal('tik'); return tahtaCiz(v); }
      if (!h.secili || h.secili[0] === v[0]) { h.secili = v; h.mesaj = ''; O.cal('tik'); if (okunur(q, x)) O.anlat(O.okunus(x)); return tahtaCiz(v); }
      const diger = h.secili, y = Number(diger.slice(1));
      h.secili = null;
      if (O.deger(q.ciftler[y][1]) === O.deger(q.ciftler[i][1]) && O.deger(q.ciftler[y][0]) === O.deger(q.ciftler[i][0])) {
        h.eslesen.push(i); h.mesaj = '';
        if (h.eslesen.length === q.ciftler.length) return bitir();
        O.cal('dogru');
        return tahtaCiz('sonraki');
      }
      h.titre = [v, diger];
      return olmadi(ipuclu(q, SOZ.esDegil), diger);
    },
    sirala(v) {
      const q = soru(), { h } = d, i = Number(v);
      if (O.anahtar(q.dizi[q.taslar[i]]) === O.anahtar(q.dizi[h.dizilen])) {
        h.yanlis.push(i); h.dizilen++; h.adimHata = 0; h.mesaj = '';
        if (h.dizilen === q.dizi.length) return bitir();
        O.cal('dogru');
        return tahtaCiz('sonraki');
      }
      h.adimHata++; h.titre = i;
      return olmadi(h.adimHata > 1 ? SOZ.sariTas : ipuclu(q, SOZ.siradaYok), `sira${i}`);
    },
    yaz(v) {
      const q = soru(), { h } = d;
      if (v === 'sil') h.rakam = h.rakam.slice(0, -1);
      else if (v !== 'tamam') { if (h.rakam.length < 6) h.rakam = String(Number(h.rakam + v)); }
      else {
        if (!h.rakam) return undefined;
        if (Number(h.rakam) === q.cevap) return bitir();
        const yazilan = Number(h.rakam);
        h.rakam = ''; h.titre = true;
        if (h.hata) { h.hata++; return bitir(true); }
        return olmadi(ipuclu(q, SOZ.sayiDegil(yazilan)), 'r5');
      }
      O.cal('tik');
      return tahtaCiz(`r${v}`);
    },
    ayir(v) {
      const q = soru(), { h } = d, i = Number(v), [x, yer] = q.ogeler[h.ayrilan];
      if (i !== yer) { h.yanlis.push(i); h.titre = i; return olmadi(ipuclu(q, SOZ.kutuDegil), 'kutu0'); }
      h.ayrilan++; h.yanlis = []; h.mesaj = '';
      if (h.ayrilan === q.ogeler.length) return bitir();
      O.cal('dogru');
      tahtaCiz(`kutu${i}`);
      const y = q.ogeler[h.ayrilan][0];
      if (q.konu.sinif === 1 && okunur(q, y) && x !== y) O.anlat(O.okunus(y), 300);
      return undefined;
    },
  };

  // ---------- Sonuç ----------
  const cevapYazi = q => (q.tur === 'sec' ? O.deger(q.dogru) : q.tur === 'yaz' ? O.s(q.cevap)
    : q.tur === 'esle' ? q.ciftler.map(c => `<span class="cift">${O.deger(c[0])} <i>=</i> ${O.deger(c[1])}</span>`).join('')
      : q.tur === 'sirala' ? `<ol class="sirasi">${q.dizi.map(x => `<li>${O.deger(x)}</li>`).join('')}</ol>`
        : q.kutular.map((k, i) => `<span class="cift"><b>${bicim(k)}:</b> ${q.ogeler.filter(o => o[1] === i).map(o => O.deger(o[0])).join(', ')}</span>`).join(''));
  function sonucGoster() {
    const toplam = d.sorular.length, dogru = d.sonuc.filter(Boolean).length, y = O.yildizHesapla(dogru, toplam), yanlislar = d.sorular.filter((_, i) => !d.sonuc[i]);
    if (d.kimlik) kayit.yildiz[d.kimlik] = Math.max(y, kayit.yildiz[d.kimlik] || 0);
    if (d.gun) kayit.gunluk[d.gun] = Math.max(y, kayit.gunluk[d.gun] || 0);
    if (d.alistirma) kayit.alistirma[d.alistirma] = (kayit.alistirma[d.alistirma] || 0) + dogru;
    kaydet();
    O.cal('kazan');
    const soz = dogru === toplam ? SOZ.hepsi : dogru ? SOZ.kaci(toplam, dogru) : SOZ.zorlandin;
    if (d.sorular[0].konu.sinif === 1) O.anlat(soz, 700);
    const ileri = d.sonraki && `<a class="btn ${yanlislar.length ? 'ikinci' : 'ana'}" href="${d.sonraki.adres}" ${d.sonraki.adres === location.hash ? 'data-is="yenile"' : ''}>${d.sonraki.ad}</a>`;
    bas(document.getElementById('tahta'), `<div class="sonuc kagit" id="sonuc">${O.yuz('Suna')}<div><h2 tabindex="-1">${y === 3 ? 'Harika!' : y === 2 ? 'Aferin!' : 'Bitirdin!'}</h2><p class="buyuk-yildiz" role="img" aria-label="${y} yıldız">${yildizYazi(y)}</p><p>${soz}</p></div>
        <div class="dugmeler">${yanlislar.length ? '<button class="btn ana" data-is="yanlislar">Bunları yeniden çöz</button>' : ''}${ileri || ''}<a class="btn ikinci" href="${d.geri}">Geri dön</a></div></div>
      ${yanlislar.length ? `<section class="yanlislar"><h2>Bir daha bakalım</h2><ul>${yanlislar.map(q => `<li class="kagit"><p><b>${bicim(q.soru)}</b></p>${q.gorsel ? `<div class="gorsel">${q.gorsel}</div>` : ''}<div class="dogrusu"><small>Doğrusu</small><div>${cevapYazi(q)}</div></div>${q.acikla ? `<p>${bicim(q.acikla)}</p>` : ''}</li>`).join('')}</ul></section>` : ''}`);
    window.scrollTo(0, 0);
    document.querySelector('#sonuc h2').focus({ preventScroll: true });
  }

  // ---------- Pencereler ----------
  function pencereAc(html) { bas(pencere, html); pencere.showModal(); pencere.scrollTop = 0; }
  const KAPAT = '<button class="btn ana" data-is="kapat" autofocus>Tamam</button>';
  const nasilAc = () => pencereAc(`<h2>Nasıl oynanır?</h2>
      <div class="ornek"><p>2 + 3 = <span class="bosluk kutu"></span></p>${[['Efe', 4], ['Nil', 5]].map(([k, n]) => `<span>${O.yuz(k)}<b class="${n === 5 ? 'dogru' : ''}">${n}</b></span>`).join('')}</div>
      <ol class="adimlar"><li>Suna Öğretmen bir <b>soru</b> sorar.</li><li>Arkadaşların cevabı <b>fısıldar</b>. Hepsi doğru bilmez!</li><li><b>Doğru söyleyene</b> dokun.</li></ol>
      <p>Bazen eşleştirir, sıralar ya da cevabı kendin yazarsın. Yanılırsan bir daha düşünürsün; süre yok, can yok.</p>${KAPAT.replace('Tamam', 'Anladım')}`);

  // ---------- Yönlendirme ----------
  function bolumAc(k, no) {
    const son = no === O.bolumSayisi(k), l = O.konulari(k.sinif, k.ders), sonrakiKonu = l[l.indexOf(k) + 1];
    kayit.son = k.id; kaydet();
    basla(O.bolum(k, no - 1), {
      baslik: k.ad, alt: `${k.sinif}. sınıf · ${O.bolumAdi(k, no - 1)}`, geri: `#/${k.id}`, kimlik: O.bolumId(k, no - 1),
      sonraki: !son ? { ad: 'Sonraki bölüm', adres: `#/${k.id}/${no + 1}` } : sonrakiKonu ? { ad: 'Sonraki konu', adres: `#/${sonrakiKonu.id}` } : null,
    });
  }
  function yonlendir() {
    O.sus();
    if (pencere.open) pencere.close();
    d = null;
    const [a, b, c] = location.hash.replace(/^#\/?/, '').split('/'), k = O.konu(a), ders = /^[1-4]$/.test(a) && O.ders(b), bugun = O.gunKodu(new Date());
    const karisik = ders && c === 'karisik' && O.konulari(Number(a), b).filter(x => x.sorular), gun = a === 'gun' && kayit.sinif;
    const sorulu = gun || karisik?.length || (k && (b === 'alistirma' ? k.sorular : O.bolumSayisi(k) >= Number(b) && Number(b) >= 1));
    document.body.dataset.ders = k ? k.ders : ders ? ders.id : '';
    document.body.dataset.ekran = sorulu ? 'soru' : k || ders ? 'konu' : a === 'karne' ? 'karne' : 'ana';
    if (gun) basla(O.gunluk(bugun, kayit.sinif), { baslik: 'Günün 5 sorusu', alt: `${kayit.sinif}. sınıf`, geri: '#/', kimlik: `gun-${bugun}-${kayit.sinif}`, gun: bugun });
    else if (sorulu && karisik) basla(O.karisik(karisik, `karışık ${Date.now()}`, O.SORU_SAYISI), { baslik: 'Karışık tekrar', alt: `${a}. sınıf · ${ders.ad(Number(a))}`, geri: `#/${a}/${b}`, sonraki: { ad: 'Yeni sorular', adres: location.hash } });
    else if (sorulu && b === 'alistirma') basla(O.karisik([k], `alıştırma ${Date.now()}`, O.SORU_SAYISI), { baslik: k.ad, alt: `${k.sinif}. sınıf · Alıştırma`, geri: `#/${k.id}`, alistirma: k.id, sonraki: { ad: 'Yeni sorular', adres: location.hash } });
    else if (sorulu) bolumAc(k, Number(b));
    else if (k) konuCiz(k);
    else if (ders) defterCiz(Number(a), ders);
    else if (a === 'karne') karneCiz();
    else anaCiz();
    window.scrollTo(0, 0);
    // Ekran okuyucu yeni ekranın başlığından başlasın.
    ekran.querySelector('h1')?.focus({ preventScroll: true });
  }

  const ISLER = {
    ses() { kayit.ses = O.sesAcik = !kayit.ses; kaydet(); if (!kayit.ses) O.sus(); O.cal('tik'); document.querySelectorAll('.ses').forEach(x => { x.outerHTML = O.cizim(sesDugme()); }); document.querySelector('.ses')?.focus({ preventScroll: true }); },
    nasil: nasilAc,
    alkis() { O.sus(); alkisla(); },
    kapat: () => pencere.close(),
    hatirla: () => pencereAc(`${hatirlaKart(soru().konu)}${KAPAT}`),
    metin() { const { metin } = soru(); pencereAc(`<article class="metin"><h2>${bicim(metin.baslik)}</h2>${dinle(metin.yazi, 'Metni sesli oku')}${paragraf(metin)}</article>${KAPAT}`); },
    sorular() { O.sus(); soruGoster(); odakla(); },
    devam() {
      O.sus();
      if (d.i + 1 >= d.sorular.length) { sonucGoster(); return; }
      d.i++;
      soruGoster();
      odakla();
    },
    yanlislar() { basla(d.sorular.filter((_, i) => !d.sonuc[i]), { baslik: d.baslik, alt: 'Yeniden deneme', geri: d.geri, sonraki: d.sonraki, tekrar: true }); },
    yazdir: () => window.print(),
    sil: () => pencereAc('<h2>İlerleme silinsin mi?</h2><p>Bu cihazdaki bütün yıldızlar silinir, geri gelmez.</p><div class="dugmeler"><button class="btn ikinci" data-is="kapat" autofocus>Vazgeç</button><button class="btn ana" data-is="silEvet">Sil</button></div>'),
    silEvet() { Object.assign(kayit, { son: '', yildiz: {}, gunluk: {}, alistirma: {} }); kaydet(); yonlendir(); bildir('İlerleme silindi.'); },
    yenile: yonlendir,
  };
  document.addEventListener('click', e => {
    const x = e.target.closest('[data-is],[data-dinle],[data-sinif],[data-sec],[data-esle],[data-sira],[data-rakam],[data-kutu]');
    if (!x) return;
    const v = x.dataset;
    if (v.dinle !== undefined) O.seslendir(v.dinle);
    else if (v.sinif !== undefined) { kayit.sinif = Number(v.sinif); kaydet(); O.cal('tik'); anaCiz(); ekran.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true }); }
    else if (v.is !== undefined) { if (x.tagName === 'A') e.preventDefault(); ISLER[v.is](); }
    else { O.sus(); DOKUN[soru().tur](v.sec ?? v.esle ?? v.sira ?? v.rakam ?? v.kutu); }
  });
  // Bilgisayarda rakamlar klavyeden de yazılır.
  document.addEventListener('keydown', e => {
    if (!d || pencere.open || soru()?.tur !== 'yaz' || d.h.bitti || !document.querySelector('.rakamlar') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^\d$/.test(e.key)) DOKUN.yaz(e.key);
    else if (e.key === 'Backspace') DOKUN.yaz('sil');
    else if (e.key === 'Enter' && (!document.activeElement.closest('a,button') || document.activeElement.closest('.rakamlar'))) DOKUN.yaz('tamam');
    else return;
    e.preventDefault();
  });
  window.addEventListener('hashchange', yonlendir);
  yonlendir();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})(globalThis.Okul);
