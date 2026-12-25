// Çocukların bildiği kelimeler. Heceler - ile ayrılır, varsa resmi : işaretinden sonra gelir.
// Okuma yazma oyunları hangi sırada hangi harflerin kullanılacağını O.HARF_GRUPLARI'ndan alır.
(function (O) {
  // MEB Türkçe Dersi Öğretim Programı'ndaki ilk okuma yazma harf grupları
  O.HARF_GRUPLARI = ['anetil', 'okurım', 'üsöydz', 'çbgcş', 'phvğfj'];

 const HAM = `
an at:🐴 et:🥩 el:✋ il in al ne net tat tel nal alt ant 
an-ne:👩 a-na a-ta ni-ne:👵 na-ne:🌿 ta-ne el-li et-li at-la an-la an-lat at-lat i-lan i-nat a-let at-let ta-til an-ten:📡 e-le
i-le i-let a-lan la-le:🌷 nin-ni 

ok:🏹 on ol o ki kol:💪 kul kum kar kır kil kim kan kat kal kek:🍰 kel kon kırk kurt:🐺 mor mum:🕯️ rol tam tok tut tır:🚛 tek
ter ton nar not:📝 nem nur ot:🌱 un ak ar ek er en ilk renk
o-kul:🏫 ko-la ka-ra ka-le:🏰 ka-lem:✏️ ka-lın ka-tır ke-man:🎻 ke-mik:🦴 ki-lim ki-lit:🔒 ki-ra ko-ku kor-ku ko-mik ko-nu ko-nuk ko-ro
ku-le:🗼 ku-ru ku-lak:👂 ku-tu:📦 kı-na ka-rın ka-nat ka-nal ka-lan ma-ma:🍼 mi-ni mi-nik mi-mar mut-lu me-rak me-lek:👼 me-tal me-tre mo-tor
ra-kam ra-ket ro-ket:🚀 ro-man:📖 ro-ta ta-rak tar-la ta-kım ta-kı to-run tu-run-cu te-ker te-mel ter-lik nok-ta on-lar ol-ta:🎣 or-man:🌳 or-ta o-tur
u-mut u-nut a-rı:🐝 a-ra ar-ka ar-mut:🍐 a-nı a-kıl a-kım al-tı al-tın at-kı:🧣 ek-mek:🍞 e-rik er-ken el-ma:🍎 e-mek e-mir i-ki i-lik i-nek:🐄 i-ri ı-lık
ır-mak man-to man-tar:🍄 mar-tı lo-kum li-mon:🍋 li-man li-mit la-ma:🦙 ni-met tak-la ko-mut ko-nak me-lo-di kı-rık ki-ta

ay:🌙 ya yaz:☀️ yay yol:🛣️ yün yüz:😊 yük yel yer yem yıl yok yat yan yas sal say sar sat saz ses:🔊 sel sen sert sil sis sol son sor su:💧
sus söz süt:🥛 sür süs sır sen dal dam dar ders dik dil diz dol dost doy dur dut duy düz dün dön dört de da kaz:🪿 kas kes kız:👧 koy köy kök küs kül muz:🍌 naz
oy öz ör ön ört üz üst ün uy ad az ez es iz is tas toz tuz:🧂 tüy tür ay-na:🪞
ye-mek:🍲 ye-di ye-ni ye-lek yü-zük:💍 yı-lan:🐍 yıl-dız:⭐ ya-ka ya-ma ya-ra ya-rı ya-rım ya-kın ya-tak:🛏️ ya-nak ya-rın ya-nıt yu-mak:🧶 yu-mur-ta:🥚
yu-nus:🐬 yu-ka-rı sa-rı:🟡 sa-kız sa-at:⌚ sa-ray sa-yı sa-lon sa-la-ta:🥗 sa-lı sa-man sa-nat sa-tır sak-la ses-li ses-siz se-kiz se-rin
se-ri si-mit:🥯 si-nek:🪰 si-ne-ma:🎬 so-ru:❓ so-kak son-ra su-lu su-sam söz-lük süt-lü sü-rü sü-re süs-le sı-ra sı-nır da-na da-ma da-mat dam-la:💧 da-yı
de-de:👴 de-re de-ri de-rin de-mir de-niz:🌊 de-lik de-ne de-ney de-sen des-te di-zi di-lek di-lim din-le di-rek di-ken do-lu do-kuz don-dur-ma:🍦 do-ma-tes:🍅
du-rak du-ru du-man du-dak duy-gu dün-ya:🌍 dü-men dö-nem ka-zı ka-zak ka-zan ka-sa ka-ya ka-yık:🛶 ka-yak ka-dın ke-di:🐱 ke-se kı-zak kı-sa kı-yı
ki-raz:🍒 ko-yun:🐑 ko-yu kö-mür kü-rek ku-zu:🐑 ku-yu ku-zey kuy-ruk ma-sa ma-sal ma-ya ma-yo mas-ke may-mun:🐒 mü-zik:🎵 mü-ze mı-sır:🌽 mi-de
ma-den man-dal na-sıl ne-den nez-le nes-ne o-da o-dun o-yun oy-na o-ya ör-dek:🦆 ö-dül:🏆 ön-lük ö-nem ör-nek ü-züm:🍇 ü-tü ün-lü u-zun u-zak u-zay:🌌 uy-ku:😴
us-ta u-yu a-da:🏝️ a-dım a-dam:👨 a-yak:🦶 a-yı:🐻 ay-ran ay-nı as-lan:🦁 as-ker a-zar e-ser es-ki el-mas:💎 i-zin i-sim is-te iz-le i-yi ta-ze te-miz tey-ze
tuz-lu tu-zak rad-yo:📻 re-sim:🖼️ ka-yı-sı la-zım li-se

aç as aş baş bal:🍯 bank bas bay beş bel ben bez bil bin bir biz boş boy bol boz böl bu bul buz:🧊 cam can cilt çay:🍵 çal çam:🌲 çan:🔔 çek çim çiz çok
çöl:🏜️ çöz geç gel genç gez git gir giy gol gör göl göz:👁️ gök gül:🌹 gün güç kaş kaç kış:⛄ koş koç kuş:🐦 maç saç seç suç şey şiş şal şan şu taş:🪨 tuş üç uç
yaş iç iş eş bak
a-çı a-cı a-şı baş-la ba-ba:👨 ba-ca ba-cak ba-dem ba-lık:🐟 ba-lon:🎈 bal-ta ba-na bar-dak ba-rış bay-ram bay-rak:🚩 be-bek:👶 be-den bel-ge be-nek ber-ber
be-sin be-yaz:⚪ bı-çak bi-le bi-lek bil-gi bil-ye bi-na:🏢 bi-raz bi-ri bo-ru bo-ya:🎨 bo-yun bon-cuk bö-cek:🐞 bö-rek bu-lut:☁️ bu-run:👃 bü-tün bü-yük
ca-mi:🕌 can-lı ce-ket ce-za cü-ce cüz-dan ça-lı ça-lış çan-ta:🎒 ça-tı ça-tal:🍴 ça-yır ça-kıl çe-kiç:🔨 çe-ne çe-lik çey-rek çi-çek:🌸 çi-lek:🍓 çi-men çiz-gi
çiz-me:👢 çi-ko-la-ta:🍫 ço-cuk:🧒 ço-ban çor-ba:🍲 ge-ce:🌃 ge-lin:👰 ge-ri ge-mi:🚢 ge-niş ge-yik:🦌 ge-zi gi-riş giz-li giy-si gi-tar:🎸 göz-lük:👓 gök-yü-zü
gül-lü gü-neş:🌞 gün-düz gün-lük güç-lü gü-zel gü-müş ka-şık:🥄 ka-ba kal-ça kış-lık ki-şi ko-şu ko-lay kö-şe kü-çük me-şe saç-lı sa-bun:🧼 sün-ger sı-cak
şe-ker:🍬 şe-rit şi-şe şi-ir şar-kı:🎶 şa-ka şö-len ta-şı ta-bak:🍽️ tab-lo u-çak:✈️ u-çurt-ma:🪁 u-cuz yaş-lı ye-şil:🟢 iş-çi in-ce i-kiz in-cir ı-şık:💡
eş-ya ab-la a-raç a-ra-ba:🚗 al-büm al-çak ye-miş kar-deş ar-ka-daş gü-reş ba-sa-mak öğ-le tan-ker

ev:🏠 av ağ dağ:⛰️ sağ bağ yağ çığ ip pas park:🏞️ pil:🔋 plaj top:⚽ kap küp dip cep hal hap harf hız hem hep her hoş fen fil:🐘 film:🎞️ fok:🦭
var ver ve vur sap öp öv dev 
av-cı a-ğaç:🌳 a-ğız:👄 ağ-la sağ-lık bağ-la yağ-mur:🌧️ yağ-lı ya-vaş yav-ru tuğ-la:🧱 öğ-ren öğ-ret-men:👩‍🏫 ö-ğüt düğ-me dü-ğün doğ-ru do-ğa de-ğer
de-ğir-men iğ-ne i-pek pas-ta:🎂 pa-ra:💰 par-mak:☝️ pa-muk pa-ket pal-to pan-da:🐼 pa-tik pa-ta-tes:🥔 pan-to-lon:👖 pem-be pen-ce-re pe-ri:🧚 per-de pey-nir:🧀
pi-lav:🍚 pi-lot pi-re pi-şir pi-ja-ma pi-ya-no:🎹 pos-ta top-la top-lu top-rak ka-pı:🚪 kap-lan:🐯 kap-tan ka-fa ka-fes kah-ve:☕ kah-val-tı ka-vun:🍈
ka-vak ki-tap:📕 ki-tap-lık ko-va:🪣 kü-pe kö-pek:🐶 köp-rü:🌉 kö-pük ke-le-bek:🦋 kir-pi:🦔 do-lap ço-rap:🧦 ce-vap ce-viz cu-ma ha-va ha-vuç:🥕 hav-lu
ha-vuz ha-yal ha-yır ha-yat hay-van ha-zi-ne has-ta:🤒 ha-lı ha-la ha-lat hal-ka ha-mur ha-ri-ta:🗺️ haf-ta ha-fif hız-lı he-men he-di-ye:🎁 he-sap ho-roz:🐓
u-fak u-fuk fa-re:🐭 fa-sul-ye fe-ner:🔦 fı-rın fır-ça:🖌️ fır-tı-na fın-dık fi-dan fi-de fi-yat va-tan va-zo:🏺 ver-gi ve-ri vi-ta-min si-pa-riş sa-ha say-fa
se-pet:🧺 sev-gi sı-nıf sı-nav sa-hil sof-ra şap-ka:🎩 şe-hir:🏙️ şa-hin ta-vuk:🐔 ta-van tav-şan:🐰 ta-va:🍳 te-pe te-le-fon:📱 te-le-viz-yon:📺
ö-dev de-ve:🐫 de-vam def-ter:📓 dü-dük ne-fes av-lu ay-va a-fiş u-ğur buğ-day baş-kan bah-çe ba-har ba-vul:🧳 çev-re ça-dır:⛺ çift-çi çift-lik
el-bi-se:👗 el-di-ven:🧤 e-vet eğ-len ak-şam ra-por ka-yıp`;

 const KELIMELER = new Map();
 for (const x of HAM.trim().split(/\s+/)) {
    const [heceler, resim = ''] = x.split(':'), ad = heceler.replaceAll('-', '');
    if (!KELIMELER.has(ad) || resim) KELIMELER.set(ad, { ad, heceler: heceler.split('-'), resim });
  }
  O.KELIMELER = KELIMELER;
  O.kelimeMi = ad => KELIMELER.has(ad);

  // Yanlış dizilişte bile çocuğun karşısına çıkmaması gereken sözler. Açıkça okunmasın diye tersten yazılı.
  // Uzunlar kelimenin içinde de aranır, kısalar yalnızca kelimenin tamamıysa.
 const ters = s => s.split(' ').map(x => [...x].reverse().join(''));
 const ICINDE = ters('kis tög kob çip çıs karay karray upsoro ıcma kıcma kma katlak kütrüs enbi tşup tavag knevezep eşihaf ephak sfereş karaylad kaşat kaşşat üllöd onrop sinep anijav kalas latpa ezireg ıkar paraş ragis ramuk rüdlö ütög lemem kidis');
 const TAMAMI = new Set(ters('ma ıma ama anıma kıs çık ıçık emem ırak arib lö ülö rülö ti iti lam pop opop zel yag tog nod çıb ruso akak şiç xes skes nak löd pot zrı çip tög kob zag aniz şup ray lizer marah rab halis rök tib sip kilsip'));
  O.uygunsuz = ad => !KELIMELER.has(ad) && (TAMAMI.has(ad) || ICINDE.some(x => ad.includes(x)));
})(globalThis.Okul ??= {});
