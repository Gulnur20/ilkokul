// Kelime Dostları: zıt anlamlı (2. sınıf) ve eş anlamlı (3. sınıf) kelimeler. Durum üç kelimelik bir dizidir.
(function (O) {
  const esle = metin => metin.trim().split(/\s+/).map(x => x.split('-'));
  const ikiYonlu = ciftler => Object.fromEntries(ciftler.flatMap(([a, b]) => [[a, b], [b, a]]));
  const ZIT_KOLAY = esle(`uzun-kısa büyük-küçük açık-kapalı dolu-boş temiz-kirli sıcak-soğuk uzak-yakın gece-gündüz iyi-kötü güzel-çirkin
    ileri-geri aşağı-yukarı eski-yeni kalın-ince doğru-yanlış erken-geç giriş-çıkış alt-üst var-yok hızlı-yavaş ağır-hafif kolay-zor yaşlı-genç
    ucuz-pahalı ön-arka sert-yumuşak acı-tatlı az-çok`);
  const ZIT_ZOR = esle(`beyaz-siyah ak-kara zengin-fakir varlıklı-yoksul cesur-korkak çalışkan-tembel barış-savaş alçak-yüksek geniş-dar
    kalabalık-tenha sevinç-üzüntü ıslak-kuru taze-bayat cimri-cömert basit-güç başlangıç-son derin-sığ iç-dış`);
  const ES = ikiYonlu(esle(`beyaz-ak siyah-kara zengin-varlıklı fakir-yoksul kolay-basit zor-güç okul-mektep öğrenci-talebe öğretmen-muallim
    kelime-sözcük hediye-armağan misafir-konuk ev-konut doktor-hekim yıl-sene cevap-yanıt kırmızı-al vatan-yurt sonbahar-güz rüya-düş hatıra-anı
    fayda-yarar şehir-kent cümle-tümce yaşlı-ihtiyar cesur-yürekli barış-sulh savaş-harp uzak-ırak küçük-ufak büyük-iri hızlı-süratli soru-sual
    ad-isim baş-kafa yüz-surat ayakkabı-pabuç misal-örnek ileti-mesaj`));
  // Eş anlamlısından sonra zıddı sorulabilsin diye tek yönlü birkaç karşılık
  const ZIT = { ihtiyar: 'genç', yürekli: 'korkak', ırak: 'yakın', ufak: 'büyük', iri: 'küçük', süratli: 'yavaş', sulh: 'savaş', harp: 'barış',
    ...ikiYonlu([...ZIT_KOLAY, ...ZIT_ZOR]) };
  const zit = k => ZIT[k], es = k => ES[k];
  const degistir = (d, i, f, mesaj) => (f(d[i]) ? d.map((x, j) => (j === i ? f(x) : x)) : O.hata(`“${d[i]}” kelimesinin ${mesaj} bilmiyorum!`));
  const Z = 'zıddını', E = 'eş anlamlısını';
  const kisi = (kim, rozet, kural, uygula) => ({ kim: [kim], rozet: () => rozet, kural: () => kural, uygula });

  const tipler = {
    zitIlk: kisi('Ada', '1. ↔ zıt', 'İlk kelimenin zıddını söyler', d => degistir(d, 0, zit, Z)),
    zitOrta: kisi('Kaan', '2. ↔ zıt', 'Ortadaki kelimenin zıddını söyler', d => degistir(d, 1, zit, Z)),
    zitSon: kisi('Efe', '3. ↔ zıt', 'Son kelimenin zıddını söyler', d => degistir(d, 2, zit, Z)),
    esIlk: kisi('Elif', '1. = eş', 'İlk kelimenin eş anlamlısını söyler', d => degistir(d, 0, es, E)),
    esOrta: kisi('Selin', '2. = eş', 'Ortadaki kelimenin eş anlamlısını söyler', d => degistir(d, 1, es, E)),
    esSon: kisi('Can', '3. = eş', 'Son kelimenin eş anlamlısını söyler', d => degistir(d, 2, es, E)),
    basaAl: kisi('Toprak', '↶ son', 'Son kelimeyi başa taşır', d => [d[2], d[0], d[1]]),
    takas: kisi('Defne', '1 ⇄ 3', 'İlk ve son kelimenin yerini değiştirir', d => [d[2], d[1], d[0]]),
  };
  const zitliKolay = ZIT_KOLAY.flat(), zitli = Object.keys(ZIT), esli = Object.keys(ES);
  const kelimeler = { 2: zitliKolay, 3: [...esli, ...esli.filter(zit)], 4: [...zitli, ...esli.filter(zit), ...esli.filter(zit)] };

  O.oyunEkle({
    id: 'dostlar', ad: 'Kelime Dostları', ders: 'turkce', simge: '🤝',
    ozet: 'Zıt anlamlı ve eş anlamlı kelimeleri kulaktan kulağa taşı.',
    birimler: [
      { id: 's2', sinif: 2, ad: 'Zıt anlamlı kelimeler', hikaye: 'Bu sınıfta herkes tersinden konuşuyor. “Uzun” desen “kısa” diyorlar.',
        kazanim: 'T.O.2.2 Okudukları ile ilgili anlam oluşturabilme: zıt anlamlı sözcükleri bulma', tip: ['zitIlk', 'zitOrta', 'zitSon', 'basaAl', 'takas'] },
      { id: 's3', sinif: 3, ad: 'Eş anlamlı kelimeler', hikaye: 'Aynı şeyi başka kelimeyle söyleyenler kulübüne hoş geldin.',
        kazanim: 'T.O.3.2 Okudukları ile ilgili anlam oluşturabilme: zıt ve eş anlamlı sözcükleri bulma', tip: ['esIlk', 'esOrta', 'esSon', 'zitIlk', 'zitSon', 'basaAl', 'takas'] },
      { id: 's4', sinif: 4, ad: 'Eş ve zıt anlamlılar bir arada', hikaye: 'Eş anlamlılar ile zıt anlamlılar aynı sırada. Kulağını iyi aç!',
        kazanim: 'T.O.4.2 Okudukları ile ilgili anlam oluşturabilme: eş ve zıt anlamlı sözcükler', tip: ['zitIlk', 'zitOrta', 'zitSon', 'esIlk', 'esOrta', 'esSon', 'basaAl', 'takas'] },
    ],
    tipler,
    basla(birim, R) {
      const d = [];
      while (d.length < 3) {
        const k = R.sec(kelimeler[birim.sinif]);
        if (!d.some(x => x === k || zit(x) === k || es(x) === k || es(zit(x)) === k)) d.push(k);
      }
      return d;
    },
    havuz: birim => birim.tip.map(t => [t, '']),
    benzer(d, birim, R) {
      const i = R.arasi(0, 2), f = R.sec([zit, es]);
      return R.sans(0.35) ? tipler[R.sec(['basaAl', 'takas'])].uygula(d) : f(d[i]) ? d.map((x, j) => (j === i ? f(x) : x)) : null;
    },
    anahtar: d => d.join(' '), oku: d => d.join(', '),
    ciz: (d, { onceki } = {}) => `<span class="uclu">${d.map((k, i) => `<b class="${onceki && onceki[i] !== k ? 'deg' : ''}">${O.esc(k)}</b>`).join('')}</span>`,
  });
})(globalThis.Okul);
