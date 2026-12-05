export const acapMouseBindingLabels = {
  title: 'تعيينات الماوس',
  close: 'إغلاق',
  mode2d: 'عرض ثنائي الأبعاد',
  mode3d: 'وضع الدوران ثلاثي الأبعاد',
  select: 'تحديد / اختيار نقطة',
  pan: 'تحريك العرض',
  orbit: 'تدوير العرض',
  confirm: 'تأكيد الأمر',
  button: 'زر الماوس',
  left: 'الزر الأيسر',
  middle: 'الزر الأوسط',
  right: 'الزر الأيمن',
  hint: 'تستخدم عجلة الماوس للتكبير دائماً. تؤكد النقرة الأمر، ويحرك السحب العرض أو يدوره.',
  conflict: 'لا يمكن لهذه الإجراءات استخدام زر الماوس نفسه:',
  reset: 'استعادة الإعدادات الافتراضية المضمنة',
  cancel: 'إلغاء',
  save: 'حفظ'
}

export const acapViewCubeLabels = {
  top: 'أعلى',
  bottom: 'أسفل',
  front: 'أمام',
  back: 'خلف',
  left: 'يسار',
  right: 'يمين',
  compassAria: 'بوصلة ViewCube',
  home: 'العرض الرئيسي',
  setHome: 'تعيين العرض الحالي كرئيسي',
  rollCw: 'تدوير العرض باتجاه عقارب الساعة',
  rollCcw: 'تدوير العرض عكس عقارب الساعة',
  ucsMenu: 'قائمة UCS',
  ucsWorld: 'العالم',
  ucsPrevious: 'السابق',
  ucsUnnamed: 'بدون اسم'
}

