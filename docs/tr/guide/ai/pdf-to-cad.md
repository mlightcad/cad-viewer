---
title: PDF to CAD
---

# PDF to CAD

## Genel bakış

PDF çizimleri yalnızca basılan içeriği saklar: eğriler Bézier yollarıdır, metin çoğu zaman çizgi vuruşlarından oluşur, ölçüler ve bloklar ise dağınık çizgilerdir. Şeritteki **AI** sekmesinin **PDF** paneli böyle bir çizimi yeniden düzenlenebilir CAD nesnelerine dönüştürür. Açık ve kesin durumlar içe aktarma sırasında otomatik olarak dönüştürülür; diğerlerinde bir örnek seçer veya bulunanları onaylarsınız.

| Düğme             | Komut                      | Ne yapar                                                                                                     |
| ----------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------ |
| PDF İçe Aktar     | `pdfimport` / `-pdfimport` | Bir PDF sayfasını içe aktarır; eğrileri, blokları, çizgi kalınlıklarını ve çizgi tiplerini yeniden oluşturur |
| Ölçeği Kalibre Et | `pdfscale`                 | Bilinen tek bir mesafeden içe aktarımı gerçek boyuta ölçekler                                                |
| Metni Kurtar      | `pdftext`                  | Patlatılmış metin çizgilerini yeniden metne dönüştürür                                                       |
| Ölçüleri Kurtar   | `pdfdim`                   | Patlatılmış ölçüleri yeniden ölçü nesnelerine dönüştürür                                                     |
| Taramaları Kurtar | `pdfhatch`                 | Kısa çizgilere ayrılmış taramayı deseniyle birlikte yeniden taramaya dönüştürür                              |

Bu komutlar **Yazma** modu gerektirir. İçe aktarma yalnızca PDF'de gerçekten bulunan bilgileri kurtarabilir; bu nedenle dönüştürmeden sonra metinleri, ölçüleri, taramaları ve yinelenen simgeleri özgün PDF ile karşılaştırarak kontrol edin.

## Önerilen iş akışı

Çizimin tamamından tek tek alanlara doğru ilerleyin, nesneleri oluşturmadan önce stilleri ayarlayın ve karmaşık öğelerden önce basit öğeleri kurtarın. Ölçek, daha sonra kurtarılan metinlerin, taramaların ve ölçülerin gerçek boyutlarını etkiler. Önce stilleri ayarlamak, tanıma önizlemelerine ve son nesnelere doğru görünümü verir. Blokları en son kurtarmak, tanınmamış metin çizgilerinin ve tarama çizgilerinin bir simgenin parçası sanılmasını önler.

```mermaid
flowchart LR
  A["1. PDF'yi içe aktar<br/>pdfimport"] --> B["2. Ölçeği kalibre et<br/>pdfscale"]
  B --> C["3. Basit öğeleri kurtar<br/>Metin stili → pdftext<br/>pdfhatch"]
  C --> D["4. Karmaşık öğeleri kurtar<br/>Ölçü stili → pdfdim"]
  D --> E["5. Blokları kurtar<br/>BSEARCH / BDETECT"]
  E --> F["6. Kontrol et ve kaydet<br/>DWG / DXF"]
```

