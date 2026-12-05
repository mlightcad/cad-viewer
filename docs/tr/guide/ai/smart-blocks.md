---
title: Akıllı Bloklar
---

# Akıllı Bloklar

Çizimlerdeki kapılar, kolonlar, eksen numarası daireleri ve ekipman simgeleri sık sık yinelenir, ancak çoğu zaman blok olarak değil, dağınık çizgiler, yaylar ve metinler olarak çizilir. Akıllı Bloklar bu yinelenen geometriyi yeniden bloğa dönüştürmenin iki yolunu sunar:

- **Ara ve Dönüştür**: bir örneği seçin, çizimdeki tüm aynı kopyaları bulun ve hepsini birlikte bloğa dönüştürün.
- **Algıla ve Dönüştür**: hiçbir nesne seçmeyin, tüm çizimi yinelenen geometri grupları için tarayın ve grup grup dönüştürün.

Dönüştürmeden sonra bir simgenin tek bir blok tanımı olur; döndürülmüş, aynalanmış veya ölçeklenmiş kopyaların tümü blok referansıdır. Sonraki değişiklikler için yalnızca blok tanımını düzenlemek yeterlidir; sayma, seçme ve kopyalama da kolaylaşır. Kopyalar arasında farklı olan tek satırlı metinler (oda numaraları, etiketler) blok özniteliği olur.

**PDF'den kurtarılan çizimlerde Akıllı Bloklar özellikle yararlıdır.** PDF'de blok kavramı yoktur; bu nedenle bir PDF çizimi DWG/DXF olarak kurtarıldığında özgün bloklar dağınık çizgiler, yaylar ve metinler hâlinde gelir. Bir kapıyı seçtiğinizde yalnızca bir çizgisi seçilir; kopyalama, taşıma ve düzenleme her nesne için ayrı ayrı yapılmalıdır ve nesne sayısı da belirgin biçimde artar. Bir kapı, kolon veya ekipman simgesini örnek alıp **Ara ve Dönüştür** kullandığınızda aynı bloktan ayrılmış tüm kopyaları bulup bunları bloğa geri dönüştürebilirsiniz. Çizimde hangi simgelerin olduğunu bilmiyorsanız **Algıla ve Dönüştür** tüm çizimi tarar ve her yinelenen geometri grubunu listeler. Blok referansları ve öznitelikler geri gelir, nesne sayısı gözle görülür biçimde azalır.

Akıllı Bloklar tamamen tarayıcıda hesaplanır; LLM veya bulut tanıma hizmeti kullanmaz ve çizimi dışarıya göndermez. Bir yapay zekâ modeli yapılandırılmamış olsa bile çalışır.

## Komutları açma

- Şeritteki **AI** sekmesinin **Akıllı Bloklar** grubunda **Ara ve Dönüştür** veya **Algıla ve Dönüştür**'e tıklayın.
- **Ekle** sekmesinin **Blok** grubunda aynı iki düğme bulunur.
- Komut satırına `bsearch` veya `bdetect` yazın.

Her iki komut da araç paletinde ilgili sekmeyi (**Arama** veya **Algılama**) açar; bu sekmeler Katmanlar ve Özellikler gibi panellerle yan yana görüntülenebilir. Şerit ve komut satırı yalnızca okuma-yazma modunda kullanılabilir.

## Ara ve Dönüştür

Bir simgenin nasıl göründüğünü biliyorsanız ve tüm kopyalarını tek seferde blokla değiştirmek istiyorsanız kullanın.

### 1. Bir örnek seçin

Bir kopyanın **tüm geometrisini ve metinlerini** seçin; bir kapı için kasası, kanadı ve numarası. Simgenin tamamını bir pencere seçimiyle seçmek, hiçbir parçanın atlanmaması açısından en güvenlisidir.

- Komut çalıştırılmadan önce nesneler seçiliyse bu seçim kullanılır.
- Hiçbir şey seçili değilse komut satırı nesne seçmenizi ister.
- Kilitli katmanlardaki nesneler seçilmez.
- Eşleştirilemeyen nesneler (ölçülendirme, görüntü, tablo, kılavuz çizgi) yok sayılır ve komut satırı kaç tanesinin atlandığını bildirir.