export default {
  document: {
    untitled: 'بلا عنوان'
  },
  commandLine: {
    noLast: '(لا يوجد أمر سابق)',
    unknownCommand: 'أمر غير معروف',
    executed: 'تم تنفيذ الأمر',
    showHistory: 'عرض سجل الأوامر',
    placeholder: 'اكتب أمرًا',
    showMessages: 'عرض سجل الرسائل',
    canceled: '*تم الإلغاء*',
    noHistory: '(لا يوجد سجل)',
    invalidInput: 'إدخال غير صالح.',
    close: 'إغلاق سطر الأوامر'
  },
  mobileCommand: {
    length: 'الطول',
    angle: 'الزاوية',
    dx: 'ΔX',
    dy: 'ΔY',
    x: 'X',
    y: 'Y',
    confirm: 'تأكيد',
    cancel: 'إلغاء',
    help: 'مساعدة',
    back: 'رجوع',
    collapse: 'طي',
    expand: 'توسيع'
  },
  inputManager: {
    firstCorner: 'حدد الركن الأول أو',
    secondCorner: 'حدد الركن الثاني أو'
  },
  message: {
    onLockedLayer: 'على طبقة مقفلة.',
    fetchingDrawingFile: 'جارٍ جلب ملف الرسم ...',
    exportingDxf: 'جارٍ تصدير DXF ...',
    exportingPdf: 'جارٍ تصدير PDF ...',
    exportingSvg: 'جارٍ تصدير SVG ...',
    calculatingSmartExtents: 'جارٍ حساب الملاءمة الذكية ...',
    copyingToClipboard: 'جارٍ النسخ إلى الحافظة ...',
    cuttingToClipboard: 'جارٍ القص ...',
    pastingFromClipboard: 'جارٍ اللصق ...',
    importingPdf: 'جارٍ استيراد PDF ...',
    exportingEntityPreview: 'جارٍ تصدير الصورة ...',
    collectingMemoryProfile: 'جارٍ تحليل الذاكرة ...',
    fontCached: 'تم تخزين الخط بنجاح',
    fontCacheFailed: 'فشل تخزين الخط',
    fontsNotFound: 'خطوط غير موجودة في مستودع الخطوط: {fonts}.',
    fontsNotLoaded: 'تعذر تحميل الخطوط: {fonts}.',
    fontMissedInDrawing:
      'الخط "{font}" مطلوب بواسطة {count} من كائنات النص ولكنه غير متاح. يتم العرض باستخدام "{replacementFont}".',
    fontMissedReplacement: '"{font}" (يُعرض بـ "{replacement}")',
    failedToGetAvaiableFonts: 'تعذر الحصول على الخطوط من "{url}"!',
    failedToOpenFile: 'فشل فتح الملف "{fileName}"!',
    failedToOpenFileToast:
      'فشل فتح "{fileName}". راجع مركز الإشعارات للتفاصيل.',
    failedToOpenFileWorkerOom:
      'فشل فتح "{fileName}". فشل التحليل بسبب نفاد الذاكرة المتاحة (محلل LibreDWG). يمكنك النقر على {dwgParserLink} لشراء محلل DWG التجاري وفتح الرسومات الكبيرة دون حدوث هذا الانهيار.',
    failedToOpenFileWorkerOomLink: 'هذه الصفحة',
    failedToOpenFileWorkerTimeout:
      'فشل فتح "{fileName}". انتهت مهلة العملية أثناء تحليل الرسم.',
    failedToOpenFileFontLoadFailed:
      'فشل فتح "{fileName}". تعذر تحميل الخطوط المطلوبة.',
    failedToOpenFileLicenseExpired:
      'فشل فتح "{fileName}". انتهت صلاحية ترخيص محول DWG.',
    failedToOpenFileLicenseInvalid:
      'فشل فتح "{fileName}". ترخيص محول DWG مفقود أو غير صالح.',
    unknownEntities:
      'يحتوي هذا الرسم على {count} عنصر غير معروف أو غير مدعوم. لن يتم عرض هذه العناصر.',
    tianzhengEntities:
      'يحتوي هذا الرسم على كيانات مخصصة من TArch / Tianzheng (أو جهات خارجية مشابهة) (حوالي {count}). لا يمكن تحليلها بالكامل في هذه البيئة، لذلك قد لا يُعرض بعض المحتوى.',
    emptyProxyEntities:
      'يحتوي هذا الرسم على {count} كيان مخصص بدون رسومات وكيلة. لن يتم عرض هذه العناصر.'
  },
  notification: {
    center: {
      title: 'الإشعارات',
      clearAll: 'مسح الكل',
      noNotifications: 'لا توجد إشعارات'
    },
    group: {
      fontMissed: 'خطوط مفقودة',
      fontMissedSummary: '{count} رسائل متعلقة بالخطوط. انقر للتفاصيل.',
      unsupportedEntities: 'كيانات غير مدعومة',
      unsupportedEntitiesSummary:
        '{count} رسائل متعلقة بالتحليل. انقر للتفاصيل.',
      genericSummary: '{count} رسائل. انقر للتفاصيل.'
    },
    title: {
      failedToOpenFile: 'فشل فتح الملف',
      failedToOpenFileWorkerOom: 'نفاد الذاكرة',
      failedToOpenFileWorkerTimeout: 'انتهت مهلة فتح الرسم',
      failedToOpenFileFontLoadFailed: 'فشل تحميل الخطوط',
      failedToOpenFileLicenseExpired: 'انتهت صلاحية الترخيص',
      failedToOpenFileLicenseInvalid: 'ترخيص غير صالح',
      fontNotFound: 'الخط غير موجود',
      fontNotLoaded: 'لم يتم تحميل الخط',
      parsingWarning: 'مشكلات أثناء تحليل الرسم',
      systemMessage: 'رسالة النظام',
      systemWarning: 'تحذير النظام',
      systemError: 'خطأ النظام',
      systemInfo: 'معلومات النظام'
    }
  },
  progress: {
    start: 'بدء تحليل الملف ...',
    parse: 'جارٍ تحليل الملف ...',
    font: 'جارٍ تنزيل الخطوط المطلوبة لهذا الرسم ...',
    ltype: 'جارٍ تحليل أنواع الخطوط ...',
    style: 'جارٍ تحليل أنماط النص ...',
    dimstyle: 'جارٍ تحليل أنماط الأبعاد ...',
    layer: 'جارٍ تحليل الطبقات ...',
    vport: 'جارٍ تحليل منافذ العرض ...',
    blockrecord: 'جارٍ تحليل سجلات الكتل ...',
    header: 'جارٍ تحليل رأس الملف ...',
    block: 'جارٍ تحليل الكتل ...',
    entity: 'جارٍ تحليل العناصر ...',
    object: 'جارٍ تحليل القواميس المسماة ...',
    rendering: 'جارٍ عرض الرسم ...',
    end: 'اكتمل!'
  },
  about: {
    title: 'حول',
    close: 'إغلاق',
    tagline: 'بنية تحتية لـ CAD على الويب لملفات DWG وDXF.',
    website: 'الموقع الإلكتروني',
    docs: 'التوثيق',
    repository: 'GitHub',
    copyright: '© {year} mlightcad. جميع الحقوق محفوظة.',
    ok: 'موافق'
  },
  mouseBindings: acapMouseBindingLabels,
  optionsDlg: {
    title: 'خيارات',
    close: 'إغلاق',
    ok: 'موافق',
    cancel: 'إلغاء',
    apply: 'تطبيق',
    tabDisplay: 'العرض',
    tabSelection: 'التحديد',
    windowElements: 'عناصر النافذة',
    colorTheme: 'سمة الألوان',
    themeDark: 'داكن',
    themeLight: 'فاتح',
    layoutElements: 'عناصر التخطيط',
    displayLayoutTabs: 'عرض علامات تبويب التخطيط والنموذج',
    crosshairSize: 'حجم الشعيرات المتصالبة',
    navigationPerformance: 'أداء التنقل',
    navigationQuality: 'جودة التحريك والدوران المداري',
    navigationQualityPerformance: 'الأداء',
    navigationQualityBalanced: 'متوازن',
    navigationQualityQuality: 'الجودة',
    pickboxSize: 'حجم مربع الالتقاط',
    gripSize: 'حجم المقابض',
    selectionModes: 'أوضاع التحديد',
    selectionEffectColor: 'لون تأثير التحديد',
    colorDefault: 'افتراضي',
    grips: 'المقابض',
    gripObjLimit: 'حد تحديد الكائنات لعرض المقابض',
    on: 'تشغيل',
    off: 'إيقاف'
  },
  ucsIconDlg: {
    title: 'أيقونة UCS',
    close: 'إغلاق',
    ok: 'موافق',
    cancel: 'إلغاء',
    lineWidth: 'عرض الخط',
    size: 'حجم أيقونة UCS',
    sizeHint: 'نسبة من منفذ العرض (5–95)',
    modelColor: 'لون أيقونة مساحة النموذج',
    layoutColor: 'لون أيقونة علامة تبويب التخطيط',
    applySingleColor: 'تطبيق لون واحد',
    on: 'تشغيل',
    off: 'إيقاف',
    colorTitle: 'تحديد اللون',
    colorIndex: 'فهرس اللون: ',
    colorRgb: 'RGB: ',
    colorInput: 'اللون',
    colorInputPlaceholder: '1–255'
  },
  drawStyle: {
    color: 'اللون',
    fontSize: 'ارتفاع النص'
  },
  shortCutToolbar: {
    more: 'المزيد',
    undo: 'تراجع',
    redo: 'إعادة',
    erase: 'حذف',
    copy: 'نسخ',
    cut: 'قص',
    paste: 'لصق',
    collapse: 'طي شريط الأدوات',
    expand: 'توسيع شريط الأدوات'
  },
  textHeight: {
    title: 'ارتفاع النص',
    close: 'إغلاق',
    ok: 'موافق',
    cancel: 'إلغاء',
    adaptive: 'ملاءمة الشاشة',
    custom: 'ارتفاع نص مخصص',
    customPlaceholder: 'ارتفاع العالم',
    fromScreen: 'من حجم الشاشة',
    fromScreenHint:
      'أدخل حجم النص المطلوب على الشاشة عند التكبير الحالي. يُحوَّل إلى ارتفاع ثابت في إحداثيات الرسم ويبقى كما هو عند تغيير التكبير لاحقًا.',
    screenPxPlaceholder: 'حجم الخط',
    screenUnit: 'px',
    convert: 'تحويل'
  },
  entityPick: {
    cancel: 'إلغاء التحديد'
  },
  colorPicker: {
    title: 'تحديد اللون',
    close: 'إغلاق',
    ok: 'موافق',
    cancel: 'إلغاء',
    index: 'فهرس اللون: ',
    rgb: 'RGB: ',
    input: 'اللون',
    inputPlaceholder: '1-255 أو #RRGGBB'
  },
  touchPointTutorial: {
    title: 'كيف أختار النقاط بدقة؟',
    description:
      'اضغط مطولاً على الشاشة لمدة نصف ثانية تقريباً. يظهر صليب فوق إصبعك ويتبعه أثناء الحركة ويلتقط إلى الهندسة لاختيار أدق.',
    snoozeToday: 'لا تذكرني اليوم',
    hideForever: 'لا تذكرني مرة أخرى',
    ok: 'فهمت'
  },
  dataSource: {
    open: 'فتح',
    local: 'ملف محلي',
    url: 'من عنوان URL',
    openFrom: 'فتح من {name}',
    signInTo: 'تسجيل الدخول إلى {name}',
    signOutOf: 'تسجيل الخروج من {name}',
    signOutOfAccount: 'تسجيل الخروج من {name} ({account})',
    urlDialogTitle: 'فتح من عنوان URL',
    urlDialogHint: 'أدخل عنوان URL لملف .dwg أو .dxf.',
    urlPlaceholder: 'https://example.com/drawing.dwg',
    cancel: 'إلغاء',
    onedrive: 'OneDrive',
    googledrive: 'Google Drive',
    or: 'أو',
    dropFile: 'أسقط ملفًا هنا أو',
    browse: 'تصفح',
    dropOrBrowse: 'أسقط ملف DWG أو DXF هنا، أو تصفح',
    newDrawing: 'رسم جديد',
    source: 'المصدر',
    unavailable: 'هذا المصدر غير متاح حاليًا.',
    selectFile: 'اختيار ملف',
    signInRequired: 'سجّل الدخول أولاً لاختيار ملف.',
    downloading: 'جارٍ تنزيل الملف ...'
  },
  dockPanel: {
    close: 'إغلاق اللوحة',
    dockSide: 'جهة الإرساء',
    dockTop: 'إرساء بالأعلى',
    dockBottom: 'إرساء بالأسفل',
    dockLeft: 'إرساء باليسار',
    dockRight: 'إرساء باليمين',
    moreTabs: 'المزيد من علامات التبويب',
    resize: 'تغيير حجم اللوحة',
    tab: {
      layers: 'الطبقات',
      review: 'المراجعة',
      find: 'بحث',
      measurements: 'القياسات'
    }
  },
  viewCube: acapViewCubeLabels
}
