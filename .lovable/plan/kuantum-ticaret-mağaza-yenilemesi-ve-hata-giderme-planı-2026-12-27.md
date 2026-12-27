# Kuantum Ticaret: mağaza yenilemesi ve hata giderme planı

## Doğrulanan mevcut durum

- Gönderdiğiniz görüntüdeki blog hatası doğrulandı: yönetim ekranı `blog_posts` tablosuna yazıyor, ancak bu tablo Lovable Cloud'da bulunmuyor.
- Zamanlı indirim ekranı `scheduled_discounts` tablosunu kullanıyor; bu tablo da bulunmuyor. Mevcut ödeme işlemi zamanlı indirimleri hesaplamıyor.
- Ziyaret kaydı mevcut: 1 Kasım 2025'ten beri 6.930 sayfa ziyaret kaydı, bunların 3.674'ü misafir kaydı. Bunlar benzersiz kişi sayısı veya yalnızca yayımlanan site trafiği değildir.
- Bağımsız yayımlanan site ölçümü 20 Aralık 2026 05:11–27 Aralık 2026 05:11 UTC arasında 22 ziyaret ve 61 sayfa görüntülemesi gösteriyor. Sizin denemeleriniz de buna dahil olabilir; “kimse ziyaret etmiyor” sonucu doğru değil.
- Yönetimdeki ziyaret toplamları yalnızca son 200 kayıttan hesaplanıyor. “Şu an online” değeri ise yakın tarihli sayfa kayıtlarını sayıyor; gerçek eşzamanlı ziyaretçi sayısı değil. Misafir süreleri ölçülmediği halde ortalama süre alanı gösteriliyor.
- Kargo firmalarında firma bazlı ücret alanı bulunmuyor; ödeme teslimat türüne göre ortak ücret kullanıyor.
- Ana sayfa vitrini mobilde gizli; masaüstünde 3,8 saniyede değişiyor ve iki sonraki ürünü arkada gösteriyor. Başlıkta sarı renk geçişi var.
- Blog için halka açık liste ve yazı sayfası mevcut rota listesinde yok. Ürün önerileri için tablo bulunmuyor.
- Ana sayfa yorumları sabit örnek metinler; güven şeridinde ödeme seçenekleri ve teslimat süreleriyle ilgili sabit vaatler var.

## 1. Önce çalışan blog ve yönetim işlemleri

- Blog tablosunu ekranın ihtiyaç duyduğu alanlarla oluştur: başlık, benzersiz bağlantı adı, içerik, özet, kapak görseli, SEO başlığı/açıklaması, etiketler, yayın durumu ve yayın tarihi.
- Yalnızca yetkili yöneticiler yazı oluşturup düzenleyebilsin; ziyaretçiler yalnızca yayımlanmış yazıları okuyabilsin. Taslaklar gizli kalsın.
- Blog liste ve detay sayfalarını ekle; ana sayfa ve menüye erişim koy. Yazılara özgü başlık, açıklama, canonical ve sosyal paylaşım bilgileri ekle.
- Türkçe başlıktan geçerli bağlantı adı üret; tekrar eden bağlantıları ve geçersiz görsel adreslerini anlaşılır mesajlarla engelle. İçeriği güvenli biçimde göster.
- Kaydetme, silme ve yayın durumunu değiştirmede başarısız işlem başarı gibi gösterilmesin; form kapanmasın, girilen içerik kaybolmasın. Uzun mobil formlar ekran içinde kaydırılabilsin.

## 2. Zamanlı indirimleri uçtan uca çalıştır