1. **PDF'yi içe aktarın**: `pdfimport` komutunu tercihen **Çizimi kurtar** modunda çalıştırın. İçe aktarmadan sonra eğrileri, çizgi tiplerini, resimleri ve otomatik kurtarılan taramalarla PDF form bloklarını kontrol edin.
2. **Ölçeği kalibre edin**: `pdfscale` komutunu çalıştırın, sayfadan içe aktarılan nesneleri seçin ve bilinen bir mesafeden gerçek boyutlarını ayarlayın. Ölçüm hatasını azaltmak için görece uzun ve açıkça ölçülendirilmiş bir mesafe kullanın; ölçeği yalnızca çizim başlığından veya ölçek notundan tahmin etmeyin.
3. **Basit öğeleri kurtarın**: önce metni, ardından desenli taramaları kurtarın. `pdftext` komutunu çalıştırdıktan sonra tanıma panelinde **önce metin stillerini seçin veya oluşturun**. Yazı tiplerini, büyük yazı tiplerini, yükseklik ölçeğini ve genişlik faktörünü kontrol edin, metni düzeltin ve sonucu uygulayın. Ardından hâlâ dağınık kısa çizgilerden oluşan desenli taramaları `pdfhatch` ile kurtarın. Çizgiler, eğriler, düz taramalar ve resimler normalde içe aktarma sırasında işlenir ve yeniden kurtarılmaları gerekmez.
4. **Karmaşık öğeleri kurtarın**: doğrusal, yarıçap, çap ve açısal ölçüleri kurtarmak için `pdfdim` komutunu çalıştırın. Tanıma panelinde **önce ölçü stilini seçin veya oluşturun**; okları, ölçü çizgilerini, metin yüksekliğini ve ölçüm ölçeğini kontrol edin, ardından değerleri doğrulayıp sonucu uygulayın. `pdfdim` henüz dönüştürülmemiş bazı sayısal çizgileri tanıyabilse de, önce metni kurtarmak genellikle kontrol ve düzenlemeyi daha tutarlı hâle getirir.
5. **Blokları kurtarın**: hâlâ dağınık geometri olan yinelenen simgeler için Akıllı Bloklar'ı kullanın. Elinizde eksiksiz bir örnek varsa **Ara ve Dönüştür** (`BSEARCH`), hangi simgelerin yinelendiğini bilmiyorsanız **Algıla ve Dönüştür** (`BDETECT`) kullanın. PDF içe aktarma katmanları normalde renge göre atadığından arama yaparken **Aynı katman** seçeneğini kapatın.
6. **Kontrol edin ve kaydedin**: genel görünümü ve kilit alanları özgün PDF ile karşılaştırın; bilinen mesafeleri, metin içeriğini, ölçü değerlerini, tarama sınırlarını, blok referanslarını ve öznitelikleri örneklem yoluyla kontrol edin, ardından DWG veya DXF olarak kaydedin.

## İçe aktarma (`pdfimport`)

1. PDF dosyasını seçin. **PDF İçe Aktar** iletişim kutusu açılır.
2. **İçe aktarılacak sayfa** bölümünde sayfayı seçin (yalnızca çok sayfalı dosyalar). Önizleme sayfayı gösterir; yanındaki küçük resim düğmesi tüm sayfaları listeler. **Gözat...** başka bir dosya seçer.
3. **Konum** bölümüne ekleme noktasının X/Y değerlerini girin (varsayılan başlangıç noktası) ya da Tamam'dan sonra çizimde seçmek için **Ekleme noktasını ekranda belirt** kutusunu işaretleyin. **Ölçek**, içe aktarırken uygulanan tek tip çarpandır.
4. **İçe aktarma modu** bölümünde sayfanın nasıl içe aktarılacağını seçin:
   - **Çizimi kurtar** (varsayılan): aşağıda anlatıldığı gibi özgün çizimi yeniden oluşturmaya çalışır.
   - **PDF görünümünü koru**: PDF'i göründüğü gibi korur. Her yol bir çizgi veya çoklu çizgi (eğriler parçalanır), her metin parçası ayrı bir metin olur; birleştirme, yineleme temizliği veya blok oluşturma yapılmaz. Kurtarma sayfanın görünümünü değiştirdiğinde kullanın.
5. **Tamam**'a tıklayın. Konum, ölçek ve mod bir sonraki `pdfimport` için hatırlanır.

`-pdfimport` iletişim kutusu olmadan içe aktarır: dosya seçildikten sonra komut satırında sayfayı (yalnızca çok sayfalı dosyalar), ardından **Ölçek**, **Mod** ve (Çizimi kurtar modunda) **Metin** seçenekleriyle ekleme noktasını sorar. Enter başlangıç noktasını kabul eder.

**Çizimi kurtar** modunda otomatik olarak yeniden oluşturulanlar:

- **Eğriler**: Bézier daireler, yaylar ve elipsler daire, yay ve elips olur. Çizgi ve yayları karıştıran dış hatlar yay parçalı çoklu çizgiler olur. Üretici tarafından zaten kısa çizgilere bölünmüş yaylar yeniden uydurulur. Serbest eğriler spline olur.
- **Bloklar**: aynı PDF formundan birkaç kez çizilen içerik tek bir blok (`PDF_FORM_n`) olur; döndürülmüş ve aynalanmış olanlar dahil her kopya bir blok referansı olur. Form olmayan, sayfaya doğrudan çizilmiş tekrarlanan simgeler dağınık geometri olarak kalır; sonra Akıllı Bloklar **Ara ve Dönüştür** (`BSEARCH`) ile bloğa çevirin — **Aynı katman**ı kapatın, çünkü PDF içe aktarma katmanları renge göre atar.
- **Stiller**: çizgi genişlikleri çizgi kalınlığına dönüşür, kesikli çizgiler `PDF_DASH_*` çizgi tipini, metin ise `PDF_<font>` metin stilini alır. Bir satırın bölünmüş metin parçaları birleştirilir.
- **Patlatılmış metin**: glif sözlüğünün (ve isteğe bağlı olarak `AcApTextRecognitionService` içinde kayıtlı konak OCR hizmetinin) okuyabildiği SHX / kontur çizgisi metni metin nesnelerine dönüşür. İçe aktarma iletişim kutusunda **Kapalı**, **Yerel glif sözlüğü** veya **OCR hizmeti** seçin; okunamayan çizgiler `pdftext` için kalır. Tanıma her zaman çizgileri satırlara kümeleştirir ve OCR için her satırı sabit metin yüksekliğinde yeniden rasterleştirir — tüm sayfa tek görüntü olarak gönderilmez.
- **Temizlik**: tamamen aynı olan yinelenen dış hatlar atılır.

Dolgulu alanlar (renkli paneller, dolgulu logolar ve metin dış hatları) dolgu renginde düz taramalar olarak, sayfadaki çizim sırasıyla içe aktarılır. Entegrasyonlar yalnızca dış hat almak için `fillHatches` seçeneğini `false` yapabilir.

Desenli taramalar (ANSI31, tuğla, çapraz tarama vb.) PDF'e binlerce kısa çizgi olarak yazılır. **Çizimi kurtar** modunda bu çizgiler tarama nesneleri olarak yeniden oluşturulur: çizgiler standart `acadiso.pat` desenleriyle ya da kullanıcı tanımlı tek veya çapraz bir desenle, çizildikleri ölçek, açı ve başlangıç noktasıyla birlikte eşleştirilir. Sınır, çizilmiş kapalı bir dış hattan, PDF kırpma yolundan veya çizgi uçlarından alınır. Tarama yalnızca çizimi sayfadaki çizgileri yeniden ürettiğinde tutulur; diğer her şey çizgi olarak kalır. Entegrasyonlar tüm çizgileri korumak için `recognizeHatches` seçeneğini `false` yapabilir.

Her iki modda da görüntüleyici metni genellikle farklı bir yazı tipiyle çizdiğinden, metin PDF'teki genişliğine göre uzatılır veya daraltılır. Resimler (fotoğraflar, logolar, QR kodları) `PDF_IMAGE_n.png` adlı raster görüntüler olarak içe aktarılır; DWG ve DXF görüntülere ayrı dosya olarak başvurduğundan pikseller yalnızca açık çizimde kalır. QR kodları gibi saydam zemin üzerindeki siyah resimler, PDF sayfasındaki gibi beyaz zemine yerleştirilir.

## Ölçek kalibrasyonu (`pdfscale`)

PDF çizimleri genellikle 1:50 veya 1:100 gibi bir ölçekte basılır.

1. Ölçeklenecek nesneleri seçin.
2. Bilinen bir mesafenin, örneğin ölçülendirilmiş bir kenarın, iki ucunu seçin.
3. Gerçek uzunluğu yazın.

Seçimde patlatılmış ölçüler varsa, metinlerinden anlaşılan ölçek sizin için doldurulur; kabul etmek için Enter'a basın.

Kalibrasyondan sonra sonucu doğrulamak için birkaç bilinen mesafeyi daha ölçün. Farklı konumlar belirgin biçimde farklı ölçekler veriyorsa kaynak PDF tekdüze olmayan biçimde ölçeklenmiş, tarama sırasında bozulmuş veya birden çok sayfadan birleştirilmiş olabilir. Tüm sayfaya tek bir ölçek uygulamak yerine devam etmeden önce referansı doğrulayın.

## Metni kurtarma (`pdftext`)

