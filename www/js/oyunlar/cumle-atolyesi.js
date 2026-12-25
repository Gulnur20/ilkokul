// Cümle Atölyesi: cümlenin zamanı, olumlu ya da olumsuz oluşu, soru cümlesi, tekil ve çoğul özne.
// Durum: { c: cümle numarası, cogul, yarin, olumsuz, soru }
(function (O) {
  // özne, çoğul özne, ara söz, [dün, dün olumsuz, yarın, yarın olumsuz]
  const CUMLELER = [
    ['çocuk', 'çocuklar', 'okula', ['gitti', 'gitmedi', 'gidecek', 'gitmeyecek']],
    ['kedi', 'kediler', 'bahçede', ['uyudu', 'uyumadı', 'uyuyacak', 'uyumayacak']],
    ['öğrenci', 'öğrenciler', 'kitap', ['okudu', 'okumadı', 'okuyacak', 'okumayacak']],
    ['kuş', 'kuşlar', 'yuva', ['yaptı', 'yapmadı', 'yapacak', 'yapmayacak']],
    ['aşçı', 'aşçılar', 'çorba', ['pişirdi', 'pişirmedi', 'pişirecek', 'pişirmeyecek']],
    ['öğretmen', 'öğretmenler', 'şiir', ['yazdı', 'yazmadı', 'yazacak', 'yazmayacak']],
    ['misafir', 'misafirler', 'eve', ['geldi', 'gelmedi', 'gelecek', 'gelmeyecek']],
    ['arkadaşım', 'arkadaşlarım', 'top', ['oynadı', 'oynamadı', 'oynayacak', 'oynamayacak']],
    ['bahçıvan', 'bahçıvanlar', 'ağaç', ['dikti', 'dikmedi', 'dikecek', 'dikmeyecek']],
    ['köpek', 'köpekler', 'parkta', ['koştu', 'koşmadı', 'koşacak', 'koşmayacak']],
    ['kardeşim', 'kardeşlerim', 'süt', ['içti', 'içmedi', 'içecek', 'içmeyecek']],
    ['ressam', 'ressamlar', 'resim', ['çizdi', 'çizmedi', 'çizecek', 'çizmeyecek']],
  ];
  // Soru eki son ünlüye uyar ve ayrı yazılır: geldi mi, okudu mu, yazdı mı
  const mi = fiil => { const u = fiil.match(/[aıoueiöü](?=[^aıoueiöü]*$)/)[0]; return 'aı'.includes(u) ? 'mı' : 'ou'.includes(u) ? 'mu' : 'öü'.includes(u) ? 'mü' : 'mi'; };
  function parcala(d) {
    const [tek, cok, ara, fiiller] = CUMLELER[d.c], fiil = fiiller[(d.yarin ? 2 : 0) + (d.olumsuz ? 1 : 0)];
    return [O.basBuyuk(d.cogul ? cok : tek), d.yarin ? 'yarın' : 'dün', ara, fiil + (d.soru ? '' : '.'), ...(d.soru ? [`${mi(fiil)}?`] : [])];
  }
  const yaz = d => parcala(d).join(' ');
  const kisi = (kim, rozet, kural, uygula, kosul = false) => ({ kosul, kim: [kim], rozet: () => rozet, kural: () => kural, uygula: d => ({ ...d, ...uygula(d) }) });

  const tipler = {
    cogul: kisi('Ada', 'bir → çok', 'İşi yapanı çoğul yapar', () => ({ cogul: true })),
    yarin: kisi('Efe', '→ yarın', 'Cümleyi yarına taşır', () => ({ yarin: true })),
    dun: kisi('Defne', 'dün ←', 'Cümleyi düne taşır', () => ({ yarin: false })),
    ters: kisi('Kaan', 'olumlu ⇄ olumsuz', 'Olumluyu olumsuz, olumsuzu olumlu yapar', d => ({ olumsuz: !d.olumsuz })),
    soru: kisi('Lale', '… mi?', 'Cümleyi soruya çevirir', () => ({ soru: true })),
    cevap: kisi('Mert', '? → .', 'Soruyu düz cümleye çevirir', () => ({ soru: false })),
    // Koşullular sıranın önemini artırır: kimden sonra konuştukları her şeyi değiştirir.
    soruysa: kisi('Selin', 'soruysa → olumsuz', 'Soru duyarsa olumsuz yapar', d => (d.soru ? { olumsuz: true } : {}), true),
    yarinsa: kisi('Can', 'yarınsa → soru', 'Yarını duyarsa soruya çevirir', d => (d.yarin ? { soru: true } : {}), true),
    olumsuzsa: kisi('Umut', 'olumsuzsa → dün', 'Olumsuz duyarsa düne taşır', d => (d.olumsuz ? { yarin: false } : {}), true),
    cogulsa: kisi('İpek', 'çoğulsa → ters', 'Çoğul duyarsa olumluyu olumsuz, olumsuzu olumlu yapar', d => (d.cogul ? { olumsuz: !d.olumsuz } : {}), true),
  };
  // Koşulsuz ustalarda sıra sonucu değiştirmez; ilk bölümler bu yüzden "hangi arkadaş?" sorusudur.
  const plan = O.planla([[1, 1], [1, 2], [2, 1], [2, 1], [2, 2], [3, 0], [3, 1], [3, 1]]);
  const temel = ['cogul', 'yarin', 'dun', 'ters', 'soru', 'cevap'];

  O.oyunEkle({
    id: 'atolye', ad: 'Cümle Atölyesi', ders: 'turkce', simge: '🛠️',
    ozet: 'Cümleyi soruya, olumsuza, yarına çevir.',
    birimler: [
      { id: 's2', sinif: 2, ad: 'Olumlu, olumsuz, soru', hikaye: 'Atölyede cümleler tamir ediliyor. Her usta tek bir şeyi değiştiriyor.',
        kazanim: 'T.Y.2.3 Yazma kurallarını uygulayabilme: anlamlı ve kurallı cümleler, soru cümlesinin yazımı', tip: ['yarin', 'dun', 'ters', 'soru', 'cevap'],
        plan: O.planla([[1, 1], [1, 2], [1, 2], [2, 1], [2, 1], [2, 1], [2, 2], [2, 2]]) },
      { id: 's3', sinif: 3, ad: 'Tekil, çoğul ve zaman', hikaye: 'Bazı ustalar önce dinliyor, işine gelirse değiştiriyor.',
        kazanim: 'T.Y.3.3 Yazma kurallarını uygulayabilme: anlamlı ve kurallı cümleler', tip: [...temel, 'soruysa', 'yarinsa'], plan },
      { id: 's4', sinif: 4, ad: 'Koşullu ustalar', hikaye: 'Bugün atölyede titiz ustalar var. Kimin kimden sonra duyduğu çok önemli.',
        kazanim: 'T.Y.4.3 Yazma kurallarını uygulayabilme: anlamlı ve kurallı cümleler', tip: [...temel, 'soruysa', 'yarinsa', 'olumsuzsa', 'cogulsa'], plan },
    ],
    tipler,
    basla: (birim, R) => ({ c: R.arasi(0, CUMLELER.length - 1), cogul: R.sans(0.3), yarin: R.sans(0.5), olumsuz: R.sans(0.4), soru: R.sans(0.3) }),
    havuz: birim => birim.tip.map(t => [t, '']),
    anahtar: yaz, oku: yaz,
    ciz(d, { onceki } = {}) {
      const eski = onceki && parcala(onceki);
      return `<span class="cumle">${parcala(d).map((x, i) => (eski && eski[i] !== x ? `<i class="deg">${O.esc(x)}</i>` : O.esc(x))).join(' ')}</span>`;
    },
  });
})(globalThis.Okul);