- Ürün, kategori veya tüm mağaza hedefli indirimleri başlangıç, bitiş, yüzde ve etkinlik alanlarıyla sakla.
- Tarih sırasını ve yüzdeyi hem formda hem sunucuda doğrula. Başlangıç/bitişi Türkiye saatiyle açıkça göster; durumları “Planlandı”, “Aktif”, “Bitti”, “Devre dışı” olarak ayır.
- Fiyat kuralı: aynı anda eşleşen kampanyalar üst üste eklenmesin; ürünün normal fiyatından hesaplanan en avantajlı aktif kampanya ile mevcut indirimli fiyatın düşük olanı kullanılsın. Premium/kupon/puan kuralları korunur.
- Ürün listesi, detay, ana sayfa vitrini, favoriler, sepet çekmecesi ve sepet aynı fiyat kaynağını kullansın. Son tutarı ödeme sırasında sunucu yeniden doğrulasın.
- Zamanlı fiyatı okuma anında tarihten hesapla; sürekli çalışan zamanlayıcı veya fiyatı eski değerine geri yazan işlem ekleme. Açık sayfada kampanya sınırına gelince fiyatı yenile.
- Siparişin kayıtlı tutarlarını koru: kampanya bitince geçmiş siparişler değişmesin. Ödeme sırasında fiyat değişmişse müşteriye güncel toplamı açıkça göster.

## 3. Ziyaret ekranını güvenilir hale getir

- Toplamlar ve süreler seçilen tarih aralığının tamamı üzerinden sunucuda hesaplansın; kayıt listesi sayfalansın.
- Yönetici, misafir ve kayıtlı müşteri ayrımı korunsun. Sayfa görüntülemesi ile tekil ziyaret birbirine karıştırılmasın; mevcut tarihsel kayıtların sınırları açıklansın.
- Son başarılı ölçüm zamanı, yüklenme hatası ve yeniden deneme görünür olsun. Hata durumunda “ziyaret yok” gösterilmesin.
- Anlık çevrimiçi gösterge mevcut tek sahipli presence akışına dayansın; kapsamı açıkça etiketlensin. Misafirler bu kaynakla ölçülemiyorsa misafirleri dahil eden sahte sayı gösterilmesin.
- Ölçülmeyen misafir süreleri sıfır ortalama gibi sunulmasın. Kimlik doğrulanmış süre güncellemeleri korunurken misafir kayıtları değiştirilemez kalsın.
- Sayfa değişimi, giriş/çıkış ve sekmeden ayrılmada yinelenen veya kaybolan kayıtları kontrol et; çerez tercihleriyle ölçüm davranışını uyumlu hale getir. Önizleme ile yayımlanan siteyi yeni kayıtlarda ayır; eski kayıtların kaynağını uydurma.

## 4. Hepsiburada hissinde, Kuantum kimliğinde yeni arayüz

- Beyaz mağaza yüzeyleri, sıcak turuncu alışveriş vurguları, açık gri zeminler ve daha güçlü fiyat hiyerarşisi kullan. Hepsiburada logosu veya markasına ait görselleri kopyalama.
- Üst alanı büyük arama kutusu, net kategori erişimi, hesap/favoriler/sepet ve düzenli kampanya şeridiyle yenile. Mobilde arama görünür olsun; simgeler sıkışmasın.
- Ana sayfayı alışveriş odaklı sırala: ana vitrin → kategori kısayolları → aktif fırsatlar → öne çıkan ürünler → ürün öneri çağrısı → gerçek yorumlar/blog → mevcut sponsor/kargo/iletişim bölümleri.
- Ürün kartlarında aynı oranlı görseller, okunaklı adlar, güncel fiyat, gerçek indirim ve stok durumu; hızlı inceleme ve sepete ekleme erişimi sağla. Mevcut kişiselleştirme zorunlulukları ve misafir sepeti korunur.
- Ana sayfanın marka başlığını düz, tam beyaz yap; sarı geçişi kaldır. Beyaz başlığın okunması için ana vitrin arka planını yeterince koyu tut.
- Sabit örnek yorumları gerçek değerlendirmelerle değiştir; veri yoksa sahte müşteri veya puan üretme. Teslimat, iade ve ödeme vaatlerini mevcut ayar/politikalarla doğrula; doğrulanmayan vaatleri kaldır.
- Çerez alanı, sohbet, alt menü ve sabit alışveriş kontrolleri telefon ekranında birbirini kapatmasın; uzun adlar ve büyük yazı ayarında taşma olmasın.

