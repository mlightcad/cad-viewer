---
title: 'ترقية cad-simple-viewer و cad-editor'
---

# ترقية cad-simple-viewer و cad-editor

يشرح هذا الدليل كيفية ترقية `@mlightcad/cad-simple-viewer` و`@mlightcad/cad-editor` بأمان — ولماذا لا يمكن رفعهما بمعزل عن غيرهما، وأي الحزم ذات الصلة يجب أن تتحرك معًا، وطريقتان موثوقتان لتحديد مجموعة الإصدارات المتوافقة الصحيحة لأي إصدار معين.

::: info `PICKBOX` يتوافق مع معنى الارتفاع في AutoCAD
بدءًا من الإصدار الذي يتضمن هذا التغيير (ومع `@mlightcad/data-model` المطابق)، يمثّل `PICKBOX` **الارتفاع الكامل** لهدف تحديد الكائنات بالبكسل — بنفس معنى AutoCAD — وليس نصف الحجم. تتغير القيمة الافتراضية من **10** إلى **3** كما في AutoCAD (النطاق **0–50**). تتبع معاينة مربع الحوار «خيارات»، ومربع التقاط المؤشر المتقاطع، ونصف قطر إصابة الالتقاط (`selectionBoxSize` = `PICKBOX / 2`) هذه القيمة. إذا كنت قد خزّنت `PICKBOX` كبيرًا وفق تفسير نصف الحجم القديم، فأعد ضبطه بعد الترقية.
:::

::: info الجودة الافتراضية للتحريك/الدوران المداري هي التفاصيل الكاملة
بدءًا من الإصدار الذي يتضمن هذا التغيير، أصبحت القيمة الافتراضية لـ **`AcApSettings.navigationQuality`** هي **`quality`** (كانت `performance`) حتى يبقى كل التفاصيل أثناء السحب بالزر الأوسط. ما زال الأداء / المتوازن يخفيان الكائنات الأصغر من 6 / 3 بكسلات أثناء الإيماءة. يشترك خيارات ← العرض وقائمة Orbit في شريط الحالة في التحكم الثلاثي نفسه.

المضيفون الذين اعتمدوا على التبسيط الدائم السابق:

- استدعِ `configure({ defaults: { navigationQuality: 'performance' } })` قبل أول وصول إلى `AcApSettingManager.instance`.
- احذف أي استخدام لإعداد `isNavigationLodEnabled` القصير الأمد إن وُجد؛ تُزال القيم المخزّنة عند التحميل.
:::

## 1.9.0: تفضيلات التنقل وUCS

يضيف هذا الإصدار تفضيل `AcApSettings.navigationQuality`، إضافةً إلى القيم الافتراضية التي يحددها المضيف عبر `AcApSettingManager.configure({ defaults })`. لا يحتاج المضيفون الحاليون إلى ترحيل: تُطبّق القيم الافتراضية المضمنة تلقائيًا، وتتقدم تفضيلات المستخدم على القيم الافتراضية للمضيف، كما أن أساليب الدوران الحر الجديدة في `AcTrView2d` إضافية. اضبط قيم المضيف قبل أول وصول إلى `AcApSettingManager.instance`. راجع أيضًا ملاحظة **الجودة الافتراضية للتحريك/الدوران المداري هي التفاصيل الكاملة** أعلاه لتغيير الافتراضي اللاحق.

يضيف الإصدار أيضًا `AcApSettings.mouseBindings`. تحافظ الإيماءات المضمنة على عناصر التحكم السابقة. يجب على الشيفرة التي تنشئ كائن `AcApSettings` كاملًا إضافة `mouseBindings`، مثل `mouseBindings: acapDefaultMouseBindings()`؛ ولا يحتاج مستخدمو `Partial<AcApSettings>` إلى تعديل. يمكن للمضيف التحقق من القيم الافتراضية الجزئية باستخدام `acapResolveMouseBindings` قبل تمريرها إلى `configure`. تتقدم تفضيلات الفأرة المحفوظة على قيم المضيف، وعند استعادة القيم المضمنة وحفظها في مربع الحوار تصبح تفضيل المستخدم.

::: info واجهة الإضافات تأتي من `AcApUiRegistry`
بدءًا من الإصدار الذي يتضمن هذا التغيير، مجموعات الشريط وصفوف ملف ← تصدير وأزرار شريط الأدوات في الواجهة البسيطة وألسنة اللوحة التي تخص إضافةً ما تُعلَن من وحدة `/register` الخاصة بتلك الإضافة عبر **`AcApUiRegistry`**. المضيف يرسم ما هو مسجّل فقط. الحزمة غير المثبّتة لا تُظهر واجهة.

الترحيل:

- لم يعد `@mlightcad/cad-editor` يضم أزرار الوكيل وإعدادات النموذج والسكريبت وPDF وHTML وSVG. يحمّل `@mlightcad/cad-pdf-plugin/register` و`@mlightcad/cad-html-plugin/register` و`@mlightcad/cad-svg-plugin/register` عبر `import()` الديناميكي، كما يفعل مع الوكيل وLLM والسكريبت وPaddleOCR. أبقِ هذه المحدّدات external عند تجميع المحرّر.
- أُزيلت أعلام `store.features` (`agentPlugin` و`llmPlugin` و`paddleOcrPlugin` و`scriptPlugin`).
- تستدعي الإضافة `AcApUiRegistry.register` من `/register` مع مجموعات الشريط وصفوف قائمة `file.export` ودالة `mount` للوحة ورسائل اللغات. يظهر الزر فور تنفيذ `/register`، وتُحمَّل الوحدة الثقيلة عند الأمر.
- تبني الواجهة البسيطة قائمة التصدير وأزرار شريط الأدوات الإضافية من السجل نفسه. أزل أزرار الوكيل والسكريبت المكتوبة يدويًا.
- تبقى `setAgentPaletteOpener` و`setCadScriptPaletteOpener` للمضيفين الذين لا يفتحون معرّفات لوحات السجل. يفتح `cad-editor` والواجهة البسيطة هذه المعرّفات بنفسيهما.
- يفتح `chtml` و`cpdf` حوارات بلا إطار واجهة داخل `cad-html-plugin` و`cad-pdf-plugin`. في المتصفح تسجّلهما وحدة `/register`، وعند التأكيد يُحمَّل الملحق عبر `-chtml` / `-cpdf`. تمرّر البيئات بلا واجهة `dialog: false` ليبقى `chtml` و`cpdf` موجهَي سطر أوامر. حُذف حوارا Vue `MlExportHtmlDlg` / `MlExportPdfDlg` وفئتا الأمر في المحرّر.
  :::

