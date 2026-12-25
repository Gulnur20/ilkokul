// 3. sınıf okuma ve dinleme: öykü, fabl, anı, şiir, bilgi metni, konu ve ana fikir, grafik okuma.
(function (O) {
  const { sec, sirala, ayir, yaz, banka, g } = O;
  const soru = l => banka(l, ([q, d, y, a, e], R, z) => sec(q, d, y, { acikla: a, ...(e ? { gorsel: g.resim(e) } : {}) }));
  O.konuEkle(3, 'okuma', 'Dinliyorum', [
    { id: 'o3-dinle', ad: 'Dinliyor, çözümlüyorum', simge: '🎧', kod: ['T.D.3.1', 'T.D.3.2', 'T.D.3.3'], hatirla: 'Dinlerken önemli yerleri aklında tut: kişiler, yer, zaman, olay. Söylenmeyeni ipuçlarından çıkar.', metinler: [
      { baslik: 'Köyde bir gece', dinle: true, yazi: 'Geçen yaz ilk kez köyde uyudum. Şehirde gece bile araba sesi duyardım. Köyde ise öyle bir sessizlik vardı ki önce uyuyamadım. Sonra kulak verdim. Uzakta bir köpek havladı. Ağustos böcekleri ötmeye başladı. Dere şırıl şırıl akıyordu. Meğer köy sessiz değilmiş, yalnızca başka bir dilde konuşuyormuş. Sabah horoz sesiyle uyandım. O gün saatimi hiç aramadım.', sorular: [
        sec('Anlatan kişi önce neden uyuyamadı?', 'Sessizliğe alışık olmadığı için', ['Köpekten korktuğu için', 'Yatak sert olduğu için'], { acikla: 'Şehirde gece bile araba sesi duyuyordu.' }),
        ayir('Sesler nereden?', ['Köy', 'Şehir'], [['Horoz', 0], ['Dere şırıltısı', 0], ['Ağustos böceği', 0], ['Araba sesi', 1]], { acikla: 'Araba sesi şehirden söz ederken geçti.' }),
        sec('“Köy başka bir dilde konuşuyormuş.” sözü ne demek?', 'Köyün kendine özgü sesleri var', ['Köylüler yabancı dil biliyor', 'Köyde kimse konuşmuyor'], { acikla: 'Sesler köyün “dili”ne benzetilmiş.' }),
        sec('Anlatan kişi sabah neden saatini aramadı?', 'Horoz onu uyandırdığı için', ['Saati bozulduğu için', 'Geç kalktığı için'], { acikla: 'Horoz, çalar saatin yerini tuttu.' }),
        sec('Bu yazıda anlatılan nedir?', 'Yaşanmış bir anı', ['Bir masal', 'Bir haber'], { acikla: 'Kişi başından geçeni “ilk kez uyudum” diye anlatıyor.' }),
      ] },
      { baslik: 'Spor günü duyurusu', dinle: true, yazi: 'Sevgili öğrenciler! Cuma günü okulumuzda spor günü var. Yarışmalar saat onda başlayacak. İkinci sınıflar çuval yarışına, üçüncü sınıflar halat çekmeye, dördüncü sınıflar bayrak koşusuna katılacak. Spor ayakkabınızı ve su şişenizi getirmeyi unutmayın. Yağmur yağarsa yarışmalar kapalı spor salonunda yapılacak. Herkese başarılar!', sorular: [
        sec('Duyurunun amacı nedir?', 'Spor gününü haber vermek', ['Ayakkabı satmak', 'Bir öykü anlatmak'], { acikla: 'Gün, saat ve yapılacaklar bildiriliyor.' }),
        sec('Üçüncü sınıflar hangi yarışa katılacak?', 'Halat çekme', ['Çuval yarışı', 'Bayrak koşusu'], { acikla: '“Üçüncü sınıflar halat çekmeye” dendi.' }),
        sec('Öğrenciler ne getirecek?', 'Spor ayakkabısı ve su şişesi', ['Çuval ve halat', 'Şemsiye ve bayrak'], { acikla: 'Duyurunun sonunda söylendi.' }),
        sec('Yağmur yağarsa ne olacak?', 'Yarışmalar salonda yapılacak', ['Yarışmalar iptal olacak', 'Yarışmalar pazartesi yapılacak'], { acikla: 'Kapalı spor salonunda yapılacak.' }),
        yaz('Yarışmalar saat kaçta başlayacak?', 10, { acikla: 'Yarışmalar saat onda başlayacak.' }),
      ] },
      { baslik: 'Tilki ile kaplumbağa', dinle: true, yazi: 'Tilki, kaplumbağayı görünce güldü: “Evini sırtında taşıyorsun, ne kadar ağır!” Kaplumbağa sakince, “Evet, ağır.” dedi. Tam o sırada iri taneli bir dolu başladı. Tilki sağa sola koştu, sığınacak yer bulamadı. Kaplumbağa kabuğuna çekildi, bekledi. Dolu dinince başını çıkardı. Tilkinin başında bir şişlik vardı. Kaplumbağa, “Bazen ağır olan işe yarar.” dedi. Tilki bu kez gülmedi.', sorular: [
        sec('Tilki başta neden güldü?', 'Kabuğu gereksiz bir yük sandığı için', ['Fıkra duyduğu için', 'Dolu yağdığı için'], { acikla: '“Ne kadar ağır!” diye alay etti.' }),
        sirala('Olayları sırala.', ['Tilki alay etti.', 'Dolu başladı.', 'Kaplumbağa kabuğuna çekildi.', 'Tilkinin başı şişti.'], { acikla: 'Dolu dinince tilkinin başındaki şişlik görüldü.' }),
        sec('Tilkinin düşüncesi nasıl değişti?', 'Kabuğun işe yaradığını anladı', ['Doluyu sevmeye başladı', 'Kaplumbağaya kızdı'], { acikla: 'Tilki bu kez gülmedi.' }),
        sec('Bu metin neden masaldaki gibi bir metindir?', 'Hayvanlar insan gibi konuştuğu için', ['Tarih verildiği için', 'Tarif verildiği için'], { acikla: 'Hayvanların konuştuğu, ders veren böyle öykülere fabl denir.' }),
        sec('Metnin vermek istediği ders nedir?', 'Tanımadan alay etmemeliyiz', ['Dolu yağınca koşmalıyız', 'Evimizi taşımalıyız'], { acikla: 'Alay edilen kabuk, kaplumbağayı korudu.' }),
      ] },
    ] },
  ]);

  const KISA = [
    ['Ağaçlar havayı temizler. Gölgesinde serinleriz. Kuşlar dallarına yuva yapar. Meyvesini yeriz.', 'Ağaçların yararları', ['Kuş türleri', 'Meyve suyu yapımı'], 'Ağaçları korumalıyız', ['Kuşlar her yerde yaşar', 'Meyve çok yenmemeli']],
    ['Ece her gün on dakika flüt çaldı. İlk hafta yalnızca gıcırtı çıktı. Bir ay sonra ilk şarkısını çaldı.', 'Ece’nin flüt çalışması', ['Müzik dükkânı', 'Flütün yapılışı'], 'Düzenli çalışan başarır', ['Flüt zor bir alettir', 'Şarkılar uzun olmalı']],
    ['Dişlerin arasında kalan yemek artıkları mikropları besler. Mikroplar dişi çürütür. Günde iki kez fırçalamak artıkları temizler.', 'Diş temizliği', ['Yemek pişirme', 'Mikroskop'], 'Dişlerimizi düzenli fırçalamalıyız', ['Yemek yememeliyiz', 'Her gün dişçiye gitmeliyiz']],
    ['Musluk damlatıyorsa her gün kovalarca su boşa gider. Diş fırçalarken musluğu kapatmak bile büyük fark yaratır.', 'Su tasarrufu', ['Musluk çeşitleri', 'Kova yapımı'], 'Suyu boşa harcamamalıyız', ['Dişimizi az fırçalamalıyız', 'Kova biriktirmeliyiz']],
    ['Kaan ağır koliyi kaldıramadı. Selin bir ucundan tuttu, Umut da öbür ucundan. Koli bir dakikada yukarı çıktı.', 'Kolinin taşınması', ['Kaan’ın odası', 'Merdivenler'], 'Birlikte iş yapmak kolaylık sağlar', ['Ağır koli alınmamalı', 'Merdiven tehlikelidir']],
    ['Kitap okurken hiç gitmediğim ülkeleri gezerim. Yüzlerce yıl önce yaşamış insanlarla tanışırım. Bilmediğim sözcükler öğrenirim.', 'Kitap okumanın kazandırdıkları', ['Uçakla yolculuk', 'Eski insanlar'], 'Kitap okumak dünyamızı genişletir', ['Gezmek pahalıdır', 'Sözlük almalıyız']],
    ['Kaldırıma bırakılan bisiklet yüzünden Ali amcanın tekerlekli sandalyesi geçemedi. Çocuklar bisikleti hemen kenara çekti.', 'Kaldırımın kapanması', ['Bisiklet yarışı', 'Sandalye onarımı'], 'Kaldırımları herkes için açık tutmalıyız', ['Bisiklete binmemeliyiz', 'Kaldırımlar dardır']],
    ['Deniz’in ilk kurabiyeleri yandı. İkincisi çok sert oldu. Notlarını okudu, fırının sıcaklığını azalttı. Üçüncüsü tam kıvamındaydı.', 'Deniz’in kurabiye denemeleri', ['Fırın satışı', 'Kahvaltı'], 'Hatalarımızdan öğreniriz', ['Kurabiye sağlıksızdır', 'Fırınlar hep bozulur']],
    ['Kedimiz hasta olunca veterinere götürdük. İlacını saatinde verdik, suyunu tazeledik. Bir hafta sonra yine koşmaya başladı.', 'Hasta kedinin bakımı', ['Kedi oyunları', 'Veteriner okulu'], 'Hayvan bakmak sorumluluk ister', ['Kediler hiç koşmaz', 'İlaçlar tatlıdır']],
  ];
  O.konuEkle(3, 'okuma', 'Okuyorum', [
    { id: 'o3-oyku', ad: 'Öykü ve şiir', simge: '📖', kod: ['T.O.3.1', 'T.O.3.2', 'T.O.3.3'], hatirla: 'Öyküde olay vardır, şiirde duygu. Satır aralarını oku: Kişi ne hissediyor, nereden anlıyoruz?', metinler: [
      { baslik: 'Boş koltuk', resim: '🎭', yazi: 'İpek sahnede sözlerini söylerken gözü hep üçüncü sıradaki boş koltuktaydı. Babası “Mutlaka geleceğim.” demişti.\nOyunun ortasında kapı aralandı. Babası parmak uçlarında içeri girdi. Üstünde iş tulumu, saçında boya lekeleri vardı. Belli ki işten koşup gelmişti.\nİpek’in sesi birden gürleşti. Oyun bitince en çok alkışlayan, elleri boyalı bir adamdı.', sorular: [
        sec('İpek neden hep boş koltuğa bakıyordu?', 'Babasını beklediği için', ['Oturmak istediği için', 'Sözlerini unuttuğu için'], { acikla: 'Babası “Mutlaka geleceğim.” demişti.' }),
        sec('Babanın işten koşup geldiğini nereden anlıyoruz?', 'Tulumundan ve boya lekelerinden', ['Alkışından', 'Oturduğu yerden'], { acikla: 'Üstünü değiştirmeye vakti olmamış.' }),
        sec('Babanın işi ne olabilir?', 'Boyacı', ['Aşçı', 'Berber'], { acikla: 'Tulum ve boya lekeleri bunu gösteriyor.' }),
        sec('İpek’in sesi neden gürleşti?', 'Babasını görünce sevindiği için', ['Salon gürültülü olduğu için', 'Mikrofon bozulduğu için'], { acikla: 'Sevinci ve güveni sesine yansıdı.' }),
        sec('“Parmak uçlarında girdi.” ne demek?', 'Ses çıkarmadan yürüdü', ['Ellerinin üstünde yürüdü', 'Koşarak girdi'], { acikla: 'Oyunu bölmemek için sessizce girdi.' }),
      ] },
      { baslik: 'Rüzgâr (şiir)', resim: '🌬️', yazi: 'Rüzgâr çaldı kapımı,\nAçtım, kimse yok orada.\nKaptı gitti şapkamı,\nŞimdi hangi tarlada?\n\nDöndü geldi akşama,\nBir yaprak bıraktı bana.\n“Barışalım.” der gibi\nDokundu pencereye usulca.', sorular: [
        sec('Kapıyı çalan kim?', 'Rüzgâr', ['Bir arkadaş', 'Postacı'], { acikla: 'İlk dizede “Rüzgâr çaldı kapımı” deniyor.' }),
        sec('Şiirde rüzgâr kime benzetilmiş?', 'Yaramaz ama sevimli bir arkadaşa', ['Kötü bir deve', 'Uyuyan bir kediye'], { acikla: 'Şapkayı kapıyor, sonra yaprak getirip barışmak istiyor.' }),
        sec('Rüzgâr neyi götürdü?', 'Şapkayı', ['Yaprağı', 'Pencereyi'], { acikla: '“Kaptı gitti şapkamı.”' }),
        sec('Yaprağı bırakması ne anlama geliyor?', 'Barışmak istiyor', ['Kızgın', 'Yorgun'], { acikla: '“Barışalım.” der gibi, diyor şair.' }),
        sec('Hangi iki sözcük birbiriyle uyaklı?', 'kapımı ile şapkamı', ['rüzgâr ile yaprak', 'pencere ile tarla'], { acikla: 'Sonları aynı sesle bitiyor.' }),
      ] },
      { baslik: 'Kırık saksı', resim: '🪴', yazi: 'Top saksıya çarptı, saksı yere düştü. Bahçede kimse yoktu. Efe etrafına baktı. “Kedi yaptı.” diyebilirdi. Kimse bilmezdi.\nEve girdi, çıktı. Eli kapı ziline gitti, geri döndü. Üçüncüsünde zile bastı. “Hatice teyze, saksınızı ben kırdım. Harçlığımla yenisini alacağım.” dedi.\nHatice teyze bir an durdu, sonra gülümsedi. “Saksı önemli değil. Gel, çiçeği birlikte yeni saksıya dikelim.”', sorular: [
        sec('Efe neden zile hemen basamadı?', 'Çekindiği için', ['Zil bozuk olduğu için', 'Zile yetişemediği için'], { acikla: 'Üç kez denemesi çekindiğini gösteriyor.' }),
        sec('Efe’nin yaptığı en doğru davranış hangisi?', 'Yaptığını kabul etmesi', ['Bahçede top oynaması', 'Etrafına bakması'], { acikla: 'Kimse görmediği hâlde doğruyu söyledi.' }),
        sec('Hatice teyze nasıl biri?', 'Anlayışlı', ['Kindar', 'Dalgın'], { acikla: 'Kızmadı, birlikte çözüm buldu.' }),
        sec('Öyküye başka hangi başlık uygun olur?', 'Doğruyu Söylemek', ['Kedinin Suçu', 'Top Oynama Kuralları'], { acikla: 'Öykü Efe’nin doğruyu söylemesini anlatıyor.' }),
        sirala('Olayları sırala.', ['Saksı kırıldı.', 'Efe kararsız kaldı.', 'Efe zile bastı.', 'Çiçeği birlikte dikmeye karar verdiler.'], { acikla: 'Kararsızlığı geçince zile bastı.' }),
      ] },
    ] },
    { id: 'o3-bilgi', ad: 'Bilgi metni ve yönerge', simge: '🔬', kod: ['T.O.3.2', 'T.O.3.3'], hatirla: 'Bilgi metnini okurken anahtar sözcüklerin altını çiz. Her paragraf ayrı bir şey anlatır.', metinler: [
      { baslik: 'Ahtapot', resim: '🐙', yazi: 'Ahtapotun sekiz kolu, üç kalbi vardır. Kanı mavidir. Vücudunda kemik olmadığı için daracık deliklerden bile geçebilir.\nTehlike anında rengini değiştirir, kayaya benzer. Düşman yaklaşırsa mürekkep püskürtüp kaçar.\nAhtapotlar çok zekidir. Bir kavanozun kapağını açıp içindeki yengeci alabilirler.', sorular: [
        yaz('Ahtapotun kaç kalbi vardır?', 3, { acikla: 'İlk cümlede sekiz kolu, üç kalbi olduğu yazıyor.' }),
        sec('Ahtapot dar deliklerden nasıl geçer?', 'Kemiği olmadığı için', ['Çok küçük olduğu için', 'Sekiz kolu olduğu için'], { acikla: 'Kemiksiz vücut şekil değiştirebilir.' }),
        sec('İkinci paragraf neyi anlatıyor?', 'Kendini nasıl koruduğunu', ['Ne yediğini', 'Nerede yaşadığını'], { acikla: 'Renk değiştirme ve mürekkep korunma yollarıdır.' }),
        sec('Yazar “zekidir” derken hangi örneği vermiş?', 'Kavanoz kapağını açması', ['Kanının mavi olması', 'Mürekkep püskürtmesi'], { acikla: 'Son cümle zekâsına örnek.' }),
        sec('Hangisi metne göre yanlış?', 'Ahtapotun kanı kırmızıdır', ['Ahtapot renk değiştirir', 'Ahtapotun sekiz kolu vardır'], { acikla: 'Metinde “Kanı mavidir.” yazıyor.' }),
      ] },
      { baslik: 'Ekmeğin yolculuğu', resim: '🍞', yazi: 'Buğday sonbaharda tarlaya ekilir. Kışı toprağın altında geçirir. Yazın sararınca biçilir.\nDeğirmende buğday öğütülür, un olur. Fırıncı una su, maya ve tuz katıp yoğurur. Maya hamuru kabartır. Hamur dinlendikten sonra fırına girer.\nSoframıza gelen bir dilim ekmekte çiftçinin, değirmencinin ve fırıncının emeği vardır.', sorular: [
        sirala('Ekmeğin yolculuğunu sırala.', ['Buğday ekilir.', 'Buğday biçilir.', 'Un öğütülür.', 'Hamur yoğrulur.', 'Ekmek pişer.'], { acikla: 'Tarladan değirmene, oradan fırına.' }),
        sec('Hamuru kabartan nedir?', 'Maya', ['Tuz', 'Su'], { acikla: '“Maya hamuru kabartır.” yazıyor.' }),
        sec('Un nerede yapılır?', 'Değirmende', ['Tarlada', 'Fırında'], { acikla: 'Buğday değirmende öğütülür.' }),
        sec('Son paragrafın anlatmak istediği nedir?', 'Ekmekte çok kişinin emeği vardır', ['Ekmek pahalıdır', 'Fırıncı en çok çalışandır'], { acikla: 'Bu yüzden ekmeği israf etmemeliyiz.' }),
      ] },
      { baslik: 'Evde bir deney', resim: '🧪', yazi: 'Gerekenler: Bir bardak su, bir yumurta, tuz, kaşık.\n1. Yumurtayı suya yavaşça bırak. Dibe çöker.\n2. Yumurtayı çıkar.\n3. Suya altı kaşık tuz ekle, eriyene kadar karıştır.\n4. Yumurtayı yeniden bırak. Bu kez yüzer!\nNeden? Tuzlu su, tatlı sudan daha yoğundur. Yoğun su yumurtayı yukarı iter.', sorular: [
        yaz('Suya kaç kaşık tuz eklenir?', 6, { acikla: 'Üçüncü adımda altı kaşık yazıyor.' }),
        sirala('Deneyin adımlarını sırala.', ['Yumurtayı suya bırak.', 'Yumurtayı çıkar.', 'Tuz ekleyip karıştır.', 'Yumurtayı yeniden bırak.'], { acikla: 'Tuz, yumurta çıkarıldıktan sonra eklenir.' }),
        sec('Yumurta ikinci kez neden yüzer?', 'Su tuzlu olduğu için', ['Yumurta piştiği için', 'Bardak büyüdüğü için'], { acikla: 'Tuzlu su daha yoğundur, yumurtayı iter.' }),
        sec('Üçüncü adım atlanırsa ne olur?', 'Yumurta yine dibe çöker', ['Yumurta kırılır', 'Yumurta yine yüzer'], { acikla: 'Tuz olmadan su değişmez.' }),
        sec('Bu deneyden yola çıkarak: Yüzmek nerede daha kolaydır?', 'Denizde', ['Gölde', 'Fark etmez'], { acikla: 'Deniz suyu tuzludur, bizi daha çok kaldırır.' }),
      ] },
    ] },
    { id: 'o3-anafikir', ad: 'Konu ve ana fikir', simge: '🎯', kod: ['T.O.3.2', 'T.O.3.3', 'T.D.3.3'], hatirla: 'Konu: “Ne anlatılıyor?” Ana fikir: “Bize ne demek istiyor?”', sorular: [
      banka(KISA, ([m, k, y]) => sec('Metnin konusu nedir?', k, y, { gorsel: `<span class="notkagidi">${m}</span>`, soz: `${m} Metnin konusu nedir?`, imza: `k${k}`, acikla: `Bütün cümleler şunu anlatıyor: ${k}.` })),
      banka(KISA, ([m, k, , a, y]) => sec('Metnin ana fikri nedir?', a, y, { gorsel: `<span class="notkagidi">${m}</span>`, soz: `${m} Metnin ana fikri nedir?`, imza: `a${k}`, acikla: `Yazar bize şunu söylemek istiyor: ${a}.` })),
      banka(KISA, ([m, k], R, z, l) => sec('Metne en uygun başlık hangisi?', k, R.al(l.filter(x => x[1] !== k), 2).map(x => x[1]), { gorsel: `<span class="notkagidi">${m}</span>`, soz: `${m} Metne en uygun başlık hangisi?`, imza: `b${k}`, acikla: 'Başlık, metnin konusunu kısaca söyler.' })),
    ] },
    { id: 'o3-grafik', ad: 'Tablo, grafik ve plan', simge: '📊', kod: ['T.O.3.3', 'T.O.3.2'], hatirla: 'Yazı ile görsel birbirini tamamlar. Önce başlığı, sonra satır ve sütun adlarını oku.', sorular: [
      (R, z) => { const f = ['Ankara', 'İzmir', 'Erzurum', 'Antalya', 'Trabzon'], h = R.al(['Güneşli', 'Yağmurlu', 'Bulutlu', 'Karlı', 'Rüzgârlı'], 5), d = R.al([2, 6, 9, 13, 17, 21, 24], 5), i = R.arasi(0, 4), t = R.arasi(0, 2), m = d.indexOf(Math.max(...d)); return sec([`${f[i]} için hava nasıl olacak?`, 'En sıcak il hangisi?', `${h[i]} hava hangi ilde?`][t], [h[i], f[m], f[i]][t], R.al([h, f, f][t].filter(x => x !== [h[i], f[m], f[i]][t]), 2), { gorsel: g.tablo(['İl', 'Hava', 'Derece'], f.map((x, j) => [x, h[j], d[j]])), imza: h.join() + d + t + i, acikla: [`${f[i]} satırında ${h[i].toLocaleLowerCase('tr')} yazıyor.`, `${f[m]} ${d[m]} derece ile en sıcak.`, `${h[i]} hava ${f[i]} satırında.`][t] }); },
      (R, z) => { const a = R.al(['Kedi', 'Köpek', 'Kuş', 'Balık', 'Tavşan'], 4), n = R.al([3, 5, 7, 8, 10, 12], 4), i = n.indexOf(Math.max(...n)), j = n.indexOf(Math.min(...n)), u = [`En çok sevilen hayvan ${a[i].toLocaleLowerCase('tr')}.`, `${a[j]} en çok sevilen hayvan.`, 'Bütün hayvanlar eşit sayıda seviliyor.']; return sec('Tabloya göre hangi cümle doğru?', u[0], u.slice(1), { gorsel: g.tablo(['Sevilen hayvan', 'Kişi'], a.map((x, k) => [x, n[k]])), imza: a.join() + n, acikla: `En büyük sayı ${n[i]}: ${a[i].toLocaleLowerCase('tr')}.` }); },
      (R, z) => { const K = [['09.00', 'Açılış'], ['09.30', 'Kukla gösterisi'], ['10.30', 'Yüz boyama'], ['11.30', 'Yemek arası'], ['12.30', 'Bando'], ['13.30', 'Ödül töreni']], i = R.arasi(1, 4), t = R.arasi(0, 2); return sec([`${K[i][1]} saat kaçta?`, `${K[i][1]} bitince ne var?`, `Saat ${K[i][0]} olunca ne başlayacak?`][t], [K[i][0], K[i + 1][1], K[i][1]][t], [[K[i - 1][0], K[i + 1][0]], [K[i - 1][1], K[i][1]], [K[i - 1][1], K[i + 1][1]]][t], { gorsel: g.tablo(['Saat', 'Şenlik programı'], K), imza: `senlik${i}${t}`, acikla: `Programda ${K[i][0]} satırında “${K[i][1]}”, ardından “${K[i + 1][1]}” var.` }); },
      soru([['Metin “Kelebeğin yaşam döngüsü”nü anlatıyor. Hangi görsel uygundur?', 'Yumurta, tırtıl, koza, kelebek çizimi', ['Bir kelebek kanadının rengi', 'Çiçek satan bir dükkân'], 'Döngü aşamalarla gösterilir.', '🦋'], ['Metin “Okula nasıl gidiyoruz?” anketini anlatıyor. Hangi görsel uygundur?', 'Yürüyen, servis, bisiklet sayılarını gösteren grafik', ['Okulun fotoğrafı', 'Bir bisiklet resmi'], 'Sayılar grafikle kolay karşılaştırılır.'], ['Metin yeni parkın yerini anlatıyor. Hangi görsel uygundur?', 'Mahalle planı', ['Salıncak resmi', 'Takvim'], 'Yer, planla gösterilir.', '🗺️'], ['Haritada mavi renk neyi gösterir?', 'Suları', ['Dağları', 'Yolları'], 'Deniz, göl ve nehirler mavidir.', '🗺️'], ['Kitabın sonundaki alfabetik sözcük açıklamalarına ne denir?', 'Sözlük', ['İçindekiler', 'Kapak'], 'Sözlük, sözcüklerin anlamını verir.', '📕'], ['Fotoğrafın altındaki kısa yazı ne işe yarar?', 'Fotoğrafı açıklar', ['Fotoğrafı süsler', 'Fiyatını yazar'], 'Görsel ile metni birbirine bağlar.', '🖼️']]),
    ] },
  ]);
})(globalThis.Okul ??= {});