### 2. Sonuçları inceleyin

Komut otomatik olarak arar ve **Arama** sekmesini açar:

| Alan              | Açıklama                                                                                                      |
| ----------------- | ------------------------------------------------------------------------------------------------------------- |
| Üst önizleme      | Örneğin küçük resmi, seçili nesne sayısı ve bulunan örnek sayısı; örneğin “47 örnek bulundu, 47 tanesi dahil” |
| Arama seçenekleri | Katlanabilir filtreler, aşağıdaki tabloya bakın                                                               |
| Örnek listesi     | Her kopya için bir satır; örnek numarası, döndürme/aynalama/ölçek durumu ve o kopyanın metni gösterilir       |
| Alt kısım         | **Bloğa dönüştür…** ve **İptal**                                                                              |

Örnekler soldan sağa, sonra aşağıdan yukarıya sıralanır. “Başka örnek bulunamadı” görünüyorsa arama seçeneklerini gevşetin veya yalnızca seçimi dönüştürün.

### 3. Arama seçeneklerini ayarlayın

| Seçenek        | Varsayılan | Açıklama                                                                                                                  |
| -------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------- |
| Döndürülmüş    | Açık       | Herhangi bir açıyla döndürülmüş kopyalar aynı nesne sayılır                                                               |
| Aynalanmış     | Açık       | Ters çevrilmiş kopyalar da aynı nesne sayılır; örneğin diğer yana açılan bir kapı                                         |
| Ölçeklenmiş    | Kapalı     | Oran korunarak büyütülmüş veya küçültülmüş kopyalar da aynı nesne sayılır                                                 |
| Aynı katman    | Açık       | Bir kopyadaki her şekil, örnekteki karşılık gelen şekille aynı katmanda olmalıdır                                         |
| Mevcut bloklar | Kapalı     | Çizimdeki aynı mevcut blokların referanslarını da örnek olarak listeler                                                   |
| Metin farkları | Açık       | Kopyalar arasında tek satırlı metin farklı olabilir ve dönüşümde öznitelik olur; kapatılırsa metin birebir aynı olmalıdır |

**Metin farkları** yalnızca seçim tek satırlı metin içeriyorsa görünür.

Her seçenek değişikliği aramayı yeniden çalıştırır ve tüm örnekleri yeniden “dahil” durumuna getirir.

### 4. Dönüştürülecek örnekleri seçin

- Bir örneği dahil etmek veya hariç tutmak için satırdaki onay kutusunu işaretleyin ya da temizleyin.
- Bir satıra tıklayarak o örneğe yakınlaştırın; listenin üstündeki oklarla örnekler arasında geçiş yapın.
- Çizimde bir kopyaya tıklayarak da onu dahil edebilir veya hariç tutabilirsiniz.
- **Tümünü dahil et** tüm örnekleri bir seferde seçer.

Hariç tutulan kopyalar değişmeden kalır ve dönüştürülmez.

### 5. Bloğa dönüştürün

**Bloğa dönüştür…** seçeneğine tıklayın:

| Alan                    | Açıklama                                                                                                                                                                                                                                                                                          |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hedef                   | **Yeni blok** veya **Mevcut blok**                                                                                                                                                                                                                                                                |
| Yeni blok               | Bir blok adı girin                                                                                                                                                                                                                                                                                |
| Mevcut blok             | Var olan bir bloğu seçin. Örnekle aynı geometriye sahip bloklar “(aynı geometri)” olarak işaretlenir; döndürme ve ölçek otomatik eşleştirilir. Diğer bloklar için döndürme açısı ve ölçek gerekir                                                                                                 |
| Ekleme noktası          | Bloğun başlangıç noktası; varsayılan olarak seçili geometrinin merkezidir. X/Y girin, çizimde bir nokta belirtmek için **Seç**'e tıklayın veya varsayılana dönmek için **Merkez**'e tıklayın. Aynı geometriye sahip mevcut blok seçildiğinde yerleşim otomatik eşleştiği için bu alan gösterilmez |
| Öznitelikler            | Kopyaların metni farklı olduğunda listelenir. Değişen her metin için öznitelik **Etiket** ve **İstem** değerlerini belirleyin; solda o metnin bir örneği görünür                                                                                                                                  |
| Dönüştürülecek nesneler | **Seçili nesneler ve bulunan N örnek** veya **Yalnızca seçili nesneler**                                                                                                                                                                                                                          |

