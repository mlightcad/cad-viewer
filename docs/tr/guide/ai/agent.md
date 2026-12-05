---
title: CAD Ajanı
---

# CAD Ajanı

CAD Ajanı görüntüleyiciye gömülü bir yapay zekâ ajanıdır. İhtiyacınızı doğal dille tanımlarsınız; o açık teknik resmi doğrudan sorgular, değiştirir veya çizer, ayrıca kroki, ekran görüntüsü, fotoğraf veya kat planından 2B CAD geometrisi yeniden oluşturabilir. Kendi kodunuzu yazmanızı gerektiren [betiklerden](../script/overview) farklı olarak CAD Ajanı CAD araçlarını kendisi seçip çağırır; siz yalnızca sonucu kontrol edersiniz.

## Paneli açma

- Şeritteki **AI** sekmesinin **Ajan** grubunda **Ajan**'a tıklayın.
- Komut satırına `agent` yazın.
- Panel, araç paletinde bir sekme olarak açılır ve katmanlar, özellikler gibi panellerle yan yana görüntülenebilir; komutu yeniden çalıştırmak o sekmeye geçer.

## İlk kullanım

1. [Yapay Zekâ Modeli Ayarları](./model-settings) sayfasını açın, en az bir model ekleyin ve API anahtarını girin.
2. Panelin altından bir model seçin. Liste sağlayıcıya göre gruplanır ve yalnızca yapılandırılmış modelleri gösterir.
3. Sorgu türündeki istekler salt okunur modda da kullanılabilir; değiştirme ve çizim için **okuma-yazma moduna** geçmelisiniz.
4. Giriş kutusunda ihtiyacınızı tanımlayın ve göndermek için Enter'a basın.

## Panel açıklaması

| Bölge         | Açıklama                                                                                                                                                                       |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Başlık çubuğu | Önerilen görevleri açma, model ayarları, yeni sohbet başlatma veya paneli kapatma                                                                                              |
| Mesaj alanı   | Sohbeti, araç çağrısı özetlerini, çizim doğrulama sonuçlarını ve hata bilgilerini gösterir                                                                                     |
| Giriş kutusu  | İhtiyacı yazın. Enter gönderir, Shift+Enter yeni satır açar; CAD Ajanı işlem yaparken yazmaya devam ederseniz istek kuyruğa alınır ve geçerli yanıt bittikten sonra gönderilir |
| Sol alt köşe  | Ajan modunu seçme, model değiştirme, bağlam kullanımını görüntüleme                                                                                                            |
| Sağ alt köşe  | Referans görsel ekleme, mesaj gönderme veya geçerli isteği durdurma                                                                                                            |

## Neler yapabilir

Aşağıda yaygın görevler kullanım amaçlarına göre listelenmiş ve doğrudan gönderilebilecek örnek istemler verilmiştir. Bunların çoğu paneldeki yerleşik önerilen görevlerden gelir; kartın sağ üst köşesindeki kopyalama düğmesine tıklayarak kopyalayabilir veya teknik resmin durumuna göre değiştirip gönderebilirsiniz.

### Bilgi çıkarma

Teknik resim içeriğini sorgular ve metne dönüştürür; geometriyi değiştirmez.

<AiPromptCard
  title="Çizim özeti"
  prompt="Açık çizimi özetle: extents, varsa birim sistemi, katman listesi ve çizimin ne içerdiğine dair kısa bir açıklama. Sorgula — yeniden çizme."
/>

<AiPromptCard
  title="Metin ve antet çıkar"
  prompt="Açık çizimdeki tüm okunabilir metni çıkar; varsa antet alanlarını da dahil et. Yararlıysa katmana veya bölgeye göre grupla ve değerleri net listele."
/>

<AiPromptCard
  title="Ölçüleri listele"
  prompt="Açık çizimdeki ölçü nesnelerini bul; ölçülen değerleri, ilişkili metni ve yaklaşık konumları listele. Eksik veya tutarsız ölçüleri özetle."
/>

### İstatistik

Teknik resim içeriğini özet sorgularla sayar; önce çizimin ölçeğini öğrenip sonraki adımlara karar vermek için uygundur.

<AiPromptCard
  title="Nesne sayıları"
  prompt="Açık çizimdeki nesneleri türe ve katmana göre say. Her nesneyi dökmek yerine özet sorguları tercih et. Kompakt bir tablo veya madde listesi sun."