1. Metnin bulunduğu alanı seçin. Çerçeveler ve diğer büyük çizgiler yok sayılır.
2. Çizgiler metin satırlarına gruplanır ve her satırın **SHX** metin (açık çizgi vuruşları) mi yoksa **TrueType** metin (kapalı anahatlar) mi olduğu belirlenir. Yalnızca daha önce yazdığınız karakter şekillerinden oluşan satırlar hemen okunur.
3. Görüntü destekli bir AI modeli yapılandırılmışsa (`LLMSETTINGS`), diğer tüm satırlar birkaç istekte toplu olarak modele gönderilir. Tanıma başarısız olursa nedeni (örneğin geçersiz bir API anahtarı) bildirilir.
4. Palette **Metni Kurtar** paneli açılır ve sonuç çizimde önizlenir. Panel açıkken kaydırma ve yakınlaştırma yapabilirsiniz.
   - **Önce metin stillerini ayarlayın**: SHX metin ve TrueType metin için ayrı ayrı mevcut bir **metin stili** seçin veya yeni bir stil oluşturun ve kullandığı **yazı tipini** ile **büyük yazı tipini** kontrol edin. Özgün çizimle uyuşmuyorsa değiştirin; bir yazı tipi eksikse uyarı, yerine neyin çizildiğini bildirir; mevcut bir stilin yazı tiplerini değiştirmek o stili kullanan metinleri de değiştirecekse ayrıca uyarılırsınız. Varsayılan olarak SHX metin `PDF_SHX` stilini (`txt` + `gbcbig`) kullanır; böylece SHX metnin görünümü ve boyutu korunur.
   - **Yükseklik ölçeğini** ayarlayın; **genişlik faktörünü** özgün genişliğe sığdırın veya kendiniz belirleyin. Tüm kurtarılan metinlerin yanlış yükseklik veya yazı tipiyle sonuçlanmaması için yaygın biçimde uygulamadan önce görünümü birkaç temsili metin satırında doğrulayın.
   - Liste her satırı metniyle ve kaynağıyla (öğrenildi, OCR, düzenlendi, okunamadı) gösterir; okunamayan satırlar en üstte yer alır. Bir satıra tıklayarak onu çizimde gösterin, metnini düzeltin veya yazın ve sonraki okunamayan satıra geçmek için Enter'a basın; bir satırı yazmak, aynı karakterleri kullanan diğer satırları da doldurur. Bir satırı atlamak için onay kutusunu kaldırın veya yanlış belirlenen bir satırı SHX ile TrueType arasında değiştirin.
   - Tek bir metin olması gerekirken ayrı satırlar olarak tanınan karakterler tek bir çok satırlı metinde (MTEXT) birleştirilebilir: satırları Ctrl+tıklama veya Shift+tıklama ile seçip **MText olarak birleştir**'e tıklayın ya da aynı taban çizgisinde yan yana duran her şeyi birleştirmek için **Bitişikleri birleştir**'e tıklayın. Farklı taban çizgilerindeki satırlar, özgün satır aralığıyla MTEXT'in ayrı satırları olur. **Ayır**, birleştirilmiş metni yeniden satırlarına ayırır.
   - **Özgün çizgileri gizle** yalnızca önizlemeyi gösterir.
5. Dönüştürmek için **Uygula**'ya tıklayın. **İptal** veya paleti kapatmak hiçbir şeyi değiştirmez.

Yazdığınız her karakter şekli tarayıcıda hatırlanır, böylece aynı yazı tipini kullanan diğer çizimler de bundan yararlanır. Yapay zekâ modelinin okuduğu metin hatırlanmaz. Komutun tamamı tek adımda geri alınabilir ve dönüştürülen metinler diğer metinler gibi düzenlenebilir.

## Taramaları kurtarma (`pdfhatch`)

PDF bir desen taramasını yalnızca sınıra göre kesilmiş çok sayıda kısa çizgi olarak saklar.