Onayladığınızda seçili nesneler ve dahil edilen tüm örnekler yeni bloğun (veya mevcut bloğun) referanslarıyla değiştirilir. Her öznitelik, o kopyanın kendi metin içeriğini ve konumunu kullanır; böylece numaralar eski yerlerinde kalır. Tüm kopyalarda aynı olan metinler blok tanımında normal metin olarak kalır ve öznitelik olmaz.

## Algıla ve Dönüştür

Çizimde hangi tekrarların olduğunu bilmiyorsanız ve önce tüm çizimi taramak istiyorsanız kullanın. Algılama için nesne seçmeniz gerekmez.

### 1. Algılama seçeneklerini ayarlayın

**Algılama** sekmesini açın, seçenekleri ayarlayın ve **Algıla**'ya tıklayın.

| Seçenek        | Varsayılan | Açıklama                                                                                                                            |
| -------------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Döndürülmüş    | Açık       | Herhangi bir açıyla döndürülmüş kopyalar aynı nesne sayılır                                                                         |
| Aynalanmış     | Açık       | Ters çevrilmiş kopyalar da aynı nesne sayılır                                                                                       |
| Ölçeklenmiş    | Kapalı     | Oran korunarak büyütülmüş veya küçültülmüş kopyalar da aynı nesne sayılır                                                           |
| Aynı katman    | Açık       | Bir kopyadaki her şekil, karşılık gelen şekille aynı katmanda olmalıdır                                                             |
| Metin farkları | Açık       | Kopyalar arasında tek satırlı metin farklı olabilir ve dönüşümde öznitelik olur                                                     |
| En az örnek    | 2          | Bir grup, özgün nesne dahil en az bu kadar kopya bulunduğunda listelenir. Yükseltirseniz yalnızca daha sık yinelenen nesneler kalır |
| En az tasarruf | 10         | Bir grup, dönüşüm en az bu kadar nesne kaldıracaksa tutulur. Tasarruf = örnek sayısı × (örnek başına nesne sayısı − 1)              |
| En fazla nesne | 64         | Bir kopyanın içerebileceği en fazla nesne sayısı; algılama bu boyuta ulaşınca büyümeyi durdurur                                     |

Her seçeneğin yanındaki **(i)** simgesi ayrıntılı açıklama verir. **En az tasarruf** değerini 0 yaparsanız tüm tekrarlar listelenir; **En fazla nesne** değerini düşürürseniz büyük ve karmaşık tekrarları atlarsınız.

### 2. Algılamayı çalıştırın

**Algıla**'ya tıkladıktan sonra panel “Çizimde yinelenen nesneler aranıyor…” ve şu ana kadar bulunan grup sayısını gösterir. Süre çizimin boyutuna bağlıdır ve büyük çizimlerde beklemeniz gerekebilir. İstediğiniz zaman **Durdur**'a tıklayabilirsiniz; durdurmak bu çalışmanın sonuçlarını atmak anlamına gelir, bu yüzden seçenekleri ayarlayıp yeniden algılayın.

Algılama bittiğinde gruplar tasarrufa göre, en büyükten küçüğe sıralanır.

### 3. Grupları inceleyin

Her grup şunları gösterir:

- Bir küçük resim ve düzenlenebilir **Blok adı** (varsayılan `Block1`, `Block2`…).
- Örnek sayısı ve örnek başına nesne sayısı; örneğin “49 örnek × 24 nesne”.
- Grubun kullandığı katmanlar.
- Örnekler arasında tek satırlı metin farklıysa ve öznitelik olacaksa bir **Öznitelikler** etiketi.