/>

<AiPromptCard
  title="Katman kullanım raporu"
  prompt="Açık çizimdeki katmanları bildir: ad, açık/kapalı, dondurma, renk, çizgi tipi ve katman başına yaklaşık nesne sayısı. Boş, kullanılmayan veya tuhaf adlı katmanları işaretle."
/>

### Mevcut çizimi değiştirme

Nesneleri isteğinize göre taşıyabilir, silebilir ve düzenleyebilirsiniz. Değişiklikler CAD betiği işlemleriyle yürütülür ve normal düzenlemeler gibi geri alınabilir.

<AiPromptCard
  title="Katmanlara göre düzenle"
  prompt="Açık çizim için mantıklı bir katman düzeni öner ve uygula (ör. duvarlar, kapılar, metin, ölçüler, mobilya). Yanlış katmandaki nesneleri taşı; gerekirse eksik katmanları oluştur. Değişiklikleri açıkla."
/>

<AiPromptCard
  title="Çizimi temizle"
  prompt="Açık çizimi yaygın temizlik sorunları için incele (sıfır uzunluklu geometri, tespit edilebilen çakışan kopyalar, boş metin, kullanılmayan katmanlar) ve güvenli olanları düzelt. Yapılanları ve manuel inceleme gerekenleri özetle."
/>

### Geometri oluşturma

Metin açıklamasına göre çizgiler, daireler, yaylar, polilinialar, spline eğrileri, taramalar, metinler ve çeşitli ölçüler çizer. Ölçüleri, birimleri, konumu ve katmanı ne kadar net belirtirseniz sonuç o kadar doğru olur.

<AiPromptCard
  title="Ölçülü dikdörtgen çiz"
  prompt="Sol alt köşesi (0, 0) olan 1000 × 600 (çizim birimi) kapalı bir dikdörtgen çiz. Genişlik ve yükseklik için yatay ve dikey ölçüler ekle. Geometri ve ölçüler için net katmanlar kullan."
/>

<AiPromptCard
  title="Antet oluştur"
  prompt="Model alanında (veya kuruluysa kağıt alanında) basit bir A3 tarzı antet oluştur: dış çerçeve, başlık, çizim no, ölçek, tarih ve çizen alanları yer tutucu metinle. Geometriyi ayrı bir katmana koy."
/>

### Referans görüntüye göre çizim

Giriş kutusunun sağındaki ataç düğmesine tıklayarak bir veya birden fazla görsel (kroki, ekran görüntüsü, tarama, fotoğraf, kat planı) ekleyin, ardından ihtiyacınızı tanımlayın. Görselleri doğrudan giriş kutusuna yapıştırabilirsiniz de.

<AiPromptCard
  title="Referans görüntüden çiz"
  prompt="Bir referans görüntü ekleyeceğim (kroki, ekran görüntüsü veya plan). Dikkatle analiz et, ardından doğru oranlarla 2B CAD geometrisini yeniden oluştur; katmanlara ayır ve görünen ölçüleri ekle. Yalnızca kritik bir boyut belirsizse sor."
/>

<AiPromptCard
  title="Görüntüyü düzenlenebilir CAD olarak yeniden çiz"
  prompt="Bir teknik resim görüntüsü ekleyeceğim (tarama, fotoğraf veya ekran görüntüsü). Lütfen bunu düzenlenebilir bir CAD teknik resmi olarak yeniden çiz: her görünümü okunabilir ölçülerden kalibre et, geometriyi, ölçüleri ve metinleri standart katmanlarda oluştur ve tamamlandığında hâlâ doğrulanamayan ölçüleri ve varsayımları belirt."
/>

Yerleşik "Görüntüyü düzenlenebilir CAD olarak yeniden çiz" görevi ayrıca daha kapsamlı gereksinimler ekler: yeniden çizim yapılandırması, piksel ile CAD koordinatları arasında kalibrasyon, known / scaled / inferred / unreadable kanıt etiketleri ve validate → draw → inspect → compare akışı. Bu görevi doğrudan seçip görüntüye göre değiştirebilirsiniz.

Görüntüye göre çizim istediğinizde özel bir yeniden çizim akışı izlenir:

- CAD Ajanı önce teknik resmin türünü, görünüm sayısını, okunabilir ölçüleri ve birimleri analiz eder, sonra çizmeye başlar.
- Görüntüde belirgin bir çerçeve veya antet varsa, önce birlikte çizilip çizilmeyeceğini sorar ve ancak ondan sonra çizim araçlarını çağırır.
- Okunabilir ölçüler bilinen kısıtlar olarak kullanılır; geri kalanı kalibrasyon, simetri ve çizim geleneklerinden çıkarılır. Çizim tamamlandıktan sonra referans görüntüyle piksel karşılaştırması yapılır; kapsam, sapma ve çözülmemiş varsayımlar bildirilir.
- Tanınamayan ölçüler rastgele tahmin edilmez; sonuçta belirtilir.

Sonuçların daha iyi olması için mümkün olduğunca net, dik ve yeterli çözünürlükte görüntüler kullanın; birimleri (örneğin milimetre) ve kritik ölçüleri belirtin. Ölçek referansı yoksa sonuç yalnızca görüntünün oranına göre çizilebilir; gerçek ölçüler garanti edilemez.

### Çizimi inceleme

Çizim kalitesini ve katman standartlarını denetler, sorunları önem derecesine göre listeler; siz istemedikçe yalnızca açık ve güvenli sorunları düzeltir.

<AiPromptCard
  title="Çizim kalitesi incelemesi"
  prompt="Açık çizimi çizim kalitesi açısından incele: tutarsız metin yükseklikleri, geometriyle uyuşmayabilecek ölçüler, çakışan notlar, 0 katmanında olması gereken nesneler, eksik görünümler. Bulguları önem sırasıyla listele; aksi istenmedikçe yalnızca net ve güvenli sorunları düzelt."
/>

<AiPromptCard
  title="Katman adlandırma kontrolü"
  prompt="Katman adlarını, renkleri ve kullanımı yaygın CAD kurallarına göre incele. Daha net bir adlandırma öner; önerilen değişiklikleri özetledikten sonra isteğe bağlı olarak yeniden adlandır/renkleri güncelle."
/>

### Önerilen görevler

Başlık çubuğundaki önerilen görevler düğmesine tıklamak yaygın görevlerin listesini açar; görevler bilgi çıkarma, istatistik, düzenleme, oluşturma ve inceleme olarak gruplanmıştır. Yukarıdaki örnekler bu yerleşik görevlerden gelir. Bir göreve tıklamak tam istemi giriş kutusuna doldurur; önce değiştirip sonra gönderebilirsiniz. Görüntüyle ilgili görevler "Oluşturma" grubunda yer alır. Bu görevler, CAD Ajanının neler yapabildiğini hızlıca anlamak için uygundur.

## Ajan modu

Giriş kutusunun sol alt köşesinde iki mod arasında geçiş yapılabilir. Mod geçerli tarayıcıda saklanır.

| Mod                      | Özellikler                                                                                                                                                                                                                              |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Basit mod                | Varsayılan. Daha hızlıdır; öz kontrol için öncelikle ölçüm API'sini kullanır, isteğe bağlı ekran görüntüsü denetimi yapabilir; otomatik görsel doğrulama yapmaz.                                                                        |
| Yüksek akıl yürütme modu | Karmaşık görevler için uygundur. Her çizim turundan sonra ekran görüntüsünü görsel modelle isteğe veya referans görüntüye göre karşılaştırır; geçmezse en fazla 5 tur boyunca düzeltmeye devam eder. Görüntü destekli model gerektirir. |

Yüksek akıl yürütme modu çizim doğrulama mesajları gösterir: doğrulamanın geçtiğini, bulunan sorunları, doğrulamanın atlandığını veya doğrulama hatasını. Daha yavaştır ve daha fazla token tüketir; basit ve açık görevler için Basit mod yeterlidir.

## Referans görseller ve görsel model

- Ataç düğmesi yalnızca geçerli model görüntü girişini desteklediğinde kullanılabilir. Model görüntü desteklemiyorsa eklenen görseller temizlenir.
- Bir seferde birden fazla görsel eklenebilir; göndermeden önce her biri tek tek kaldırılabilir.
- Yalnızca görsel gönderip metin girmezseniz, CAD Ajanından görsele göre çizim yapmasını isteyen varsayılan bir istem otomatik olarak kullanılır.
- Görseller ve çizim ekran görüntüleri bağlamı tüketir; karmaşık görseller bağlamı daha hızlı bitirir.