::: info واجهة Simple UI أصبحت داخل `cad-simple-viewer`
بدءًا من الإصدار الذي يتضمن هذا التغيير، **تمت إزالة `@mlightcad/cad-simple-ui-plugin`**. شريط الأدوات وعلامات الإرساء و`AcApPaletteHost` الافتراضي موجودة في **`@mlightcad/cad-simple-viewer`**. فعّل عبر `simpleUi` (مفعّل افتراضيًا)؛ ولـ `cad-editor` / CLI استخدم `simpleUi: false`. تمت إزالة المسار الفرعي `@mlightcad/cad-simple-viewer/find`؛ استورد واجهات البحث من `@mlightcad/cad-simple-viewer`. أُزيلت المسارات الفرعية `/simple-ui` و`/find`.
:::

::: info نقل واجهة لوحة الإرساء إلى `cad-simple-viewer`
تعيش واجهة **لوحة الإرساء** (`AcUiDockPanel`) في **`@mlightcad/cad-simple-viewer`**. تُركّب واجهة simple UI المدمجة محتوى التبويبات (الطبقات / البحث / المراجعة / القياسات) على هذا الـ dock وتسجّل `AcApPaletteHost`؛ بينما يسجّل `cad-editor` مضيف لوحة أدوات Vue.

الترحيل:

- استورد `AcUiDockPanel` و`AcUiDockPanelTab` و`AcUiDockPanelSide` من `@mlightcad/cad-simple-viewer`.
- مفاتيح الترجمة ضمن **`main.dockPanel.*`**.
- بدون مضيف يستخدم `AcApPaletteService.open` لوحة `AcUiDockPanel` (إرساء يمين / ورقة هاتف).
- التبويبات المسماة عبر `AcApPaletteService.openNamedTab` / `ACAP_PALETTE_NAMED_TAB` و**تتطلب مضيفاً مسجّلاً** (لا يوجد مسار احتياطي للإرساء للتبويبات المسماة). لوحات `HTMLElement` المستضافة ما زالت تستخدم `AcApPaletteService.open`.
  :::

::: info PaddleOCR المحلي (`@mlightcad/cad-paddleocr-plugin`)
بدءًا من الإصدار الذي يتضمن هذا التغيير، يمكن للمضيف تثبيت **`@mlightcad/cad-paddleocr-plugin`** للتعرّف البصري على النص المفكّك من PDF داخل المتصفح (`pdftext` / OCR عند الاستيراد). تسجّل معرّف `paddleocr` في `AcApTextRecognitionService`؛ وتُحمَّل ملفات Wasm ونماذج ONNX عند أول طلب OCR فقط. تعرض قائمة «التعرّف على النص المفكّك» عند الاستيراد كل خيار OCR _متاح_: PaddleOCR المحلي وكل **نموذج** LLM مُعدّ ويدعم الصور (مثل `kkidc — model-id`)، وليس صفًا واحدًا لكل مزوّد.

الترحيل:

- ثبّت `@mlightcad/cad-paddleocr-plugin` واستدعِ `registerLazyPaddleOcrPlugin` **قبل** `registerLazyLlmPlugin` حتى تعود الأسطر غير المقروءة إلى نموذج الرؤية. تقوم `@mlightcad/cad-editor` بذلك تلقائيًا عند تثبيت الحزمة.
- قدّم ملفات wasm الخاصة بـ ONNX Runtime Web من نفس المنشأ (تستخدم العروض التوضيحية `./vendor/onnxruntime/`) ومرّر `wasmPaths`.
- يمكن التحقق من تسجيل معرّف معيّن عبر `AcApTextRecognitionService.has(id)` (مثلًا تخطّي تلميح «OCR غير مُعدّ» الخاص بـ LLM عند وجود `paddleocr`).

```ts
import { registerLazyPaddleOcrPlugin } from '@mlightcad/cad-paddleocr-plugin/register'
import { registerLazyLlmPlugin } from '@mlightcad/cad-llm-plugin/register'

registerLazyPaddleOcrPlugin(pluginManager, {
  wasmPaths: './vendor/onnxruntime/'
})
registerLazyLlmPlugin(pluginManager)
```

:::

::: info إعدادات نموذج الذكاء الاصطناعي المشتركة (`@mlightcad/cad-llm-plugin`)
بدءًا من الإصدار الذي يتضمن هذا التغيير، تنتقل إعدادات مزودي LLM من `@mlightcad/cad-agent-plugin` إلى الحزمة الجديدة **`@mlightcad/cad-llm-plugin`**، فيتشارك وكيل CAD والتعرف على النص في `pdftext` (OCR) إعدادًا واحدًا. تضيف الحزمة الجديدة الأمر **LLMSETTINGS** ومربع حوار إعدادات لا يعتمد على إطار واجهة مستخدم (متاح أيضًا من علامة تبويب AI في الشريط ضمن `@mlightcad/cad-editor`)، وتضيف `@mlightcad/cad-simple-viewer` الخدمة `AcApLlmSettingsService` حتى تتمكن أي ميزة من فتح مربع الحوار أو التحقق من إعداد نموذج يدعم الصور.

ترحيل التطبيقات المضيفة:

- ثبّت `@mlightcad/cad-llm-plugin` (أصبحت تبعية peer للحزمة `@mlightcad/cad-agent-plugin`) واستدعِ `registerLazyLlmPlugin` بجانب `registerLazyAgentPlugin`. تقوم `@mlightcad/cad-editor` بذلك تلقائيًا عند تثبيت الحزمة.
- لم تعد `registerLazyAgentPlugin` تسجّل أداة التعرف على النص. أصبح معرّف الأداة `cad-llm` (كان `cad-agent`) وتسجّلها `registerLazyLlmPlugin`. أصبحت `acapAgentRecognizeText` / `cleanRecognizedText` الآن `acapLlmRecognizeText` / `acapLlmCleanRecognizedText` في `@mlightcad/cad-llm-plugin`.
- حلّ مربع الحوار محل بطاقة الإعدادات المضمنة في لوحة الوكيل، ويفتح زر الترس الأمر LLMSETTINGS.
- تبقى الإعدادات المحفوظة كما هي: لم يتغير مفتاح `localStorage` المسمى `cad-agent-plugin.llm-config`.
- عندما يدعم النموذج المستخدم النص فقط، يستخدم OCR أول نموذج مُعدّ يدعم الصور.