Bir satıra tıklamak grubun tüm örneklerini vurgular ve temsilci örneğe yakınlaştırır; çizimde bir nesneye tıklamak da grubunu seçer. **Tümünü seç** tüm grupları işaretler.

### 4. Bir grubu inceleyin

Satırın sağındaki göz düğmesine (**Bu grubu incele ve dönüştür…**) tıklamak **Arama** sekmesini açar ve grubu tam arama ve dönüştürme akışıyla incelemenizi sağlar:

- Diğer gruplara ait nesneler başlangıçta hariç tutulur, böylece bu grup dönüştürülürken diğerleri bozulmaz.
- Arama seçeneklerini değiştirebilir, örnekleri tek tek dahil veya hariç tutabilir ve her örneğin metnini görebilirsiniz.
- Dönüştürmeden algılama listesine dönmek için **İptal**'e tıklayın.
- Grubu dönüştürmek için **Bloğa dönüştür…** seçeneğine tıklayın; grup ardından listeden kaldırılır.

### 5. Toplu dönüştürün

Onayladığınız grupları doğrudan listede dönüştürebilirsiniz:

1. Gerekirse her satırdaki blok adını düzenleyin. Ad boş olamaz, bu çalışma içinde yinelenemez ve başka bir blok tarafından kullanılamaz. Geçersiz bir ad satırda hata gösterir.
2. Dönüştürülecek grupları işaretleyin.
3. **Seçilenleri dönüştür (N)** seçeneğine tıklayın.

Her grup kendi yeni bloğu olur ve komut satırı kaç grubun kaç blok referansına dönüştürüldüğünü bildirir. Dönüştürülen gruplar listeden kaybolur; diğer gruplar artık geçerli değilse liste otomatik olarak güncellenir.

## Dönüşüm sonuçları

- Dönüştürülen her simge yeni bir blok tanımı olur ve dağınık geometrisi bir veya daha fazla blok referansıyla değiştirilir.
- Örnekler arasında farklı olan tek satırlı metinler blok özniteliği olur; değer ve konum özgün metinle aynı kalır.
- Tüm örneklerde aynı olan metinler blok içinde normal metin olarak kalır.
- Ara ve Dönüştür, sonucu mevcut bir blok tanımına da dönüştürebilir.
- Tüm dönüşüm — bir toplu çalışmanın tüm grupları dahil — tek bir geri alma adımıdır; geri almak için `Ctrl+Z` tuşlarına bir kez basın.

## İki komut arasındaki farklar

|                        | Ara ve Dönüştür                                                     | Algıla ve Dönüştür                                                        |
| ---------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Başlangıç              | Önce bir örnek seçilir                                              | Nesne seçimi gerekmez                                                     |
| Kapsam                 | Örnekle aynı kopyalar; isteğe bağlı olarak mevcut blok referansları | Tüm çizimdeki her yinelenen geometri grubu                                |
| Eşleştirme             | Kesin geometrik eşleştirme                                          | Yinelenen grupları otomatik bulur, sonra her birini kesin olarak doğrular |
| Uygun olduğu durum     | Bilinen bir simgeyi toplu değiştirmek                               | Neyin yinelendiğini bilmeden önce tüm çizimi taramak                      |
| Sonuç                  | Bir blok                                                            | Birden çok grup, her grup için bir blok                                   |
| Ayarlanabilir koşullar | Arama seçenekleri                                                   | Arama seçenekleri ve üç eşik                                              |
| Grup bazında inceleme  | Arama zaten geçerli grubu hedefler                                  | Göz düğmesiyle arama ve dönüştürme akışına girin                          |

## Desteklenen nesneler

Akıllı Bloklar; çizgileri, yayları, daireleri, 2B çoklu çizgileri, 3B çoklu çizgileri, elipsleri, spline'ları, taramaları, katı/iz nesnelerini, noktaları, tek satırlı metinleri, çok satırlı metinleri ve blok referanslarını eşleştirebilir.

Ölçülendirme, görüntü, tablo, kılavuz çizgi ve benzeri nesneler eşleştirilemez:

- Ara ve Dönüştür bunları seçim içinde yok sayar ve komut satırında bildirir.
- Algıla ve Dönüştür bunları yinelenen bir gruba hiçbir zaman dahil etmez.

Çok satırlı metin diğer kopyalarla birebir aynı olmalıdır ve öznitelik olmaz. Yalnızca tek satırlı metin öznitelik olabilir.

## İpuçları

- **Basit ve sık yinelenen bir simgeyle başlayın**; toplu işlemden önce bir grubun sonucunu doğrulayın.
- **Simgeleri tüm parçalarıyla seçin veya algılayın**; metinleri ve küçük parçaları atlarsanız eşleşmeler eksik kalabilir.
- **PDF'den alınan çizimlerde “Aynı katman” seçeneğini kapatın**: içe aktarma genellikle katmanları renge göre atar ve bir simge birkaç katmana dağılır.
- **Kopyaların boyutu farklıysa “Ölçeklenmiş” seçeneğini açın**; aynalanmış veya döndürülmüş kopya yoksa aramayı daraltmak için “Aynalanmış” veya “Döndürülmüş” seçeneğini kapatın.
- **Numara farklarını korumak için “Metin farkları”nı kullanın**: oda numaraları, eksen etiketleri gibi metinler öznitelik olur; kapatırsanız yalnızca metni tamamen aynı olan kopyalar aynı simge sayılır.
- **Büyük çizimlerde eşikleri ayarlayın**: algılama sonuç bulamazsa **En az örnek** ve **En az tasarruf** değerlerini düşürün veya **En fazla nesne** değerini yükseltin.
- Dönüştürmeden önce önemli çizimleri kaydedin veya yedekleyin; dönüştürmeden sonra blok adlarını, öznitelik değerlerini ve dahil edilen/hariç tutulan örnekleri kontrol edin.

## Sorun giderme

| Belirti                                            | Neden ve çözüm                                                                                                                                                              |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ara ve Dönüştür “Başka örnek bulunamadı” diyor     | Kopyalar farklı veya seçenekler çok katı. **Ölçeklenmiş** seçeneğini açmayı, **Aynı katman** seçeneğini kapatmayı veya metnin farklı olup olmadığını kontrol etmeyi deneyin |
| Seçilen nesneler yok sayılıyor                     | Seçim, ölçülendirme, görüntü, tablo gibi desteklenmeyen nesneler içeriyor; yalnızca eşleştirilebilir geometriyi bırakın                                                     |
| Metin öznitelik olmadı                             | Metin tüm örneklerde aynı, **Metin farkları** kapalı veya metin çok satırlı                                                                                                 |
| Bazı kopyalar bulunamadı                           | Geometri farklı, kopyalar farklı katmanlarda ama **Aynı katman** açık, boyutlar farklı ama **Ölçeklenmiş** kapalı veya örnek sayısı eşiğin altında                          |
| Algılama yinelenen grup bulamadı                   | **En az örnek** ve **En az tasarruf** değerlerini düşürün, **En fazla nesne** değerini yükseltin veya döndürme/aynalama/ölçek/katman seçeneklerini kontrol edin             |
| Algılama çok fazla veya çok az kazançlı grup buldu | Yinelenmesi az olan grupları elemek için **En az tasarruf** veya **En az örnek** değerini yükseltin                                                                         |
| Dönüşümden sonra çizim yanlış görünüyor            | Dahil edilen örnekleri, blok adlarını ve öznitelikleri kontrol edin; `Ctrl+Z` ile geri alıp yeniden dönüştürün                                                              |
| Blok adında hata görünüyor                         | Ad boş olamaz, yinelenemez, mevcut bir blokla aynı olamaz ve AutoCAD'in kabul etmediği karakterleri içeremez                                                                |
| Yalnızca bir kopya dönüştürülmek isteniyor         | Ara ve Dönüştür'de **Dönüştürülecek nesneler** altında **Yalnızca seçili nesneler** seçeneğini seçin; her iki komutta da diğer örnekleri listede hariç tutabilirsiniz       |
