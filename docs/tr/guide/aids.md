---
title: Yardımcı Görüntüleme
---

# Yardımcı Görüntüleme

Yardımcı görüntüleme, noktaları, yönleri ve nesneleri daha kesin bir şekilde konumlamanıza yardımcı olur.

## Nesne Yakalama (OSNAP)

Nesne yakalama, imleç yakalanabilir bir konuma yaklaştığında otomatik olarak o noktaya yapışır ve bir yakalama işareti gösterir.

Desteklenen yakalama modları:

| Mod | İşaret | Açıklama |
|---|---|---|
| EndPoint | Dikdörtgen | Çizgi parçası uç noktası |
| MidPoint | Üçgen | Çizgi parçası orta noktası |
| Center | Daire | Çember/yay/elips merkezi |
| Quadrant | Baklava dilimi | Çemberin dört kadran noktası |
| Nearest | Çapraz | İmlece en yakın nokta |
| Intersection | × | İki çizginin kesişim noktası |

OSNAP, durum çubuğundan hızlıca açılıp kapatılabilir; tıklayarak ayrıntılı yapılandırma paneline girip etkinleştirilecek yakalama modlarını seçebilirsiniz.

## Dik Mod (ORTHO)

Açıldığında, bir sonraki çizginin yalnızca yatay veya dikey yönde çizilmesi kısıtlanır. Eksen hizalı dikdörtgenler, eşkenar üçgenler vb. çizmek için uygundur.

- Kısayol: `F8` (destekleniyorsa)
- Durum çubuğundan anahtarı değiştir

## Kutupsal İzleme (POLAR)

Açıldığında, imleç ayarlanan açı artışı yönünde otomatik hizalanır. Varsayılan açı artışı 90°'dir; 5°, 10°, 15°, 18°, 22,5°, 30°, 45° veya 90° seçilebilir.

Kutupsal izleme ve dik mod karşılıklıdır: dik mod açıldığında kutupsal izleme otomatik kapanır, tersi de geçerlidir.

## Dinamik Girdi (DYN)

İmlecin yakınında yüzen bir giriş kutusu görüntülenir. Komut yürütülürken, komut satırını kullanmadan doğrudan giriş kutusuna değerler (mesafe, açı vb.) yazılabilir.

## Lastik Bant Önizleme

Neredeyse tüm çizim komutları, imleci hareket ettirdiğinizde "önceki nokta" ile "geçerli imleç" arasında geçici bir önizleme çizgi parçası (lastik bant) gösterir; bu, yön ve uzunluğu değerlendirmenize yardımcı olur.

## 3B görünüm ve yörünge

Model alanında serbest 3B gezinmeyi etkinleştirmek için durum çubuğundaki **Orbit** düğmesini açın. Orbit kapalıyken de ViewCube ile standart görünümler seçilebilir; ancak ViewCube'ü sürüklemek, görünümü döndürmek ve kamerayı serbestçe döndürmek Orbit'in açık olmasını gerektirir. Varsayılan olarak sağ tuşla sürüklemek döndürür, orta tuşla sürüklemek kaydırır ve tekerlek yakınlaştırır. **Orbit** kapatıldığında geçerli XY merkezi ve yakınlaştırma korunarak XY düzlemine dönülür. Yörünge kağıt alanında kullanılamaz.

ViewCube giriş görünümü varsayılan olarak üst görünümdür; menüsünden geçerli görünümü giriş olarak ayarlayabilirsiniz.

Gezinme ayrıntı düzeyini seçmek için **Orbit** düğmesine sağ tıklayın, yanındaki oku kullanın veya Seçenekler → Görüntü’ye gidin. **Performans** gezinme sırasında 6 pikselden küçük nesneleri, **Dengeli** 3 pikselden küçük nesneleri geçici olarak gizler; **Kalite** (varsayılan) tüm ayrıntıları korur. Gezinme bittiğinde gizlenen nesneler geri yüklenir.

UCS simgesi varsayılan olarak görünür ve köşeye sabitlenir. Şeritteki **Görünüm → Koordinatlar → UCS simgesi** ile simgeyi açıp kapatın; UCS yöneticisi ve `UCSICON` komutu konumunu ve diğer özelliklerini kontrol eder.

Köşeye sabitleme, yörünge dönüşü sırasında tüm eksenleri ve etiketleri görünüm alanında tutar. Simge UCS başlangıç noktasında gösterilirken herhangi bir bölümü görünüm alanının kenarını aşacaksa sol alt köşeye taşınır.

Demonun varsayılan gezinme kalitesi `VITE_NAVIGATION_QUALITY=performance|balanced|quality` ile ayarlanabilir. Kaydedilmiş kullanıcı tercihleri önceliklidir.

## Fare atamaları

**Ayarlar → Fare atamaları** öğesini düzenleyicinin durum çubuğundan, basit arayüz araç çubuğundan veya **Seçenekler** iletişim kutusundaki **Fare atamaları** sekmesinden açın. Seçim ve nokta belirleme, kaydırma, komut onayı ve yörünge hareketlerine 2B ve 3B yörünge modu için ayrı ayrı fare düğmeleri atayın.

Seçim ve başka bir eylem için ya da kaydırma ve yörünge için aynı düğme kullanılamaz. Onay, kaydırma veya yörüngeyle aynı düğmeyi paylaşabilir: tıklama onaylar, sürükleme gezinir. Sağ tıklamayla onay, `SHORTCUTMENU` sistem değişkenine uymaya devam eder. Mevcut klavye kısayolları ve dokunma denetimleri değişmez; tekerlek yakınlaştırmaya devam eder.

Kaydedilen tercihler yerel olarak saklanır ve ana bilgisayar varsayılanlarından önceliklidir. **Yerleşik varsayılanları geri yükle** özgün denetimleri geri getirir; kalıcı olması için kaydedin.