1. Taralı alanı çevresindeki çizgilerle birlikte seçin. Alanın üzerinden bir kesişme penceresi yeterlidir.
2. Düzenli çizgiler önce `acadiso.pat` desenleriyle (ANSI31, ANSI36, AR-B816, ...), sonra kullanıcı tanımlı tek veya çapraz çizgilerle karşılaştırılır. Hiçbiri uymazsa aralık, kaydırma ve kesikler ölçülür ve tarama özel bir `PDF_HATCH` deseni alır.
3. Sınır, seçimdeki kapalı konturlardan veya seçili çizgi, yay ve çoklu çizgilerin çevrelediği alandan bulunur; bunlar birbirini kesse ya da sınırın dışına uzasa bile. Adalar delik olarak kalır.
4. Palette **Taramaları Kurtar** paneli açılır ve taramalar çizgilerin yerinde önizlenir. Panel açıkken kaydırma ve yakınlaştırma yapabilirsiniz.
   - Listede her taramanın deseni, ölçeği ve açısı, eşleşme puanı ve kaç nesnenin yerini alacağı gösterilir. Çizgilerini iyi yeniden çizemeyen taramalar işaretlenir. Çizimde göstermek için bir taramaya tıklayın; atlamak için onay kutusunu temizleyin.
   - Başka bir **desen** seçtiğinizde (`acadiso.pat` desenleri veya kullanıcı tanımlı tek ya da çift çizgiler) ölçeği ve açısı çizgilerden yeniden ölçülür. **Ölçeği** (veya **aralığı**) ve **açıyı** kendiniz de girebilirsiniz; **Otomatik uydur** bunları yeniden ölçer.
   - **Alan ekle**, tanımanın kaçırdığı bir alanın içinde bir nokta seçmenizi sağlar: o noktayı çevreleyen kapalı alandaki çizgilere en uygun desen uydurulur.
   - **Özgün çizgileri gizle** (varsayılan olarak açık), sonucu yerini aldığı çizgiler olmadan gösterir.
5. Dönüştürmek için **Uygula**'ya tıklayın. **İptal** veya paleti kapatmak hiçbir şeyi değiştirmez.

Bir tarama yalnızca yeniden çizildiğinde çizgilerini aynen oluşturuyorsa bulunur ve deseni değiştirdikten sonra da yalnızca taramanın tamamen yeniden çizdiği nesneler silinir. Desen ölçeği ve açısı çizim birimindedir; 1 ölçeğiyle içe aktarılan bir taramanın ölçeği küçük olur. Gerçek değerler için önce `pdfscale` çalıştırın.

## Ölçüleri kurtarma (`pdfdim`)

1. Ölçülerin bulunduğu alanı seçin. Değer metni TEXT olabilir veya hâlâ patlatılmış çizgilerden oluşabilir (`pdftext` öncesi): rakamlar ve CAD simgeleri yerleşik şablon eşleştiriciyle okunur, LLM kullanılmaz. Çizgiler okunamazsa doğrusal ölçüler ölçülen uzunluğu değer olarak kullanır.
2. Şunlar tanınır:
   - **Doğrusal ölçüler**: her açıda, içte veya dışta oklarla, mimari işaretlerle ve zincir ölçüler. Değer yerine bir simgeyle (`a`, `e mini`) etiketlenmiş ölçüler de kurtarılır: metin etiketi ölçü metni olur, hâlâ çizgi olarak çizilmiş etiket olduğu gibi kalır.
   - **Yarıçap ve çap ölçüleri**: bir daireye değen ok ve `R…` veya `Ø…` metni.
   - **Açısal ölçüler**: iki ucunda ok bulunan bir yay.
3. **Ölçüleri Kurtar** paneli palette açılır ve çizgilerin yerine ölçü önizlemesi gösterilir. Panel açıkken kaydırıp yakınlaştırabilirsiniz.
   - **Önce ölçü stilini ayarlayın**: bir ölçü stili seçin veya oluşturun; önizleme, kurtarılan ölçüleri bu stilin görünümüyle gösterir. Kurtarmadan sonra nesneleri yeniden düzenlemek zorunda kalmamak için metin yüksekliğini, okları veya mimari işaretleri, ölçü çizgilerini, uzatma çizgilerini ve ölçüm ölçeğini kontrol edin.
   - Her değeri düzenleyin ve bir ölçüyü atlamak için onay kutusunu temizleyin. Kurtarılan değerleri yalnızca geometrik uzunluklardan hesaplanan değerlere güvenmek yerine özgün PDF'deki ölçü metinleriyle karşılaştırarak kontrol edin.
   - **Özgün çizgileri gizle** (varsayılan açık) değiştirilecek çizgileri gizleyerek sonucu gösterir.