**4.5** **Ana** **sayfadaki** **0puan**, **0alışveriş** **vb**. **bilgileri** **gösterme**, **sil**.

## 5. Derinlikli ve sürekli dönen ürün vitrini

- Gerçek ürün fotoğraflarıyla ortada aktif ürün, arkada solda önceki ve sağda sonraki ürün göster.
- Aktif ürün 3 saniye sabit dursun; ardından yaklaşık 0,8 saniyelik yumuşak yatay geçişle sıradaki ürün öne gelsin. Döngü son üründen ilkine kesintisiz dönsün.
- ±1 konumdaki kartlar küçültme, perspektif ve gölgeyle geride görünsün; ±2 ve daha uzak kartlar görünmez ve etkileşimsiz olsun.
- Masaüstünde başlığın yanında, mobilde altında aynı deneyimi sağla. Tek/iki ürün durumunda aynı kartı gereksiz çoğaltma; görselsiz ürünlerde mevcut marka yedeği kullan.
- Önceki/sonraki ve duraklat/devam kontrolleri ekle; klavye odağında, kullanıcı etkileşiminde ve görünmeyen sekmede otomatik hareketi durdur. Azaltılmış hareket tercihinde durağan, elle değiştirilen görünüm sun.
- Görsel boyutlarını önceden ayır, yalnızca gerekli komşu görselleri hazırla; gereksiz 3B motor yükleme.

## 6. Her kargo firmasına ayrı fiyat

- Firma düzenleme ekranına TL cinsinden firma ücreti ekle; negatif ve geçersiz tutarları engelle. Ücret belirtilmeyen firmalar mevcut teslimat baz ücretini kullansın; bilinmeyen fiyatları uydurma.
- Adrese teslimde müşteriye aktif firmaları ve ücretlerini seçtir; yerinden almada firma seçimi isteme. Premium ücretsiz kargo kuralı korunsun.
- Siparişte firma adı ve o andaki ücret kaydedilsin; sonraki firma fiyat değişikliği geçmiş siparişi değiştirmesin. Yönetici ve müşteri onayında aynı firma/tutar görünsün.
- Sunucu yalnızca etkin firmayı kabul etsin ve ücreti kayıtlı ayardan hesaplasın; tarayıcıdan gelen fiyatı yetkilendirme için kullanma. Mevcut ek ücret işleyişini koru ve toplamda iki kez kargo ekleme.

## 7. “Ne olsa alırdınız?” ürün önerileri

- Ana sayfaya teşvik edici kısa metin ve “Ürün Öner” düğmesi ekle: “Bir sonraki ürünümüzü birlikte seçelim. Ne olsa alırdınız?”
- Giriş zorunlu olmasın. Misafirden görünen ad/kullanıcı adı ve öneri al; kişisel iletişim bilgisi zorunlu isteme.
- Giriş yapanın sahipliği doğrulanmış oturumdan gelsin; misafirin yazdığı ad “Misafir — beyan edilen ad” olarak işaretlensin. Başka hesap adına öneri gönderilemesin.
- Yönetimde yeni bir öneriler sekmesi: ad, öneri, tarih ve “Yeni / İnceleniyor / Değerlendirildi” durumu; arama, durum filtresi ve yeni öneri sayacı.
- Öneriler halka açık okunamasın; yalnızca yetkili yöneticiler görüp durum değiştirebilsin. Başarılı gönderimi yalnızca kayıt gerçekten oluşturulduğunda göster; çift tıklamayı ve otomatik bot doldurmasını önle.
- Öneri kaydı yönetimde saklansın; proje sahibinin Lovable giriş adresine bildirim e-postası da bağlansın. E-posta gönderilemese bile öneri kaybolmasın ve tekrar gönderim ikinci kayıt/e-posta oluşturmasın.

## 8. Hata taraması ve kabul kontrolleri