```ts
import { registerLazyAgentPlugin } from '@mlightcad/cad-agent-plugin/register'
import { registerLazyLlmPlugin } from '@mlightcad/cad-llm-plugin/register'

registerLazyLlmPlugin(pluginManager)
registerLazyAgentPlugin(pluginManager)
```

:::

::: info استيراد PDF: أصبح `ipdf` الآن `PDFIMPORT` / `-PDFIMPORT`
بدءًا من الإصدار الذي يتضمن هذا التغيير (1.8.0)، يستخدم أمر استيراد PDF في `@mlightcad/cad-pdf-plugin` أسماء AutoCAD:

- يفتح **PDFIMPORT** مربع الحوار **استيراد PDF** (`AcUiPdfImportDialog`) بعد اختيار الملف: الصفحة مع معاينة، ونقطة الإدراج (X/Y أو على الشاشة)، والمقياس، والوضع (استعادة الرسم / الحفاظ على مظهر PDF).
- يحتفظ **-PDFIMPORT** بمطالبات سطر الأوامر التي كانت في `ipdf` (رقم الصفحة، ونقطة الإدراج مع الخيارين **مقياس** و**الوضع**). فئته هي `AcApImportPdfPromptCmd`.

الترحيل: لم يعد `ipdf` موجودًا. يجب أن تستخدم البرامج النصية التي كانت تشغّل `executeCommand('ipdf')` وتجيب عن المطالبات الأمر `-pdfimport`؛ ويجب أن تستخدم التطبيقات المضيفة التي ترسم شريطها الخاص `pdfimport` (معرّف عنصر الشريط في cad-editor أصبح `cmd-pdfimport`). انتقلت أوصاف الأوامر من `command.ACAD.ipdf` إلى `command.ACAD.pdfimport` / `command.ACAD.-pdfimport`، ونصوص المطالبات من `jig.ipdf` إلى `jig.pdfimport` (نصوص مربع الحوار ضمن `jig.pdfimport.dialog`). يعرض `AcApPdfImportConvertor.importFromFilePicker` الآن مربع الحوار، و`importFromCommandLine` هو مسار المطالبات.
:::

::: info الكتل الذكية: بحث وتحويل (`BSEARCH`)
بدءًا من الإصدار الذي يتضمن هذا التغيير، يسجّل `@mlightcad/cad-simple-viewer` الأمر **-BSEARCH** ويضيف `@mlightcad/cad-editor` الأمر **BSEARCH** (الاسم البديل `BCONVERT`) مع علامة تبويب «بحث وتحويل» في لوحة الأدوات (قائمة بالنسخ التي تم العثور عليها) ومربع حوار التحويل إلى كتلة (في علامتي التبويب إدراج وAI).

انتقلت مطابقة الأشكال من `@mlightcad/cad-pdf-plugin` إلى `@mlightcad/cad-simple-viewer`. انقل الاستيرادات:

| `@mlightcad/cad-pdf-plugin` (مهمل)                                         | `@mlightcad/cad-simple-viewer`                                                   |
| -------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `findPdfShapeMatches`                                                      | `acedFindShapeMatches`                                                           |
| `applyPdfAffine`                                                           | `acedApplyAffine2d`                                                              |
| `pdfEntityToFeature`                                                       | `acedEntityToShapeFeature(entity, id, { matchLayer: false })`                    |
| `PdfMatchFeature` / `PdfAffine` / `PdfShapeMatch` / `PdfShapeMatchOptions` | `AcEdShapeFeature` / `AcEdAffine2d` / `AcEdShapeMatch` / `AcEdShapeMatchOptions` |

تبقى الأسماء القديمة متاحة كأسماء بديلة مهملة. انتقل نص الكتابة من `kind` إلى `label`. أُزيل أمر `pdfblock` من `@mlightcad/cad-pdf-plugin`؛ استخدم `BSEARCH` / `-BSEARCH` بدلًا منه (بعد استيراد PDF أوقف مطابقة الطبقة — طبقات PDF حسب اللون).
:::

::: info مجموعات AutoCAD (`GROUP` / `PICKSTYLE` / `GROUPDISPLAYMODE`)
بدءًا من الإصدار الذي يتضمن هذا التغيير، يسجّل `@mlightcad/cad-simple-viewer` أوامر **GROUP** و**-GROUP** و**UNGROUP** و**GROUPEDIT**، ويوسّع التحديد عندما يكون `PICKSTYLE` بقيمة `1` أو `3`، ويطبّق مقابض `GROUPDISPLAYMODE` للمجموعات القابلة للتحديد. يضيف `@mlightcad/cad-editor` أمر **CLASSICGROUP** (مربع حوار تجميع الكائنات) ولوحة الشريط الرئيسية → المجموعات.

يتطلب `@mlightcad/data-model` الذي يسجّل `PICKSTYLE` (0–3، الافتراضي `1`) و`GROUPDISPLAYMODE` (0–2، الافتراضي `2`). يوسّع التحديد المشترك للتهشير الارتباطي (`PICKSTYLE` 2/3) مؤشرات التهشير ↔ الحدود الناعمة (DXF 97/330) المخزّنة على `AcDbHatch`.
:::

::: info مؤشرات التهشير الارتباطي الناعمة (DXF 71 / 97 / 330)
بدءًا من الإصدار الذي يتضمن هذا التغيير، يخزّن `@mlightcad/data-model` معرّفات كائنات الحدود المصدرية لكل مسار على `AcDbHatch` (`pathSourceIds` / `setPathSourceIds`)، ويعيد تمريرها عبر مجموعات DXF **71** و**97** و**330**، ويعيد بناء حلقات التهشير عند تعديل حد مرتبط عبر `AcDbDatabase.hatchAssociationIndex` (أو يلغي الارتباط عند حذف آخر مصدر). يرفق `AcApHatchCmd` معرّفات المصدر عند إنشاء تهشير ارتباطي من حدود محددة؛ ويبقى وضع انتقاء النقاط دون مصادر قابلة للاستعادة غير ارتباطي.
:::

::: info المصفوفات المرتبطة (`ARRAY` / `ARRAYRECT` / `ARRAYPOLAR` / `ARRAYPATH` / `ARRAYEDIT` / `ARRAYCLOSE`)
بدءًا من الإصدار الذي يتضمن هذا التغيير، يضيف `@mlightcad/data-model` إطارًا ارتباطيًا بأسلوب ObjectARX تحت `object/assoc/` (`AcDbAssocNetwork` و`AcDbAssocAction` و`AcDbAssocDependency` و`AcDbAssocArrayActionBody` ومعاملات مستطيلة / قطبية / مسار). تُرسَم المصفوفات المرتبطة ما زال كـ `AcDbBlockReference` لكتلة مجهولة `*U`؛ ويملك جسم الإجراء المعاملات ويعيد بناء تحويلات العناصر عند التقييم.

