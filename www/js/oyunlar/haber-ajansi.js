// Haber Ajansı: okuduğunu anlama. Haber metin olarak okunur, hedef 5N1K sorularının cevaplarıdır.
// 3. sınıfta cevap metinde yazar; 4. sınıfta yer, zaman ve duygu ipuçlarından çıkarılır.
// Durum: { m: metin kalıbı, kim, yer, zaman, ne, his }
(function (O) {
  const SORU = { kim: 'Kim?', zaman: 'Ne zaman?', yer: 'Nerede?', ne: 'Ne buldu?', his: 'Ne hissetti?' };
  const alanlar = Object.keys(SORU);
  const ORTAK = { kim: ['Zeynep', 'Murat', 'Deniz', 'Melis', 'Burak'], ne: ['küçük bir kedi', 'eski bir anahtar', 'kırmızı bir top', 'parlak bir taş', 'kayıp bir şapka'] };
  const CEVAP = {
    3: { ...ORTAK, zaman: ['sabah', 'öğleyin', 'akşamüstü'], yer: ['parkta', 'okulda', 'bahçede', 'pazarda'], his: ['sevindi', 'şaşırdı', 'heyecanlandı'] },
    4: { ...ORTAK, zaman: ['sabah', 'öğleyin', 'gece'], yer: ['okulda', 'pazarda', 'sahilde', 'kütüphanede'], his: ['sevindi', 'şaşırdı', 'korktu'] },
  };
  const IPUCU = {
    sabah: 'Güneş yeni doğuyordu.', öğleyin: 'Güneş tam tepedeydi.', gece: 'Gökyüzü yıldızlarla doluydu.',
    okulda: 'Sınıfların kapısı açıktı, tahtada dünkü ders yazıyordu.', pazarda: 'Tezgâhlar meyve ve sebze doluydu.', sahilde: 'Dalgalar kumlara vuruyordu.', kütüphanede: 'Raflar boydan boya kitap doluydu.',
    sevindi: 'Yüzünde kocaman bir gülümseme belirdi.', şaşırdı: 'Ağzı açık kaldı, gözlerine inanamadı.', korktu: 'Kalbi hızla çarptı, bir adım geri çekildi.',
  };
  // t(alan) cevabı, i(alan) ipucu cümlesini verir; T başı büyük yazar.
  const METIN = {
    3: [
      (t, i, T) => `${T('zaman')} hava çok güzeldi. ${t('kim')} ${t('yer')} dolaşıyordu. Birden yerde ${t('ne')} buldu. Bunu görünce çok ${t('his')}.`,
      (t, i, T) => `Duydunuz mu? ${t('kim')} ${t('yer')} ${t('ne')} bulmuş! Olay ${t('zaman')} olmuş. ${T('kim')} buna çok ${t('his')} ve hemen evdekilere anlattı.`,
      t => `Mahallede herkes bunu konuşuyor. ${t('kim')}, ${t('zaman')} ${t('yer')} arkadaşını bekliyordu. O sırada ${t('ne')} buldu. Önce çok ${t('his')}, sonra sahibini aradı.`,
    ],
    4: [
      (t, i) => `${i('zaman')} ${t('kim')} yavaş yavaş yürüyordu. ${i('yer')} Tam o anda ${t('ne')} buldu. ${i('his')}`,
      (t, i) => `${t('kim')} o anı hiç unutmadı. ${i('yer')} ${i('zaman')} Yerde duran şeyi eline aldı: ${t('ne')}! ${i('his')}`,
    ],
  };
  const anlat = (d, sar) => METIN[d.m[0]][d.m[1]](a => sar(a, d[a]), a => sar(a, IPUCU[d[a]]), a => sar(a, O.basBuyuk(d[a])));
  const der = (a, x) => `“${SORU[a]}” cevabını “${x}” yapar`;
  const yaz = (d, a, x) => ({ ...d, [a]: x });
  const tipler = {
    soyle: { kim: ['Ada', 'Efe', 'Defne', 'Arda'], rozet: () => '', kural: ([a, x]) => O.basBuyuk(der(a, x)), uygula: (d, [a, x]) => yaz(d, a, x) },
    kosul: { kosul: true, kim: ['Mert', 'Ece', 'Lale'], rozet: () => '', kural: ([a, x, b, y]) => `“${SORU[a]}” cevabı “${x}” ise ${der(b, y)}`, uygula: (d, [a, x, b, y]) => (d[a] === x ? yaz(d, b, y) : d) },
  };

  const plan = O.planla([[1, 1], [1, 2], [2, 1], [2, 1], [2, 2], [3, 1], [3, 1], [3, 2]]);

  O.oyunEkle({
    id: 'haber', ad: 'Haber Ajansı', ders: 'turkce', simge: '📰',
    ozet: 'Haberi oku: kim, nerede, ne zaman, ne buldu?',
    birimler: [
      { id: 's3', sinif: 3, ad: 'Haberi oku, soruları cevapla', hikaye: 'Bir haber ağızdan ağıza dolaşıyor. Öğretmene varınca kim, nerede, ne bulmuş olacak?',
        kazanim: 'T.O.3.3 Okuduklarını çözümleyebilme: metindeki karakteri, olayı, bilgiyi ve duyguyu bulma', plan },
      { id: 's4', sinif: 4, ad: 'İpuçlarından anla', hikaye: 'Bu haberlerde her şey açıkça yazmıyor. Yıldızlar varsa vakit ne?',
        kazanim: 'T.O.4.2 ve T.O.4.3: okuduğu metindeki bilgilerle ön bilgileri arasında bağlantı kurma, çıkarım yapma', plan },
    ],
    tipler,
    basla: ({ sinif }, R) => ({ m: `${sinif}${R.arasi(0, METIN[sinif].length - 1)}`, ...Object.fromEntries(alanlar.map(a => [a, R.sec(CEVAP[sinif][a])])) }),
    havuz({ sinif }, d, R) {
      const C = CEVAP[sinif], baska = a => R.sec(C[a].filter(x => x !== d[a]));
      const kosul = () => { const [a, b] = R.karistir(alanlar); return ['kosul', [a, d[a], b, baska(b)]]; };
      return [...R.karistir(alanlar).slice(0, 3).map(a => ['soyle', [a, baska(a)]]), kosul(), kosul(), kosul()];
    },
    anahtar: d => alanlar.map(a => d[a]).join('|'),
    oku: d => alanlar.map(a => `${SORU[a]} ${O.basBuyuk(d[a])}.`).join(' '),
    metin: d => anlat(d, (a, x) => x),
    ciz(d, { onceki, kart } = {}) {
      if (kart === 'simdi') return `<span class="haber">${anlat(d, (a, x) => (onceki && onceki[a] !== d[a] ? `<i class="deg">${O.esc(x)}</i>` : O.esc(x)))}</span>`;
      return `<span class="kunye">${alanlar.map(a => `<small>${SORU[a]}</small><b class="${onceki && onceki[a] !== d[a] ? 'deg' : ''}">${O.esc(d[a])}</b>`).join('')}</span>`;
    },
  });
})(globalThis.Okul);
