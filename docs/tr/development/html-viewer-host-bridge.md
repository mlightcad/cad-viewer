---
title: "HTML Görüntüleyici Ana Bilgisayar Köprüsü"
---

# Ana bilgisayar köprüsüyle çevrimdışı HTML görüntüleyiciyi gömme

Dışa aktarılan çevrimdışı HTML görüntüleyiciler (`chtml` / `@mlightcad/cad-html-plugin`) kendi kendine yeten sayfalardır. Kendi web uygulamanıza gömdüğünüzde, çizim ve dosya iletişim kutularını iframe içinde tutarken **üst sayfanın** gezinti, katmanlar, ölçüm, işaretleme ve ayarları yönetmesini sık sık istersiniz.

**HTML görüntüleyici ana bilgisayar köprüsü** bunun için isteğe bağlı, köken doğrulamalı bir `postMessage` kanalıdır. Bağımsız dışa aktarmalar değişmez: seçeneği atlayın, köprü hiç başlamaz.

Bu kılavuz ana uygulama geliştiricileri içindir. Çok dosyalı ACEX paketleme ve statik barındırma için [Bulut DWG Web Görüntüleyici Oluşturma](./cloud-dwg-web-viewer) sayfasına bakın. Protokol türleri `@mlightcad/cad-html-core` içinde (`AcExHtmlHostBridge.ts`).

## Çevrimiçi demo

Köprü etkin kantin HTML dışa aktarımına karşı ana bilgisayar kromlu bir üst sayfayı deneyin:

👉 [**HTML görüntüleyici ana bilgisayar köprüsü demosu**](https://mlightcad.com/mlightcad/host-bridge-demo/)

Galeri CI’da `hostBridge.parentOrigin=https://mlightcad.com` ile `canteen-bridge.html` üretir (GitHub Pages github.io’dan yönlendirdiği için tarayıcı origin’i bu alan adıdır). Yerelde `packages/cad-demo-gallery` içinde `HOST_BRIDGE_PARENT_ORIGIN=http://localhost:3000 pnpm export:demo-html` çalıştırın.

---

## Ne zaman kullanılır

Ana bilgisayar köprüsünü şu durumlarda kullanın:

* Ürün kabuğunuz arayüz kromuna (şerit, yan paneller, mobil çubuklar) sahip ve görüntüleyici yalnızca iframe içindeki tuval + çekmeceler
* Temayı, yerel ayarı, katmanları veya düzen seçimini çevreleyen uygulamayla eşitlemeniz gerekir
* Çevrimdışı görüntüleyiciyi yeniden uygulamadan ana UI’dan ölçüm / işaretleme modlarını tetiklemek istersiniz

Kullanıcılar dosyayı çift tıklama / e-posta ile açtığında veya programatik denetime ihtiyaç yoksa düz bağımsız HTML’i (veya köprüsüz iframe) tercih edin.

---

## Mimari

```mermaid
sequenceDiagram
  participant Host as Üst sayfa
  participant IFrame as Çevrimdışı HTML görüntüleyici
  Note over Host,IFrame: hostBridge.parentOrigin = Ana bilgisayar kökeni ile dışa aktar
  IFrame-->>Host: ready (state)
  Host->>IFrame: hello
  IFrame-->>Host: ready (state)
  Host->>IFrame: command + requestId
  IFrame-->>Host: result (ok / error) + state
  Note over IFrame: Kullanıcı iframe içinde kaydırır / UI değiştirir
  IFrame-->>Host: state-changed
```

Önemli özellikler:

* **İsteğe bağlı.** Yalnızca `hostBridge: { parentOrigin }` geçiren dışa aktarmalar `#mlcad-host-bridge` JSON yapılandırmasını gömer. Olmadan dinleyici kaydedilmez.
* **Tam köken.** `parentOrigin` tam bir `http:` / `https:` kökeni olmalıdır (şema + ana bilgisayar + varsayılan olmayan port). Yollar, joker karakterler, kimlik bilgileri ve opak `null` kökenleri dışa aktarmada ve çalışma zamanında reddedilir.
* **Yalnızca doğrudan üst.** Görüntüleyici yalnızca bu kökenden gelen `window.parent` mesajlarını kabul eder. Kardeş çerçeveler köprüyü yönetemez.
* **İzin listesindeki komutlar.** Bilinmeyen veya hatalı komutlar `invalid-command` döndürür. Çizim / dosya seçicileri iframe’de kalır; içe / dışa aktarma komutları `awaiting-user` döndürür, kullanıcı görüntüleyicide onaylar.

---

## 1. Dışa aktarmada köprüyü etkinleştirme

Dışa aktarırken üst sayfanın kökenini geçirin. Aynı seçenek tek dosyalı HTML ve çok dosyalı paketler için geçerlidir.

### Tarayıcı eklentisi (`chtml` / `AcApHtmlConvertor`)

```ts
import type { AcApHtmlExportOptions } from '@mlightcad/cad-html-plugin'

const options: AcApHtmlExportOptions = {
  exportFormat: 'single', // veya 'multi'
  viewerMode: 'measure',
  hostBridge: {
    // iframe’i barındıracak sayfanın tam kökeni
    parentOrigin: 'https://app.example.com'
  }
}
```

### Headless dışa aktarıcı (`@mlightcad/cad-html-exporter`)

```ts
await exportFileToHtml(inputPath, outputPath, {
  hostBridge: { parentOrigin: 'https://app.example.com' }
})
```

Ana bilgisayar yerel sunulduğunda varsayılan olmayan portu ekleyin, örneğin `http://127.0.0.1:5173`. `https://app.example.com/` (yalnızca sondaki eğik çizgi) `https://app.example.com` olarak normalize edilir; yolda başka bir şey hata oluşturur.

Paketleyici HTML’e güvenli bir JSON betiği yazar:

```html
<script id="mlcad-host-bridge" type="application/json">
  {"parentOrigin":"https://app.example.com"}
</script>
```

---

## 2. Görüntüleyiciyi gömme ve kanalı açma

Mümkünse dışa aktarılan `viewer.html`’i (veya tek `.html` dosyasını) kendi kökeninde barındırın — cookie / CSP sınırları net kalır. Güvenilen üstten gömün:

```html
<iframe
  id="viewer"
  src="https://cdn.example.com/drawings/demo/viewer.html?toolbar=host"
  style="width:100%;height:100%;border:0"
></iframe>
```

`?toolbar=host` isteğe bağlıdır. Üst sayfa başarılı bir `hello` gönderdikten sonra (veya kabul edilen ilk komuttan sonra) görüntüleyici yerleşik çevrimdışı araç çubuğunu ve kısayol arayüzünü kaldırır; böylece kabuğunuz bu denetimlere sahip olur. Yalnızca başlangıçtaki `ready` dinlemek yeterli değildir — iframe yüklendikten sonra bir kez `hello` gönderin. Çekmeceler (katmanlar, ölçüm, işaretleme) ana bilgisayar panel komutları gönderdiğinde hâlâ iframe içinde açılır. Sorguyu atlayın (veya `?toolbar=native` kullanın), köprüyü kullanırken çevrimdışı araç çubuğunu tutmak için.

Minimal ana bilgisayar bağlantı kodu:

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

// iframe çizildikten sonra isteğe bağlı el sıkışma; erişim kapısı açıkken
// görüntüleyici başlangıçta bir kez de `ready` gönderir.
post({ channel: CHANNEL, version: VERSION, type: 'hello' })

function sendCommand(command: AcExHtmlHostCommand, requestId = crypto.randomUUID()) {
  post({ channel: CHANNEL, version: VERSION, type: 'command', requestId, command })
}

function renderHostUi(_state: AcExHtmlHostState) {
  // Serileştirilebilir state anlık görüntüsünden şerit / durum çubuğunu yönetin.
}
```

`postMessage` içinde her zaman `viewerOrigin` hedefleyin (`'*'` asla). Dönüşte her zaman `event.source` ve `event.origin` doğrulayın.

---

## 3. Mesaj protokolü

| Yön | `type` | Anlam |
|-----|--------|--------|
| Ana → görüntüleyici | `hello` | Yeni `ready` anlık görüntüsü iste (ve üstü bağlı işaretle) |
| Ana → görüntüleyici | `command` | İzin listesinden bir işlem çalıştır; `requestId` gerekir (1–128 karakter) |
| Görüntüleyici → ana | `ready` | Köprü ayakta (veya hello yanıtı); `state` içerir |
| Görüntüleyici → ana | `result` | Komut bitti: `ok: true` ve `outcome` + `state`, veya `ok: false` ve `error` |
| Görüntüleyici → ana | `state-changed` | Bağlandıktan sonra kullanıcı veya UI değiştirdi; `state` içerir |
| Görüntüleyici → ana | `error` | İsteğe bağlı olmayan protokol / erişim sorunu |

Her mesaj taşır:

```ts
{
  channel: 'mlightcad-html-viewer', // ACEX_HTML_HOST_BRIDGE_CHANNEL
  version: 1                       // ACEX_HTML_HOST_BRIDGE_VERSION
}
```

Desteklenmeyen sürümler `invalid-message` ile reddedilir.

### Başarılı `outcome` değerleri

| Değer | Anlam |
|-------|--------|
| `done` | Komut görüntüleyici içinde tamamlandı |
| `awaiting-user` | iframe’de dosya / renk / metin iletişim kutusu açıldı; orada bitirin |

İletişim kutusu açıkken ek dosya eylemleri genelde `busy` ile başarısız olur.

### Hata kodları

| Kod | Tipik neden |
|-----|-------------|
| `invalid-message` | Yanlış sürüm, eksik `requestId`, … |
| `invalid-command` | Bilinmeyen komut biçimi veya hatalı argüman |
| `unsupported` | Bu dışa aktarmada özellik yok (ör. yalnızca görüntüleme) |
| `not-ready` | Geometri / OSNAP / seçim henüz hazır değil |
| `busy` | Başka bir modal eylem zaten açık |
| `access-blocked` | Parola / süre dolumu kapısı hâlâ kapalı |
| `operation-failed` | Beklenmeyen çalışma zamanı hatası |

Komutlar görüntüleyici tarafında sıralanır: düzen değişimi bitmeden sonraki komut çalışmaz.

---

## 4. Komut kataloğu

| Komut | Notlar |
|-------|--------|
| `{ type: 'get-state' }` | Geçerli `AcExHtmlHostState` döndürür |
| `{ type: 'set-navigation', mode }` | `'select' \| 'pan' \| 'zoom-window'` |
| `{ type: 'zoom', mode }` | `'saved' \| 'extents' \| 'smart' \| 'in' \| 'out'` |
| `{ type: 'cancel' }` | Etkin aracı iptal eder |
| `{ type: 'layer-panel', open }` | Katman çekmecesini açar / kapatır |
| `{ type: 'set-layer', name, visible }` | Tek katmanı değiştirir |
| `{ type: 'set-all-layers', visible }` | Tüm katmanları gösterir / gizler |
| `{ type: 'zoom-layer', name }` | Katman sınırlarına yakınlaştırır |
| `{ type: 'set-layout', id }` | Blok tablosu kayıt id’si ile düzen değiştirir |
| `{ type: 'measure-mode', mode }` | `'distance' \| 'continuous' \| 'angle' \| 'arc' \| 'radius' \| 'area' \| 'coordinate'` |
| `{ type: 'measure-panel', open }` | Ölçüm çekmecesi |
| `{ type: 'measure-visible', visible }` | Ölçüm grafiklerini gösterir / gizler |
| `{ type: 'measure-clear' }` | Ölçümleri temizler |
| `{ type: 'measure-import' }` / `'measure-export'` | iframe’de dosya iletişim kutusu → `awaiting-user` |
| `{ type: 'markup-mode', mode }` | `'cloud' \| 'rect' \| 'circle' \| 'callout' \| 'arrow' \| 'text' \| 'stamp'` |
| `{ type: 'markup-panel', open }` | İşaretleme / inceleme çekmecesi |
| `{ type: 'markup-visible', visible }` | İşaretlemeleri gösterir / gizler |
| `{ type: 'markup-clear' }` | İşaretlemeleri temizler |
| `{ type: 'markup-import' }` / `'markup-export'` | iframe’de dosya iletişim kutusu → `awaiting-user` |
| `{ type: 'undo' }` / `'redo'` / `'erase'` | Geçmiş / seçimi sil |
| `{ type: 'selection-color' }` / `'selection-text-height'` | iframe içi düzenleyicileri açar → `awaiting-user` |
| `{ type: 'set-theme', theme }` | `'dark' \| 'light'` |
| `{ type: 'toggle-background' }` | Tuval mürekkebi / arka planı değiştirir |
| `{ type: 'set-locale', locale }` | Çevrimdışı görüntüleyici yerel ayarı (`en`, `zh`, …) |
| `{ type: 'set-simulated-mouse', enabled }` | Dokunma için simüle fare modu |
| `{ type: 'set-ortho', enabled }` | Ortho modu |
| `{ type: 'polar-panel', open }` | Kutupsal açı paneli |
| `{ type: 'set-polar', angle }` | Kutupsal artış listesinden `number`, veya temizlemek için `null` |

Ölçüm ve işaretleme komutları `viewerMode: 'measure'` (varsayılan) gerektirir. Yalnızca görüntüleme dışa aktarmaları bunları `unsupported` ile reddeder.

---

## 5. Durum anlık görüntüsü

`AcExHtmlHostState`, ana UI bağlaması için uygun JSON serileştirilebilir özet:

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

Etkileşimli araçlar göndermeden önce `readiness.geometry` (ölçümde `readiness.osnap` de) `true` olana kadar bekleyin. Düzen değişimleri parça yüklenirken geçici olarak hazırlığı temizleyebilir.

---

## 6. Güvenlik kontrol listesi

* **Üretim** üst kökeniyle dışa aktarın — `*` değil ve sonra döndürmeyi unutacağınız staging kökeni değil
* Ana ve görüntüleyici kökenleri farklı olabilir; köprü dışa aktarmada **üst** kökeni HTML’e sabitler. Gömülü `#mlcad-host-bridge` değeri bir **istemci tarafı güven çapasıdır**: statik HTML’i yeniden yazabilen herkes (CDN ihlali, hatalı dağıtım, MITM) `parentOrigin` hedefini değiştirebilir. Diğer yayımlanmış çizim paketleri gibi çıktıyı koruyun (özel depolama, imzalı URL’ler, bütünlük denetimleri)
* Üst köken değişince yeniden dışa aktarın (veya paketleri yeniden oluşturun)
* Güvenilmeyen üçüncü taraf mesajlarını iframe’e iletmeyin
* Parola korumalı / süresi dolmuş görüntüleyiciler kapı açılana kadar `access-blocked` bildirir; ana otomasyonu için bunu kesin durak olarak değerlendirin
* Çizim ve dosya seçimi iframe’den asla çıkmaz — dosya seçicileri görüntüleyici kökeni ve kullanıcı hareketi altında kalır
* Komutlar sıraya alınır: yavaş bir `set-layout`, `get-state` dahil sonraki komutları engeller. Düzen yüklenirken yoklama yerine her `result` için beklemeyi tercih edin

Yetkisiz üstler **hiç** köprü trafiği almaz. Kabuğunuzun dışında açıldığında çizim kullanılabilir kalsın diye çevrimdışı araç çubuğu görünür kalır.

---

## 7. Uçtan uca örnek

```ts
// 1) Bir kez dışa aktar (CI / sunucu)
await exportFileToHtml('plan.dwg', 'out/viewer.html', {
  exportFormat: 'single',
  viewerMode: 'measure',
  hostBridge: { parentOrigin: 'https://app.example.com' }
})

// 2) https://app.example.com üst sayfası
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

Protokolün tarayıcı kapsamı `packages/cad-editor-demo/e2e/tests/html-host-bridge.spec.ts` içindedir.

---

## İlgili sayfalar

* [Bulut DWG Web Görüntüleyici Oluşturma](./cloud-dwg-web-viewer) — çok dosyalı ACEX paketleme ve statik barındırma
* [Yerleşik eklentiler](./built-in-plugins) — `cad-html-plugin` özeti
* [Eklenti sistemi](./plugin-system) — dışa aktarma eklentilerinin kaydı
* Paket türleri: `@mlightcad/cad-html-core` içinde [`AcExHtmlHostBridge.ts`](https://github.com/mlightcad/cad-viewer/blob/main/packages/cad-html-core/src/AcExHtmlHostBridge.ts)