يسجّل `@mlightcad/cad-simple-viewer` أوامر **ARRAY** و**-ARRAY** و**ARRAYRECT** و**ARRAYPOLAR** و**ARRAYPATH** و**ARRAYEDIT** و**ARRAYCLOSE** (الاسم المستعار `AR` → `ARRAY`). الافتراضيات: **`ARRAYASSOCIATIVITY`** (`0` / `1`، الافتراضي `1`)، **`ARRAYTYPE`** (`0` مستطيل / `1` مسار / `2` قطبي، الافتراضي `0`)، و**`ARRAYEDITSTATE`** للقراءة فقط (`0` / `1`، الافتراضي `0`؛ المضيفون يستخدمون `setArrayEditState`). إلى أن يُنفَّذ وضع مصدر ARRAYEDIT، يُبلغ ARRAYCLOSE أن الرسم ليس في حالة تحرير المصفوفة. يؤدي EXPLODE لمصفوفة مرتبطة إلى كيانات ورقية مستقلة وإزالة رسم الإجراءات؛ وتضبط مقابض المصفوفة عدد الأعمدة / الصفوف / العناصر. يضيف `@mlightcad/cad-editor` قائمة منسدلة **مصفوفة** في الرئيسية → تعديل (مستطيل / قطبي / مسار).

ترحيل المضيفين:

- ارفع `@mlightcad/data-model` (و`libredwg-converter` عند فتح DWG) مع `@mlightcad/cad-simple-viewer` / `@mlightcad/cad-editor` — يستدعي العارض `AcDbAssocManager.evaluateTopLevelNetwork` في نهاية أوامر الكتابة.
- تشمل واجهات API العامة الجديدة `AcDbAssocArray.createArray` / `AcDbAssocArrayActionBody.createInstance` و`acdbAllocateAnonymousUserBlockName` ومساعدي المنحنى `getPointAtDist` / `getFirstDeriv` على `AcDbCurve`.
- **ملاحظة DWG:** قد لا يُرجع LibreDWG الكائنات المرتبطة ذهابًا وإيابًا بعد؛ قد تظهر مصفوفة مفتوحة من DWG كـ INSERT عادي بلا جسم إجراء. فضّل DXF لاستمرارية المصفوفات المرتبطة حتى يتوسع استيراد DWG.
  :::

::: info معاينة التحديد في `cad.view.capturePreview`
بدءًا من الإصدار الذي يتضمن هذا التغيير، يقبل `CadSession.capturePreview` كائن خيارات بدل رقم `longSide` منفرد:

```ts
capturePreview?(options?: {
  longSide?: number
  selection?: boolean
}): Promise<CaptureDrawingPreviewResult>
```

في السكربت استخدم `cad.view.capturePreview({ longSide?, selection? })`. بعد `cad.selection.replace(ids)` مرّر `selection: true` لاستخراج الكيانات المحددة عبر مسار معاينة الدفعات نفسه المستخدم في ENTPREVIEW (حدود المشهد، وليس `geometricExtents` في قاعدة البيانات) وإرفاق PNG بنتيجة الأداة. التحديد الفارغ يعيد `reason: 'no-selection'`. ما زال `createDatabaseSession` بدون عارض يتخطى المعاينات.
:::

::: info معاينة الطبقات في `cad.view.capturePreview`
ابتداءً من الإصدار الذي يتضمن هذا التغيير، يضيف `CadCapturePreviewOptions` الخيار `layers?: string | string[]`، ويضيف `CaptureDrawingPreviewFailure` القيمة `'no-layers'`:

```ts
cad.view.capturePreview({ layers: ['WALL', 'DOOR'], longSide: 1024 })
```

تُرسم عناصر فضاء النموذج الموجودة على هذه الطبقات فقط (يساهم INSERT بأجزائه الموجودة على هذه الطبقات فقط)، وتُؤطَّر الصورة على النطاق المجمّع للطبقات بدلًا من الرسم كله. أسماء الطبقات غير حساسة لحالة الأحرف؛ الأسماء غير الموجودة ترمي خطأ أثناء تشغيل السكربت؛ ولا يمكن الجمع بين `layers` و`selection: true`. يُرجع `normalizeCadCapturePreviewOptions` الآن `NormalizedCadCapturePreviewOptions` (حيث `layers` مصفوفة `string[]` بلا تكرار). يجب على تطبيقات `CadSession.capturePreview` المخصّصة معالجة `options.layers` أو إرجاع `reason: 'no-layers'`. يستخدم تطبيق العارض الدالة الجديدة `AcApEntityPreviewConvertor.captureLayers(layerNames, longSide)`.
:::

::: info مدخل خفيف لصفحة فتح الملفات
بدءًا من **1.8.0**، يوفّر `@mlightcad/cad-simple-viewer` مسارًا فرعيًا خاليًا من DocManager لصفحات الهبوط. فضّل **`acuiCreateFileOpenSession`** (`createDocManager` كسول + فتح تلقائي / `attachSourcesTo`). استخدم `AcUiFileOpenLanding` عندما تفتح الرسومات بنفسك (مثل Vue `MlCadViewer`):

```ts
import { acuiCreateFileOpenSession } from '@mlightcad/cad-simple-viewer/file-open-panel'
```

استخدمه في الصفحة الرئيسية / منتقي الملفات حتى يبقى العارض الكامل كسولًا حتى فتح رسم. مقابل محرر Vue هو `@mlightcad/cad-editor/locale` لاستخدام i18n دون تركيب `MlCadViewer`.

الشرح الكامل: [لوحة فتح الملفات](./file-open-panel). عقود مصادر السحابة: [إضافة مصدر البيانات](./data-source-plugin).
:::

::: warning تمت إعادة تسمية الحزمة: `@mlightcad/cad-viewer` → `@mlightcad/cad-editor`
بدءًا من الإصدار **1.8.0**، أصبحت الحزمة التي كانت تُنشر باسم `@mlightcad/cad-viewer` تُسمى `@mlightcad/cad-editor`، ليعبّر اسمها عن وظيفتها الحقيقية.

