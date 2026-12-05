export const acapMouseBindingLabels = {
  title: 'Fare atamaları',
  close: 'Kapat',
  mode2d: '2B görünüm',
  mode3d: '3B yörünge modu',
  select: 'Seç / nokta belirle',
  pan: 'Kaydır',
  orbit: 'Yörüngede döndür',
  confirm: 'Komutu onayla',
  button: 'Fare düğmesi',
  left: 'Sol düğme',
  middle: 'Orta düğme',
  right: 'Sağ düğme',
  hint: 'Fare tekerleği her zaman yakınlaştırır. Tıklama onaylar; sürükleme kaydırır veya yörüngede döndürür.',
  conflict: 'Bu eylemler aynı fare düğmesini kullanamaz:',
  reset: 'Yerleşik varsayılanları geri yükle',
  cancel: 'İptal',
  save: 'Kaydet'
}

export const acapViewCubeLabels = {
  top: 'ÜST',
  bottom: 'ALT',
  front: 'ÖN',
  back: 'ARKA',
  left: 'SOL',
  right: 'SAĞ',
  compassAria: 'ViewCube pusulası',
  home: 'Ana görünüm',
  setHome: 'Geçerli görünümü ana görünüm yap',
  rollCw: 'Görünümü saat yönünde döndür',
  rollCcw: 'Görünümü saat yönünün tersine döndür',
  ucsMenu: 'UCS menüsü',
  ucsWorld: 'Dünya',
  ucsPrevious: 'Önceki',
  ucsUnnamed: 'Adsız'
}