4. Dönüştürmek için **Uygula**'ya tıklayın. **İptal** veya paneli kapatmak hiçbir şeyi değiştirmez.

Ölçüler, kağıt boyutları PDF ile aynı olan `PDF_DIM` stilini (veya oluşturduğunuz adı) kullanır; varlık üzerine yazmalar, başka bir stilin DIMSCALE'i büyük olsa bile bu boyutları sabitler. Doğrusal ölçek çarpanı metinlerden okunan çizim ölçeğine eşittir; bu yüzden 1:100 bir çizim gerçek değerlerini göstermeye devam eder. Ölçümden farklı olan veya ek simgeler taşıyan metinler yazıldığı gibi kalır.

::: tip
Geometriyi gerçek boyutta istiyorsanız önce `pdfscale` komutunu çalıştırın; ardından `pdfdim` 1:1 ölçeği bulur.
:::

## Blokları kurtarma (`BSEARCH` / `BDETECT`)

PDF, özgün CAD blok tanımlarını saklamaz. İçe aktarma sırasında yalnızca aynı PDF formundan tekrar tekrar çizilen içerik otomatik olarak `PDF_FORM_n` bloğu şeklinde kurtarılabilir. Kapılar, pencereler, kolonlar, eksen numarası daireleri, ekipman simgeleri ve sayfaya doğrudan çizilen benzer içerikler dağınık geometri olarak kalır ve bunları kurtarmak için Akıllı Bloklar gerekir.

1. Önce simgenin içindeki metni ve taramaları kurtarın, ardından örnek olarak bileşen geometrisinin tamamını seçin. Yalnızca dış hattı seçmeyin; aksi hâlde etiketleri, ayrıntıları veya taramaları dışarıda bırakabilirsiniz.
2. Elinizde bir örnek varsa eşleşen tüm kopyaları bulmak için **Ara ve Dönüştür** (`BSEARCH`) kullanın. Hangi simgelerin yinelendiğini bilmiyorsanız tüm çizimi taramak için **Algıla ve Dönüştür** (`BDETECT`) kullanın.
3. PDF içe aktarma normalde katmanları renge göre atadığından bir simge birkaç katmana yayılabilir; **Aynı katman** seçeneğini kapatın. Kopyaların boyutları farklıysa **Ölçeklenmiş** seçeneğini açın; farklı oda numaraları, eksen numaraları ve benzeri metinlerin blok öznitelikleri olması için **Metin farkları** seçeneğini etkin tutun.
4. Önizlemedeki örnekleri kontrol edin, benzer görünen ancak gerçekte aynı olmayan simgeleri hariç tutun ve ardından dönüştürün. Sonrasında blok adını, ekleme noktasını, döndürmeyi, aynalamayı ve öznitelik değerlerini kontrol edin.

Arama seçenekleri, algılama eşikleri ve toplu dönüştürme hakkında ayrıntılar için [Akıllı Bloklar](smart-blocks) bölümüne bakın. Akıllı Bloklar tamamen tarayıcıda çalışır; LLM veya bulut tanıma hizmeti gerektirmez.

## Kontrol ve kaydetme

- Genel görünümü özgün PDF ile karşılaştırın; özellikle yoğun metinlere, karmaşık ölçülere, tarama sınırlarına ve yinelenen simgelere dikkat edin.
- Tutarlı bir ölçeği doğrulamak için birkaç bilinen mesafeyi yeniden ölçün. Ölçülen bir değerin özgün ölçü metni yerine yanlışlıkla kullanılmadığından emin olmak için ölçü değerlerini örneklem yoluyla kontrol edin.
- Metin ve ölçü stillerinin yazı tiplerini, yüksekliklerini, genişlik faktörlerini ve ölçüm ölçeklerini kontrol edin; gerekiyorsa tutarlı biçimde ayarlayın.
- Blok referanslarının konumlarını, döndürmelerini, aynalamalarını ve özniteliklerini kontrol edin; benzer ancak farklı simgelerin yanlışlıkla birleştirilmediğinden emin olun.
- DWG veya DXF olarak kaydedin. Çizimde içe aktarılmış raster görüntüler varsa, harici görüntü referanslarının gerektirdiği şekilde ilgili görüntü dosyalarını çizimle birlikte saklayın.
