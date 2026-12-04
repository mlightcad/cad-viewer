export default {
  mainMenu: {
    new: 'Yeni Çizim',
    open: 'Çizim Aç',
    drawingUnits: 'Çizim Birimleri',
    exportMenu: 'Dışa Aktar',
    export: 'DXF\'e Dışa Aktar',
    exportImage: 'Görüntüye Dışa Aktar',
    options: 'Seçenekler',
    about: 'Hakkında'
  },
  ribbon: {
    tab: {
      ai: 'AI',
      home: 'Ana Sayfa',
      insert: 'Ekle',
      view: 'Görünüm',
      review: 'İnceleme',
      measurement: 'Ölçüm',
      hatchContext: 'Tarama',
      mtextEditorContext: 'Metin Düzenleyici'
    },
    hatch: {
      group: {
        boundary: 'Sınırlar',
        pattern: 'Desen',
        properties: 'Özellikler',
        origin: 'Başlangıç',
        options: 'Seçenekler',
        close: 'Kapat'
      },
      command: {
        pickPoints: 'Nokta Seç',
        select: 'Seç',
        remove: 'Kaldır',
        recreate: 'Yeniden Oluştur',
        setOrigin: 'Başlangıç Noktası\nAyarla',
        storeOrigin: 'Varsayılan Başlangıç Olarak Sakla',
        close: 'Kapat'
      },
      field: {
        pattern: 'Desen',
        scale: 'Ölçek',
        angle: 'Açı',
        style: 'Ada Algılama',
        associative: 'İlişkisel',
        fillType: 'Dolgu Türü',
        fillColor: 'Renk',
        patternColor: 'Desen Rengi',
        gradient1Color: 'Geçiş Rengi 1',
        backgroundColor: 'Arka Plan Rengi',
        gradient2Color: 'Geçiş Rengi 2',
        opacity: 'Saydamlık',
        imageScale: 'Görüntü Ölçeği'
      },
      style: {
        normal: 'Normal Ada Algılama',
        outer: 'Dış Ada Algılama',
        ignore: 'Ada Algılamayı Yoksay'
      },
      fillType: {
        solid: 'Düz',
        pattern: 'Desen',
        gradient: 'Geçiş'
      },
      associative: {
        on: 'Açık',
        off: 'Kapalı'
      },
      tooltip: {
        pickPoints: 'Tarama bölgeleri oluşturmak için iç noktalar seçin.',
        select:
          'Taranacak kapalı sınır nesnelerini seçin. İç adalar otomatik algılanmaz.',
        remove:
          'Geçerli tarama sınır tanımından daha önce eklenen sınır nesnelerini veya tarama desenlerini kaldırır.',
        recreate:
          'Seçili taramanın çevresinde bir çoklu çizgi oluşturur ve isteğe bağlı olarak taramayı yeni sınırla ilişkilendirir.',
        pattern: 'Tarama deseni adını seçin.',
        scale: 'Tarama deseni ölçeğini ayarlayın.',
        angle: 'Tarama deseni açısını derece cinsinden ayarlayın.',
        style: 'Tarama oluşturma için ada algılama stilini denetler.',
        styleNormal:
          'Dış sınırdan içeri doldurur; iç adada dolguyu kapatır, adanın içindeki adada yeniden açar.',
        styleOuter:
          'Dış sınırdan içeri doldurur ancak yalnızca en dış adalara kadar gider.',
        styleIgnore:
          'İç nesneleri yoksayar ve dış sınırın içindeki tüm alanı doldurur.',
        setOrigin: 'Yeni bir tarama deseni başlangıç noktası belirtin.',
        originBL: 'Başlangıcı tarama sınırlarının sol altına ayarlar.',
        originBR: 'Başlangıcı tarama sınırlarının sağ altına ayarlar.',
        originTR: 'Başlangıcı tarama sınırlarının sağ üstüne ayarlar.',
        originTL: 'Başlangıcı tarama sınırlarının sol üstüne ayarlar.',
        originCenter: 'Başlangıcı tarama sınırlarının merkezine ayarlar.',
        originCurrent: 'Geçerli tarama başlangıcını (HPORIGIN) kullanır.',
        storeOrigin:
          'Geçerli tarama başlangıcını varsayılan HPORIGIN olarak saklar.',
        associative: 'İlişkisel tarama modunu aç/kapat.',
        fillType: 'Dolgu türünü seçin: düz, desen veya geçiş.',
        fillColor: 'Dolgu rengini seçin.',
        patternColor: 'Desen çizgi rengini seçin.',
        gradient1Color: 'İlk geçiş rengini seçin.',
        backgroundColor: 'Desen dolgusu için arka plan rengini seçin.',
        gradient2Color: 'İkinci geçiş rengini seçin.',
        opacity: 'Tarama saydamlığını ayarlayın (0-90).',
        imageScale: 'Dolgu görüntüsü ölçeğini ayarlayın.',
        close: 'Tarama oluşturmadan çıkın ve bu bağlamsal sekmeyi kapatın.'
      }
    },
    mtext: {
      group: {
        textStyle: 'Metin Stili',
        format: 'Biçim',
        paragraph: 'Paragraf',
        insert: 'Ekle',
        close: 'Kapat'
      },
      field: {
        textStyle: 'Metin Stili',
        font: 'Yazı Tipi',
        color: 'Renk',
        height: 'Yükseklik',
        obliqueAngle: 'Eğim açısı',
        tracking: 'Karakter Aralığı',
        widthFactor: 'Genişlik faktörü'
      },
      characterMap: {
        title: 'Karakter Eşlemi',
        font: 'Yazı Tipi(F):',
        charsToCopy: 'Kopyalanacak karakterler(A):',
        select: 'Seç(S)',
        copy: 'Kopyala(C)',
        noGlyphs: 'Bu yazı tipi için kullanılabilir karakter yok.',
        copyFailed: 'Panoya kopyalanamadı.'
      },
      command: {
        bold: 'Kalın',
        underline: 'Altı Çizili',
        superscript: 'Üst Simge',
        italic: 'İtalik',
        overline: 'Üstü Çizili',
        subscript: 'Alt Simge',
        strikethrough: 'Üstü Çizili (Silme)',
        stack: 'Yığın',
        toggleCase: 'Büyük/Küçük Harf',
        attachment: 'Hizalama',
        list: 'Madde İşaretleri ve Numaralandırma',
        lineSpacing: 'Satır Aralığı',
        paragraphAlignment: 'Paragraf Hizalaması',
        symbol: 'Sembol',
        close: 'Kapat'
      },
      tooltip: {
        textStyle: 'Geçerli çizimden bir metin stili seçin.',
        bold: 'Kalın biçimlendirmeyi aç/kapat.',
        underline: 'Altı çizili biçimlendirmeyi aç/kapat.',
        superscript: 'Üst simge biçimlendirmeyi aç/kapat.',
        italic: 'İtalik biçimlendirmeyi aç/kapat.',
        overline: 'Üstü çizili biçimlendirmeyi aç/kapat.',
        subscript: 'Alt simge biçimlendirmeyi aç/kapat.',
        strikethrough: 'Üstü çizili (silme) biçimlendirmeyi aç/kapat.',
        stack: 'Seçili kesir metnini yığınla veya ayır.',
        toggleCase: 'Seçili metni büyük ve küçük harf arasında değiştirin.',
        font: 'Geçerli metin yazı tipini ayarlayın.',
        color: 'Geçerli metin rengini ayarlayın.',
        height:
          'Geçerli metin yüksekliğini ayarlayın. Özel değerlere izin verilir.',
        obliqueAngle:
          'Seçili karakterler için eğim açısını derece cinsinden ayarlayın (negatif değer diğer yöne eğer).',
        tracking:
          'Seçili karakterler arasındaki boşluğu artırın veya azaltın (varsayılan 1\'dir).',
        widthFactor:
          'Seçili karakterleri yatay olarak genişletin veya sıkıştırın (varsayılan 1\'dir).',
        attachment: 'Çok satırlı metin bağlantı noktasını ayarlayın.',
        list: 'Madde işaretleri ve numaralandırma ekleyin veya yapılandırın.',
        lineSpacing: 'Satır aralığını ayarlayın.',
        paragraphAlignment: 'Paragraf yatay hizalamasını ayarlayın.',
        symbol: 'Ortak bir çizim sembolü ekleyin.',
        close: 'Metin düzenleyicisini ve bu bağlamsal sekmeyi kapatın.'
      },
      attachment: {
        TL: 'Sol Üst TL',
        TC: 'Orta Üst TC',
        TR: 'Sağ Üst TR',
        ML: 'Sol Orta ML',
        MC: 'Orta Orta MC',
        MR: 'Sağ Orta MR',
        BL: 'Sol Alt BL',
        BC: 'Orta Alt BC',
        BR: 'Sağ Alt BR'
      },
      list: {
        off: 'Kapalı',
        number: 'Numaralı',
        letter: 'Harfli',
        bullet: 'Madde İşaretli',
        start: 'Başlat',
        continue: 'Devam Et',
        auto: 'Otomatik Madde İşareti ve Numaralandırmaya İzin Ver',
        allowList: 'Madde İşaretleri ve Listelere İzin Ver'
      },
      lineSpacing: {
        more: 'Daha Fazla...',
        clear: 'Paragraf Aralığını Temizle'
      },
      paragraphAlign: {
        default: 'Varsayılan',
        left: 'Sol',
        center: 'Orta',
        right: 'Sağ',
        justified: 'İki Yana Yaslı',
        distributed: 'Dağıtılmış'
      },
      symbol: {
        degree: 'Derece  %%d',
        plusMinus: 'Artı/Eksi  %%p',
        diameter: 'Çap  %%c',
        almostEqual: 'Yaklaşık Eşit  \\U+2248',
        angle: 'Açı  \\U+2220',
        boundary: 'Sınır Çizgisi  \\U+E100',
        centerLine: 'Merkez Çizgisi  \\U+2104',
        delta: 'Delta  \\U+0394',
        electricalPhase: 'Elektrik Fazı  \\U+0278',
        flowLine: 'Akış Çizgisi  \\U+E101',
        identical: 'Özdeş  \\U+2261',
        notEqual: 'Eşit Değil  \\U+2260',
        ohm: 'Ohm  \\U+2126',
        omega: 'Omega  \\U+03A9',
        propertyLine: 'Mülkiyet Sınırı  \\U+214A',
        subscriptTwo: 'Alt Simge 2  \\U+2082',
        squared: 'Kare  \\U+00B2',
        cubed: 'Küp  \\U+00B3',
        nbsp: 'Bölünemez Boşluk Ctrl+Shift+Space',
        other: 'Diğer...'
      }
    },
    group: {
      smartBlocks: 'Akıllı Bloklar',
      draw: 'Çiz',
      dimension: 'Ölçü',
      modify: 'Düzenle',
      clipboard: 'Pano',
      layer: 'Katman',
      properties: 'Özellikler',
      groups: 'Gruplar',
      utilities: 'Yardımcı Araçlar',
      annotation: 'Açıklama',
      navigate: 'Gezinme',
      namedViews: 'Adlı Görünümler',
      coordinates: 'Koordinatlar',
      interface: 'Arayüz',
      review: 'İnceleme',
      measurement: 'Ölçüm',
      style: 'Stil',
      lengthUnits: 'Uzunluk Birimleri',
      angleUnits: 'Açı Birimleri',
      reference: 'Referans',
      block: 'Blok'
    },
    insertBlock: {
      empty: 'Kullanılabilir blok yok',
      currentDrawing: 'Geçerli Çizim',
      previewMenu: 'Blok önizleme galerisi'
    },
    property: {
      color: 'Renk',
      lineType: 'Çizgi Tipi',
      lineWeight: 'Çizgi Kalınlığı'
    },
    layerTools: {
      select: 'Katman',
      off: 'Katmanı Kapat',
      isolate: 'İzole Et',
      freeze: 'Katmanı Dondur',
      lock: 'Katmanı Kilitle',
      current: 'Geçerli Yap',
      allOn: 'Katmanı Aç',
      unisolate: 'İzolasyonu Kaldır',
      thaw: 'Katmanı Çöz',
      unlock: 'Katman Kilidini Aç',
      restore: 'Katmanı Geri Yükle'
    },
    arc: {
      threePoint: '3 Nokta',
      startCenterEnd: 'Başlangıç, Merkez, Bitiş',
      startCenterAngle: 'Başlangıç, Merkez, Açı',
      startCenterLength: 'Başlangıç, Merkez, Uzunluk',
      startEndAngle: 'Başlangıç, Bitiş, Açı',
      startEndDirection: 'Başlangıç, Bitiş, Yön',
      startEndRadius: 'Başlangıç, Bitiş, Yarıçap',
      centerStartEnd: 'Merkez, Başlangıç, Bitiş',
      centerStartAngle: 'Merkez, Başlangıç, Açı',
      centerStartLength: 'Merkez, Başlangıç, Uzunluk'
    },
    array: {
      rectangular: 'Dikdörtgen Dizi',
      polar: 'Kutupsal Dizi',
      path: 'Yol Dizisi'
    },
    circle: {
      centerRadius: 'Merkez, Yarıçap',
      centerDiameter: 'Merkez, Çap',
      twoPoint: '2 Nokta',
      threePoint: '3 Nokta',
      tanTanRadius: 'Teğet, Teğet, Yarıçap',
      tanTanTan: 'Teğet, Teğet, Teğet'
    },
    ellipse: {
      ellipse: 'Elips',
      arc: 'Eliptik Yay'
    },
    tooltip: {
      searchConvert:
        'Seçili nesnelerin tüm kopyalarını bulur ve bloklara dönüştürür (BSEARCH).',
      detectConvert:
        'Çizimin her yerindeki yinelenen nesneleri bulur ve bloklara dönüştürür (BDETECT).',
      line: 'Tek bir düz çizgi parçası çizin.',
      polyline:
        'Bağlı bir dizi çizgi veya yay parçasını tek bir nesne olarak çizin.',
      spline:
        'Uyum veya kontrol noktaları üzerinden düzgün bir spline eğrisi çizin.',
      sketch: 'Bir dizi serbest el çizgi parçası oluşturun.',
      revcloud:
        'Çizim alanlarını vurgulamak için bir revizyon bulutu oluşturun.',
      circle: 'Birden fazla oluşturma yöntemiyle bir daire çizin.',
      arc: 'Birden fazla oluşturma yöntemiyle bir yay çizin.',
      mline:
        'Birden fazla paralel çizgiyi tek bir çoklu çizgi nesnesi olarak çizin.',
      ray: 'Bir başlangıç noktasından yarı sonsuz bir yardımcı ışın çizin.',
      xline: 'Sonsuz bir yardımcı çizgi çizin.',
      ellipse: 'Bir elips veya eliptik yay çizin.',
      rect: 'Bir dikdörtgen veya düzgün çokgen çizin.',
      point: 'Çizime bir nokta nesnesi yerleştirin.',
      hatch: 'Kapalı bir alanı tarama deseniyle doldurun.',
      text: 'Çizimde çok satırlı metin açıklamaları oluşturun.',
      dimension: 'Birden çok oluşturma yöntemiyle ölçüler oluşturun.',
      dimlinear: 'Yatay, düşey veya döndürülmüş doğrusal ölçü oluşturun.',
      dimaligned: 'Hizalı doğrusal ölçü oluşturun.',
      dimradius: 'Daire veya yay için yarıçap ölçüsü oluşturun.',
      dimdiameter: 'Daire veya yay için çap ölçüsü oluşturun.',
      dimangular: 'Açısal ölçü oluşturun.',
      dimarc: 'Yay uzunluğu ölçüsü oluşturun.',
      dimordinate: 'Ordinat ölçüsü oluşturun.',
      dimcontinue: 'Önceki ölçüden sürekli ölçü oluşturun.',
      dimbaseline: 'Önceki ölçüden taban çizgisi ölçüsü oluşturun.',
      dimstyle: 'Ölçü stili yöneticisini açın.',
      textStyle: 'Yazı stili yöneticisini açın.',
      mleaderStyle: 'Çoklu önder stili yöneticisini açın.',
      mleader: 'Çoklu önder oluşturun.',
      mleaderAdd: 'Mevcut çoklu öndere bir önder çizgisi ekleyin.',
      mleaderRemove: 'Mevcut çoklu önderden bir önder çizgisini kaldırın.',
      move: 'Seçili nesneleri yeni bir konuma taşıyın.',
      mirror: 'Seçili nesnelerin aynalanmış bir kopyasını oluşturur.',
      array: 'Nesnelerin kopyalarını bir desende oluşturur.',
      arrayrect: 'Dikdörtgen dizi oluşturur.',
      arraypolar: 'Kutupsal dizi oluşturur.',
      arraypath: 'Yol boyunca dizi oluşturur.',
      trim: 'Nesneleri diğer nesnelerin kenarlarıyla buluşacak şekilde budar.',
      extend:
        'Nesneleri diğer nesnelerin kenarlarıyla buluşacak şekilde uzatır.',
      rotate: 'Seçili nesneleri bir taban noktası etrafında döndürün.',
      scale:
        'Seçili nesneleri, ölçeklemeden sonra oranlarını koruyarak büyütün veya küçültün.',
      erase: 'Seçili nesneleri çizimden silin.',
      pasteClip: 'Panodaki nesneleri geçerli çizime yapıştırır (PASTECLIP).',
      pasteOrig:
        'Panodaki nesneleri özgün çizimdeki koordinatlarla yapıştırır (PASTEORIG).',
      pasteBlock:
        'Panodaki nesneleri geçerli çizime blok olarak yapıştırır (PASTEBLOCK).',
      cutClip: 'Seçili nesneleri kaldırır ve panoya kopyalar (CUTCLIP).',
      copyClip: 'Seçili nesneleri panoya kopyalar (COPYCLIP).',
      copyBase:
        'Seçili nesneleri belirtilen bir temel noktayla panoya kopyalar (COPYBASE).',
      explode: 'Bileşik bir nesneyi bileşen nesnelerine ayırır.',
      stretch: 'Kesişen seçim penceresiyle nesneleri gerer.',
      join: 'Çizgi, yay ve çoklu çizgilerin uç noktalarını birleştirerek tek bir nesne oluşturur.',
      fillet: 'Nesnelerin kenarlarını yuvarlar.',
      chamfer: 'Nesnelerin kenarlarını pahlar.',
      offset:
        'Bir nesnenin belirtilen mesafede paralel bir kopyasını oluşturun.',
      undo: 'Son düzenleme işlemini geri alın.',
      redo: 'Son geri alınan düzenleme işlemini yineleyin.',
      properties: 'Geçerli seçim için Özellikler panelini açın.',
      group: 'Seçili nesnelerden grup oluşturur (GROUP).',
      ungroup: 'Grup tanımını çözer (UNGROUP).',
      groupEdit:
        'Grup üyelerini ekler, kaldırır veya yeniden adlandırır (GROUPEDIT).',
      groupSelect: 'Grup seçimini açar veya kapatır (PICKSTYLE).',
      classicGroup: 'Nesne Gruplama iletişim kutusunu açar (CLASSICGROUP).',
      quickSelect:
        'Ölçütlere göre varlıkları filtrelemek ve seçmek için Hızlı Seçimi açın.',
      find: 'Tüm çizimde veya geçerli yerleşimde metin aramak için Bul paletini açın.',
      countList:
        'Blok sayılarını görüntülemek ve yönetmek için Sayım paletini açın.',
      missingResources:
        'Yazı tipleri, görseller ve xref’ler için Eksik / Harici Kaynaklar paletini açın.',
      drawingUnits:
        'Koordinat biçimlerini, hassasiyeti ve ekleme ölçeğini ayarlamak için Çizim Birimlerini açın.',
      attachDwg:
        'Bir DWG veya DXF çizimini harici referans olarak ekleyin (XATTACH).',
      attachImage:
        'Bir raster görüntüyü harici referans olarak ekleyin (IMAGEATTACH).',
      insert:
        'Blok tanımlarını göz atmak ve eklemek için Bloklar paletini açın (INSERT).',
      editAttributes:
        'Blok öznitelik değerlerini ve görüntü özelliklerini düzenlemek için Gelişmiş Öznitelik Düzenleyiciyi açın (ATTEDIT).',
      defineAttribute:
        'Bir blokta kullanılacak öznitelik tanımı oluşturun (ATTDEF).',
      pan: 'Büyütmeyi değiştirmeden çizimin görünümünü taşır.',
      zoom: 'Çizim görüntüsünü yakınlaştırır veya uzaklaştırır.',
      zoomExtents:
        'Tüm varlıkların maksimum sınırlarını görüntülemek için yakınlaştırır.',
      zoomWindow:
        'Bir pencereyle belirtilen alanı görüntülemek için yakınlaştırır.',
      zoomPrevious: 'Önceki görünümü görüntülemek için yakınlaştırır.',
      zoomSaved: 'Kayıtlı VPORT / düzen görünümüne yakınlaştırır.',
      zoomSmart: 'Baskın geometri kümesine yakınlaştırır.',
      newView:
        'Geçerli görüntüden veya bir pencereden yeni bir adlı görünüm oluşturur.',
      viewManager:
        'Adlı görünümleri oluşturmak, geri yüklemek ve silmek için Görünüm Yöneticisi\'ni açar.',
      ucsIcon:
        'UCS simgesinin görünürlüğünü, konumunu, görünümünü ve seçilebilirliğini denetler.',
      ucs: 'Geçerli kullanıcı koordinat sisteminin orijinini ve yönünü ayarlar.',
      namedUcs: 'Adlı UCS tanımlarını ve UCS simgesi ayarlarını yönetir.',
      restoreView: 'Çizimde kayıtlı adlı bir görünümü geri yükler.',
      toolbar: 'Araç çubuklarını gösterir veya gizler.',
      commandLine: 'Komut satırını gösterir veya gizler.',
      statusBar: 'Durum çubuğunu gösterir veya gizler (STATUSBAR).',
      layoutTabs:
        'Model ve yerleşim sekmelerini gösterir veya gizler (LAYOUTTAB).',
      viewCubeCompass: 'ViewCube pusulasını gösterir veya gizler.',
      propertyColor:
        'Yeni oluşturulan nesneler veya seçili varlıklar için rengi ayarlayın.',
      propertyLineType:
        'Yeni oluşturulan nesneler veya seçili varlıklar için çizgi tipini ayarlayın.',
      propertyLineWeight:
        'Yeni oluşturulan nesneler veya seçili varlıklar için çizgi kalınlığını ayarlayın.',
      layerAction: {
        off: 'Seçili katmanı kapatarak katmanı dondurmadan nesnelerini gizler.',
        isolate:
          'Yalnızca seçili katmanı gösterir ve diğerlerini gizleyerek ilgili nesnelere odaklanmanızı sağlar.',
        freeze:
          'Seçili katmanı dondurarak nesnelerini gizler ve yeniden oluşturma sırasında atlanmasını sağlar.',
        lock: 'Seçili katmanı kilitleyerek nesnelerinin görünür kalmasını ancak düzenlenememesini sağlar.',
        current:
          'Seçili katmanı geçerli yaparak yeni nesnelerin o katmanda oluşturulmasını sağlar.',
        allOn:
          'Şu anda kapalı olan tüm katmanları açar. Donmuş katmanlar donmuş kalır.',
        unisolate:
          'Katman İzole tarafından gizlenen veya kilitlenen katmanları, sonraki katman değişikliklerini koruyarak geri yükler.',
        thaw: 'Seçili katmanı çözerek nesnelerinin tekrar görünür ve yeniden oluşturmaya dahil olmasını sağlar.',
        unlock:
          'Seçili katmanın kilidini açarak nesnelerinin tekrar seçilip değiştirilebilmesini sağlar.',
        restore:
          'Bu şeritteki en son katman işleminden önceki katman durumunu geri yükler.'
      },
      circleOption: {
        centerRadius: 'Bir merkez nokta ve yarıçap belirterek daire oluşturun.',
        centerDiameter: 'Bir merkez nokta ve çap belirterek daire oluşturun.',
        twoPoint: 'Çapı iki nokta ile tanımlanan bir daire oluşturun.',
        threePoint: 'Üç noktadan geçen bir daire oluşturun.',
        tanTanRadius:
          'Belirtilen yarıçapla iki nesneye teğet bir daire oluşturun.',
        tanTanTan: 'Üç nesneye teğet bir daire oluşturun.'
      },
      arcOption: {
        threePoint:
          'Bir başlangıç noktası, ikinci bir nokta ve bir bitiş noktasından geçen bir yay oluşturun.',
        startCenterEnd:
          'Bir başlangıç noktası, merkez nokta ve bitiş noktası belirterek yay oluşturun.',
        startCenterAngle:
          'Bir başlangıç noktası, merkez nokta ve dahili açı kullanarak yay oluşturun.',
        startCenterLength:
          'Bir başlangıç noktası, merkez nokta ve yay uzunluğu kullanarak yay oluşturun.',
        startEndAngle:
          'Dahili açıyla başlangıç ve bitiş noktalarından yay oluşturun.',
        startEndDirection:
          'Başlangıç noktasında teğet yönle başlangıç ve bitiş noktalarından yay oluşturun.',
        startEndRadius:
          'Belirtilen yarıçapla başlangıç ve bitiş noktalarından yay oluşturun.',
        centerStartEnd:
          'Bir merkez nokta, başlangıç noktası ve bitiş noktası belirterek yay oluşturun.',
        centerStartAngle:
          'Bir merkez nokta, başlangıç noktası ve dahili açı belirterek yay oluşturun.',
        centerStartLength:
          'Bir merkez nokta, başlangıç noktası ve yay uzunluğu belirterek yay oluşturun.'
      },
      rectOption: {
        rectangle:
          'Karşılıklı köşeler veya boyutlar belirterek dikdörtgen oluşturun.',
        polygon:
          'Kenar sayısı ve oluşturma yöntemi belirterek düzgün çokgen oluşturun.'
      },
      ellipseOption: {
        ellipse: 'Büyük ve küçük eksenleri belirterek tam bir elips oluşturun.',
        arc: 'Elips eksenlerini ve yay sınırlarını belirterek eliptik yay oluşturun.'
      }
    },
    command: {
      searchConvert: 'Ara ve\nDönüştür',
      detectConvert: 'Algıla ve\nDönüştür',
      line: 'Çizgi',
      polyline: 'Çoklu Çizgi',
      circle: 'Daire',
      arc: 'Yay',
      mline: 'Çoklu Çizgi (MLine)',
      ray: 'Işın',
      xline: 'Sonsuz Çizgi',
      ellipse: 'Elips',
      spline: 'Spline',
      sketch: 'Eskiz',
      revcloud: 'Revizyon Bulutu',
      rect: 'Dikdörtgen',
      rectangle: 'Dikdörtgen',
      polygon: 'Çokgen',
      point: 'Nokta',
      divide: 'Böl',
      hatch: 'Tarama',
      text: 'Metin',
      gradient: 'Geçiş',
      dimension: 'Ölçü',
      dimlinear: 'Doğrusal',
      dimaligned: 'Hizalı',
      dimradius: 'Yarıçap',
      dimdiameter: 'Çap',
      dimangular: 'Açı',
      dimarc: 'Yay',
      dimordinate: 'Ordinat',
      dimcontinue: 'Sürekli',
      dimbaseline: 'Taban',
      dimstyle: 'Ölçü Stili',
      textStyle: 'Yazı Stili',
      mleaderStyle: 'Çoklu Önder Stili',
      mleader: 'Çoklu Önder',
      mleaderAdd: 'Önder Ekle',
      mleaderRemove: 'Önder Kaldır',
      move: 'Taşı',
      mirror: 'Ayna',
      array: 'Dizi',
      trim: 'Buda',
      extend: 'Uzat',
      rotate: 'Döndür',
      scale: 'Ölçekle',
      erase: 'Sil',
      pasteClip: 'Yapıştır',
      pasteOrig: 'Orijinal Koordinatlara Yapıştır',
      pasteBlock: 'Blok Olarak Yapıştır',
      cutClip: 'Kes',
      copyClip: 'Kopyala',
      copyBase: 'Temel Noktayla Kopyala',
      explode: 'Patlat',
      stretch: 'Ger',
      join: 'Birleştir',
      fillet: 'Yuvarla',
      chamfer: 'Pahla',
      offset: 'Ötele',
      undo: 'Geri Al',
      redo: 'Yinele',
      properties: 'Özellikler',
      group: 'Grup',
      ungroup: 'Grubu Çöz',
      groupEdit: 'Grup Düzenle',
      groupSelect: 'Grup Seçimi Aç/Kapa',
      classicGroup: 'Grup Yöneticisi',
      quickSelect: 'Hızlı\nSeçim',
      find: 'Bul',
      countList: 'Sayım',
      drawingUnits: 'Çizim\nBirimleri',
      attachDwg: 'DWG\nEkle',
      attachImage: 'Görüntü\nEkle',
      insert: 'Ekle',
      editAttributes: 'Öznitelikleri\nDüzenle',
      defineAttribute: 'Öznitelik\nTanımla',
      pan: 'Kaydır',
      zoom: 'Yakınlaştır',
      zoomExtents: 'Sınırlar',
      zoomWindow: 'Pencere',
      zoomPrevious: 'Önceki',
      zoomSaved: 'Kayıtlı',
      zoomSmart: 'Akıllı',
      newView: 'Yeni\nGörünüm',
      viewManager: 'Görünüm\nYöneticisi',
      ucsIcon: 'UCS\nSimgesi',
      ucs: 'UCS',
      namedUcs: 'Adlı\nUCS',
      restoreView: 'Görünümü\nGeri Yükle',
      toolbar: 'Araç Çubuğu',
      commandLine: 'Komut Satırı',
      statusBar: 'Durum Çubuğu',
      layoutTabs: 'Yerleşim Sekmeleri',
      viewCubeCompass: 'Pusula'
    }
  },
  bsearch: {
    found: '{count} örnek bulundu, {included} tanesi dahil',
    previous: 'Önceki örnek',
    next: 'Sonraki örnek',
    convert: 'Bloğa dönüştür…',
    cancel: 'İptal',
    rotation: 'Döndürülmüş',
    mirror: 'Aynalanmış',
    scale: 'Ölçeklenmiş',
    sameLayer: 'Aynı katman',
    existingBlocks: 'Mevcut bloklar',
    textVariations: 'Metin farkları',
    pickPrompt: 'Dahil etmek veya hariç tutmak için bir örneğe tıklayın ya da',
    source: 'Seçili nesneler: {count}',
    options: 'Arama seçenekleri',
    none: 'Başka örnek bulunamadı. Arama seçeneklerini değiştirin veya yalnızca seçimi dönüştürün.',
    includeAll: 'Tümünü dahil et',
    include: 'Bu örneği dahil et',
    instance: 'Örnek {index}',
    blockReference: 'Blok referansı',
    rotatedBy: '{angle}° döndürülmüş',
    mirrored: 'Aynalanmış',
    scaledBy: 'Ölçek {scale}',
    hint: 'Örneğe yakınlaştırmak için bir satıra tıklayın. Dahil etmek veya hariç tutmak için çizimde bir örneğe tıklayın.'
  },
  bdetect: {
    detecting: 'Çizimde yinelenen nesneler aranıyor…',
    foundSoFar: 'Şu ana kadar {count} grup bulundu',
    stop: 'Durdur',
    ready: 'Seçenekleri ayarlayın, ardından Algıla’ya tıklayın.',
    detect: 'Algıla',
    detectAgain: 'Yeniden algıla',
    options: 'Algılama seçenekleri',
    explain: '{option} açıklaması',
    rotation: 'Döndürülmüş',
    mirror: 'Aynalanmış',
    scale: 'Ölçeklenmiş',
    sameLayer: 'Aynı katman',
    textVariations: 'Metin farklılıkları',
    minInstances: 'En az örnek',
    minSavings: 'En az tasarruf',
    maxEntities: 'En fazla nesne',
    help: {
      rotation:
        'Herhangi bir açıyla döndürülmüş kopyalar aynı nesne sayılır. Kapatırsanız yalnızca aynı yöne bakan kopyalar gruplanır.',
      mirror:
        'Ters çevrilmiş kopyalar da aynı nesne sayılır; örneğin diğer yana açılan bir kapı. Kapatırsanız aynalanmış kopyalar gruba alınmaz.',
      scale:
        'Oran korunarak büyütülmüş veya küçültülmüş kopyalar aynı nesne sayılır. Kapatırsanız yalnızca aynı boyuttaki kopyalar gruplanır. Gerilmiş veya ezilmiş şekiller hiç eşleşmez.',
      sameLayer:
        'Bir kopyadaki her şekil, karşılık gelen şekille aynı katmanda olmalıdır. PDF’den gelen çizimlerde katmanlar çoğu zaman renge göre ayrılır ve bir simge birkaç katmana dağılır. Bu durumda kapatın.',
      textVariations:
        'Oda numarası gibi, kopyalar arasında farklı tek satırlık metinlere izin verilir. Grup dönüştürülünce bu metinler blok özniteliği olur. Kapatırsanız metnin harfi harfine aynı olması gerekir. Çok satırlı metin her zaman birebir aynı olmalıdır ve öznitelik olmaz.',
      minInstances:
        'Özgün nesne dahil en az bu kadar kopya bulunursa grup listelenir. En küçük değer 2’dir. Yükseltirseniz yalnızca ikili tekrarlar yok sayılır ve daha sık tekrarlanan nesneler kalır.',
      minSavings:
        'Bir grup, bloğa dönüştürünce en az bu kadar nesne kaldırılacaksa tutulur. Tasarruf, kopya sayısı çarpı (bir kopyadaki nesne sayısı eksi 1) kadardır: bir kopya blok olur, diğer her kopya tek bir blok referansıyla değiştirilir. Örneğin 3 nesneli 5 kopya 10 nesne kazandırır. Yükseltirseniz küçük gruplar gizlenir; 0 yaparsanız her tekrar listelenir.',
      maxEntities:
        'Bir kopyanın içerebileceği en fazla nesne sayısıdır. Algılama bu boyuta ulaşınca parça eklemeyi durdurur; daha çok parçadan oluşan bir simge yalnızca kısmen alınır. Büyük ve karmaşık tekrarları atlamak için düşürün; aradığınız simgenin daha çok parçası varsa yükseltin. Varsayılan 64’tür.'
    },
    groups: '{count} yinelenen nesne grubu',
    none: 'Yinelenen nesne bulunamadı.',
    selectAll: 'Tümünü seç',
    instances: '{count} örnek × {objects} nesne',
    layers: 'Katmanlar: {layers}',
    attributes: 'Öznitelikler',
    attributesHint: 'Örnekler arasında farklı olan metinler öznitelik olur',
    blockName: 'Blok adı',
    review: 'Bu grubu incele ve dönüştür…',
    convertSelected: 'Seçilenleri dönüştür ({count})',
    close: 'Kapat',
    pickPrompt: 'Grubunu göstermek için bir nesneye tıklayın veya',
    summary: '{groups} grup {count} blok referansına dönüştürüldü',
    nameDuplicate:
      '"{name}" blok adı seçili başka bir grup tarafından kullanılıyor'
  },
  verticalToolbar: {
    measure: {
      text: 'Ölç',
      description: 'Ölçüm araçları'
    },
    measureDistance: {
      text: 'Mesafe',
      description: 'İki nokta arasındaki mesafeyi ölçer'
    },
    measureContinuous: {
      text: 'Sürekli',
      description:
        'Enter veya İptal edilene kadar ardışık noktalar seçerek zincirleme mesafeleri ölçer'
    },
    measureAngle: {
      text: 'Açı',
      description: 'Ortak bir köşeyi paylaşan iki çizgi arasındaki açıyı ölçer'
    },
    measureArea: {
      text: 'Alan',
      description: 'Bir çokgenin alanını ölçer'
    },
    measureArc: {
      text: 'Yay',
      description: 'Üç nokta ile tanımlanan bir yayın uzunluğunu ölçer'
    },
    measurePoint: {
      text: 'Nokta',
      description: 'Seçilen noktanın X/Y koordinatlarını ölçer'
    },
    measurementPanel: {
      text: 'Ölçüm paneli',
      description: 'Ölçüm paletini açar'
    },
    clearMeasurements: {
      text: 'Temizle',
      description: 'Geçerli yerleşimdeki tüm ölçümleri kaldırır'
    },
    measurementImport: {
      text: 'İçe Aktar',
      description: 'Ölçümleri sidecar JSON dosyasından içe aktarır'
    },
    measurementExport: {
      text: 'Dışa Aktar',
      description: 'Ölçümleri sidecar JSON dosyasına dışa aktarır'
    },
    annotation: {
      text: 'Açıklama',
      description: 'İnceleme araçları'
    },
    layer: {
      text: 'Katman',
      description: 'Katmanları yönetir'
    },
    pan: {
      text: 'Kaydır',
      description:
        'Görüntüleme yönünü veya büyütmeyi değiştirmeden görünümü kaydırır'
    },
    markupPanel: {
      text: 'İşaret paneli',
      description: 'İşaret paletini açar'
    },
    markupText: {
      text: 'Metin',
      description: 'Metin işareti yerleştirir'
    },
    markupCloud: {
      text: 'Bulut',
      description: 'Bulut işareti oluşturur'
    },
    markupRect: {
      text: 'Dikdörtgen',
      description: 'Dikdörtgen işareti oluşturur'
    },
    markupCircle: {
      text: 'Daire',
      description: 'Daire işareti oluşturur'
    },
    markupArrow: {
      text: 'Ok',
      description: 'Ok işareti oluşturur'
    },
    markupLine: {
      text: 'Çizgi',
      description: 'Çizgi işareti oluşturur'
    },
    markupCallout: {
      text: 'Çağrı',
      description: 'Çağrı notu oluşturur'
    },
    markupStamp: {
      text: 'Damga',
      description: 'Damga yerleştirir'
    },
    markupImport: {
      text: 'İçe Aktar',
      description: 'İşaretleri sidecar JSON dosyasından içe aktarır'
    },
    markupExport: {
      text: 'Dışa Aktar',
      description: 'İşaretleri sidecar JSON dosyasına dışa aktarır'
    },
    markupColor: {
      text: 'Renk',
      description: 'Yeni işaret çizimleri için rengi ayarlar'
    },
    markupFontSize: {
      text: 'Yazı yüksekliği',
      description:
        'İşaretler için yazı yüksekliği ayarlarını açar (ekrana sığdır veya dünya yüksekliği)',
      fit: 'Sığdır',
      wcs: 'WCS'
    },
    measurementColor: {
      text: 'Renk',
      description: 'Seçili ölçümün veya sonraki ölçümlerin rengini ayarlar'
    },
    measurementFontSize: {
      text: 'Yazı yüksekliği',
      description:
        'Seçili ölçümün veya sonraki ölçümlerin yazı yüksekliği ayarlarını açar',
      fit: 'Sığdır',
      wcs: 'WCS'
    },
    showMarkup: {
      text: 'Göster',
      description: 'İşaretleri gösterir'
    },
    hideMarkup: {
      text: 'Gizle',
      description: 'İşaretleri gizler'
    },
    showMeasurements: {
      text: 'Göster',
      description: 'Ölçümleri gösterir'
    },
    hideMeasurements: {
      text: 'Gizle',
      description: 'Ölçümleri gizler'
    },
    clearMarkups: {
      text: 'Temizle',
      description: 'Geçerli yerleşimdeki tüm işaretleri temizler'
    },
    select: {
      text: 'Seç',
      description: 'Varlıkları seçer'
    },
    switchBg: {
      text: 'Değiştir',
      description: 'Çizim arka planını beyaz ve siyah arasında değiştirir',
      disabledInReadingMode:
        'Okuma modundayken kullanılamaz (beyaz tuval sabittir)'
    },
    readingMode: {
      text: 'Okuma',
      description:
        'Okuma modunu açar/kapatır: daha kolay inceleme için beyaz tuval üzerinde siyah çizgiler'
    },
    zoom: {
      text: 'Yakınlaştır',
      description:
        'Yakınlaştırma araçları: kayıtlı görünüm, sınırlar, akıllı sınırlar ve pencere'
    },
    zoomSaved: {
      text: 'Kayıtlı',
      description:
        'AutoCAD kayıtlı görünümünü (VPORT / düzen limitleri) veya açılış görünümünü geri yükler'
    },
    zoomToExtent: {
      text: 'Sınırlar',
      description:
        'Tüm varlıkların maksimum sınırlarını görüntülemek için yakınlaştırır'
    },
    zoomSmartExtents: {
      text: 'Akıllı',
      description:
        'Uzak aykırı varlıkları yok sayarak baskın geometri kümesine yakınlaştırır'
    },
    zoomToBox: {
      text: 'Pencere',
      description:
        'Dikdörtgen bir pencereyle belirtilen alanı görüntülemek için yakınlaştırır'
    }
  },
  statusBar: {
    navigationQuality: {
      title: 'Kaydırma ve yörünge kalitesi',
      rightClick: 'Kaydırma ve yörünge seçenekleri için sağ tıklayın',
      selected: '{level} (seçili)',
      performance: 'Performans',
      balanced: 'Dengeli',
      quality: 'Kalite',
      performanceHint: 'Gezinirken 6 pikselden küçük nesneleri gizle',
      balancedHint: 'Gezinirken 3 pikselden küçük nesneleri gizle',
      qualityHint: 'Gezinirken tüm ayrıntıları koru'
    },
    orbitMode: {
      on: '3B yörünge modundan çık',
      off: '3B yörünge modunu aç'
    },
    setting: {
      tooltip: 'Görüntü Ayarları',
      mouseBindings: 'Fare atamaları',
      commandLine: 'Komut Satırı',
      coordinate: 'Koordinat',
      entityInfo: 'Varlık Bilgisi',
      languageSelector: 'Dil Seçici',
      ribbon: 'Şerit',
      toolbar: 'Araç Çubuğu',
      stats: 'İstatistikler'
    },
    cannoscale: {
      tooltip: 'Açıklama ölçeği (CANNOSCALE)'
    },
    annoallvisible: {
      on: 'Geçerli ölçeği desteklemeyen açıklamalı nesneleri gizle',
      off: 'Tüm açıklamalı nesneleri göster (ANNOALLVISIBLE)'
    },
    osnap: {
      tooltip: 'Nesne Yakalama',
      endpoint: 'Uç Nokta',
      midpoint: 'Orta Nokta',
      center: 'Merkez',
      node: 'Düğüm',
      quadrant: 'Çeyrek',
      intersection: 'Kesişim',
      insertion: 'Ekleme',
      nearest: 'En Yakın'
    },
    pointStyle: {
      tooltip: 'Nokta stilini değiştir'
    },
    fullScreen: {
      on: 'Tam ekran modunu kapat',
      off: 'Tam ekran modunu aç'
    },
    dynamicInput: {
      on: 'Dinamik girişi kapat',
      off: 'Dinamik girişi aç'
    },
    lineWidth: {
      on: 'Çizgi genişliklerini gizle',
      off: 'Çizgi genişliklerini göster'
    },
    orthoMode: {
      on: 'Ortogonal modu kapat',
      off: 'Ortogonal modu aç'
    },
    polarTracking: {
      on: 'Kutupsal izlemeyi kapat',
      off: 'Kutupsal izlemeyi aç'
    },
    theme: {
      dark: 'Açık temaya geç',
      light: 'Koyu temaya geç'
    },
    warning: {
      font: 'Aşağıdaki yazı tipleri bulunamadı!'
    },
    notification: {
      tooltip: 'Bildirimleri göster'
    },
    export: {
      tooltip: 'Görüntüyü PNG olarak dışa aktar'
    },
    moreLayouts: 'Diğer düzenler'
  },
  toolPalette: {
    entityProperties: {
      tab: 'Özellikler',
      title: 'Varlık Özellikleri',
      propertyPanel: {
        noEntitySelected: 'Hiçbir varlık seçilmedi!',
        multipleEntitySelected: '{count} varlık seçildi',
        propValCopied: 'Özellik değeri kopyalandı',
        failedToCopyPropVal: 'Özellik değeri kopyalanamadı!'
      }
    },
    layerManager: {
      tab: 'Katmanlar',
      title: 'Katman Yöneticisi',
      currentLayerLabel: 'Geçerli katman: {name}',
      searchPlaceholder: 'Katman ara',
      filters: 'Filtreler',
      collapseFilters: 'Filtreleri daralt',
      expandFilters: 'Filtreleri genişlet',
      filterAll: 'Tümü',
      filterAllUsed: 'Kullanılan Tüm Katmanlar',
      toolbar: {
        showFilters: 'Katman Filtreleri',
        newFilter: 'Yeni Filtre',
        newFilterGroup: 'Yeni Grup Filtresi',
        newLayer: 'Yeni Katman',
        deleteLayer: 'Katmanı Sil',
        setCurrent: 'Geçerli Yap'
      },
      prompts: {
        newFilterTitle: 'Yeni Filtre',
        newFilterName: 'Filtre adını girin',
        newFilterGroupTitle: 'Yeni Grup Filtresi',
        newFilterGroupName: 'Grup filtresi adını girin',
        newLayerTitle: 'Yeni Katman',
        newLayerName: 'Katman adını girin',
        confirm: 'Tamam',
        cancel: 'İptal'
      },
      messages: {
        filterCreated: '"{name}" filtresi oluşturuldu',
        filterExists: '"{name}" adlı filtre zaten var',
        filterCreateFailed: 'Filtre oluşturulamadı',
        layerCreated: '"{name}" katmanı oluşturuldu',
        layerExists: '"{name}" katmanı zaten var',
        layerCreateFailed: 'Katman oluşturulamadı',
        layerDeleted: '"{name}" katmanı silindi',
        layerDeleteFailed: '"{name}" katmanı silinemedi',
        cannotDeleteLayer0: '"0" katmanı silinemez',
        cannotDeleteCurrent: 'Geçerli katman silinemez',
        selectLayerFirst: 'Önce bir katman seçin',
        setCurrentSuccess: 'Geçerli katman "{name}" olarak ayarlandı',
        setCurrentFailed: 'Geçerli katman ayarlanamadı'
      },
      layerList: {
        name: 'Ad',
        on: 'Açık',
        freeze: 'Dondur',
        lock: 'Kilitle',
        plot: 'Çizdir',
        color: 'Renk',
        linetype: 'Çizgi tipi',
        lineweight: 'Çizgi kalınlığı',
        transparency: 'Saydamlık',
        description: 'Açıklama',
        currentLayer: 'Geçerli katman',
        newLayerPlaceholder: 'Katman adı',
        zoomToLayer: 'Tıklanan "{layer}" katmanına yakınlaştırıldı',
        lineWeightDefault: 'Varsayılan'
      }
    },
    find: {
      tab: 'Bul',
      title: 'Bul',
      placeholder: 'Metin ara',
      input: 'Aranacak metin',
      find: 'Bul',
      matchCase: 'Büyük/küçük harf duyarlı',
      currentLayoutOnly: 'Yalnızca geçerli yerleşim',
      hint: 'Tüm çizimde (tüm yerleşimler) metin, çok satırlı metin, öznitelikler ile blok, ölçü, kılavuz ve tablolardaki metni aramak için Enter tuşuna basın.',
      hintLayout:
        'Geçerli yerleşimde metin, çok satırlı metin, öznitelikler ile blok, ölçü, kılavuz ve tablolardaki metni aramak için Enter tuşuna basın.',
      noResults: 'Metin bulunamadı',
      count: '{count} sonuç',
      countLayouts: '{layouts} yerleşimde {count} sonuç',
      countTruncated: 'İlk {count} sonuç gösteriliyor — aramayı daraltın',
      noDocument: 'Aramak için bir çizim açın',
      layoutUnavailable: '"{layout}" yerleşimi açılamadı',
      unnamedLayout: '(adsız yerleşim)',
      kind: {
        text: 'Metin',
        mtext: 'Çok satırlı metin',
        attribute: 'Öznitelik',
        block: 'Blok metni',
        dimension: 'Ölçü',
        leader: 'Kılavuz',
        table: 'Tablo'
      }
    },
    bdetect: {
      tab: 'Algılama',
      title: 'Algıla ve Dönüştür'
    },
    bsearch: {
      tab: 'Arama',
      title: 'Ara ve Dönüştür'
    },
    countList: {
      tab: 'Sayım',
      title: 'Sayım',
      searchPlaceholder: 'Blok adı ara',
      countInArea: 'Alanda say',
      areaSet: 'Sayım alanı güncellendi',
      areaCleared: 'Tüm model alanı sayılıyor',
      blockName: 'Blok',
      count: 'Adet',
      empty: 'Görünür blok bulunamadı',
      prompt: {
        firstCorner: 'Sayım alanının ilk köşesini belirtin veya [Entire]: ',
        secondCorner: 'Karşı köşeyi belirtin: '
      }
    },
    designReview: {
      tab: 'İnceleme',
      title: 'İnceleme',
      searchPlaceholder: 'İşaretlerde ara',
      empty: 'Henüz işaret yok',
      type: 'Tür',
      status: 'Durum',
      author: 'Yazar',
      summary: 'Özet',
      details: 'Ayrıntılar',
      closeDetails: 'Ayrıntıları kapat',
      label: 'Etiket',
      comment: 'Yorum',
      zoomTo: 'Yakınlaştır',
      delete: 'Sil',
      clear: 'Tümünü temizle',
      statusValues: {
        open: 'Açık',
        question: 'Soru',
        answered: 'Yanıtlandı',
        closed: 'Kapalı'
      }
    },
    measurements: {
      tab: 'Ölçüm',
      title: 'Ölçümler',
      empty: 'Henüz ölçüm yok',
      type: 'Tür',
      value: 'Değer',
      filterAll: 'Tümü',
      delete: 'Sil',
      clear: 'Tümünü temizle',
      typeValues: {
        distance: 'Mesafe',
        angle: 'Açı',
        area: 'Alan',
        arc: 'Yay',
        point: 'XY'
      }
    },
    missingResources: {
      tab: 'Kaynaklar',
      title: 'Eksik / Harici Kaynaklar',
      fontTab: 'Yazı tipi',
      imageTab: 'Görsel',
      xrefTab: 'Harici Referanslar',
      attach: 'Ekle',
      attachDwg: 'DWG/DXF ekle...',
      attachImage: 'Görüntü ekle...',
      attachImageFailed: '"{name}" görüntüsü eklenemedi',
      fileReferences: 'Dosya Referansları',
      details: 'Ayrıntılar',
      foundAt: 'Bulunduğu yer',
      selectReference: 'Ayrıntıları görmek için bir referans seçin',
      expandDetails: 'Ayrıntıları genişlet',
      collapseDetails: 'Ayrıntıları daralt',
      apply: 'Uygula',
      applyDone: 'Değiştirmeler uygulandı',
      emptyFonts: 'Eksik yazı tipi yok',
      emptyImages: 'Eksik görsel yok',
      matchFontType: 'Yazı tipi türünü eşleştir (SHX / mesh)',
      missedFont: 'Eksik yazı tipi',
      replacedFont: 'Yerine kullanılan yazı tipi',
      selectFont: 'Yerine kullanılacak yazı tipini seçin',
      selectLocalFont: 'Yerel yazı tipi dosyası seçin',
      file: 'Dosya',
      replace: 'Değiştir',
      name: 'Ad',
      path: 'Kayıtlı yol',
      type: 'Tür',
      typeAttach: 'Ekle',
      typeOverlay: 'Kaplama',
      typeImage: 'Görüntü',
      status: 'Durum',
      statusMissing: 'Eksik',
      statusLoaded: 'Yüklendi',
      actions: 'İşlemler',
      visible: 'Görünür',
      browse: 'Gözat…',
      fromUrl: 'URL…',
      unload: 'Kaldır',
      load: 'Yükle',
      empty: 'Bu çizimde harici referans veya görüntü yok',
      urlPrompt: 'DWG veya DXF dosyasının URL’sini girin',
      urlRequired: 'Lütfen bir URL girin',
      loadFailed: '"{name}" referansı yüklenemedi'
    },
    memoryProfile: {
      tab: 'Bellek',
      title: 'Bellek Profili',
      refresh: 'Yenile',
      collecting: 'Bellek analiz ediliyor ...',
      showPie: 'Özet grafiği göster',
      hidePie: 'Özet grafiği gizle',
      collectedAt: 'Toplama zamanı {time}',
      heapUsed: 'JS yığını {used} / {total}',
      estimateNote:
        'Geometri boyutları tampon byteLength değerinden gelir. Diğer kategoriler tahmindir.',
      estimated: 'tah.',
      pieTotal: 'Hesaplanan',
      pieAriaLabel: 'Kategoriye göre bellek dağılımı',
      empty: 'Veri yok',
      missedFonts: 'Eksik yazı tipleri',
      fontMemory: 'Yazı tipi / mtext belleği',
      fontMemorySummary: 'Bellek {live} (ana {main} · worker {workers})',
      fontStorage: 'IndexedDB depolama (belleğe dahil değil)',
      fontStorageSummary: '{count} önbellek yazı tipi · {size}',
      materialPoint: 'Nokta',
      materialLine: 'Çizgi',
      materialFill: 'Dolgu',
      materialTotal: 'Toplam',
      dataModelCounts: '{entities} varlık · {objects} nesne · {total}',
      dataModelCategories: 'Kategoriye göre',
      dataModelEntityTypes: 'Varlık türüne göre',
      categories: {
        heap: 'JS Yığını',
        geometry: 'Geometri',
        mapping: 'Eşleme',
        spatial: 'Uzamsal Dizin',
        dataModel: 'Veri Modeli',
        materials: 'Malzemeler',
        fonts: 'Yazı Tipleri'
      },
      tabs: {
        geometry: 'Geometri',
        spatial: 'Uzamsal',
        dataModel: 'Veri Modeli',
        materials: 'Malzemeler',
        fonts: 'Yazı Tipleri'
      },
      columns: {
        layout: 'Düzen',
        layer: 'Katman',
        geometry: 'Geometri',
        mapping: 'Eşleme',
        entities: 'Varlıklar',
        rootItems: 'Kök',
        childItems: 'Alt',
        estimated: 'Tah. boyut',
        type: 'Tür',
        count: 'Adet',
        category: 'Kategori',
        font: 'Yazı tipi'
      }
    },
    openFileProfile: {
      tab: 'Açılış',
      title: 'Açılış Performansı',
      refresh: 'Yenile',
      copy: 'Kopyala',
      copied: 'Performans verileri kopyalandı',
      copyFailed: 'Performans verileri kopyalanamadı',
      collectedAt: 'Toplama zamanı {time}',
      hint: 'Son çizim açılışında otomatik toplanır. OPENPROF=1 konsola da yazar.',
      noData:
        'Henüz profil yok. Önce bir çizim açın, sonra OPENPERF çalıştırın.',
      empty: 'Veri yok',
      timing: 'Duvar saati zamanlaması',
      progressive: 'Kademeli açılış',
      progressiveMode: 'Mod',
      progressiveOn: 'Açık',
      progressiveOff: 'Kapalı',
      midOpenPaints: 'Açılış sırası çizimler',
      yields: 'Yield sayısı',
      cache: 'INSERT render önbelleği (üst düzey)',
      slowBlocks: 'En yavaş blok şablon missleri',
      total: 'Toplam açılış',
      read: 'db.read',
      parse: 'PARSE',
      entity: 'ENTITY aktarımı',
      convert: 'Sahne dönüşümü',
      cacheHits: 'Önbellek isabet',
      cacheMisses: 'Önbellek miss',
      cacheBuild: 'Iska: oluşturma',
      cacheCompact: 'Iska: sıkıştırma',
      cacheHitPath: 'İsabet yolu',
      columns: {
        stage: 'Aşama',
        duration: 'Süre',
        share: 'Pay',
        metric: 'Metrik',
        value: 'Değer',
        block: 'Blok',
        build: 'Oluşturma',
        compact: 'Sıkıştırma'
      }
    },
    blocks: {
      tab: 'Bloklar',
      title: 'Bloklar',
      tabCurrentDrawing: 'Geçerli Çizim',
      tabRecent: 'Son Kullanılanlar',
      tabFavorites: 'Favoriler',
      tabLibraries: 'Kitaplıklar',
      sectionCurrentDrawing: 'Geçerli Çizim Blokları',
      sectionRecent: 'Son Kullanılan Bloklar',
      sectionFavorites: 'Favori Bloklar',
      sectionLibraries: 'Blok Kitaplıkları',
      filterPlaceholder: 'Filtrele...',
      empty: 'Kullanılabilir blok yok',
      emptyRecent: 'Son eklenen blok yok',
      emptyFavorites: 'Favori blok yok',
      emptyLibraries: 'Yapılandırılmış kitaplık yok',
      toggleFavorite: 'Favoriyi değiştir',
      options: 'Seçenekler',
      insertionPoint: 'Ekleme Noktası',
      scale: 'Ölçek',
      rotation: 'Döndürme',
      angle: 'Açı',
      autoPlacement: 'Otomatik Yerleştirme',
      repeatPlacement: 'Yerleştirmeyi Tekrarla',
      explode: 'Patlat'
    }
  },
  colorDropdown: {
    custom: 'Özel'
  },
  lineTypeSelect: {
    placeholder: 'Çizgi Tipi'
  },
  colorIndexPicker: {
    color: 'Renk: ',
    colorIndex: 'Renk İndeksi: ',
    inputPlaceholder: '0-256, BYLAYER, BYBLOCK',
    rgb: 'RGB: '
  },
  entityInfo: {
    color: 'Renk',
    layer: 'Katman',
    lineType: 'Çizgi Tipi'
  },
  ribbonProperty: {
    color: 'Renk',
    lineType: 'Çizgi Tipi',
    lineWeight: 'Çizgi Kalınlığı',
    layer: 'Katman'
  },
  layerSelect: {
    searchPlaceholder: 'Katman adı ara',
    noLayerAvailable: 'Kullanılabilir katman yok',
    noMatchedLayer: 'Eşleşen katman yok',
    tooltip: {
      layer: 'Katman',
      visibility: 'Görünürlük',
      freeze: 'Dondur',
      lock: 'Kilitle',
      lineType: 'Çizgi Tipi',
      color: 'Renk',
      visible: 'Görünür',
      hidden: 'Gizli',
      frozen: 'Donmuş',
      thawed: 'Çözülmüş',
      locked: 'Kilitli',
      unlocked: 'Kilidi Açık'
    }
  },
  message: {
    loadingFonts: 'Yazı tipleri yükleniyor ...',
    loadingDwgConverter: 'DWG dönüştürücü yükleniyor...',
    fontsNotFound: '{fonts} yazı tipleri yazı tipi deposunda bulunamıyor!',
    fontsNotLoaded: '{fonts} yazı tipleri yüklenemiyor!',
    fontMissedInDrawing:
      '"{font}" yazı tipi {count} metin nesnesi tarafından gerekli ancak kullanılamıyor. "{replacementFont}" ile gösteriliyor.',
    fontMissedReplacement: '"{font}" ("{replacement}" ile gösteriliyor)',
    fontCached: '"{font}" yazı tipi başarıyla önbelleğe alındı.',
    fontCacheFailed: '"{fileName}" yazı tipi önbelleğe alınamadı.',
    failedToGetAvaiableFonts:
      '"{url}" adresinden kullanılabilir yazı tipleri alınamadı!',
    failedToOpenFile: '"{fileName}" dosyası açılamadı!',
    failedToOpenFileToast:
      '"{fileName}" açılamadı. Ayrıntılar için bildirim merkezine bakın.',
    failedToOpenFileWorkerOom:
      '"{fileName}" açılamadı. Ayrıştırma, yetersiz bellek nedeniyle başarısız oldu (LibreDWG parser). Büyük çizimleri çökmeden açmak için ticari DWG parser satın almak üzere {dwgParserLink} bağlantısına tıklayabilirsiniz.',
    failedToOpenFileWorkerOomLink: 'bu sayfa',
    failedToOpenFileWorkerTimeout:
      '"{fileName}" açılamadı. Çizim ayrıştırılırken işlem zaman aşımına uğradı.',
    failedToOpenFileFontLoadFailed:
      '"{fileName}" açılamadı. Gerekli yazı tipleri yüklenemedi.',
    failedToOpenFileLicenseExpired:
      '"{fileName}" açılamadı. DWG dönüştürücü lisansı süresi dolmuş.',
    failedToOpenFileLicenseInvalid:
      '"{fileName}" açılamadı. DWG dönüştürücü lisansı eksik veya geçersiz.',
    fetchingDrawingFile: 'Dosya alınıyor ...',
    unknownEntities:
      'Bu çizim {count} bilinmeyen veya desteklenmeyen varlık içeriyor! Bu varlıklar gösterilmeyecek.',
    tianzhengEntities:
      'Bu çizim TArch / Tianzheng (veya benzeri üçüncü taraf) özel varlıklar içeriyor (yaklaşık {count}). Bu ortamda tam olarak ayrıştırılamazlar, bu nedenle bazı içerikler görüntülenmeyebilir.',
    emptyProxyEntities:
      'Bu çizim proxy grafiği olmayan {count} özel varlık içeriyor! Bu varlıklar gösterilmeyecek.'
  },
  notification: {
    center: {
      title: 'Bildirimler',
      clearAll: 'Tümünü Temizle',
      noNotifications: 'Bildirim yok'
    },
    group: {
      fontMissed: 'Eksik Yazı Tipleri',
      fontMissedSummary:
        '{count} yazı tipi ile ilgili mesaj. Ayrıntılar için tıklayın.',
      unsupportedEntities: 'Desteklenmeyen Varlıklar',
      unsupportedEntitiesSummary:
        '{count} ayrıştırma ile ilgili mesaj. Ayrıntılar için tıklayın.',
      genericSummary: '{count} mesaj. Ayrıntılar için tıklayın.'
    },
    time: {
      justNow: 'Az önce',
      minutesAgo: '{count} dakika önce | {count} dakika önce',
      hoursAgo: '{count} saat önce | {count} saat önce',
      daysAgo: '{count} gün önce | {count} gün önce'
    },
    title: {
      failedToOpenFile: 'Dosya Açılamadı',
      failedToOpenFileWorkerOom: 'Yetersiz Bellek',
      failedToOpenFileWorkerTimeout: 'Açma Zaman Aşımı',
      failedToOpenFileFontLoadFailed: 'Yazı Tipi Yüklenemedi',
      failedToOpenFileLicenseExpired: 'Lisans Süresi Doldu',
      failedToOpenFileLicenseInvalid: 'Geçersiz Lisans',
      fontNotFound: 'Yazı Tipi Bulunamadı',
      fontNotLoaded: 'Yazı Tipi Yüklenemedi',
      parsingWarning: 'Çizim Ayrıştırma Sorunları',
      systemMessage: 'Sistem Mesajı',
      systemWarning: 'Sistem Uyarısı',
      systemError: 'Sistem Hatası',
      systemInfo: 'Sistem Bilgisi'
    }
  }
}
