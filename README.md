# Fısıltı Okulu

İlkokul 1-4. sınıflar için kulaktan kulağa oynanan ders oyunları. Bir söz arkadaştan arkadaşa geçer, duyan herkes onu kendi kuralıyla değiştirir. Amaç, arkadaşları doğru sıraya dizip öğretmenin hedefi duymasını sağlamak.

Örnek: 3 sayısını önce 2 ekleyen Ada, sonra 1 çıkaran Efe duyarsa öğretmene 4 olarak ulaşır.

## Oyna

[gulnur20.github.io/ilkokul](https://gulnur20.github.io/ilkokul/): kurulum gerekmez; telefonda, tablette, bilgisayarda ve akıllı tahtada çalışır.

## Oyunlar

| Ders | Oyun | Konu | Sınıf |
|---|---|---|---|
| Okuma Yazma | Resim Treni | Okumaya hazırlık: baş, son, soldan sağa sıralama | 1 |
| Okuma Yazma | Ses Avı | Kelimenin başındaki ve sonundaki sesi tanıma | 1 |
| Okuma Yazma | Harf Treni | Beş harf grubuyla kelime kurma | 1 |
| Okuma Yazma | Hece Bahçesi | Hecelerden kelime kurma | 1, 2 |
| Okuma Yazma | Cümle Postası | Söz dizimi, büyük harf; noktadan tırnağa noktalama işaretleri | 1, 2, 3, 4 |
| Türkçe | Kelime Dostları | Zıt ve eş anlamlı kelimeler | 2, 3, 4 |
| Türkçe | Cümle Atölyesi | Olumlu, olumsuz ve soru cümleleri, tekil-çoğul, zaman | 2, 3, 4 |
| Türkçe | Haber Ajansı | Okuduğunu anlama: kim, nerede, ne zaman; ipucundan çıkarım | 3, 4 |
| Matematik | Sayı Yolu | Toplama, çıkarma, yuvarlama | 1, 2, 3 |
| Matematik | Çarpım Pazarı | Çarpma, kalansız bölme, kısa yollar | 2, 3, 4 |
| Matematik | Basamak Kulesi | Basamak değeri, yuvarlama | 2, 3, 4 |
| Matematik | Örüntü Boncukları | Tekrar eden, artan ve azalan örüntüler | 1, 2, 3, 4 |
| Matematik | Şekil Atölyesi | Üçgen, kare, dikdörtgen, çember | 1, 2 |
| Matematik | Para Kesesi | Lira ve kuruş; bozma ve bütünleme | 1, 2, 3 |
| Matematik | Saat Kulesi | Tam, yarım, çeyrek saat ve dakikalar | 2, 3 |
| Matematik | Ölçü Dükkânı | m-cm, cm-mm ve kg-g dönüşümleri | 3, 4 |
| Matematik | Kesir Pastanesi | Pay, payda, denk kesir | 3, 4 |

Her konuda kolaydan zora 8 bölüm ve sınırsız alıştırma vardır. Dört bölüm türü bulunur: sıraya diz, fazla kişi, boş yerler, geriye doğru.

### 1. sınıf: okuma bilmeden

- Kurallar yazıyla değil resimle anlatılır; arkadaşa dokununca kuralı sesli okunur (cihazda Türkçe ses varsa)
- İlk bölümde bir el, dokunulacak yeri gösterir; iki yanlıştan sonra yine yardıma gelir
- Bölümler tek seçimle başlar, en çok üç kişi dizilir, geriye doğru bölüm yoktur
- Resim Treni, Ses Avı, Sayı Yolu, Örüntü Boncukları, Şekil Atölyesi ve Para Kesesi harf bilmeden oynanır; Günün fısıltısı da bunlardan seçilir
- Harf, hece ve cümle oyunlarında kısa ve çoğu resimli kelimeler geçer

### Bütün sınıflar

- Her gün, her sınıfa ayrı bir bulmaca: Günün fısıltısı
- İlk bölümlerde laf, dizdikçe adım adım görünür
- Yanlışta süre ya da can kaybı yok; çocuk her adımda ne olduğunu görüp yeniden dener
- Cihazda Türkçe ses varsa sözler ve kurallar sesli okunur
- Karne sayfası hangi kazanımda ne kadar ilerlendiğini gösterir ve yazdırılabilir
- Üyelik ve reklam yok; ilerleme yalnızca o cihazda saklanır
- Bir kez açıldıktan sonra internetsiz de oynanır

## Müfredat

Konular ve sınırlar Millî Eğitim Bakanlığının Türkiye Yüzyılı Maarif Modeli [İlkokul Türkçe](https://tymm.meb.gov.tr/ogretim-programlari/ders/ilkokul-turkce-dersi) ve [İlkokul Matematik](https://tymm.meb.gov.tr/ogretim-programlari/ders/ilkokul-matematik-dersi) dersi öğretim programlarından alındı. Her konunun kazanımı oyun sayfasında "Öğretmen ve veliler için" başlığı altında yazar. Bu proje Bakanlığın resmî bir yayını değildir.

## Geliştirme

Düz HTML, CSS ve JavaScript; derleme adımı ve bağımlılık yok. Denemek için `www/index.html` dosyasını tarayıcıda açmak yeterli.

```
node araclar/kontrol.cjs                  # bütün bölümleri denetler
node araclar/kontrol.cjs sayi --goster    # bir oyunun bulmacalarını çözümleriyle yazar
```

- `www/js/motor.js`: ortak kurallar, bölüm üretimi, ilerleme
- `www/js/oyunlar/`: her oyun bir dosya. Yeni oyun için kuralları bu biçimde yazıp `index.html` ve `sw.js` listelerine eklemek yeterli
- `www/js/sozluk.js`: kelime listesi ve uygunsuz söz süzgeci
- `www/js/arayuz.js`, `www/css/stil.css`: arayüz
- `www/` klasörü main dalına her pushta denetlenip GitHub Pages'te yayınlanır (`.github/workflows/sayfa.yml`)

Yazı tipleri: Baloo 2 ve okumayı yeni öğrenenler için tasarlanmış Andika (SIL Open Font License).
