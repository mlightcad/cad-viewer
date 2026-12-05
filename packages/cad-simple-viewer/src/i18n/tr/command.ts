export default {
  ACAD: {
    '-hatch': {
      description:
        'Şerit menüsü olmadan komut satırı seçenekleriyle tarama dolgular oluşturur'
    },
    '-layer': {
      description: 'Komut satırı seçenekleriyle katmanları yönetir'
    },
    about: {
      description: 'mlightcad hakkında bilgi gösterir'
    },
    options: {
      description: 'Program ayarlarını özelleştirir'
    },
    acadver: {
      description: 'Çizim veritabanı sürüm tanımlayıcısını saklar (salt okunur)'
    },
    annoallvisible: {
      description:
        'Geçerli açıklama ölçeğini desteklemeyen açıklamalı nesnelerin görüntülenip görüntülenmeyeceğini denetler'
    },
    angbase: {
      description: 'Geçerli KKS\'ye göre 0 açı temel yönünü ayarlar'
    },
    angdir: {
      description:
        'Pozitif açıların saat yönünde mi yoksa saat yönünün tersine mi ölçüleceğini ayarlar'
    },
    array: {
      description:
        'Nesnelerin kopyalarını dikdörtgen, kutupsal veya yol deseninde oluşturur',
      prompt: 'Nesneleri seçin'
    },
    '-array': {
      description:
        'Komut satırı seçenekleriyle dizi oluşturur (dikdörtgen, kutupsal veya yol)',
      prompt: 'Nesneleri seçin'
    },
    arrayrect: {
      description: 'Seçili nesnelerin dikdörtgen dizisini oluşturur',
      prompt: 'Nesneleri seçin'
    },
    arraypolar: {
      description:
        'Bir merkez etrafında seçili nesnelerin kutupsal dizisini oluşturur',
      prompt: 'Nesneleri seçin'
    },
    arraypath: {
      description: 'Bir yol boyunca seçili nesnelerin dizisini oluşturur',
      prompt: 'Nesneleri seçin'
    },
    arrayedit: {
      description: 'İlişkisel dizi nesnelerini ve kaynak öğelerini düzenler',
      prompt: 'Diziyi seçin'
    },
    arrayclose: {
      description:
        'Dizi kaynak nesnelerindeki değişiklikleri kaydeder veya iptal eder ve dizi düzenleme durumundan çıkar'
    },
    arrayassociativity: {
      description:
        'Yeni dizilerin varsayılan olarak ilişkisel olup olmadığını denetler (0 = hayır, 1 = evet)'
    },
    arrayeditstate: {
      description:
        'Çizimin dizi kaynak düzenleme durumunda olup olmadığını gösterir (salt okunur)'
    },
    arraytype: {
      description:
        'ARRAY varsayılan türünü ayarlar (0 = dikdörtgen, 1 = yol, 2 = kutupsal)'
    },
    arc: {
      description: 'Bir yay oluşturur'
    },
    aunits: {
      description: 'Açılar için görüntüleme biçimini ayarlar'
    },
    auprec: {
      description:
        'AUNITS ile birlikte kullanılan, açılar için görüntüleme hassasiyetini ayarlar'
    },
    bmpout: {
      description: 'BMP olarak dışa aktarır'
    },
    cannoscale: {
      description: 'Geçerli açıklama ölçeğinin adını ayarlar'
    },
    cdxf: {
      description: 'Geçerli çizimi DXF olarak dışa aktarır'
    },
    cpdf: {
      description: 'Geçerli çizimi PDF olarak dışa aktarır'
    },
    '-cpdf': {
      description:
        'Geçerli çizimi komut satırı seçenekleriyle PDF olarak dışa aktarır'
    },
    cecolor: {
      description:
        'Yeni oluşturulan nesneler için geçerli varsayılan rengi ayarlar'
    },
    celtscale: {
      description:
        'Yeni oluşturulan nesneler için çizgi tipi ölçek faktörünü denetler'
    },
    celtype: {
      description: 'Yeni oluşturulan nesneler için çizgi tipini ayarlar'
    },
    celweight: {
      description:
        'Yeni oluşturulan nesneler için varsayılan çizgi kalınlığını ayarlar'
    },
    cetransparency: {
      description: 'Yeni oluşturulan nesneler için saydamlığı ayarlar'
    },
    cachefont: {
      description:
        'Metin işleme için yerel bir yazı tipi dosyasını IndexedDB\'ye önbelleğe alır'
    },
    circle: {
      description: 'Merkez ve yarıçapa göre bir daire oluşturur'
    },
    clayer: {
      description:
        'Yeni nesneler ve düzenleme işlemleri için geçerli katmanı ayarlar'
    },
    cmleaderstyle: {
      description: 'Geçerli çoklu lider stilinin adını ayarlar'
    },
    cmlscale: {
      description: 'Bir çoklu çizginin genel genişliğini denetler'
    },
    cmlstyle: {
      description: 'Geçerli çoklu çizgi stilinin adını ayarlar'
    },
    colortheme: {
      description:
        'Kullanıcı arayüzünün renk temasını denetler (koyu veya açık)'
    },
    commandpreview: {
      description:
        'Belirli komutların olası sonucunun önizlemesinin görüntülenip görüntülenmeyeceğini denetler'
    },
    commandline: {
      description: 'Komut satırı penceresini görüntüler'
    },
    commandlinehide: {
      description: 'Komut satırı penceresini gizler'
    },
    comparehatch: {
      description:
        'Çizim karşılaştırmasına tarama nesnelerinin dahil edilip edilmeyeceğini denetler'
    },
    compareprops: {
      description:
        'Çizimler arasında fark olarak tanımlanan geometrik olmayan özellik değişikliklerini denetler'
    },
    comparercmargin: {
      description:
        'Karşılaştırma çiziminde değişiklik kümesi sınırı ile revizyon bulutu arasındaki ofseti ayarlar'
    },
    comparetext: {
      description:
        'Çizim karşılaştırmasına metin nesnelerinin dahil edilip edilmeyeceğini denetler'
    },
    comparetolerance: {
      description:
        'İki çizimi karşılaştırırken kullanılan ondalık basamak toleransını ayarlar'
    },
    copy: {
      description: 'Seçili varlıkları klonlayarak yeni konumlara kopyalar',
      prompt: 'Varlıkları seçin'
    },
    copybase: {
      description:
        'Seçili nesneleri belirtilen bir taban noktasıyla panoya kopyalar',
      prompt: 'Varlıkları seçin'
    },
    copyclip: {
      description: 'Seçili nesneleri panoya kopyalar',
      prompt: 'Varlıkları seçin'
    },
    cursorsize: {
      description: 'Artı imlecin ekran boyutuna göre yüzdesini belirler'
    },
    cutclip: {
      description: 'Seçili nesneleri panoya kopyalar ve çizimden kaldırır',
      prompt: 'Varlıkları seçin'
    },
    pasteblock: {
      description: 'Panodaki nesneleri blok olarak yapıştırır'
    },
    pasteclip: {
      description: 'Panodaki nesneleri geçerli çizime yapıştırır'
    },
    pasteorig: {
      description:
        'Panodaki nesneleri özgün çizimin koordinatlarını kullanarak yapıştırır'
    },
    csvg: {
      description: 'Geçerli çizimi SVG\'ye dönüştürür'
    },
    chtml: {
      description:
        'Geçerli çizimi bağımsız, çevrimdışı bir HTML dosyasına dışa aktarır'
    },
    '-chtml': {
      description:
        'Komut satırı seçeneklerini kullanarak geçerli çizimi HTML\'e dışa aktarır'
    },
    dimlinear: {
      description: 'Doğrusal ölçülendirmeler oluşturur'
    },
    dimaligned: {
      description: 'Hizalı doğrusal ölçülendirme oluşturur'
    },
    dimradius: {
      description: 'Daire ve yaylar için yarıçap ölçülendirmesi oluşturur'
    },
    dimdiameter: {
      description: 'Daire ve yaylar için çap ölçülendirmesi oluşturur'
    },
    dimangular: {
      description: 'Açısal ölçülendirmeler oluşturur'
    },
    dimarc: {
      description: 'Yay uzunluğu ölçüsü oluşturur'
    },
    dimordinate: {
      description: 'Ordinat ölçüsü oluşturur'
    },
    dimcontinue: {
      description: 'Sürekli ölçü oluşturur'
    },
    dimbaseline: {
      description: 'Taban çizgisi ölçüsü oluşturur'
    },
    dimstyle: {
      description: 'Geçerli ölçülendirme stilinin adını ayarlar'
    },
    dwgname: {
      description: 'Geçerli çizim dosyasının adını saklar (salt okunur)'
    },
    find: {
      description: 'Metin arama yerleştirme panelini açar'
    },
    layer: {
      description: 'Katman yöneticisi yerleştirme panelini açar veya kapatır'
    },
    layouttab: {
      description:
        'Model ve yerleşim sekmelerinin görüntülenmesini denetler'
    },
    loginname: {
      description: 'Kullanıcının oturum açma adını görüntüler (salt okunur)'
    },
    dynmode: {
      description: 'İmleçteki Dinamik Girdi ayarlarını denetler'
    },
    dynprompt: {
      description:
        'Dinamik Girdi araç ipuçlarında istemlerin görüntülenmesini denetler'
    },
    ellipse: {
      description:
        'Eksen uç noktalarına veya merkeze göre bir elips veya eliptik yay oluşturur'
    },
    erase: {
      description: 'Seçili varlıkları çizimden siler',
      prompt: 'Varlıkları seçin'
    },
    explode: {
      description: 'Bileşik bir nesneyi bileşen nesnelerine ayırır',
      prompt: 'Patlatılacak nesneleri seçin'
    },
    join: {
      description:
        'Çizgi, yay ve çoklu çizgilerin uç noktalarını birleştirerek tek bir nesne oluşturur',
      prompt: 'Birleştirilecek nesneleri seçin'
    },
    extend: {
      description: 'Nesneleri diğer nesnelerin kenarlarına kadar uzatır'
    },
    trim: {
      description: 'Nesneleri diğer nesnelerin kenarlarına kadar kırpar'
    },
    group: {
      description:
        'Grup adı verilen kaydedilmiş nesne kümeleri oluşturur ve yönetir'
    },
    groupdisplaymode: {
      description:
        'Grup seçimi açıkken ve bir grup üyesi seçildiğinde tutamaçların nasıl görüntüleneceğini denetler'
    },
    '-bsearch': {
      description:
        'Aynı geometriyi bulur ve bloklara dönüştürür (komut satırı)',
      prompt: 'Aranacak nesneleri seçin'
    },
    '-group': {
      description: 'Komut satırı seçenekleriyle grup oluşturur ve yönetir'
    },
    groupedit: {
      description:
        'Bir gruba nesne ekler/kaldırır veya grubu yeniden adlandırır'
    },
    ungroup: {
      description: 'Nesnelerin bir grupla ilişkisini kaldırır'
    },
    extmax: {
      description:
        'Model alanı çizim kapsamının sağ üst köşesini saklar (salt okunur)'
    },
    extmin: {
      description:
        'Model alanı çizim kapsamının sol alt köşesini saklar (salt okunur)'
    },
    entout: {
      description:
        'Seçili varlıklar için birleştirilmiş bir önizleme görüntüsü dışa aktarır',
      prompt: 'Varlıkları seçin'
    },
    hideobjects: {
      description: 'Seçili nesnelerin görüntülenmesini geçici olarak gizler',
      prompt: 'Nesneleri seçin'
    },
    imageattach: {
      description:
        'Geçerli çizime harici başvuru olarak bir raster görüntü ekler'
    },
    '-insert': {
      description: 'Bir blok tanımını geçerli çizime ekler (komut satırı)'
    },
    xattach: {
      description:
        'Geçerli çizime harici başvuru olarak bir DWG veya DXF çizimi ekler'
    },
    gripcolor: {
      description:
        'Seçili nesneler üzerinde görüntülenen seçilmemiş tutamaçların rengini ayarlar'
    },
    griphot: {
      description: 'Seçili (sıcak) tutamaçların rengini ayarlar'
    },
    gripobjlimit: {
      description:
        'Seçim kümesi belirtilen nesne sayısını aştığında tutamaç görüntülenmesini engeller (0 = sınır yok)'
    },
    grips: {
      description:
        'Seçili nesnelerde tutamaçların görüntülenip görüntülenmeyeceğini denetler'
    },
    gripsize: {
      description: 'Tutamaç kutularının piksel cinsinden boyutunu ayarlar'
    },
    hatch: {
      description:
        'Kapalı bir alanı veya seçili nesneleri bir tarama deseniyle doldurur'
    },
    pdfdim: {
      description:
        'Patlatılmış PDF ölçülerini ölçü nesnelerine geri dönüştürür',
      prompt: 'Ölçüleri içeren alanı seçin'
    },
    pdfhatch: {
      description:
        'PDF taramasının dağınık çizgilerini tarama nesnesine geri dönüştürür',
      prompt: 'Taralı alanı çevresindeki çizgilerle birlikte seçin'
    },
    pdftext: {
      description:
        'Patlatılmış PDF metin çizgilerini metin nesnelerine geri dönüştürür',
      prompt: 'Dönüştürülecek metin çizgilerini seçin'
    },
    pdfscale: {
      description:
        'İçe aktarılan PDF geometrisini bilinen bir mesafeye göre kalibre eder',
      prompt: 'Ölçeklenecek nesneleri seçin'
    },
    pdfimport: {
      description:
        'PDF İçe Aktar iletişim kutusuyla bir PDF dosyasından vektör geometrisini içe aktarır'
    },
    '-pdfimport': {
      description:
        'Komut satırı seçenekleriyle bir PDF dosyasından vektör geometrisini içe aktarır'
    },
    hpang: {
      description:
        'Yeni oluşturulan tarama desenleri için varsayılan açıyı radyan cinsinden ayarlar'
    },
    hpassoc: {
      description:
        'Yeni oluşturulan taramaların ilişkisel olup olmayacağını denetler'
    },
    hpbackgroundcolor: {
      description:
        'Yeni oluşturulan tarama desenleri için varsayılan arka plan rengini ayarlar'
    },
    hpcolor: {
      description: 'Yeni oluşturulan taramalar için varsayılan rengi ayarlar'
    },
    hpdouble: {
      description:
        'Kullanıcı tanımlı tarama desenlerinin ikiye katlanıp katlanmayacağını denetler'
    },
    hpislanddetection: {
      description:
        'Yeni oluşturulan tarama sınırları içindeki adaların nasıl işleneceğini denetler'
    },
    hplayer: {
      description:
        'Yeni oluşturulan taramalar ve dolgular için varsayılan katmanı ayarlar'
    },
    hpname: {
      description:
        'Bu oturumda yeni oluşturulan taramalar için varsayılan desen adını ayarlar'
    },
    hpscale: {
      description:
        'Yeni oluşturulan tarama desenleri için varsayılan ölçek faktörünü ayarlar'
    },
    hpseparate: {
      description:
        'Birden çok sınır için tek mi yoksa ayrı tarama nesneleri mi oluşturulacağını denetler'
    },
    hpquickpreview: {
      description:
        'Bir tarama alanı belirtilirken tarama önizlemesinin görüntülenip görüntülenmeyeceğini denetler'
    },
    hpquickprevtimeout: {
      description:
        'Tarama önizlemesinin iptal edilmeden önce oluşturulması için maksimum süreyi (saniye) ayarlar'
    },
    hptransparency: {
      description:
        'Yeni oluşturulan taramalar ve dolgular için varsayılan saydamlığı ayarlar'
    },
    insunits: {
      description:
        'Eklenen blokların, görüntülerin veya dış referansların otomatik ölçeklendirilmesi için çizim birimlerini belirtir'
    },
    jpgout: {
      description: 'JPEG olarak dışa aktarır'
    },
    laycur: {
      description:
        'Seçili nesnelerin katman özelliğini geçerli katman olarak değiştirir',
      prompt: 'Geçerli katmana değiştirilecek nesneleri seçin'
    },
    laydel: {
      description: 'Bir katmanı ve o katmandaki tüm nesneleri siler'
    },
    layerclose: {
      description: 'Katman Özellikleri Yöneticisi\'ni kapatır'
    },
    layerp: {
      description:
        'Katman ayarlarında yapılan son değişikliği veya değişiklik kümesini geri alır'
    },
    layfrz: {
      description: 'Seçili nesnelerin katmanını dondurur',
      prompt: 'Dondurulacak katmandaki nesneyi seçin'
    },
    layiso: {
      description: 'Seçili nesnelerin katmanlarını izole eder',
      prompt: 'İzole edilecek katmanlardaki nesneleri seçin'
    },
    laylck: {
      description: 'Seçili nesnelerin katmanını kilitler',
      prompt: 'Kilitlenecek katmandaki nesneyi seçin'
    },
    layoff: {
      description: 'Seçili nesnelerin katmanını kapatır',
      prompt: 'Kapatılacak katmandaki nesneyi seçin'
    },
    layon: {
      description: 'Çizimdeki tüm katmanları açar'
    },
    laythw: {
      description: 'Çizimdeki tüm donmuş katmanları çözer'
    },
    layulk: {
      description: 'Seçili nesnelerin katmanının kilidini açar',
      prompt: 'Kilidi açılacak katmandaki nesneyi seçin'
    },
    layuniso: {
      description:
        'LAYISO tarafından gizlenen veya kilitlenen katmanları geri yükler'
    },
    line: {
      description: 'Noktalar arasında düz çizgi parçaları çizer'
    },
    log: {
      description: 'Hata ayıklama bilgilerini konsola kaydeder'
    },
    ltscale: {
      description: 'Çizim için genel çizgi tipi ölçek faktörünü ayarlar'
    },
    lunits: {
      description: 'Koordinatlar ve mesafeler için görüntüleme biçimini ayarlar'
    },
    luprec: {
      description:
        'LUNITS ile birlikte kullanılan, doğrusal birimler için görüntüleme hassasiyetini ayarlar'
    },
    lwdisplay: {
      description:
        'Çizgi kalınlıklarının çizimde görüntülenip görüntülenmeyeceğini denetler'
    },
    clearmeasurements: {
      description: 'Geçerli yerleşimdeki tüm ölçümleri kaldırır'
    },
    measurementvis: {
      description: 'Geçerli yerleşimdeki ölçümleri gösterir veya gizler'
    },
    measurementpanel: {
      description: 'Ölçüm paletini açar'
    },
    measurementexport: {
      description: 'Ölçümleri sidecar JSON dosyasına dışa aktarır'
    },
    measurementimport: {
      description: 'Ölçümleri sidecar JSON dosyasından içe aktarır'
    },
    measurearea: {
      description:
        'Seçili nesnelerin veya noktaların alanını ve çevresini hesaplar'
    },
    measureangle: {
      description: 'İki çizgi veya üç nokta arasındaki açıyı ölçer'
    },
    measurearc: {
      description: 'Bir yay parçasının uzunluğunu ölçer'
    },
    measuredistance: {
      description: 'İki nokta arasındaki mesafeyi ve delta değerlerini ölçer'
    },
    measurecontinuous: {
      description:
        'Enter veya İptal edilene kadar ardışık noktalar seçerek zincirleme mesafeleri ölçer'
    },
    measurepoint: {
      description: 'Seçilen noktanın X/Y koordinatlarını ölçer'
    },
    measurement: {
      description:
        'Çizimin İngiliz (emperyal) birimlerini mi yoksa metrik birimleri mi kullanacağını ayarlar'
    },
    measurementcolor: {
      description: 'Ölçüm katmanları için kullanılan rengi ayarlar'
    },
    mirrtext: {
      description:
        'MIRROR komutunun yazıyı gerçekten aynalayıp aynalamayacağını denetler: 0 okunabilir bırakır, 1 yazıyı aynalar'
    },
    mirror: {
      description: 'Seçili nesnelerin aynalanmış bir kopyasını oluşturur',
      prompt: 'Nesneleri seçin'
    },
    modelbkcolor: {
      description: 'Model alanı çizim alanının arka plan rengini ayarlar'
    },
    leader: {
      description: 'Açıklamayı bir öğeye bağlayan bir kılavuz çizgisi oluşturur'
    },
    mleader: {
      description: 'Bir çoklu kılavuz çizgisi nesnesi oluşturur'
    },
    mleaderedit: {
      description:
        'Çoklu kılavuz çizgisine kılavuz çizgileri ekler veya bunlardan kılavuz çizgileri kaldırır'
    },
    mleadereditremove: {
      description: 'Çoklu kılavuz çizgisinden kılavuz çizgilerini kaldırır'
    },
    mline: {
      description:
        'Tek bir çoklu çizgi nesnesi olarak birden çok paralel çizgi oluşturur'
    },
    stretch: {
      description: 'Kesişen seçim penceresiyle nesneleri gerer',
      prompt: 'Germek için nesneleri kesişen pencererle seçin'
    },
    move: {
      description: 'Seçili varlıkları bir yer değiştirme vektörüne göre taşır',
      prompt: 'Varlıkları seçin'
    },
    objectscale: {
      description:
        'Seçili açıklamalı nesneler için desteklenen açıklama ölçeklerini ekler veya siler',
      prompt: 'Açıklamalı nesneleri seçin'
    },
    fillet: {
      description: 'Nesnelerin kenarlarını yuvarlar'
    },
    filletpolyarc: {
      description:
        'FILLET Polyline seçeneğinin çoklu çizgilerdeki yay segmentlerini yuvarlayıp yuvarlamayacağını denetler'
    },
    filletrad: {
      description: '2B nesneler için geçerli yuvarlama yarıçapını saklar'
    },
    chamfer: {
      description: 'Nesnelerin kenarlarını pahlar'
    },
    chamfera: {
      description: 'CHAMMODE 0 olduğunda birinci pah mesafesini ayarlar'
    },
    chamferb: {
      description: 'CHAMMODE 0 olduğunda ikinci pah mesafesini ayarlar'
    },
    chamferc: {
      description: 'CHAMMODE 1 olduğunda pah uzunluğunu ayarlar'
    },
    chamferd: {
      description: 'CHAMMODE 1 olduğunda pah açısını ayarlar'
    },
    chammode: {
      description:
        'CHAMFER giriş yöntemini ayarlar: 0 = iki mesafe, 1 = uzunluk ve açı'
    },
    offset: {
      description:
        'Belirtilen bir mesafede paralel eğriler, çoklu çizgiler veya daireler oluşturur'
    },
    mtext: {
      description: 'Bir çoklu metin varlığı oluşturur'
    },
    txt2mtxt: {
      description:
        'Seçili metin ve çoklu metin nesnelerini tek bir çoklu metin nesnesinde birleştirir',
      prompt: 'Metin veya çoklu metin nesnelerini seçin'
    },
    open: {
      description: 'Mevcut bir çizim dosyasını açar'
    },
    openprof: {
      description:
        'Dosya açma aşaması zamanlama profillerinin konsola kaydedilip kaydedilmeyeceğini denetler'
    },
    openperf: {
      description:
        'Son çizim açılışının zamanlamalarını Open Performance paletinde gösterir'
    },
    orthomode: {
      description: 'İmleç hareketini yatay veya dikey eksenle sınırlar'
    },
    osmode: {
      description:
        'Bit kodu değeri kullanarak çalışan Nesne Yakalama modlarını ayarlar'
    },
    pan: {
      description:
        'Görüntüleme yönünü veya büyütmeyi değiştirmeden görünümü kaydırır'
    },
    paperbkcolor: {
      description:
        'Kağıt alanı (düzen) çizim alanının arka plan rengini ayarlar'
    },
    pdmode: {
      description: 'POINT varlıklarının nasıl görüntüleneceğini denetler'
    },
    pdsize: {
      description: 'POINT varlıkları için görüntüleme boyutunu ayarlar'
    },
    pickbox: {
      description:
        'Nesneleri seçmek için kullanılan seçim kutusunun boyutunu (piksel cinsinden) ayarlar'
    },
    pickstyle: {
      description: 'Grup seçimini ve ilişkili tarama seçimini denetler'
    },
    pline: {
      description: 'Birden çok nokta belirterek bir çoklu çizgi oluşturur'
    },
    pngout: {
      description: 'PNG olarak dışa aktarır'
    },
    point: {
      description: 'Noktalar oluşturur'
    },
    polaraddang: {
      description:
        'Ek kutupsal izleme açılarını noktalı virgülle ayrılmış liste olarak saklar'
    },
    polarang: {
      description: 'Kutupsal izleme için kutupsal açı artımını ayarlar'
    },
    polarmode: {
      description: 'Kutupsal ve nesne yakalama izleme ayarlarını denetler'
    },
    projmode: {
      description: 'Kırpma veya uzatma için geçerli izdüşüm modunu ayarlar'
    },
    edgemode: {
      description:
        'Kırpma veya uzatma sırasında kesme ve sınır kenarlarının doğal geometrilerine kadar uzatılıp uzatılmayacağını denetler'
    },
    trimedges: {
      description:
        'TRIM ve EXTEND hızlı modunda tarama deseni çizgilerinin kesme kenarı olarak kullanılıp kullanılmayacağını denetler'
    },
    trimextendmode: {
      description:
        'TRIM ve EXTEND komutlarının hızlı modu mu yoksa standart modu mu kullanacağını denetler'
    },
    polygon: {
      description:
        'Merkez/yarıçapa veya bir çokgen kenarına göre düzgün bir çokgen oluşturur'
    },
    qnew: {
      description: 'Yeni bir çizim başlatır'
    },
    close: {
      description: 'Geçerli çizimi kapatır'
    },
    ray: {
      description: 'Bir noktadan başlayıp sonsuza uzanan bir ışın oluşturur'
    },
    rectang: {
      description: 'İki karşıt köşe belirterek bir dikdörtgen oluşturur'
    },
    regen: {
      description: 'Geçerli çizimi yeniden çizer'
    },
    revcloud: {
      description: 'Revizyon bulutu oluşturur veya değiştirir'
    },
    ribbon: {
      description: 'Şerit penceresini açar'
    },
    ribbonclose: {
      description: 'Şerit penceresini kapatır'
    },
    ribbonstate: {
      description:
        'Şerit paletinin açık mı kapalı mı olduğunu gösterir (salt okunur)'
    },
    markuptext: {
      description: 'Metin işareti yerleştirir'
    },
    markupline: {
      description: 'Çizgi işareti oluşturur'
    },
    markuparrow: {
      description: 'Ok işareti oluşturur'
    },
    markupcloud: {
      description: 'Revizyon bulutu işareti oluşturur'
    },
    markuprect: {
      description: 'Dikdörtgen işareti oluşturur'
    },
    markupcircle: {
      description: 'Daire işareti oluşturur'
    },
    markuphighlight: {
      description: 'Vurgu dikdörtgeni işareti oluşturur'
    },
    markupcallout: {
      description:
        'Çağrı notu oluşturur: önce lider ucunu, sonra metin kutusunu belirtin, ardından metni girin'
    },
    markupstamp: {
      description: 'Damga veya özel sembol yerleştirir'
    },
    markupvis: {
      description: 'İşaretleri gösterir veya gizler'
    },
    clearmarkups: {
      description: 'Geçerli yerleşimdeki tüm işaretleri temizler'
    },
    markupexport: {
      description: 'İşaretleri sidecar JSON dosyasına dışa aktarır'
    },
    markupimport: {
      description: 'İşaretleri sidecar JSON dosyasından içe aktarır'
    },
    markuppanel: {
      description: 'İşaret paletini açar'
    },
    rotate: {
      description: 'Seçili varlıkları bir taban noktası etrafında döndürür',
      prompt: 'Varlıkları seçin'
    },
    scale: {
      description:
        'Seçili varlıkları, ölçeklemeden sonra oranlarını koruyarak büyütür veya küçültür',
      prompt: 'Varlıkları seçin'
    },
    select: {
      description: 'Varlıkları seçer'
    },
    shortcutmenu: {
      description:
        'Çizim alanındaki kısayol menülerinin kullanılabilirliğini denetler'
    },
    shortcuttoolbar: {
      description: 'Kayan kısayol araç çubuğunu görüntüler'
    },
    shortcuttoolbarhide: {
      description: 'Kayan kısayol araç çubuğunu gizler'
    },
    statusbar: {
      description: 'Uygulama durum çubuğunun görüntülenmesini denetler'
    },
    sketch: {
      description: 'Bir dizi serbest el çizgi parçası oluşturur'
    },
    spline: {
      description:
        'Kontrol noktaları belirterek düzgün bir spline eğrisi oluşturur'
    },
    textstyle: {
      description: 'Geçerli metin stilinin adını ayarlar'
    },
    tilemode: {
      description:
        'Model sekmesinin mi yoksa kağıt alanı yerleşiminin mi etkin olduğunu denetler'
    },
    trimmode: {
      description:
        'Pah ve yuvarlama için seçilen kenarların kırpılıp kırpılmayacağını denetler'
    },
    unitmode: {
      description:
        'LUNITS Mimari veya Kesirli olduğunda koordinatların kesirli görüntülenmesini denetler'
    },
    switchbg: {
      description: 'Çizim alanı arka planını beyaz ve siyah arasında değiştirir'
    },
    readingmode: {
      description:
        'Okuma modunu açar/kapatır: daha kolay inceleme için beyaz tuval üzerinde siyah çizgiler'
    },
    unisolateobjects: {
      description:
        'HIDEOBJECTS tarafından gizlenen tüm nesneleri yeniden görüntüler'
    },
    undo: {
      description: 'Son veritabanı düzenleme işlemini geri alır',
      nothingToUndo: 'Geri alınacak işlem yok.'
    },
    redo: {
      description: 'Geri alınan son veritabanı düzenleme işlemini yineler',
      nothingToRedo: 'Yinelenecek işlem yok.'
    },
    xline: {
      description: 'Her iki yönde de sonsuza uzanan bir yapı çizgisi oluşturur'
    },
    zoom: {
      description:
        'Tüm varlıkların maksimum sınırlarını görüntülemek için yakınlaştırır'
    },
    view: {
      description:
        'Adlı görünümleri oluşturmak, geri yüklemek ve silmek için Görünüm Yöneticisi\'ni açar'
    },
    newview: {
      description:
        'Geçerli görüntüden veya bir pencereden yeni bir adlı görünüm oluşturur'
    },
    viewrestore: {
      description: 'Adlı bir görünümü adıyla geri yükler'
    },
    ucsaxisang: {
      description:
        'UCS komutunun X, Y veya Z seçenekleriyle UCS\'yi bir eksen etrafında döndürürken kullanılan varsayılan açıyı saklar'
    },
    ucsbase: {
      description:
        'Ortogonal UCS ayarlarının orijinini ve yönünü tanımlayan UCS adını saklar'
    },
    ucsfollow: {
      description:
        'Bir UCS\'den başka bir UCS\'ye geçildiğinde plan görünümü oluşturulup oluşturulmayacağını denetler'
    },
    ucsname: {
      description:
        'Geçerli görünüm penceresinin geçerli koordinat sistemi adını saklar (salt okunur)'
    },
    ucsorg: {
      description:
        'Geçerli görünüm penceresinin geçerli UCS orijinini saklar (salt okunur)'
    },
    ucsselectmode: {
      description:
        'UCS simgesinin tutamaklarla seçilip manipüle edilip edilemeyeceğini denetler'
    },
    ucsview: {
      description:
        'Geçerli UCS\'nin adlı bir görünümle birlikte kaydedilip kaydedilmeyeceğini belirler'
    },
    ucsvp: {
      description:
        'Etkin görünüm pencerelerindeki UCS\'nin kilitli kalıp kalmayacağını veya geçerli etkin görünüm penceresinin UCS\'sine uyup uymayacağını belirler'
    },
    ucsxdir: {
      description:
        'Geçerli görünüm penceresinin geçerli UCS X yönünü saklar (salt okunur)'
    },
    ucsydir: {
      description:
        'Geçerli görünüm penceresinin geçerli UCS Y yönünü saklar (salt okunur)'
    },
    worlducs: {
      description:
        'Geçerli UCS\'nin WCS ile aynı olup olmadığını gösterir (salt okunur)'
    },
    ucs: {
      description:
        'Geçerli kullanıcı koordinat sisteminin orijinini ve yönünü ayarlar'
    },
    ucsman: {
      description: 'Adlı UCS tanımlarını ve UCS simgesi ayarlarını yönetir'
    },
    ucsicon: {
      description: 'UCS simgesinin görünürlüğünü, konumunu, görünümünü ve seçilebilirliğini denetler'
    },
    shademode: {
      description:
        'Geçerli görünüm penceresindeki 3B ağların gölgelendirmesini denetler (2B/3B tel kafes veya Gouraud)'
    },
    vscurrent: {
      description:
        'Geçerli görünüm penceresinin görsel stilini ayarlar (2B tel kafes, Tel kafes veya Gerçekçi)'
    }
  },
  USER: {}
}