export default {
  document: {
    untitled: 'Adsız'
  },
  commandLine: {
    noLast: '(önceki komut yok)',
    unknownCommand: 'Bilinmeyen komut',
    executed: 'Komut çalıştırıldı',
    showHistory: 'Komut geçmişini göster',
    placeholder: 'Komut girin',
    showMessages: 'Mesaj geçmişini göster',
    canceled: '*İptal edildi*',
    noHistory: '(geçmiş yok)',
    invalidInput: 'Geçersiz giriş.',
    close: 'Komut satırını kapat'
  },
  mobileCommand: {
    length: 'Uzunluk',
    angle: 'Açı',
    dx: 'ΔX',
    dy: 'ΔY',
    x: 'X',
    y: 'Y',
    confirm: 'Onayla',
    cancel: 'İptal',
    help: 'Yardım',
    back: 'Geri',
    collapse: 'Daralt',
    expand: 'Genişlet'
  },
  inputManager: {
    firstCorner: 'İlk köşeyi belirtin veya',
    secondCorner: 'İkinci köşeyi belirtin veya'
  },
  message: {
    onLockedLayer: 'kilitli katmandaydı.',
    fetchingDrawingFile: 'Dosya alınıyor ...',
    exportingDxf: 'DXF dışa aktarılıyor ...',
    exportingPdf: 'PDF dışa aktarılıyor ...',
    exportingSvg: 'SVG dışa aktarılıyor ...',
    calculatingSmartExtents: 'Akıllı sınırlar hesaplanıyor ...',
    copyingToClipboard: 'Panoya kopyalanıyor ...',
    cuttingToClipboard: 'Kesiliyor ...',
    pastingFromClipboard: 'Yapıştırılıyor ...',
    importingPdf: 'PDF içe aktarılıyor ...',
    exportingEntityPreview: 'Görüntü dışa aktarılıyor ...',
    collectingMemoryProfile: 'Bellek analiz ediliyor ...',
    fontCached: 'Yazı tipi başarıyla önbelleğe alındı',
    fontCacheFailed: 'Yazı tipi önbelleğe alınamadı',
    fontsNotFound: 'Yazı tipi deposunda bulunamadı: {fonts}.',
    fontsNotLoaded: 'Yazı tipleri yüklenemedi: {fonts}.',
    fontMissedInDrawing:
      '"{font}" yazı tipi {count} metin nesnesi tarafından gerekli, ancak kullanılamıyor. "{replacementFont}" ile gösteriliyor.',
    fontMissedReplacement: '"{font}" ("{replacement}" ile gösteriliyor)',
    failedToGetAvaiableFonts: '"{url}" adresinden yazı tipleri alınamadı!',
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
  },
  progress: {
    start: 'Dosya ayrıştırma başlatılıyor ...',
    parse: 'Dosya ayrıştırılıyor ...',
    font: 'Bu çizim için gerekli yazı tipleri indiriliyor ...',
    ltype: 'Çizgi tipleri ayrıştırılıyor ...',
    style: 'Metin stilleri ayrıştırılıyor ...',
    dimstyle: 'Ölçülendirme stilleri ayrıştırılıyor ...',
    layer: 'Katmanlar ayrıştırılıyor ...',
    vport: 'Görüntü portları ayrıştırılıyor ...',
    blockrecord: 'Blok kaydı ayrıştırılıyor ...',
    header: 'Başlık ayrıştırılıyor ...',
    block: 'Bloklar ayrıştırılıyor ...',
    entity: 'Nesneler ayrıştırılıyor ...',
    object: 'Adlandırılmış sözlükler ayrıştırılıyor ...',
    rendering: 'Çizim render ediliyor ...',
    end: 'Tamamlandı!'
  },
  about: {
    title: 'Hakkında',
    close: 'Kapat',
    tagline: 'DWG ve DXF için web CAD altyapısı.',
    website: 'Web sitesi',
    docs: 'Belgeler',
    repository: 'GitHub',
    copyright: '© {year} mlightcad. Tüm hakları saklıdır.',
    ok: 'Tamam'
  },
  mouseBindings: acapMouseBindingLabels,
  optionsDlg: {
    title: 'Seçenekler',
    close: 'Kapat',
    ok: 'Tamam',
    cancel: 'İptal',
    apply: 'Uygula',
    tabDisplay: 'Görüntü',
    tabSelection: 'Seçim',
    windowElements: 'Pencere Öğeleri',
    colorTheme: 'Renk teması',
    themeDark: 'Koyu',
    themeLight: 'Açık',
    layoutElements: 'Yerleşim Öğeleri',
    displayLayoutTabs: 'Yerleşim ve Model sekmelerini görüntüle',
    crosshairSize: 'Artı imleç boyutu',
    navigationPerformance: 'Gezinme Performansı',
    navigationQuality: 'Kaydırma ve yörünge kalitesi',
    navigationQualityPerformance: 'Performans',
    navigationQualityBalanced: 'Dengeli',
    navigationQualityQuality: 'Kalite',
    pickboxSize: 'Seçim kutusu boyutu',
    gripSize: 'Tutamak boyutu',
    selectionModes: 'Seçim modları',
    selectionEffectColor: 'Seçim efekti rengi',
    colorDefault: 'Varsayılan',
    grips: 'Tutamaklar',
    gripObjLimit: 'Tutamakların görüntülenmesi için nesne seçim sınırı',
    on: 'Açık',
    off: 'Kapalı'
  },
  ucsIconDlg: {
    title: 'UCS Simgesi',
    close: 'Kapat',
    ok: 'Tamam',
    cancel: 'İptal',
    lineWidth: 'Çizgi kalınlığı',
    size: 'UCS simgesi boyutu',
    sizeHint: 'Görüntü alanının yüzdesi (5–95)',
    modelColor: 'Model alanı simge rengi',
    layoutColor: 'Yerleşim sekmesi simge rengi',
    applySingleColor: 'Tek renk uygula',
    on: 'Açık',
    off: 'Kapalı',
    colorTitle: 'Renk Seç',
    colorIndex: 'Renk İndeksi: ',
    colorRgb: 'RGB: ',
    colorInput: 'Renk',
    colorInputPlaceholder: '1–255'
  },
  drawStyle: {
    color: 'Renk',
    fontSize: 'Yazı yüksekliği'
  },
  shortCutToolbar: {
    more: 'Daha fazla',
    undo: 'Geri al',
    redo: 'Yinele',
    erase: 'Sil',
    copy: 'Kopyala',
    cut: 'Kes',
    paste: 'Yapıştır',
    collapse: 'Araç çubuğunu daralt',
    expand: 'Araç çubuğunu genişlet'
  },
  textHeight: {
    title: 'Yazı Yüksekliği',
    close: 'Kapat',
    ok: 'Tamam',
    cancel: 'İptal',
    adaptive: 'Ekrana uyarla',
    custom: 'Özel yazı yüksekliği',
    customPlaceholder: 'Dünya yüksekliği',
    fromScreen: 'Ekran boyutundan',
    fromScreenHint:
      'Geçerli yakınlaştırmada ekranda istediğiniz yazı boyutunu girin. Sabit bir dünya yüksekliğine dönüştürülür; sonra yakınlaştırınca bu yükseklik değişmez.',
    screenPxPlaceholder: 'Yazı boyutu',
    screenUnit: 'px',
    convert: 'Dönüştür'
  },
  entityPick: {
    cancel: 'Seçimi iptal et'
  },
  colorPicker: {
    title: 'Renk Seç',
    close: 'Kapat',
    ok: 'Tamam',
    cancel: 'İptal',
    index: 'Renk İndeksi: ',
    rgb: 'RGB: ',
    input: 'Renk',
    inputPlaceholder: '1-255 veya #RRGGBB'
  },
  touchPointTutorial: {
    title: 'Noktalar nasıl hassas seçilir?',
    description:
      'Ekranda yaklaşık 0,5 saniye basılı tutun. Parmağınızın üstünde bir artı belirir ve hareket ederken geometriye yapışarak daha doğru seçim yapmanızı sağlar.',
    snoozeToday: 'Bugün tekrar hatırlatma',
    hideForever: 'Bir daha hatırlatma',
    ok: 'Anladım'
  },
  dataSource: {
    open: 'Aç',
    local: 'Yerel dosya',
    url: 'URL\'den',
    openFrom: '{name} konumundan aç',
    signInTo: '{name} oturumu aç',
    signOutOf: '{name} oturumunu kapat',
    signOutOfAccount: '{name} oturumunu kapat ({account})',
    urlDialogTitle: 'URL\'den aç',
    urlDialogHint: '.dwg veya .dxf dosyasının URL\'sini girin.',
    urlPlaceholder: 'https://example.com/drawing.dwg',
    cancel: 'İptal',
    onedrive: 'OneDrive',
    googledrive: 'Google Drive',
    or: 'veya',
    dropFile: 'Dosyayı buraya bırakın veya',
    browse: 'göz atın',
    dropOrBrowse: 'DWG veya DXF dosyasını buraya bırakın veya göz atın',
    newDrawing: 'Yeni çizim',
    source: 'Kaynak',
    unavailable: 'Bu kaynak henüz kullanılamıyor.',
    selectFile: 'Dosya seç',
    signInRequired: 'Dosya seçmek için önce oturum açın.',
    downloading: 'Dosya indiriliyor ...'
  },
  dockPanel: {
    close: 'Paneli kapat',
    dockSide: 'Yerleşim kenarı',
    dockTop: 'Üste yerleştir',
    dockBottom: 'Alta yerleştir',
    dockLeft: 'Sola yerleştir',
    dockRight: 'Sağa yerleştir',
    moreTabs: 'Diğer sekmeler',
    resize: 'Panel boyutunu ayarla',
    tab: {
      layers: 'Katmanlar',
      review: 'İnceleme',
      find: 'Bul',
      measurements: 'Ölçümler'
    }
  },
  viewCube: acapViewCubeLabels
}
