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

Model alanında serbest 3B gezinmeyi etkinleştirmek için durum çubuğundaki **Orbit** düğmesini açın. Orbit kapalıyken de ViewCube ile standart görünümler seçilebilir; ancak ViewCube'ü sürüklemek, görünümü döndürmek ve kamerayı serbestçe döndürmek için tuvali sağ tuşla sürüklemek Orbit'in açık olmasını gerektirir. Orta tuş görünümü kaydırır, tekerlek yakınlaştırır. **Orbit** kapatıldığında geçerli XY merkezi ve yakınlaştırma korunarak XY düzlemine dönülür. Yörünge kağıt alanında kullanılamaz.

ViewCube giriş görünümü varsayılan olarak üst görünümdür; menüsünden geçerli görünümü giriş olarak ayarlayabilirsiniz.

Gezinme ayrıntı düzeyini seçmek için **Orbit** düğmesine sağ tıklayın veya yanındaki oku kullanın. **Performans** ve **Dengeli** gezinme LOD’sini açar ve sırasıyla 6 / 3 pikselden küçük nesneleri geçici olarak gizler; **Kalite** LOD’yi kapatır ve tüm ayrıntıları korur. Seçenekler → Görüntü’den kalite hazır ayarını değiştirmeden de LOD açılıp kapatılabilir. TrueType ağ glif metni sadeleştirilmez. Gezinme bittiğinde gizlenen nesneler geri yüklenir.

UCS simgesi varsayılan olarak görünür ve köşeye sabitlenir. Şeritteki **Görünüm → Koordinatlar → UCS simgesi** ile simgeyi açıp kapatın; UCS yöneticisi ve `UCSICON` komutu konumunu ve diğer özelliklerini kontrol eder.

Köşeye sabitleme, yörünge dönüşü sırasında tüm eksenleri ve etiketleri görünüm alanında tutar. Simge UCS başlangıç noktasında gösterilirken herhangi bir bölümü görünüm alanının kenarını aşacaksa sol alt köşeye taşınır.

Demonun varsayılan gezinme kalitesi `VITE_NAVIGATION_QUALITY=performance|balanced|quality` ile ayarlanabilir (Performans/Dengeli LOD’yi de varsayılan olarak açar). Kaydedilmiş kullanıcı tercihleri önceliklidir.