## Bağlam kullanımı

Giriş kutusunun altındaki halka, geçerli sohbetin bağlam kullanım tahminini gösterir. Halkaya tıklayarak kullanılan yüzdeyi, token sayısını ve sistem istemi, araç tanımları, görseller ile konuşmanın ayrı ayrı tüketimini görüntüleyebilirsiniz.

Bu değer model bağlam penceresine göre yerel olarak tahmin edilir; sağlayıcının kesin üst sınırı değildir. Kullanım üst sınıra yaklaştığında **Yeni sohbet**'e tıklayarak yeniden başlamanız önerilir; aksi halde daha eski mesajlar kesilebilir.

## Mesajlar ve araç çağrıları

- CAD Ajanı her turda bir veya birden fazla CAD aracı çağırabilir. Mesajda araç çağrısı özeti ve başarısız sayısı gösterilir; sorun gidermek için araç çağrısının girdisi ve çıktısı kopyalanabilir.
- Ajanın yanıtını kopyalayabilir veya daha önce gönderdiğiniz mesajı düzenleyip yeniden gönderebilirsiniz.
- İşlem sırasında durdurma düğmesine tıklayarak geçerli isteği kesebilirsiniz.
- **Yeni sohbet**, geçerli sohbeti ve bağlamı temizler ancak tamamlanmış çizim değişikliklerini geri almaz. Geri almak için `Ctrl+Z` kullanın.

## Kullanım önerileri

- Birimleri, ölçüleri, sayıları ve hedef katmanı açıkça belirtin; ölçü eksikse orantılı çıkarım yapılabileceğini söyleyin.
- Karmaşık çizimleri adım adım işleyin: önce ana gövdeyi çizin, sonra ayrıntıları ekleyin veya Yüksek akıl yürütme moduna geçin.
- CAD Ajanının ürettiği içerik yanlış olabilir; uygulamadan önce kritik ölçüleri ve katmanları kontrol edin.
- Önemli çizimleri değiştirmeden önce kaydedin veya yedekleyin.

## Sık sorulan sorular

| Belirti                                                | Neden ve çözüm                                                                                                                                                     |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Önce API anahtarı yapılandırma uyarısı                 | Geçerli modelin kullanılabilir anahtarı yoktur; [Yapay Zekâ Modeli Ayarları](./model-settings) sayfasını açıp anahtarı girip kaydedin.                             |
| Ataç düğmesi kullanılamıyor                            | Geçerli model görüntü girişini desteklemiyordur; görüntü destekli bir modele geçin.                                                                                |
| Yüksek akıl yürütme modu kullanılamıyor                | Geçerli model görüntü girişini desteklemiyordur veya bir görsel model yapılandırılmamıştır.                                                                        |
| Çizimin salt okunur modda olduğu uyarısı               | Değiştirme ve çizim için okuma-yazma modu gerekir; sorgu istekleri etkilenmez.                                                                                     |
| İstek hatası                                           | Hata kartı nedeni gösterir. API adresini, anahtarı, ağı ve sağlayıcı durumunu kontrol edip yeniden gönderin.                                                       |
| Sonuç yanlış                                           | Ölçüleri, birimleri ve katman gereksinimlerini ekleyin veya daha güçlü bir modele ya da Yüksek akıl yürütme moduna geçin ve araç çağrısı sonuçlarını kontrol edin. |
| Sohbet giderek yavaşlıyor veya bağlam yetersiz uyarısı | **Yeni sohbet**'e tıklayarak yeni bir oturum başlatın.                                                                                                             |

## Veri ve gizlilik

CAD Ajanının istekleri tarayıcıdan doğrudan model ayarlarında yapılandırdığınız sağlayıcıya gönderilir. Sohbet içeriği, teknik resim bilgileri ve eklenen görseller isteğin bir parçası olarak bu sağlayıcıya iletilir; API anahtarı yerel tarayıcıda saklanır ve MLightCAD sunucusundan geçmez. Teknik resminizin gizlilik gereksinimlerine göre güvenilir bir sağlayıcı seçin.