- Tüm mevcut sayfaları ve yönetim sekmelerini yüklenme, boş durum, yetki, kaydetme/silme, uzun içerik ve mobil taşma açısından tara; bulunan sorunları aynı kapsamda gider.
- Blog: taslak oluştur/düzenle/yayımla; misafirin taslağı okuyamadığını ve yetkisiz kişinin yazamadığını doğrula.
- İndirim: başlangıç öncesi, tam başlangıç, bitiş anı, çakışma, kategori ve tüm ürün hedeflerini küçük kalıcı testlerle doğrula; sepet ve gerçek ödeme sonucu eşleşsin.
- Kargo: firma ücret değişikliği, pasif firma, ücretsiz premium, yerinden alma ve eski siparişin değişmemesi test edilsin.
- Öneri: gerçek misafir ve giriş yapmış kullanıcı gönderimi; yönetimde görünme, sahte kullanıcı sahipliğinin reddi ve özel kayıtların dışarıdan okunamaması doğrulansın. E-posta gönderimi ayrı kontrol edilsin.
- Ziyaret: gerçek sayfa gezintisinin kaydı ve yönetim toplamı doğrulansın; başarısız sorgu boş trafik gibi görünmesin.
- Masaüstü 1280×1800 ve mobil 320/384/430 piksel genişlikte ana sayfa, ürünler, detay, sepet ve yeni ekranları kontrol et. Vitrinde hareket, duraklatma, klavye ve azaltılmış hareket sınansın.
- Test için oluşturulan kayıtları yalnızca kendi kimlikleriyle temizle. Son değişikliklerden sonra derleme ve ilgili testler temiz geçmeden tamamlandı deme; erişilemeyen kontrolleri açıkça belirt.

## Teknik uygulama

- React/Vite ve mevcut yönlendirme yapısını koru; değişen veri okumaları/yazmaları TanStack Query ile yüklenme, hata ve yenileme yönetimi kullansın.
- Lovable Cloud şema değişiklikleri: `blog_posts`, `scheduled_discounts`, `product_suggestions`; `shipping_companies` üzerinde ücret; sipariş üzerinde firma referansı/ad anlık kaydı. Ziyaret kaynağı ayrımı için yalnızca gereken alanı ekle.
- Mevcut ödeme fonksiyonunu geriye uyumlu şekilde genişlet; kargo firma seçimi ve zamanlı fiyatları sunucuda doğrula. Eski ödeme çağrıları geçiş boyunca çalışmaya devam etsin.
- Fiyat hesapları güvenli ortak SQL kaynağı üzerinden yürüsün; para yuvarlama kuralları tüm ekranlarda aynı olsun. Geçmiş siparişlerde kayıtlı finansal anlık değerler kullanılmaya devam etsin.
- Yeni tablolarda RLS ve gerekli en dar izinler tanımlansın. Yönetici rolü ve alt yönetici hassas bilgi kısıtları korunmalı; öneri gönderenin sahipliği istemci verisinden alınmamalı.
- Öneri gönderimi girişsiz erişilebilir, girdi doğrulayan bir Edge Function ile işlensin; varsa gerçek kullanıcı bearer token'ı doğrulansın, yoksa kasıtlı misafir kaydı oluşturulsun. CORS tüm yanıtlarda bulunsun. Sahip e-postası mevcut Lovable anahtarıyla sunucuda gönderilsin.
- Yeni görünüm renkleri merkezi anlamsal tasarım değişkenleriyle yönetilsin; engellenmiş tarayıcı depolama desteği ve global hata sınırları korunmalı.

## Kapsam sınırı

Bu plan yeni bir pazaryeri/satıcı sistemi veya kartlı ödeme sağlayıcısı eklemiyor. “Tüm hataları giderme” mevcut sayfa ve yönetim akışlarının kontrol edilmesi anlamındadır; hiç hata kalmayacağına veya ziyaretçi sayısının otomatik artacağına garanti verilmez. Bu turda uygulama dosyaları veya canlı veriler değiştirilmez; onaydan sonra yukarıdaki işler tek uygulama akışında yapılır.