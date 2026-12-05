---
title: "جسر مضيف عارض HTML"
---

# تضمين عارض HTML دون اتصال عبر جسر المضيف

عارضات HTML دون اتصال المُصدَّرة (`chtml` / `@mlightcad/cad-html-plugin`) هي صفحات مستقلة. عند تضمين واحدة في تطبيق الويب الخاص بك، غالبًا تريد أن تتحكم **الصفحة الأم** في التنقّل والطبقات والقياس والتعليقات التوضيحية والإعدادات — مع إبقاء الرسم وحوارات الملفات داخل iframe.

**جسر مضيف عارض HTML** هو قناة `postMessage` اختيارية مع التحقق من الأصل لهذا الغرض. التصدير المستقل لا يتغيّر: اترك الخيار وسيبقى الجسر متوقفًا.

هذا الدليل لمطوّري تطبيقات المضيف. لحزم ACEX متعددة الملفات والاستضافة الثابتة، راجع [إنشاء عارض ويب سحابي لملفات DWG](./cloud-dwg-web-viewer). أنواع البروتوكول في `@mlightcad/cad-html-core` (`AcExHtmlHostBridge.ts`).

## عرض توضيحي عبر الإنترنت

جرّب صفحة أم بواجهة يملكها المضيف مقابل تصدير HTML للمقصف مفعّل بالجسر:

👉 [**عرض جسر مضيف عارض HTML**](https://mlightcad.com/mlightcad/host-bridge-demo/)

تُنشئ المعرض في CI ملف `canteen-bridge.html` مع `hostBridge.parentOrigin=https://mlightcad.com` (GitHub Pages يعيد التوجيه من github.io، لذلك أصل المتصفح هو هذا النطاق). محليًا أعد التصدير بـ `HOST_BRIDGE_PARENT_ORIGIN=http://localhost:3000 pnpm export:demo-html` من `packages/cad-demo-gallery`.

---

## متى تستخدمه

استخدم جسر المضيف عندما:

* غلاف منتجك يملك واجهة المستخدم (الشريط، اللوحات الجانبية، أشرطة الجوال) والعارض هو الـ canvas والأدرجة فقط داخل iframe
* تحتاج لمزامنة السمة واللغة والطبقات واختيار التخطيط مع التطبيق المحيط
* تريد تشغيل أوضاع القياس / التعليقات التوضيحية من واجهة المضيف دون إعادة تنفيذ العارض دون اتصال

فضّل HTML مستقلًا عاديًا (أو iframe بلا جسر) عندما يفتح المستخدم الملف بنقرة مزدوجة / بريد إلكتروني، أو عندما لا تحتاج تحكمًا برمجيًا.

---

## البنية

```mermaid
sequenceDiagram
  participant Host as الصفحة الأم
  participant IFrame as عارض HTML دون اتصال
  Note over Host,IFrame: التصدير مع hostBridge.parentOrigin = أصل المضيف
  IFrame-->>Host: ready (state)
  Host->>IFrame: hello
  IFrame-->>Host: ready (state)
  Host->>IFrame: command + requestId
  IFrame-->>Host: result (ok / error) + state
  Note over IFrame: المستخدم يتحرّك / يبدّل الواجهة داخل iframe
  IFrame-->>Host: state-changed
```

خصائص مهمة:

* **اختياري.** التصدير الذي يمرّر `hostBridge: { parentOrigin }` فقط يضمّن إعداد JSON `#mlcad-host-bridge`. بدونه لا يُسجَّل أي مستمع.
* **أصل مطابق تمامًا.** يجب أن يكون `parentOrigin` أصل `http:` / `https:` مطابقًا تمامًا (المخطط + المضيف + المنفذ غير الافتراضي). المسارات والبنيات العامة وبيانات الاعتماد والأصول `null` غير الشفافة تُرفض عند التصدير وفي وقت التشغيل.
* **الأب المباشر فقط.** يقبل العارض الرسائل من `window.parent` فقط بهذا الأصل. لا يمكن للإطارات الشقيقة قيادة الجسر.
* **أوامر في قائمة سماح.** الأوامر غير المعروفة أو المعطوبة تُرجع `invalid-command`. اختيار الرسم / الملفات يبقى في iframe؛ أوامر الاستيراد / التصدير تُرجع `awaiting-user` ليتأكد المستخدم داخل العارض.

---

## 1. تفعيل الجسر عند التصدير

مرّر أصل الصفحة الأم عند التصدير. نفس الخيار يعمل لملف HTML واحد وللحزم متعددة الملفات.

### إضافة المتصفح (`chtml` / `AcApHtmlConvertor`)

```ts
import type { AcApHtmlExportOptions } from '@mlightcad/cad-html-plugin'

const options: AcApHtmlExportOptions = {
  exportFormat: 'single', // أو 'multi'
  viewerMode: 'measure',
  hostBridge: {
    // الأصل المطابق تمامًا للصفحة التي ستستضيف iframe
    parentOrigin: 'https://app.example.com'
  }
}
```

### المُصدّر بدون واجهة (`@mlightcad/cad-html-exporter`)

```ts
await exportFileToHtml(inputPath, outputPath, {
  hostBridge: { parentOrigin: 'https://app.example.com' }
})
```

أدرج المنفذ غير الافتراضي عندما يُقدَّم المضيف محليًا، مثلاً `http://127.0.0.1:5173`. يُطبَّع `https://app.example.com/` (شرطة مائلة نهائية فقط) إلى `https://app.example.com`؛ أي شيء آخر في المسار خطأ.

يكتب المُجمِّع سكربت JSON آمنًا في HTML:

```html
<script id="mlcad-host-bridge" type="application/json">
  {"parentOrigin":"https://app.example.com"}
</script>
```

---

## 2. تضمين العارض وفتح القناة

استضف `viewer.html` المُصدَّر (أو ملف `.html` واحد) على أصل خاص إن أمكن — يبقي حدود cookie / CSP واضحة. ضمّنه من الأب الموثوق:

```html
<iframe
  id="viewer"
  src="https://cdn.example.com/drawings/demo/viewer.html?toolbar=host"
  style="width:100%;height:100%;border:0"
></iframe>
```

`?toolbar=host` اختياري. بعد أن يرسل الأب `hello` بنجاح (أو بعد أول أمر مقبول)، يزيل العارض شريط الأدوات المدمج دون اتصال وواجهة الاختصارات ليملك غلافك تلك التحكمات. الاكتفاء بالاستماع إلى `ready` الأولي لا يكفي — أرسل `hello` مرة بعد تحميل iframe. تبقى الأدرجة (الطبقات، القياس، التعليقات) تُفتح داخل iframe عندما يرسل المضيف أوامر اللوحة. احذف الاستعلام (أو استخدم `?toolbar=native`) للإبقاء على شريط الأدوات دون اتصال مع استخدام الجسر.

أقل ربط للمضيف:

```ts
import {
  ACEX_HTML_HOST_BRIDGE_CHANNEL,
  ACEX_HTML_HOST_BRIDGE_VERSION,
  type AcExHtmlHostCommand,
  type AcExHtmlHostResponse,
  type AcExHtmlHostState
} from '@mlightcad/cad-html-core'

const CHANNEL = ACEX_HTML_HOST_BRIDGE_CHANNEL
const VERSION = ACEX_HTML_HOST_BRIDGE_VERSION

const iframe = document.querySelector<HTMLIFrameElement>('#viewer')!
const viewerOrigin = new URL(iframe.src).origin

function post(message: object) {
  iframe.contentWindow!.postMessage(message, viewerOrigin)
}

window.addEventListener('message', (event: MessageEvent<AcExHtmlHostResponse>) => {
  if (event.source !== iframe.contentWindow) return
  if (event.origin !== viewerOrigin) return
  if (event.data?.channel !== CHANNEL) return

  switch (event.data.type) {
    case 'ready':
    case 'state-changed':
      renderHostUi(event.data.state)
      break
    case 'result':
      if (event.data.ok) renderHostUi(event.data.state)
      else console.warn(event.data.error)
      break
    case 'error':
      console.warn(event.data.error)
      break
  }
})

// مصافحة اختيارية بعد رسم iframe؛ يرسل العارض أيضًا
// `ready` مرة عند التشغيل عندما تكون بوابة الوصول مفتوحة.
post({ channel: CHANNEL, version: VERSION, type: 'hello' })

function sendCommand(command: AcExHtmlHostCommand, requestId = crypto.randomUUID()) {
  post({ channel: CHANNEL, version: VERSION, type: 'command', requestId, command })
}

function renderHostUi(_state: AcExHtmlHostState) {
  // قدِّم الشريط / شريط الحالة من لقطة الحالة القابلة للتسلسل.
}
```

استهدف دائمًا `viewerOrigin` في `postMessage` (ليس `'*'` أبدًا). تحقق دائمًا من `event.source` و`event.origin` في الرد.

---

## 3. بروتوكول الرسائل

| الاتجاه | `type` | المعنى |
|---------|--------|--------|
| مضيف → عارض | `hello` | طلب لقطة `ready` جديدة (وتعليم الأب متصلاً) |
| مضيف → عارض | `command` | تنفيذ عملية واحدة من قائمة السماح؛ يتطلب `requestId` (1–128 حرفًا) |
| عارض → مضيف | `ready` | الجسر يعمل (أو رد على hello)؛ يتضمن `state` |
| عارض → مضيف | `result` | انتهى الأمر: `ok: true` مع `outcome` + `state`، أو `ok: false` مع `error` |
| عارض → مضيف | `state-changed` | المستخدم أو الواجهة غيّرا شيئًا بعد الاتصال؛ يتضمن `state` |
| عارض → مضيف | `error` | مشكلة بروتوكول / وصول غير مرتبطة بطلب |

كل رسالة تحمل:

```ts
{
  channel: 'mlightcad-html-viewer', // ACEX_HTML_HOST_BRIDGE_CHANNEL
  version: 1                       // ACEX_HTML_HOST_BRIDGE_VERSION
}
```

الإصدارات غير المدعومة تُرفض بـ `invalid-message`.

### قيم `outcome` عند النجاح

| القيمة | المعنى |
|--------|--------|
| `done` | انتهى الأمر داخل العارض |
| `awaiting-user` | فُتح حوار ملف / لون / نص في iframe؛ أكمل هناك |

بينما الحوار مفتوح، تفشل إجراءات الملف الإضافية عادة بـ `busy`.

### رموز الخطأ

| الرمز | السبب المعتاد |
|------|----------------|
| `invalid-message` | إصدار خاطئ، `requestId` مفقود، … |
| `invalid-command` | شكل أمر غير معروف أو وسيطة خاطئة |
| `unsupported` | الميزة غير متاحة في هذا التصدير (مثلاً وضع العرض فقط) |
| `not-ready` | الهندسة / OSNAP / التحديد غير جاهزة بعد |
| `busy` | إجراء modal آخر مفتوح بالفعل |
| `access-blocked` | بوابة كلمة المرور / انتهاء الصلاحية ما زالت مغلقة |
| `operation-failed` | فشل وقت تشغيل غير متوقع |

الأوامر تُسلسل على جانب العارض: ينتهي تبديل التخطيط قبل تشغيل الأمر التالي.

---

## 4. كتالوج الأوامر

| الأمر | ملاحظات |
|-------|---------|
| `{ type: 'get-state' }` | إرجاع `AcExHtmlHostState` الحالي |
| `{ type: 'set-navigation', mode }` | `'select' \| 'pan' \| 'zoom-window'` |
| `{ type: 'zoom', mode }` | `'saved' \| 'extents' \| 'smart' \| 'in' \| 'out'` |
| `{ type: 'cancel' }` | إلغاء الأداة النشطة |
| `{ type: 'layer-panel', open }` | فتح / إغلاق درج الطبقات |
| `{ type: 'set-layer', name, visible }` | تبديل طبقة واحدة |
| `{ type: 'set-all-layers', visible }` | إظهار / إخفاء كل الطبقات |
| `{ type: 'zoom-layer', name }` | تكبير إلى مدى الطبقة |
| `{ type: 'set-layout', id }` | تبديل التخطيط بمعرّف سجل جدول الكتل |
| `{ type: 'measure-mode', mode }` | `'distance' \| 'continuous' \| 'angle' \| 'arc' \| 'radius' \| 'area' \| 'coordinate'` |
| `{ type: 'measure-panel', open }` | درج القياس |
| `{ type: 'measure-visible', visible }` | إظهار / إخفاء رسوم القياس |
| `{ type: 'measure-clear' }` | مسح القياسات |
| `{ type: 'measure-import' }` / `'measure-export'` | حوار ملف في iframe → `awaiting-user` |
| `{ type: 'markup-mode', mode }` | `'cloud' \| 'rect' \| 'circle' \| 'callout' \| 'arrow' \| 'text' \| 'stamp'` |
| `{ type: 'markup-panel', open }` | درج التعليقات / المراجعة |
| `{ type: 'markup-visible', visible }` | إظهار / إخفاء التعليقات |
| `{ type: 'markup-clear' }` | مسح التعليقات |
| `{ type: 'markup-import' }` / `'markup-export'` | حوار ملف في iframe → `awaiting-user` |
| `{ type: 'undo' }` / `'redo'` / `'erase'` | السجل / مسح التحديد |
| `{ type: 'selection-color' }` / `'selection-text-height'` | يفتح محرّرات داخل iframe → `awaiting-user` |
| `{ type: 'set-theme', theme }` | `'dark' \| 'light'` |
| `{ type: 'toggle-background' }` | تبديل حبر اللوحة / الخلفية |
| `{ type: 'set-locale', locale }` | لغة العارض دون اتصال (`en`, `zh`, …) |
| `{ type: 'set-simulated-mouse', enabled }` | وضع الماوس المحاكى للمس |
| `{ type: 'set-ortho', enabled }` | وضع المتعامد |
| `{ type: 'polar-panel', open }` | لوحة زاوية القطبية |
| `{ type: 'set-polar', angle }` | `number` من قائمة زيادات القطبية، أو `null` للمسح |

أوامر القياس والتعليقات تتطلب `viewerMode: 'measure'` (الافتراضي). تصدير العرض فقط يرفضها بـ `unsupported`.

---

## 5. لقطة الحالة

`AcExHtmlHostState` ملخص قابل للتسلسل JSON مناسب لربط واجهة المضيف:

```ts
{
  viewerMode: 'view' | 'measure'
  readiness: { geometry: boolean; osnap: boolean }
  exportLayouts: boolean
  activeLayoutId: string
  layouts: { id: string; name: string; isModelSpace: boolean }[]
  layers: { name: string; visible: boolean }[]
  layerPanelOpen: boolean
  navigation: 'select' | 'pan' | 'zoom-window'
  camera: { centerX: number; centerY: number; zoom: number }
  measurement: { mode; visible; panelOpen } | null
  markup: { mode; visible; panelOpen } | null
  history: { canUndo: boolean; canRedo: boolean; canErase: boolean }
  settings: {
    theme: 'dark' | 'light'
    locale: string
    simulatedMouse: boolean
    backgroundSwapped: boolean
    ortho: boolean
    polar: boolean
    polarAngle: number | null
    polarPanelOpen: boolean
  }
}
```

انتظر حتى يصبح `readiness.geometry` (و`readiness.osnap` عند القياس) `true` قبل إصدار أدوات تفاعلية. قد يمسح تبديل التخطيط الجاهزية مؤقتًا أثناء تحميل الأجزاء.

---

## 6. قائمة أمان

* صدّر بأصل الأب **للإنتاج** — ليس `*` وليس أصل staging تنساه لاحقًا عند التدوير
* أصول المضيف والعارض قد تختلف؛ الجسر يثبّت أصل **الأب** في HTML عند التصدير. القيمة المضمّنة `#mlcad-host-bridge` هي **مرساة ثقة على جانب العميل**: من يستطيع إعادة كتابة HTML الثابت (اختراق CDN، نشر خاطئ، MITM) يمكنه إعادة توجيه `parentOrigin`. احمِ المخرجات (تخزين خاص، عناوين URL موقّعة، فحوصات سلامة) كما تحمي حزم الرسوم المنشورة الأخرى
* أعد التصدير (أو أعد بناء الحزم) عند تغيّر أصل الأب
* لا تمرّر رسائل طرف ثالث غير موثوق إلى iframe
* العارضات المحمية بكلمة مرور / منتهية تُبلغ `access-blocked` حتى تفتح البوابة؛ عالج ذلك كتوقف صارم لأتمتة المضيف
* الرسم واختيار الملفات لا يغادران iframe أبدًا — يبقي منتقي الملفات تحت أصل العارض وإيماءة المستخدم
* الأوامر تُنفَّذ بالتسلسل: `set-layout` البطيء يحجب الأوامر اللاحقة بما فيها `get-state`. يُفضّل انتظار كل `result` بدل الاستطلاع أثناء تحميل التخطيطات

الآباء غير المصرّح لهم لا يتلقون **أي** حركة جسر. يبقى شريط الأدوات دون اتصال ظاهرًا ليبقى الرسم قابلاً للاستخدام خارج غلافك.

---

## 7. مثال من طرف لآخر

```ts
// 1) التصدير مرة واحدة (CI / خادم)
await exportFileToHtml('plan.dwg', 'out/viewer.html', {
  exportFormat: 'single',
  viewerMode: 'measure',
  hostBridge: { parentOrigin: 'https://app.example.com' }
})

// 2) الصفحة الأم على https://app.example.com
const iframe = document.querySelector('iframe')!
const origin = new URL(iframe.src).origin

iframe.addEventListener('load', () => {
  iframe.contentWindow!.postMessage(
    {
      channel: 'mlightcad-html-viewer',
      version: 1,
      type: 'hello'
    },
    origin
  )
})

document.getElementById('btn-extents')!.onclick = () => {
  iframe.contentWindow!.postMessage(
    {
      channel: 'mlightcad-html-viewer',
      version: 1,
      type: 'command',
      requestId: crypto.randomUUID(),
      command: { type: 'zoom', mode: 'extents' }
    },
    origin
  )
}
```

تغطية المتصفح للبروتوكول في `packages/cad-editor-demo/e2e/tests/html-host-bridge.spec.ts`.

---

## صفحات ذات صلة

* [إنشاء عارض ويب سحابي لملفات DWG](./cloud-dwg-web-viewer) — حزم ACEX متعددة الملفات والاستضافة الثابتة
* [الإضافات المدمجة](./built-in-plugins) — نظرة على `cad-html-plugin`
* [نظام الإضافات](./plugin-system) — كيف تُسجَّل إضافات التصدير
* أنواع الحزمة: [`AcExHtmlHostBridge.ts`](https://github.com/mlightcad/cad-viewer/blob/main/packages/cad-html-core/src/AcExHtmlHostBridge.ts) في `@mlightcad/cad-html-core`