- **الحزمة القديمة لم تعد تُحدَّث.** تتوقف `@mlightcad/cad-viewer` عند 1.7.x ولن يظهر أي إصدار لاحق في السجل، لذا فإن `pnpm add @mlightcad/cad-viewer@1.8.0` سيفشل بخطأ 404. المشروع ما زال قائمًا — لكن باسم جديد.
- **لم يتغيّر أي شيء آخر.** تحوّل اسم الحزمة وأسماء الملفات الناتجة فقط؛ أما الصادرات (`MlCadViewer` و`i18n` وغيرها) وطريقة استخدامها فلم تتغيّر.
- **أعِد التسمية ضمن الترقية نفسها**، ليبقى العارض على الإصدار نفسه الذي تستخدمه بقية الحزم:

```diff
  {
    "dependencies": {
-     "@mlightcad/cad-viewer": "1.7.8",
+     "@mlightcad/cad-editor": "1.8.0",
      "@mlightcad/cad-simple-viewer": "1.8.0"
    }
  }
```

```diff
- import { MlCadViewer, i18n } from '@mlightcad/cad-viewer'
+ import { MlCadViewer, i18n } from '@mlightcad/cad-editor'
```

إذا كنت تثبّت ملفات CDN على إصدار محدد (jsDelivr أو unpkg أو غيرهما)، فحدّث أسماء الملفات أيضًا:

```diff
- https://cdn.jsdelivr.net/npm/@mlightcad/cad-viewer@1.7.8/dist/cad-viewer.js
- https://cdn.jsdelivr.net/npm/@mlightcad/cad-viewer@1.7.8/dist/cad-viewer.css
+ https://cdn.jsdelivr.net/npm/@mlightcad/cad-editor@1.8.0/dist/cad-editor.js
+ https://cdn.jsdelivr.net/npm/@mlightcad/cad-editor@1.8.0/dist/cad-editor.css
```

