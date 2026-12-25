// Cümle Postası: dağılmış cümleyi kurallı hâle getirme. Söz dizimi, büyük harf, nokta, soru işareti, kesme işareti.
// Durum: [{ s: 'okula', b: büyük harfle mi, n: sonundaki noktalama, o: özel ad mı, e: ayrılan ek, k: kesme kondu mu }]
(function (O) {
  // Özel adlar * ile, özel ada gelen ek ' ile işaretlenir. Cümlenin noktalaması sondadır.
  const CUMLELER = {
    1: ['Kedi süt içti.', 'Annem pasta yaptı.', 'Bebek mama yedi.', 'Kuşlar yuva kurdu.', 'Babam eve geldi.', 'Dedem masal anlattı.',
      'Arı bala kondu.', '*Ali topu attı.', '*Nil elma yedi.', '*Ece şarkı söyledi.', 'Köpek hızlı koştu.', 'Balık suda yüzer.', 'Güneş erken doğdu.',
      'Kedi nerede uyudu?', 'Annem nereye gitti?', 'Bu kimin kalemi?', 'Top nereye düştü?', 'Kapıyı kim çaldı?', '*Can neden güldü?'],
    2: ["*Ali'ye mektup geldi.", "*Ankara'da kar yağdı.", "*Ece'nin kedisi uyuyor.", "*İzmir'den misafir geldi.", "*Can'a kitap aldık.", "Dün *Van'a gittik.",
      "Yarın *Nil'i göreceğiz.", "Bugün *Bursa'dan döndük.", 'Çocuklar bahçede top oynadı.', 'Öğretmenimiz bize kitap okudu.', 'Kardeşim dişlerini her akşam fırçalar.',
      "Sen *Ankara'ya gittin mi?", "*Elif'in çantası nerede?", 'Ödevini bitirdin mi?', 'Bahçedeki çiçekleri kim suladı?', "Bu kitap *Mert'in mi?", 'Yarın okula gelecek misin?'],
  };
  // 1. sınıfta kelimelerin üstünde görünen resimler
  const RESIM = {
    kedi: '🐱', süt: '🥛', annem: '👩', pasta: '🎂', bebek: '👶', mama: '🍼', kuşlar: '🐦', yuva: '🪺', babam: '👨', eve: '🏠', dedem: '👴', masal: '📖', arı: '🐝', bala: '🍯',
    ali: '👦', topu: '⚽', nil: '👧', elma: '🍎', ece: '👧', şarkı: '🎶', köpek: '🐶', balık: '🐟', suda: '💧', güneş: '🌞', kalemi: '✏️', top: '⚽', kapıyı: '🚪', can: '👦',
  };
  const { kutu } = O;
  function coz(metin) {
    return metin.split(' ').map((x, i, d) => {
      const o = x.startsWith('*');
      x = x.replace('*', '');
      const n = i === d.length - 1 ? x.at(-1) : '';
      if (n) x = x.slice(0, -1);
      const [s, e = ''] = x.split("'");
      const kucuk = s[0].toLocaleLowerCase('tr') + s.slice(1);
      return { s: kucuk, b: o || i === 0, n, o, e, k: !!e };
    });
  }
  const sozcuk = x => `${x.b ? O.basBuyuk(x.s) : x.s}${x.k ? '’' : ''}${x.e}${x.n}`;
  const yaz = d => d.map(sozcuk).join(' ');
  const sonuna = (d, n) => (d.some(x => x.n) ? O.hata('Cümlede zaten noktalama işareti var!') : d.map((x, i) => (i === d.length - 1 ? { ...x, n } : x)));

  const tipler = {
    basaAl: { kim: ['Efe'], rozet: () => '↶ son', kural: () => 'Son kelimeyi başa taşır', uygula: d => [d.at(-1), ...d.slice(0, -1)] },
    sonaAt: { kim: ['Ada'], rozet: () => 'ilk ↷', kural: () => 'İlk kelimeyi sona taşır', uygula: d => [...d.slice(1), d[0]] },
    ilkIki: { kim: ['Mert'], rozet: () => '1⇄2', resim: () => `${kutu('bos', '1')}⇄${kutu('bos', '2')}${kutu('bos')}`, kural: () => 'İlk iki kelimenin yerini değiştirir', uygula: d => [d[1], d[0], ...d.slice(2)] },
    sonIki: { kim: ['Defne'], rozet: () => '⇄ son', resim: () => `${kutu('bos')}${kutu('bos', '2')}⇄${kutu('bos', '3')}`, kural: () => 'Son iki kelimenin yerini değiştirir', uygula: d => [...d.slice(0, -2), d.at(-1), d.at(-2)] },
    buyut: { kim: ['Umut'], rozet: () => 'a→A', resim: () => `a➜${kutu('degis', 'A')}`, kural: () => 'Cümlenin ilk harfini büyük yazar', uygula: d => d.map((x, i) => (i ? x : { ...x, b: true })) },
    ozel: { kim: ['Elif'], rozet: () => 'Özel ad', kural: () => 'Özel adları büyük harfle başlatır', uygula: d => d.map(x => (x.o ? { ...x, b: true } : x)) },
    nokta: { kim: ['Can'], rozet: () => '.', resim: () => kutu('bos') + kutu('yeni', '.'), kural: () => 'Cümlenin sonuna nokta koyar', uygula: d => sonuna(d, '.') },
    soru: { kim: ['Lale'], rozet: () => '?', resim: () => kutu('bos') + kutu('yeni', '?'), kural: () => 'Cümlenin sonuna soru işareti koyar', uygula: d => sonuna(d, '?') },
    kesme: { kim: ['Arda'], rozet: () => '’', kural: () => 'Özel ada gelen eki kesme işaretiyle ayırır', uygula: d => d.map(x => (x.o && x.e ? { ...x, k: true } : x)) },
  };
  const TASI = ['basaAl', 'sonaAt', 'ilkIki', 'sonIki'];
  // 1. sınıfta yalnızca yan yana iki kelime yer değiştirir.
  const ILK = ['ilkIki', 'sonIki', 'buyut', 'nokta', 'soru'];
  const tasi = birim => (birim.sinif === 1 ? TASI.slice(2) : TASI);
  const GERI = { basaAl: 'sonaAt', sonaAt: 'basaAl', ilkIki: 'ilkIki', sonIki: 'sonIki' };

  O.oyunEkle({
    id: 'posta', ad: 'Cümle Postası', ders: 'okuma', simge: '✉️',
    ozet: 'Mektuptaki cümleyi düzelt: sıra, büyük harf, noktalama.',
    birimler: [
      { id: 's1', sinif: 1, ad: 'Büyük harf, nokta, soru işareti', hikaye: 'Postacının çantası devrildi, mektuplardaki kelimeler birbirine karıştı.',
        kazanim: 'T.Y.1.3 Yazma kurallarını uygulayabilme: anlamlı ve kurallı cümle, büyük harf, noktalama' },
      { id: 's2', sinif: 2, ad: 'Özel adlar ve kesme işareti', hikaye: 'Uzak şehirlerden mektup var. Ama yazan kişi büyük harfleri unutmuş!',
        kazanim: 'T.Y.2.3 Yazma kurallarını uygulayabilme: büyük harf, noktalama, kesme işareti' },
    ],
    tipler,
    // Doğru cümleden geriye giderek bozar: çözüm her zaman kurallı cümleye varır.
    yol(birim, yer, R) {
      const dogru = coz(R.sec(CUMLELER[birim.sinif]));
      const noktalama = dogru.at(-1).n === '?' ? 'soru' : 'nokta';
      const ozelVar = birim.sinif > 1 && dogru.some(x => x.o), kesmeVar = dogru.some(x => x.k);
      const diger = R.karistir(['buyut', 'buyut', 'buyut', ...(ozelVar ? ['ozel', 'ozel'] : []), ...(kesmeVar ? ['kesme', 'kesme'] : []), ...tasi(birim).filter(t => t !== 'sonIki' || dogru.length > 2)]);
      const tipListe = [noktalama, R.sec(tasi(birim).filter(t => t !== 'sonIki' || dogru.length > 2))];
      if (yer === 1) tipListe.splice(0, 2, R.sec([...tipListe, 'buyut']));
      for (const t of diger) if (tipListe.length < yer && !tipListe.includes(t)) tipListe.push(t);
      if (tipListe.length < yer) return null;
      const sira = R.karistir(tipListe);
      let bas = dogru.slice();
      for (const t of sira.slice().reverse()) if (GERI[t]) bas = tipler[GERI[t]].uygula(bas);
      const ilk = dogru[0];
      bas = bas.map(x => ({
        ...x, n: '',
        b: x.o ? !sira.includes('ozel') && !(x === ilk && sira.includes('buyut')) : x === ilk && !sira.includes('buyut'),
        k: x.k && !sira.includes('kesme'),
      }));
      const adimlar = O.fisilda(this, bas, sira.map(tip => ({ tip, p: '' })));
      if (adimlar.at(-1).hata || yaz(adimlar.at(-1)) !== yaz(dogru)) return null;
      if (new Set(adimlar.map(yaz)).size < adimlar.length) return null;
      return { bas, kisiler: sira.map(tip => ({ tip, p: '' })) };
    },
    havuz: birim => (birim.sinif > 1 ? Object.keys(tipler) : ILK).map(t => [t, '']),
    benzer(d, birim, R) {
      const t = R.sec(TASI), y = tipler[t].uygula(d), i = R.arasi(0, d.length - 1);
      return R.sans(0.5) ? y : (R.sans(0.5) ? y : d).map((x, j) => (j === i ? { ...x, b: !x.b } : x));
    },
    anahtar: yaz, oku: yaz,
    ciz(d, { onceki, resimli } = {}) {
      const eski = onceki?.map(sozcuk);
      if (resimli) return `<span class="cumle resimli">${d.map((x, i) => `<span><span class="resim" aria-hidden="true">${RESIM[x.s] || ''}</span><i class="${eski && eski[i] !== sozcuk(x) ? 'deg' : ''}">${O.esc(sozcuk(x))}</i></span>`).join('')}</span>`;
      return `<span class="cumle">${d.map((x, i) => (eski && eski[i] !== sozcuk(x) ? `<i class="deg">${O.esc(sozcuk(x))}</i>` : O.esc(sozcuk(x)))).join(' ')}</span>`;
    },
  });
})(globalThis.Okul);
