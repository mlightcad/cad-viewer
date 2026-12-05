export default {
  command: {
    ACAD: {
      quit: {
        description: 'الخروج من التطبيق وإغلاق جميع الرسومات المفتوحة'
      },
      exit: {
        description: 'الخروج من التطبيق وإغلاق جميع الرسومات المفتوحة'
      }
    }
  },

  example: {
    fileUpload: {
      productMark: 'M',
      productName: 'MLightCAD',
      productAccent: 'المحرر',
      versionTag: 'v{version}',
      title: 'افتح رسومات DWG و DXF في المتصفح',
      subtitle: 'تحليل محلي — دون الحاجة إلى خادم CAD',
      fontCdnNotice:
        'إذا كنت في بلد أو منطقة تفرض قيودًا على الوصول إلى الشبكة، فيرجى تشغيل VPN. ملفات الخطوط الافتراضية مستضافة على GitHub؛ وعند تقييد الوصول يكون تحميلها بطيئًا جدًا، مما قد يبطئ فتح الرسومات أو يمنع عرض النصوص بشكل صحيح.',
      newDrawing: 'رسم جديد',
      or: 'أو',
      dropFile: 'أسقط الملف هنا أو',
      browse: 'تصفح',

      language: 'اللغة',
      website: 'الموقع الرسمي',
      docs: 'مركز التوثيق',
      github: 'GitHub',
      copyright: '© MLightCAD',

      openOptions: 'خيارات الفتح',

      initialView: 'العرض الأولي',
      auto: 'تلقائي',
      autoHint: 'استنادًا إلى وضع الوصول',
      extents: 'حدود الرسم',
      extentsHint: 'ملاءمة الرسم للعرض',
      saved: 'محفوظ',
      savedHint: 'العرض المحفوظ في AutoCAD',

      accessMode: 'وضع الوصول',
      read: 'قراءة',
      readHint: 'عرض فقط',
      review: 'مراجعة',
      reviewHint: 'عرض ومراجعة',
      write: 'تحرير',
      writeHint: 'وصول كامل',

      textRendering: 'عرض النص',
      worker: 'عامل خلفي',
      workerHint: 'أسرع ويستخدم ذاكرة أكثر',
      mainThread: 'المسار الرئيسي',
      mainThreadHint: 'أبطأ ويستخدم ذاكرة أقل',

      progressive: 'العرض التدريجي',
      progressiveRendering: 'العرض التدريجي',
      on: 'تشغيل',
      progressiveOnHint:
        'قفل الواجهة حتى انتهاء التحليل/التحويل؛ ثم التحريك/التكبير أثناء تحميل المشهد',
      off: 'إيقاف',
      progressiveOffHint: 'الانتظار حتى اكتمال تحويل الكيانات والنص',

      nonPlottable: 'غير قابل للطباعة',
      nonPlottableLayers: 'الطبقات غير القابلة للطباعة',
      hide: 'إخفاء',
      hideHint: 'الإعداد الافتراضي لعارض الويب',
      show: 'إظهار',
      showHint: 'سلوك محرر AutoCAD',

      curveQuality: 'جودة المنحنيات',
      navigationQuality: 'التحريك والدوران المداري',
      navigationPerformance: 'الأداء',
      navigationBalanced: 'متوازن',
      navigationFullDetail: 'الجودة',
      navigationPerformanceHint:
        'إخفاء التفاصيل الصغيرة أثناء التنقل واستعادتها عند التوقف',
      navigationBalancedHint: 'إخفاء التفاصيل الدقيقة جدًا فقط أثناء التنقل',
      navigationFullDetailHint:
        'الاحتفاظ بجميع التفاصيل أثناء التحريك والدوران المداري',
      curveDraft: 'ذاكرة',
      curveDraftHint: 'رؤوس أقل وملفات أصغر',
      curveStandard: 'قياسي',
      curveStandardHint: 'متوازن (100 ضلع لكل دائرة)',
      curveHigh: 'جودة',
      curveHighHint: 'منحنيات أنعم وذاكرة أكبر',

      paperSpaceBackground: 'خلفية الورق',
      paperSpaceWhite: 'أبيض',
      paperSpaceWhiteHint: 'سطح المكتب CAD / معاينة الطباعة',
      paperSpaceBlack: 'أسود',
      paperSpaceBlackHint: 'تفضيل عارض الويب',

      export: 'تصدير',
      exportEnable: 'تمكين',
      exportEnableHint: 'السماح بتصدير DXF/HTML/PDF/SVG/PNG',
      exportDisable: 'تعطيل',
      exportDisableHint: 'إخفاء أوامر التصدير وعناصر قائمة File',

      invalidFileType: 'نوع الملف غير صالح. يرجى اختيار ملف DWG أو DXF.'
    }
  }
}
