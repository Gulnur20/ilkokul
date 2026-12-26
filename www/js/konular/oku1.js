// 1. sınıf okuma yazma: harf grupları, sesler, heceler, cümleler, ilk dinleme ve okuma metinleri.
(function (O) {
  const { sec, sirala, ayir, banka, g } = O;
  const P = (e, o) => ({ h: g.resim(e), o });
  // Adı resminden kesin anlaşılan kelimeler: resmi başka kelimeyle ortak olanlar ve soyut olanlar kullanılmaz.
  const BELIRSIZ = new Set('ot not mor ses yol yüz sus film film kış melek dost sinema resim oyun soru boya bina şehir gece uzay uyku ödül fener park dağ sarı yeşil beyaz kurt tilki tepe öğretmen gelin kova tuğla para kapı parmak bayrak adam dede hasta duman mama roman müzik ağız kız lama çöl ışık tır'.split(' '));
  const ortak = {};
  for (const k of O.KELIMELER.values()) if (k.resim) ortak[k.resim] = (ortak[k.resim] || 0) + 1;
  const RESIMLI = [...O.KELIMELER.values()].filter(k => k.resim && ortak[k.resim] === 1 && !BELIRSIZ.has(k.ad));
  const kelime = (e, y) => `<span class="yanyana">${g.resim(e)}<b class="kelime">${O.bicim(y)}</b></span>`;
  const sira = l => l.split(' ').map(x => x.split(':'));

  // Her grupta yalnızca o güne kadar öğrenilen harflerle yazılan kelimeler kullanılır.
  const CUMLE = [
    [['Ela lale al.', '🌷'], ['Anne et al.', '🥩'], ['Ata nane al.', '🌿'], ['Ali ata atla.', '🐴']],
    [['Kerem ekmek al.', '🍞'], ['Kemal limon al.', '🍋'], ['Mert keman al.', '🎻'], ['Nur elma al.', '🍎'], ['Emre atkı tak.', '🧣']],
    [['Yasin süt iste.', '🥛'], ['Deniz muz yedi.', '🍌'], ['Kedi uyudu.', '🐱'], ['Ördek suda yüzdü.', '🦆'], ['Sude yumurta yedi.', '🥚']],
    [['Ayşe balon aldı.', '🎈'], ['Can çilek yıkadı.', '🍓'], ['Bebek güldü.', '👶'], ['Kuş dalda öttü.', '🐦'], ['Balık suda yüzdü.', '🐟']],
    [['Fil su içti.', '🐘'], ['Horoz sabah öttü.', '🐓'], ['Jale piyano çaldı.', '🎹'], ['Elif havuç yedi.', '🥕'], ['Kelebek çiçeğe kondu.', '🦋'], ['Yağmur yağıyor.', '🌧️']],
  ];
  const YAZIM = ['a, n, e, t, i, l', 'o, k, u, r, ı, m', 'ü, s, ö, y, d, z', 'ç, b, g, c, ş', 'p, h, v, ğ, f, j'];
  O.konuEkle(1, 'okuma', 'Harfler ve Heceler', O.HARF_GRUPLARI.map((h, i) => {
    const bilinen = O.HARF_GRUPLARI.slice(0, i + 1).join(''), yeni = [...h];
    const L = RESIMLI.filter(k => [...k.ad].every(c => bilinen.includes(c)) && [...k.ad].some(c => yeni.includes(c)) && k.ad.length <= 7);
    const benzer = (R, k, n) => { const o = L.filter(x => x !== k), b = o.filter(x => x.ad[0] === k.ad[0]); return [...new Set([...R.al(b, 1), ...R.karistir(o)])].slice(0, n); };
    const ilk = L.filter(k => bilinen.includes(k.ad[0]));
    return {
      id: `o1-harf${i + 1}`, ad: YAZIM[i], simge: ['🍎', '🔑', '🦆', '🐟', '🐘'][i], kod: ['T.O.1.1', 'T.Y.1.1', 'T.D.1.1'],
      hatirla: `Bu grubun harfleri: ${YAZIM[i]}. Resmin adını yavaş yavaş söyle, sesleri duymaya çalış.`,
      sorular: [
        (R, z) => { const k = R.sec(ilk); return sec('Resmin adı hangi harfle başlar?', k.ad[0], R.al([...new Set(bilinen)].filter(c => c !== k.ad[0]), z ? 2 : 1), { gorsel: g.resim(k.resim), sessiz: true, soz: `Resimde ${k.ad} var. Hangi harfle başlar?`, imza: `ilk${k.ad}`, acikla: `${O.basBuyuk(k.ad)}, ${k.ad[0]} ile başlar.`, aciklaSoz: `Resimde ${k.ad} var.` }); },
        (R, z) => { const k = R.sec(L), y = [...k.ad].map((c, j) => [c, j]).filter(([c]) => yeni.includes(c)), [c, j] = R.sec(y); return sec('Eksik harf hangisi?', c, R.al([...bilinen].filter(x => x !== c && !O.uygunsuz(k.ad.slice(0, j) + x + k.ad.slice(j + 1)) && !O.kelimeMi(k.ad.slice(0, j) + x + k.ad.slice(j + 1))), z ? 2 : 1), { gorsel: kelime(k.resim, `${k.ad.slice(0, j)}□${k.ad.slice(j + 1)}`), sessiz: true, soz: `Resimde ${k.ad} var. Eksik harfi bul.`, imza: `eksik${k.ad}${j}`, acikla: `Kelimenin tamamı: ${k.ad}.` }); },
        (R, z) => { const k = R.sec(L), o = benzer(R, k, z ? 2 : 1); return sec(`Oku ve resmini bul: *${k.ad}*`, P(k.resim, k.ad), o.map(x => P(x.resim, x.ad)), { buyuk: true, sessiz: true, soz: 'Kelimeyi oku ve resmini bul.', acikla: `Burada ${k.ad} yazıyor.` }); },
        (R, z) => { const k = R.sec(L), o = benzer(R, k, z ? 2 : 1); return sec('Resmin adı hangisi?', k.ad, o.map(x => x.ad), { gorsel: g.resim(k.resim), sessiz: true, soz: `Resimde ${k.ad} var. Yazılışını bul.`, imza: `ad${k.ad}`, acikla: `Resimde ${k.ad} var.` }); },
        (R, z) => { const k = R.sec(L.filter(x => x.heceler.length === 2)), [a, b] = k.heceler, o = [...new Set(L.flatMap(x => x.heceler))].filter(x => x !== b && !O.kelimeMi(a + x) && !O.uygunsuz(a + x) && Math.abs(x.length - b.length) < 2); return sec('Hangi hece kelimeyi tamamlar?', b, R.al(o, z ? 2 : 1), { gorsel: kelime(k.resim, `${a}___`), sessiz: true, soz: `Resimde ${k.ad} var. Eksik heceyi bul.`, imza: `hece${k.ad}`, acikla: `Heceler birleşince ${k.ad} olur.` }); },
        ...(i > 1 ? [[1, R => { const k = R.sec(L.filter(x => x.heceler.length >= 3 && new Set(x.heceler).size === x.heceler.length)); return sirala('Heceleri sırala, kelimeyi kur.', k.heceler, { gorsel: g.resim(k.resim), sessiz: true, soz: `Resimde ${k.ad} var. Heceleri sırala.`, acikla: `Kelimemiz: ${k.ad}.` }); }]] : []),
        [2, (R, z) => { const [c, e] = R.sec(CUMLE[i]), o = L.filter(k => k.resim !== e && !c.toLocaleLowerCase('tr').includes(k.ad)); return sec(`Oku ve resmini bul: *${c}*`, P(e, 'doğru resim'), R.al(o, 2).map(k => P(k.resim, k.ad)), { buyuk: true, sessiz: true, soz: 'Cümleyi oku ve resmini bul.', acikla: `Cümlede şöyle yazıyor: ${c}` }); }],
      ],
    };
  }));

  const ILK = {};
  for (const k of RESIMLI) (ILK[k.ad[0]] ??= []).push(k);
  const COK = Object.values(ILK).filter(l => l.length >= 3);
  const SES = [['🐱', 'kedi', 'Miyav'], ['🐶', 'köpek', 'Hav hav'], ['🐄', 'inek', 'Möö'], ['🐔', 'tavuk', 'Gıt gıt gıdak'], ['🐓', 'horoz', 'Ü ürü üü'], ['🦆', 'ördek', 'Vak vak'], ['🐑', 'koyun', 'Mee'], ['🐝', 'arı', 'Vız vız'], ['🐸', 'kurbağa', 'Vrak vrak'], ['🐦', 'kuş', 'Cik cik'], ['⏰', 'çalar saat', 'Zırr zırr'], ['🚂', 'tren', 'Çuf çuf'], ['🔔', 'çan', 'Çın çın'], ['🚗', 'araba', 'Düt düt']];
  const KAYNAK = [[['🐦', 'Kuş sesi'], ['🌧️', 'Yağmur sesi'], ['🌊', 'Dalga sesi'], ['🐱', 'Kedi sesi'], ['⛈️', 'Gök gürültüsü'], ['🐝', 'Arı sesi'], ['🐄', 'İnek sesi']], [['🚗', 'Araba sesi'], ['📱', 'Telefon sesi'], ['✈️', 'Uçak sesi'], ['🔨', 'Çekiç sesi'], ['🎹', 'Piyano sesi'], ['⏰', 'Çalar saat sesi'], ['🚂', 'Tren sesi']]];
  O.konuEkle(1, 'okuma', 'Harfler ve Heceler', [
    { id: 'o1-sesavi', ad: 'Ses avı', simge: '👂', kod: ['T.D.1.1', 'T.O.1.1'], hatirla: 'Kelimelerin adını yavaşça söyle. İlk sesleri birbirine benziyor mu, dinle.', sorular: [
      (R, z) => { const l = R.sec(COK), [a, b] = R.al(l, 2), o = R.al(RESIMLI.filter(k => k.ad[0] !== a.ad[0]), z ? 2 : 1); return sec(`Hangisinin adı *${a.ad}* gibi başlar?`, P(b.resim, b.ad), o.map(k => P(k.resim, k.ad)), { gorsel: g.resim(a.resim), buyuk: true, acikla: `${O.basBuyuk(a.ad)} ve ${b.ad} aynı sesle başlar.` }); },
      (R, z) => { const l = R.sec(COK), [a, b] = R.al(l, 2), f = R.sec(RESIMLI.filter(k => k.ad[0] !== a.ad[0])); return sec('Hangisi farklı bir sesle başlar?', P(f.resim, f.ad), [P(a.resim, a.ad), P(b.resim, b.ad)], { buyuk: true, imza: `f${a.ad}${b.ad}`, acikla: `${O.basBuyuk(a.ad)} ve ${b.ad} aynı sesle başlar. ${O.basBuyuk(f.ad)} farklı.` }); },
      [1, R => { const [a, b] = R.al(COK, 2), x = R.al(a, 2), y = R.al(b, 2); return ayir('Aynı sesle başlayanları bir araya koy.', [`${x[0].ad} gibi`, `${y[0].ad} gibi`], [...R.al(a.filter(k => k !== x[0]), 2).map(k => [P(k.resim, k.ad), 0]), ...R.al(b.filter(k => k !== y[0]), 2).map(k => [P(k.resim, k.ad), 1])], { acikla: 'Kelimelerin ilk seslerini dinledik.' }); }],
    ] },
    { id: 'o1-kaynak', ad: 'Bu ses nereden geliyor?', simge: '🔔', kod: ['T.D.1.1', 'T.D.1.2'], hatirla: 'Hayvanların, yağmurun, rüzgârın sesi doğaldır. Araçların, aletlerin sesi yapaydır.', sorular: [
      banka(SES, ([e, ad, s], R, z) => sec(`“${s}” sesi hangisinden gelir?`, P(e, ad), R.al(SES.filter(x => x[1] !== ad && !(ad === 'kuş' && x[1] === 'horoz')), z ? 2 : 1).map(x => P(x[0], x[1])), { buyuk: true, acikla: `“${s}” sesi ${ad} sesidir.` })),
      (R, z) => { const i = R.arasi(0, 1), [e, ad] = R.sec(KAYNAK[i]); return sec(`${ad} nasıl bir sestir?`, ['Doğal ses', 'Yapay ses'][i], [['Yapay ses', 'Doğal ses'][i]], { gorsel: g.resim(e), acikla: i ? 'Bu sesi insanların yaptığı bir alet çıkarır.' : 'Bu ses doğada kendiliğinden vardır.' }); },
      R => ayir('Sesleri ayır.', ['Doğal', 'Yapay'], KAYNAK.flatMap((l, i) => R.al(l, 3).map(([e, ad]) => [P(e, ad), i])), { acikla: 'Doğal sesler doğadan, yapay sesler aletlerden gelir.' }),
    ] },
    { id: 'o1-hece', ad: 'Kaç hece?', simge: '👏', kod: ['T.O.1.1', 'T.D.1.1'], hatirla: 'Kelimeyi söylerken el çırp. Kaç kez çırptıysan o kadar hece vardır.', sorular: [
      (R, z) => { const k = R.sec(RESIMLI.filter(x => x.heceler.length <= 3 + (z > 1 ? 1 : 0))), n = k.heceler.length; return sec(`*${O.basBuyuk(k.ad)}* derken kaç kez el çırparız?`, n, R.al([1, 2, 3, 4].filter(x => x !== n), 2), { gorsel: g.resim(k.resim), heceler: k.heceler, acikla: `${n > 1 ? `${k.heceler.join('-')}: ` : ''}${n} hece.`, aciklaSoz: `${k.heceler.join(', ')}. ${n} hece.` }); },
      (R, z) => { const n = R.arasi(1, 3), k = R.sec(RESIMLI.filter(x => x.heceler.length === n)), o = R.al(RESIMLI.filter(x => x.heceler.length !== n && x.heceler.length < 4), z ? 2 : 1); return sec(`Hangisinin adı ${n} hecelidir?`, P(k.resim, k.ad), o.map(x => P(x.resim, x.ad)), { buyuk: true, heceler: k.heceler, acikla: `${k.heceler.join('-')}: ${n} hece.`, aciklaSoz: `${k.heceler.join(', ')}. ${n} hece.` }); },
      [1, R => ayir('Hece sayısına göre ayır.', ['1 hece', '2 hece', '3 hece'], [1, 2, 3].flatMap(n => R.al(RESIMLI.filter(x => x.heceler.length === n), 2).map(k => [P(k.resim, k.ad), n - 1])), { acikla: 'Her kelimede kaç kez el çırptığımızı saydık.' })],
    ] },
  ]);

  const RC = sira('🐱:Kedi_uyuyor.:🐶:🐟 🐦:Kuş_uçuyor.:🐟:🐢 👶:Bebek_gülüyor.:👵:🐱 🚗:Baba_araba_sürüyor.:🚲:🚢 🐟:Balık_suda_yüzüyor.:🐦:🐱 🌞:Hava_çok_güneşli.:🌧️:⛄ 🌧️:Dışarıda_yağmur_yağıyor.:🌞:🌈 🎂:Bugün_doğum_günüm_var.:⚽:📕 📕:Ece_kitap_okuyor.:⚽:🎂 ⚽:Çocuklar_top_oynuyor.:📕:🎹 🍎:Umut_elma_yiyor.:🍞:🥚 🚲:Can_bisiklete_biniyor.:🚗:✈️ 🎈:Balon_havaya_uçtu.:⚽:🎁 🐝:Arı_çiçeğe_kondu.:🐟:🐘 ⛄:Bahçede_kardan_adam_yaptık.:🌞:🏖️ 🦷:Nil_dişini_fırçaladı.:👂:🦶').map(x => x.map(y => y.replaceAll('_', ' ')));
  const SC = ['Ada okula gitti.', 'Kedi süt içti.', 'Babam çay içiyor.', 'Bebek mışıl mışıl uyuyor.', 'Kırmızı balon uçtu.', 'Annem bana kitap aldı.', 'Küçük kuş suya kondu.', 'Biz parkta oynadık.', 'Dedem bahçeyi suladı.', 'Efe topu yakaladı.'];
  const BC = [['Kedi ___ içti.', 'süt', ['taş', 'kapı'], '🐱'], ['Kuş ___ uçtu.', 'gökte', ['suda', 'kutuda'], '🐦'], ['Ayağıma ___ giydim.', 'çorap', ['şapka', 'eldiven'], '🧦'], ['Yağmurda ___ açtım.', 'şemsiye', ['kitap', 'musluk'], '☔'], ['Ellerimi ___ ile yıkadım.', 'sabun', ['kum', 'boya'], '🧼'], ['Gece gökte ___ gördüm.', 'ay', ['güneş', 'balık'], '🌙'], ['Fırından ___ aldık.', 'ekmek', ['ayakkabı', 'kalem'], '🍞'], ['Saksıya ___ diktim.', 'çiçek', ['kaşık', 'top'], '🌸'], ['Çorbayı ___ ile içtim.', 'kaşık', ['çatal', 'makas'], '🥄'], ['Kâğıdı ___ ile kestim.', 'makas', ['silgi', 'kaşık'], '✂️']];
  O.konuEkle(1, 'okuma', 'Cümleler ve Metinler', [
    { id: 'o1-cumle', ad: 'Cümle okuyorum', simge: '💬', kod: ['T.O.1.2', 'T.Y.1.1', 'T.Y.1.3'], hatirla: 'Cümleyi baştan sona oku. Sonra gözünü kapatıp gözünde canlandır.', sorular: [
      banka(RC, ([e, c, y1, y2], R, z) => sec(`Oku ve resmini bul: *${c}*`, P(e, 'doğru resim'), (z ? [y1, y2] : [y1]).map((y, i) => P(y, `resim ${i}`)), { buyuk: true, sessiz: true, soz: 'Cümleyi oku ve resmini bul.', acikla: `Cümlede şöyle yazıyor: ${c}` })),
      banka(BC, ([c, d, y, e], R, z) => sec(c, d, z ? y : y.slice(0, 1), { gorsel: g.resim(e), acikla: c.replace('___', d) })),
      [1, banka(SC, (c, R) => sirala('Kelimeleri sırala, cümle kur.', c.split(' '), { acikla: `Cümlemiz: ${c}` }))],
    ] },
    { id: 'o1-dinle', ad: 'Dinle ve anla', simge: '🎧', kod: ['T.D.1.2', 'T.D.1.3'], hatirla: 'Dinlerken konuşma, sözün bitmesini bekle. Kim, ne, nerede diye düşün.', metinler: [
      { baslik: 'Pamuk nerede?', dinle: true, yazi: 'Ela’nın bir kedisi var. Adı Pamuk. Bu sabah Pamuk yoktu. Ela dolaba baktı, yoktu. Yatağın altına baktı. Pamuk orada uyuyordu!', sorular: [
        sec('Ela kimi arıyor?', P('🐱', 'kedisini'), [P('🐶', 'köpeğini'), P('🐦', 'kuşunu')], { buyuk: true, acikla: 'Ela kedisi Pamuk’u arıyor.' }),
        sec('Pamuk neredeydi?', 'Yatağın altında', ['Dolapta', 'Bahçede'], { acikla: 'Pamuk yatağın altındaydı.' }),
        sec('Pamuk orada ne yapıyordu?', P('😴', 'uyuyordu'), [P('🍲', 'yemek yiyordu'), P('⚽', 'oynuyordu')], { buyuk: true, acikla: 'Pamuk uyuyordu.' }),
        sirala('Ne önce oldu? Sırala.', ['Pamuk yoktu.', 'Ela dolaba baktı.', 'Pamuk bulundu.'], { acikla: 'Önce aradı, sonra buldu.' }),
      ] },
      { baslik: 'Yağmurlu gün', dinle: true, yazi: 'Efe parka gidecekti. Topunu aldı. Birden yağmur başladı. Efe çok üzüldü. Dedesi, “Evde kule yapalım.” dedi. Efe güldü.', sorular: [
        sec('Efe nereye gidecekti?', 'Parka', ['Okula', 'Denize'], { acikla: 'Efe parka gidecekti.' }),
        sec('Efe neden gidemedi?', P('🌧️', 'yağmur yağdı'), [P('🌙', 'gece oldu'), P('🤒', 'hastalandı')], { buyuk: true, acikla: 'Birden yağmur başladı.' }),
        sec('Efe’ye kim yardım etti?', P('👴', 'dedesi'), [P('👶', 'kardeşi'), P('👩‍🏫', 'öğretmeni')], { buyuk: true, acikla: 'Dedesi ona yeni bir oyun söyledi.' }),
        sec('Efe sonunda nasıl hissetti?', P('😊', 'mutlu'), [P('😢', 'üzgün'), P('😡', 'kızgın')], { buyuk: true, acikla: 'Efe güldü.' }),
      ] },
      { baslik: 'Küçük tohum', dinle: true, yazi: 'Defne saksıya bir tohum ekti. Her gün biraz su verdi. Bir hafta sonra yeşil bir filiz çıktı. Sonra sarı bir çiçek açtı. Defne çiçeği annesine gösterdi.', sorular: [
        sec('Defne tohuma ne verdi?', P('💧', 'su'), [P('🥛', 'süt'), P('🍞', 'ekmek')], { buyuk: true, acikla: 'Her gün biraz su verdi.' }),
        sec('Çiçek ne renkti?', 'Sarı', ['Kırmızı', 'Mavi'], { acikla: 'Sarı bir çiçek açtı.' }),
        sirala('Tohumun büyümesini sırala.', ['Tohum', 'Filiz', 'Çiçek'], { acikla: 'Tohumdan filiz, filizden çiçek çıktı.' }),
        sec('Defne çiçeği kime gösterdi?', 'Annesine', ['Babasına', 'Arkadaşına'], { acikla: 'Çiçeği annesine gösterdi.' }),
      ] },
      { baslik: 'Kayıp eldiven', dinle: true, yazi: 'Kar yağdı. Can bahçeye çıktı. Bir eldiveni yoktu, eli üşüdü. Arkadaşı Nil ona kendi eldivenini verdi. Can, “Teşekkür ederim.” dedi. Birlikte kardan adam yaptılar.', sorular: [
        sec('Can’ın nesi yoktu?', P('🧤', 'eldiveni'), [P('🎩', 'şapkası'), P('👢', 'çizmesi')], { buyuk: true, acikla: 'Bir eldiveni yoktu.' }),
        sec('Nil nasıl biri?', 'Yardımsever', ['Kızgın', 'Uykucu'], { acikla: 'Nil eldivenini paylaştı.' }),
        sec('Can ne dedi?', 'Teşekkür ederim.', ['Günaydın.', 'Özür dilerim.'], { acikla: 'Biri bize yardım edince teşekkür ederiz.' }),
        sec('Birlikte ne yaptılar?', P('⛄', 'kardan adam'), [P('🎂', 'pasta'), P('🪁', 'uçurtma')], { buyuk: true, acikla: 'Kardan adam yaptılar.' }),
      ] },
    ] },
    { id: 'o1-metin', ad: 'Oku ve anla', simge: '📖', kod: ['T.O.1.2', 'T.O.1.3', 'T.Y.1.2'], hatirla: 'Önce resme ve başlığa bak. Cümleleri yavaş oku, noktada dur.', metinler: [
      { baslik: 'Topum', resim: '⚽', yazi: 'Bir topum var. Rengi kırmızı. Her gün onunla oynarım. Topum çok zıplar.', sorular: [
        sec('Topun rengi ne?', 'Kırmızı', ['Mavi', 'Sarı'], { acikla: 'Metinde “Rengi kırmızı.” yazıyor.' }),
        sec('Top ne yapar?', 'Zıplar', ['Uyur', 'Yüzer'], { acikla: 'Topum çok zıplar.' }),
        sec('Çocuk topla ne zaman oynar?', 'Her gün', ['Yalnız kışın', 'Hiç oynamaz'], { acikla: 'Her gün onunla oynarım.' }),
      ] },
      { baslik: 'Minik kuş', resim: '🐦', yazi: 'Dalda minik bir kuş var. Kuş acıkmış. Mert ona ekmek verdi. Kuş ekmeği yedi. Sonra uçtu.', sorular: [
        sec('Kuş nerede?', 'Dalda', ['Kutuda', 'Suda'], { acikla: 'Dalda minik bir kuş var.' }),
        sec('Mert kuşa ne verdi?', P('🍞', 'ekmek'), [P('🍎', 'elma'), P('🥛', 'süt')], { buyuk: true, acikla: 'Mert ona ekmek verdi.' }),
        sirala('Olayları sırala.', ['Kuş acıktı.', 'Mert ekmek verdi.', 'Kuş uçtu.'], { acikla: 'En son kuş uçtu.' }),
        sec('Mert neden ekmek verdi?', 'Kuş aç olduğu için', ['Kuş uyuduğu için', 'Kuş kaçtığı için'], { acikla: 'Kuş acıkmıştı.' }),
      ] },
      { baslik: 'Deniz kenarı', resim: '🌊', yazi: 'Ailece denize gittik. Annem yüzdü. Babam şemsiyeyi açtı. Ben kumdan kale yaptım. Dalga geldi, kale yıkıldı. Yenisini yaptım.', sorular: [
        sec('Kim yüzdü?', 'Anne', ['Baba', 'Çocuk'], { acikla: 'Annem yüzdü.' }),
        sec('Çocuk ne yaptı?', P('🏰', 'kale'), [P('🚢', 'gemi'), P('🎂', 'pasta')], { buyuk: true, acikla: 'Kumdan kale yaptı.' }),
        sec('Kaleyi ne yıktı?', 'Dalga', ['Top', 'Köpek'], { acikla: 'Dalga geldi, kale yıkıldı.' }),
        sec('Kale yıkılınca çocuk ne yaptı?', 'Yenisini yaptı', ['Eve gitti', 'Ağladı'], { acikla: 'Yenisini yaptım, diyor.' }),
      ] },
      { baslik: 'Sınıfımız', resim: '🏫', yazi: 'Sınıfımız çok güzel. Duvarda resimlerimiz var. Pencerede iki saksı duruyor. Çiçekleri sırayla sularız. Bugün sıra bende.', sorular: [
        sec('Pencerede ne var?', 'İki saksı', ['İki resim', 'Bir kedi'], { acikla: 'Pencerede iki saksı duruyor.' }),
        sec('Bugün çocuk ne yapacak?', 'Çiçekleri sulayacak', ['Resim asacak', 'Pencereyi silecek'], { acikla: 'Çiçekleri sırayla suluyorlar, bugün sıra onda.' }),
        sec('Bu yazı neyi anlatıyor?', P('🏫', 'sınıfı'), [P('🏖️', 'denizi'), P('🏠', 'evi')], { buyuk: true, acikla: 'Yazı “Sınıfımız çok güzel.” diye başlıyor.' }),
      ] },
    ] },
  ]);
})(globalThis.Okul ??= {});