::: tip اسم المستودع لم يتغيّر
مستودع GitHub ما زال [`mlightcad/cad-viewer`](https://github.com/mlightcad/cad-viewer)، كما تحتفظ مواقع التوثيق والعروض الحية بمساراتها الحالية. التغيير يخص **اسم حزمة npm** فقط، لذا تبقى جميع روابط المستودع والمشكلات في هذا الدليل صالحة.
:::
:::

::: warning إعادة تسمية واجهة HTML العامة للتصدير (`AcExHtml` / `acexHtml`)
بدءًا من **1.8.0**، تستخدم الأنواع والدوال العامة في `@mlightcad/cad-html-core` (والتي يعيد تصديرها `@mlightcad/cad-html-plugin`) بادئات الطبقة `AcExHtml*` (للأنواع) و`acexHtml*` (للدوال)، بما يتوافق مع اصطلاح التسمية في بقية المستودع.

السلوك لم يتغيّر؛ تغيّرت أسماء الرموز فقط. حدّث الاستيرادات عند الترقية من 1.7.x:

```diff
  import {
-   type AcExSnapshot,
-   buildAcExPackage,
-   zipAcExPackageFiles,
-   unzipAcExPackageFiles,
-   packHtml,
-   packHtmlPackage
+   type AcExHtmlSnapshot,
+   acexHtmlBuildPackage,
+   acexHtmlZipPackageFiles,
+   acexHtmlUnzipPackageFiles,
+   acexHtmlPackHtml,
+   acexHtmlPackHtmlPackage
  } from '@mlightcad/cad-html-plugin'
```

ينطبق نفس التغيير على بقية مساعدات HTML-core (مثل `captureAcExSavedViewExtents` → `acexHtmlCaptureSavedViewExtents` و`buildOsnapCatalog` → `acexHtmlBuildOsnapCatalog`). واجهات مستوى الأوامر مثل `AcApHtmlConvertor` و`chtml` / `-chtml` غير متأثرة. أدلة التطوير التي تعرض الأسماء الجديدة تستهدف **1.8.0+**؛ وعلى 1.7.x استمر في استخدام الرموز القديمة.
:::

::: tip مضيف السكربت: إنشاء كيانات بُعد حقيقية (`drawDim*`)
بدءًا من الإصدار الذي يلي **1.8.0-preview.2**، يمكن لـ `cad.edit.transaction` في `@mlightcad/cad-script-core` إنشاء كيانات أبعاد — وليس قراءتها فقط:

- `drawDimAligned`، `drawDimLinear`، `drawDimDiameter`، `drawDimRadius`
- `drawDimAngular`، `drawDimArc`، `drawDimOrdinate`

يجب على الوكلاء والسكربتات استدعاء هذه الواجهات بدل تقليد الأبعاد بخطوط وأسهم ونص. القطر/نصف القطر يقبلان `center` + `radius` لتمرير لقطة الدائرة مباشرة. انظر [واجهة السكربت](../guide/script/api.md).
:::

::: tip مضيف السكربت: إحصاءات لكل كتلة على `cad.blocks`
بدءًا من الإصدار الذي يتضمن هذا التغيير، يعرض `cad.blocks` لكل كتلة `entityCount` / `typeCounts` دون مصفوفة `entities` كاملة. فضّل هذه الحقول أو `count(pred)` للتعداد. اللقطات عبر `where` / `inBlock(id, pred)` — لقطة مساحة كاملة تتوقف عند نحو 500 بمُعرّف `too_many_matches`. `where` / `count` / `inBox` تمسح مساحة النموذج والورق فقط.
:::

::: info SVG File → Open
بدءًا من **1.8.0** يمكن فتح `.svg` كرسم عبر File → Open / `openDocument` / `openUrl`. التحويل في الحزمة الجديدة [`@mlightcad/cad-svg-converter`](https://github.com/mlightcad/cad-viewer/tree/main/packages/cad-svg-converter). يسجّله `initializeCadViewer` في `cad-editor` تلقائيًا؛ ومع `cad-simple-viewer` فقط استدعِ `registerSvgConverter()` مرة عند البدء. التصدير يبقى `csvg` في `cad-svg-plugin`.
:::

::: info تصدير HTML/PDF يتخطى المخططات الفارغة افتراضيًا
بدءًا من الإصدار الذي يتضمن هذا التغيير، يضيف تصدير HTML وPDF الخيار **`exportEmptyLayouts`** (الافتراضي **`false`**). تُحذف مخططات مساحة الورق التي تحتوي فقط على منفذ العرض الافتراضي لـ AutoCAD `*Paper_Space` ما لم تضبط الخيار على `true`. تُبقى مساحة النموذج دائمًا عند تصدير المخططات.

الترحيل: مرّر `exportEmptyLayouts: true` (مفتاح مربع حوار التصدير، مطالبة `-chtml` / `-cpdf`، أو السكربت `cad.file.saveHtml` / `savePdf`، أو علم CLI للمصدّر `--export-empty-layouts`) إذا احتجت علامات تبويب ورق فارغة في الناتج.
:::

::: info تقسيم تصدير PDF إلى نواة مشتركة (المتصفح + Node)
بدءًا من **1.8.0**، يستخدم تصدير PDF نفس التقسيم الطبقي لتصدير HTML. المنطق المشترك في `@mlightcad/cad-pdf-core` (نموذج الخيارات ومسار database → PDF، **بدون** اعتماد على `cad-simple-viewer` / DOM). يستهلكه واجهتان أماميتان:

| الحزمة                        | الدور                                                               |
| ----------------------------- | ------------------------------------------------------------------- |
| `@mlightcad/cad-pdf-plugin`   | أوامر المتصفح `cpdf` / `-cpdf` / `pdfimport` (وحوار التصدير في Vue) |
| `@mlightcad/cad-pdf-exporter` | DXF/DWG → PDF بلا واجهة في Node — **بدون متصفح**                    |

**مدمجو المتصفح — دون تغيير يُذكر.** استمر في استخدام `cpdf` / `-cpdf` / `pdfimport` و`AcApPdfConvertor` و`AcApPdfExportOptions` و`resolveAcApPdfExportOptions`. ثبّت الـ peer الجديد `@mlightcad/cad-pdf-core` بجانب الإضافة (نفس إصدار `cad-simple-viewer`).

**فروق واجهة / سلوك تؤثر على المستخدم:**

- خيار جديد `colorMode: 'color' | 'monochrome'` (الافتراضي `'color'`). متاح في حوار `cpdf`، وكـ**آخر** موجه لـ `-cpdf` (`Color` / `Monochrome`)، وعلى `AcApPdfExportOptions`. يجب أن تجيب سكربتات `-cpdf` الحالية عن هذا الموجه بعد إجابة وضع النص (أو ترسل سطرًا فارغًا للافتراضي).
- خادم / CI بلا متصفح: استخدم `@mlightcad/cad-pdf-exporter` (`exportFileToPdf` و`convertDatabaseToPdf`) بدل تشغيل `cpdf` عبر Playwright.

```ts
// المتصفح (الأسماء لم تتغيّر)
import {
  AcApPdfConvertor,
  resolveAcApPdfExportOptions
} from '@mlightcad/cad-pdf-plugin'

await new AcApPdfConvertor().convert(
  context,
  resolveAcApPdfExportOptions({ colorMode: 'monochrome' })
)

// Node، بدون متصفح
import { exportFileToPdf } from '@mlightcad/cad-pdf-exporter'

await exportFileToPdf('drawing.dwg', 'drawing.pdf', {
  colorMode: 'monochrome'
})
```

للاستدعاء المتقدم للمسار المشترك مباشرة، استخدم `acexPdfExportDatabase` / `acexPdfResolveExportOptions` من `@mlightcad/cad-pdf-core`. تفاصيل الخطوط والتخطيطات ووضع النص في ملفات README للحزم.
:::

## نظرة عامة

`@mlightcad/cad-simple-viewer` و`@mlightcad/cad-editor` **ليسا حزمتين مستقلتين**. إنهما جزء من منظومة مترابطة بإحكام تشترك في قاعدة شيفرة ودورة إصدار مشتركتين. يجمع كل إصدار مجموعة منسّقة من التحديثات عبر الإضافات والعارضات وحزم نموذج البيانات ومكتبات عرض النصوص وأطر عمل واجهة المستخدم الخارجية.

**ترقية `cad-simple-viewer` أو `cad-editor` وحدهما بمعزل عن غيرهما قد تؤدي إلى أعطال خفية في وقت التشغيل**، بما في ذلك:

- واجهات الإضافات التي تتوقع توقيعات API تغيّرت في إصدارات النواة الأحدث (أو الأقدم)
- عدم تطابق شكل نموذج البيانات بين ما تتوقعه النواة وما ينتجه محلّل/عارض أقدم
- فقدان توافق WebAssembly أو Worker بعد رفع `libredwg-converter`
- خلل في عرض النصوص عندما تنحرف إصدارات `mtext-renderer` / `mtext-parser`
- تغييرات كاسرة أو سلوكية في Three.js غير مطابقة عبر طبقة العارض

قم دائمًا بترقية **مجموعة الحزم ذات الصلة كاملةً معًا**. الطريقتان الموثوقتان لتحديد الإصدارات الصحيحة موصوفتان أدناه.

---

## المنظومة في لمحة

قبل الترقية، من المفيد معرفة الحزم التي تنتمي إلى الإصدار المنسّق وأيها خارجي. تُزامَن الفئات التالية مع إصدار cad-editor نفسه:

### حزم العارض الأساسية

| الحزمة                         | الدور                                                                    |
| ------------------------------ | ------------------------------------------------------------------------ |
| `@mlightcad/cad-simple-viewer` | النواة المستقلة عن إطار العمل (إدارة المستندات، مكدس الأوامر، لصق العرض) |
| `@mlightcad/cad-editor`        | غلاف واجهة المستخدم Vue 3 + Element Plus المبني فوق cad-simple-viewer    |

### الإضافات — **يجب أن تطابق إصدار cad-simple-viewer بدقة**

| الحزمة                                      | الغرض                                               |
| ------------------------------------------- | --------------------------------------------------- |
| `@mlightcad/cad-html-plugin`                | تصدير HTML مكتفٍ ذاتيًا بنقرة واحدة                 |
| `@mlightcad/cad-pdf-plugin`                 | تصدير PDF في المتصفح واستيراد PDF إلى CAD           |
| `@mlightcad/cad-svg-plugin`                 | تصدير SVG                                           |
| `@mlightcad/cad-simple-viewer` (`simpleUi`) | Built-in plain-DOM toolbar / dock tabs (`simpleUi`) |
| `@mlightcad/cad-agent-plugin`               | تفاعل مدعوم بوكيل ذكاء اصطناعي                      |
| `@mlightcad/cad-onedrive-plugin`            | تكامل OneDrive                                      |
| `@mlightcad/cad-google-drive-plugin`        | تكامل Google Drive                                  |

> **قاعدة عامة:** يجب تثبيت كل إضافة في القائمة أعلاه على **رقم الإصدار نفسه بالضبط** الذي تنتقل إليه في `cad-simple-viewer` (على سبيل المثال، `1.7.5`).

### نوى التصدير المشتركة والمصدّرون بلا واجهة (نفس إصدار النواة)

| الحزمة                         | الغرض                                                          |
| ------------------------------ | -------------------------------------------------------------- |
| `@mlightcad/cad-html-core`     | مسار لقطة/حزم HTML مشترك (بلا عارض / DOM)                      |
| `@mlightcad/cad-html-exporter` | تصدير HTML بلا واجهة في Node                                   |
| `@mlightcad/cad-pdf-core`      | نموذج خيارات PDF المشترك ومسار database → PDF (بلا عارض / DOM) |
| `@mlightcad/cad-pdf-exporter`  | DXF/DWG → PDF بلا واجهة في Node (بدون متصفح)                   |

### طبقة العارض الداخلية (الإصدار نفسه كالنواة، تُنشر منفصلة)

| الحزمة                      | الغرض                                        |
| --------------------------- | -------------------------------------------- |
| `@mlightcad/three-renderer` | محرك عرض 2D/3D مبني على THREE.js             |
| `@mlightcad/pdf-renderer`   | خلفية محتوى PDF التي يستخدمها `cad-pdf-core` |

تُستهلك هذه داخليًا بواسطة الإضافات وcad-simple-viewer. عادةً **لا** تثبّتها مباشرةً، لكن إصدارها يجب أن يكون متوافقًا مع الإضافات التي تثبّتها.

### طبقة البيانات والنصوص منخفضة المستوى — **يجب أن تطابق إصدارات الإصدار**

| الحزمة                          | ملاحظات                                                            |
| ------------------------------- | ------------------------------------------------------------------ |
| `@mlightcad/data-model`         | أنواع الكيانات وقاعدة البيانات الأساسية؛ كل إصدار يرفعها مع العارض |
| `@mlightcad/libredwg-converter` | غلاف WebAssembly لتحليل DWG — دعم DWG يعتمد عليه                   |
| `@mlightcad/mtext-parser`       | محلّل محتوى MTEXT                                                  |
| `@mlightcad/mtext-renderer`     | عارض MTEXT → هندسة THREE                                           |
| `@mlightcad/mtext-input-box`    | أداة تحرير MTEXT داخل اللوحة                                       |

### اعتماديات واجهة Vue الخاصة بـ cad-editor فقط

تظهر هذه في تجاوزات `pnpm-workspace.yaml` لكنها مطلوبة فقط عند استخدام `@mlightcad/cad-editor` (واجهة Vue 3 الكاملة). لا تثبّتها تكاملات cad-simple-viewer مباشرةً.

| الحزمة                     | الغرض               |
| -------------------------- | ------------------- |
| `@mlightcad/ribbon`        | مكوّن واجهة الشريط  |
| `@mlightcad/ui-components` | عناصر Vue UI مشتركة |

### اعتماديات أقران خارجية (أبقِ الإصدارات كما هي مثبتة في الإصدار)

| الحزمة                             |
| ---------------------------------- |
| `three`                            |
| `vue` (لـ cad-editor فقط)          |
| `element-plus` (لـ cad-editor فقط) |
| `vue-i18n` (لـ cad-editor فقط)     |
| `lodash-es`                        |

---

## الطريقة 1 — قراءة `pnpm-workspace.yaml` عند الإصدار الهدف

مصدر الحقيقة المرجعي لكل إصدار هو قسم `overrides` في `pnpm-workspace.yaml` للمستودع الأحادي عند وسم Git المقابل. وهو يسرد **الإصدارات الدقيقة** لكل حزمة `@mlightcad/*` وكل اعتمادية أقران خارجية اختُبر معها الإصدار.

### الخطوات

1. ابحث عن الوسم للإصدار الذي تريد الترقية إليه. تتبع الوسوم النمط `vX.Y.Z` (على سبيل المثال، `v1.7.5`). جميع الوسوم في المستودع الرئيسي:

   ```
   https://github.com/mlightcad/cad-viewer/tags
   ```

2. افتح `pnpm-workspace.yaml` عند ذلك الوسم. قالب عنوان URL هو:

   ```
   https://raw.githubusercontent.com/mlightcad/cad-viewer/vX.Y.Z/pnpm-workspace.yaml
   ```

   استبدل `vX.Y.Z` بوسم الإصدار الحقيقي، على سبيل المثال:

   ```
   https://raw.githubusercontent.com/mlightcad/cad-viewer/v1.7.5/pnpm-workspace.yaml
   ```

3. انسخ كتلة `overrides:` إلى `pnpm-workspace.yaml` في مشروعك. ستبدو مشابهة لهذا (مثال مختصر):

   ```yaml
   overrides:
     '@mlightcad/data-model': '^1.15.4'
     '@mlightcad/libredwg-converter': '^3.15.4'
     '@mlightcad/mtext-input-box': '^0.3.3'
     '@mlightcad/mtext-parser': '^1.5.3'
     '@mlightcad/mtext-renderer': '^0.13.3'
     '@mlightcad/ribbon': '^0.1.13'
     '@mlightcad/ui-components': '^0.1.11'
     element-plus: '^2.12.0'
     lodash-es: '4.17.21'
     three: '^0.172.0'
     vue: '^3.4.21'
     vue-i18n: '^11.4.4'
   ```

4. حدّث كل `@mlightcad/cad-*-plugin` تستخدمه إلى **الإصدار نفسه** كـ `cad-simple-viewer` / `cad-editor`:

   ```json
   {
     "dependencies": {
       "@mlightcad/cad-simple-viewer": "1.7.5",
       "@mlightcad/cad-editor": "1.7.5",
       "@mlightcad/cad-html-plugin": "1.7.5",
       "@mlightcad/cad-pdf-plugin": "1.7.5",
       "@mlightcad/cad-svg-plugin": "1.7.5",
       "@mlightcad/cad-simple-ui-plugin": "1.7.5",
       "@mlightcad/cad-agent-plugin": "1.7.5",
       "@mlightcad/cad-onedrive-plugin": "1.7.5",
       "@mlightcad/cad-google-drive-plugin": "1.7.5"
     }
   }
   ```

5. شغّل `pnpm install` (أو `npm install`) وتحقق من تحميل التطبيق دون تحذيرات اعتماديات الأقران.

> إذا كان مشروعك مساحة عمل `npm` أو `yarn` عادية، فانسخ التجاوزات نفسها إلى كتلة `pnpm.overrides` / `resolutions` على التوالي — القيم هي المهمة، لا صيغة الملف.

---

## الطريقة 2 — متابعة التزامات ترقية `cad-simple-viewer-demo`

مستودع [cad-simple-viewer-demo](https://github.com/mlightcad/cad-simple-viewer-example) هو المضيف الأدنى الرسمي لـ `cad-simple-viewer`. وفي كل مرة تُنشر النواة، يتلقى المشروع النموذجي التزامًا بعنوان `feat: upgrade to cad-simple-viewer vX.Y.Z` يحدّث **جميع الاعتماديات ذات الصلة معًا**. هذا الالتزام مرجع عملي ملموس يبيّن بدقة الإصدارات التي استخدمها القائمون على الصيانة لذلك الإصدار.

### الخطوات

1. افتح سجل التزامات ملف package.json:

   ```
   https://github.com/mlightcad/cad-simple-viewer-example/commits/main/package.json
   ```

2. ابحث عن الالتزام الذي تقول رسالته `feat: upgrade to cad-simple-viewer vX.Y.Z` لإصدارك الهدف.

3. انقر على الالتزام لعرض الفرق. سيُظهر الفرق رفعًا منسّقًا عبر:
   - جميع الإضافات (إلى الإصدار نفسه كـ `cad-simple-viewer`)
   - `data-model`
   - `libredwg-converter`
   - `mtext-parser`
   - `mtext-renderer`
   - وأي حزم خارجية تغيّرت

4. انقل الإصدارات من الفرق إلى `package.json` الخاص بك.

### مثال ملموس — الترقية من v1.7.3 إلى v1.7.4

أُخذ الفرق الحقيقي التالي من [الالتزام `492680a`](https://github.com/mlightcad/cad-simple-viewer-example/commit/492680a6b18d7683c457dbc6e689e035ac636fff) في المستودع النموذجي. لاحظ كيف تحركت **كل حزمة `@mlightcad/*` الواحدة تلو الأخرى**:

```diff
 dependencies:
-    "@mlightcad/cad-html-plugin": "1.7.3",
-    "@mlightcad/cad-pdf-plugin": "1.7.3",
-    "@mlightcad/cad-svg-plugin": "1.7.3",
-    "@mlightcad/cad-simple-ui-plugin": "1.7.3",
-    "@mlightcad/cad-simple-viewer": "1.7.3",
-    "@mlightcad/data-model": "1.15.0",
-    "@mlightcad/libredwg-converter": "^3.15.0",
+    "@mlightcad/cad-html-plugin": "1.7.4",
+    "@mlightcad/cad-pdf-plugin": "1.7.4",
+    "@mlightcad/cad-svg-plugin": "1.7.4",
+    "@mlightcad/cad-simple-ui-plugin": "1.7.4",
+    "@mlightcad/cad-simple-viewer": "1.7.4",
+    "@mlightcad/data-model": "1.15.1",
+    "@mlightcad/libredwg-converter": "^3.15.1",
     "@mlightcad/mtext-parser": "^1.5.3",
-    "@mlightcad/mtext-renderer": "^0.13.1"
+    "@mlightcad/mtext-renderer": "^0.13.2"
```

> هذا بالضبط نوع التحديث المنسّق الذي يجب أن تجريه في مشروعك. لاحظ أن `mtext-parser` بقي على `^1.5.3` (لم تكن هناك حاجة لتغييره)، بينما انتقل `mtext-renderer` من `0.13.1` إلى `0.13.2`. تُتخذ هذه القرارات لكل إصدار، وينبغي أن تتبعها بدلًا من التخمين.

---

## بعد الترقية — فحوصات سلامة سريعة

1. **التثبيت** — شغّل تثبيتًا نظيفًا لضمان عدم تداخل `node_modules` قديم:

   ```bash
   rm -rf node_modules pnpm-lock.yaml && pnpm install
   ```

2. **فتح رسم** — تحقق من تحميل ملفات DXF وDWG معًا، ومن عمل التحريك/التكبير، ومن عدم ظهور أخطاء في وحدة التحكم.

3. **التصدير** — إذا كنت تستخدم إضافات التصدير، فاختبر تصدير HTML وPDF وSVG على رسم نموذجي.

4. **فحص تحذيرات اعتماديات الأقران** — سيحذّر `pnpm` إذا كانت أي `peerDependencies` غير ملبّاة. تعامل معها كمسائل يجب إصلاحها؛ فسببها عادةً انحراف إصدار إضافة عن النواة.

5. **بناء تطبيقك** — `vite build` كامل (أو ما يعادله) هو أسرع طريقة لاكتشاف عدم تطابق الأنواع بين أنواع العارض وشيفرة التكامل الخاصة بك.

---

## الأسئلة الشائعة

**س: هل يمكنني خلط `cad-simple-viewer@1.7.5` مع `cad-html-plugin@1.7.3`؟**

ج: عمومًا لا. تُنشر الإضافات مع النواة وغالبًا تعتمد على واجهات برمجية داخلية تغيّرت بين الإصدارات الثانوية. حتى إذا تجمّع TypeScript، فقد تواجه أعطالًا في وقت التشغيل (مثل إنتاج تصدير فارغ بصمت، أو فشل تسجيل الإضافة برسالة خطأ مضللة).

**س: ماذا لو استخدمت `cad-simple-viewer` فقط بدون إضافات؟**

ج: لا تزال بحاجة إلى `data-model` و(إذا كنت تحمّل ملفات DWG) `libredwg-converter` بإصدارات متوافقة. ولا يزال `pnpm-workspace.yaml` عند وسمك الهدف ساريًا.

**س: هل تحميني الترقية الدلالية (semver)؟**

ج: تعمل نطاقات Semver (`^`، `~`) بشكل جيد لرفع مستوى التصحيحات _داخل_ سلسلة إصدار واحدة (على سبيل المثال، سيلتقط `^1.7.0` الإصدار `1.7.5` تلقائيًا)، لكن **إصدارات الإضافات/data-model/libredwg-converter المنسّقة** لا يمكن اكتشافها من semver وحده — بل يضبطها القائمون على الإصدار. لا تزال بحاجة إلى إحدى الطريقتين أعلاه لمعرفة الإصدارات التي تتوافق مع بعضها لأي رفع ثانوي معين.

**س: أستخدم npm/yarn بدلًا من pnpm. هل ينطبق هذا أيضًا؟**

ج: نعم. تنسيق الإصدارات هو نفسه بغض النظر عن مدير الحزم. استخدم `overrides` (pnpm) أو `resolutions` (yarn) أو `overrides` (npm) بالقيم من `pnpm-workspace.yaml`، أو ببساطة ثبّت الإصدارات من فرق `cad-simple-viewer-demo` في `package.json` الخاص بك.
