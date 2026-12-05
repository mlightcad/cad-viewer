---
title: "Hostitelský most HTML prohlížeče"
---

# Vložení offline HTML prohlížeče přes host bridge

Exportované offline HTML prohlížeče (`chtml` / `@mlightcad/cad-html-plugin`) jsou samostatné stránky. Když jednu vložíte do vlastní webové aplikace, často chcete, aby **nadřazená stránka** řídila navigaci, vrstvy, měření, markup a nastavení — zatímco kreslení a dialogy souborů zůstanou v iframe.

**Host bridge HTML prohlížeče** je pro to volitelný kanál `postMessage` s ověřením originu. Samostatné exporty se nemění: bez této volby se bridge nespustí.

Tento průvodce je pro vývojáře hostitelské aplikace. Balení vícesouborových balíčků ACEX a statické hostování viz [Sestavení cloudového DWG webového prohlížeče](./cloud-dwg-web-viewer). Typy protokolu jsou v `@mlightcad/cad-html-core` (`AcExHtmlHostBridge.ts`).

## Online ukázka

Vyzkoušejte nadřazenou stránku s hostitelským chrome proti HTML exportu jídelny s mostem:

👉 [**Ukázka host bridge HTML prohlížeče**](https://mlightcad.com/mlightcad/host-bridge-demo/)

Galerie v CI vytvoří `canteen-bridge.html` s `hostBridge.parentOrigin=https://mlightcad.com` (GitHub Pages přesměrovává z github.io, takže origin prohlížeče je tato doména). Lokálně znovu exportujte pomocí `HOST_BRIDGE_PARENT_ORIGIN=http://localhost:3000 pnpm export:demo-html` v `packages/cad-demo-gallery`.

---

## Kdy ho použít

Host bridge použijte, když:

* Obal produktu vlastní UI chrome (ribbon, postranní panely, mobilní lišty) a prohlížeč je jen plátno + zásuvky v iframe
* Potřebujete synchronizovat motiv, jazyk, vrstvy nebo výběr rozvržení s okolní aplikací
* Chcete spouštět režimy měření / markup z UI hostitele bez znovuimplementace offline prohlížeče

Preferujte obyčejný samostatný HTML (nebo iframe bez bridge), když uživatelé soubor otevřou dvojklikem / e-mailem, nebo když nepotřebujete programové řízení.

---

## Architektura

```mermaid
sequenceDiagram
  participant Host as Nadřazená stránka
  participant IFrame as Offline HTML prohlížeč
  Note over Host,IFrame: Export s hostBridge.parentOrigin = origin hostitele
  IFrame-->>Host: ready (state)
  Host->>IFrame: hello
  IFrame-->>Host: ready (state)
  Host->>IFrame: command + requestId
  IFrame-->>Host: result (ok / error) + state
  Note over IFrame: Uživatel posouvá / přepíná UI v iframe
  IFrame-->>Host: state-changed
```

Důležité vlastnosti:

* **Opt-in.** Pouze exporty s `hostBridge: { parentOrigin }` vloží JSON konfiguraci `#mlcad-host-bridge`. Bez ní se neregistruje žádný posluchač.
* **Přesný origin.** `parentOrigin` musí být přesně `http:` / `https:` origin (schéma + host + ne výchozí port). Cesty, zástupné znaky, přihlašovací údaje a neprůhledné `null` originy se odmítnou při exportu i za běhu.
* **Pouze přímý rodič.** Prohlížeč přijímá zprávy jen od `window.parent` s tímto originem. Sourozenecké rámce bridge neřídí.
* **Příkazy na whitelistu.** Neznámé nebo chybné příkazy vrátí `invalid-command`. Výběr kresby / souboru zůstává v iframe; import / export vrací `awaiting-user`, aby uživatel potvrdil v prohlížeči.

---

## 1. Povolení bridge při exportu

Při exportu předejte origin nadřazené stránky. Stejná volba platí pro jednosouborové HTML i vícesouborové balíčky.

### Plugin v prohlížeči (`chtml` / `AcApHtmlConvertor`)

```ts
import type { AcApHtmlExportOptions } from '@mlightcad/cad-html-plugin'

const options: AcApHtmlExportOptions = {
  exportFormat: 'single', // nebo 'multi'
  viewerMode: 'measure',
  hostBridge: {
    // Přesný origin stránky, která bude hostovat iframe
    parentOrigin: 'https://app.example.com'
  }
}
```

### Headless exporter (`@mlightcad/cad-html-exporter`)

```ts
await exportFileToHtml(inputPath, outputPath, {
  hostBridge: { parentOrigin: 'https://app.example.com' }
})
```

Zahrňte ne výchozí port, když host běží lokálně, např. `http://127.0.0.1:5173`. `https://app.example.com/` (pouze koncové lomítko) se normalizuje na `https://app.example.com`; cokoli jiného v cestě je chyba.

Balíčovač zapíše do HTML bezpečný JSON skript:

```html
<script id="mlcad-host-bridge" type="application/json">
  {"parentOrigin":"https://app.example.com"}
</script>
```

---

## 2. Vložení prohlížeče a otevření kanálu

Pokud můžete, hostujte exportovaný `viewer.html` (nebo jeden `.html` soubor) na vlastním originu — hranice cookie / CSP zůstanou jasné. Vložte ho z důvěryhodného rodiče:

```html
<iframe
  id="viewer"
  src="https://cdn.example.com/drawings/demo/viewer.html?toolbar=host"
  style="width:100%;height:100%;border:0"
></iframe>
```

`?toolbar=host` je volitelné. Poté, co rodič úspěšně pošle `hello` (nebo první přijatý příkaz), prohlížeč odstraní vestavěný offline toolbar a zkratky UI, aby je vlastnil váš obal. Samotné čekání na počáteční `ready` nestačí — po načtení iframe jednou pošlete `hello`. Zásuvky (vrstvy, měření, markup) se stále otevírají v iframe, když host pošle příkazy panelu. Vynechte query (nebo použijte `?toolbar=native`), chcete-li offline toolbar ponechat a bridge používat.

Minimální hostitelský kód:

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

// Volitelný handshake po vykreslení iframe; prohlížeč také jednou při
// startu pošle `ready`, když je přístupová brána otevřená.
post({ channel: CHANNEL, version: VERSION, type: 'hello' })

function sendCommand(command: AcExHtmlHostCommand, requestId = crypto.randomUUID()) {
  post({ channel: CHANNEL, version: VERSION, type: 'command', requestId, command })
}

function renderHostUi(_state: AcExHtmlHostState) {
  // Řiďte ribbon / stavový řádek ze serializovatelného snapshotu stavu.
}
```

V `postMessage` vždy cílte `viewerOrigin` (nikdy `'*'`). Na odpovědi vždy ověřte `event.source` a `event.origin`.

---

## 3. Protokol zpráv

| Směr | `type` | Význam |
|------|--------|--------|
| Host → prohlížeč | `hello` | Požadavek na nový snapshot `ready` (a označení rodiče jako připojeného) |
| Host → prohlížeč | `command` | Spustit jednu operaci z whitelistu; vyžaduje `requestId` (1–128 znaků) |
| Prohlížeč → host | `ready` | Bridge běží (nebo odpověď na hello); obsahuje `state` |
| Prohlížeč → host | `result` | Příkaz dokončen: `ok: true` s `outcome` + `state`, nebo `ok: false` s `error` |
| Prohlížeč → host | `state-changed` | Uživatel nebo UI něco změnil po připojení; obsahuje `state` |
| Prohlížeč → host | `error` | Problém protokolu / přístupu nesvázaný s požadavkem |

Každá zpráva nese:

```ts
{
  channel: 'mlightcad-html-viewer', // ACEX_HTML_HOST_BRIDGE_CHANNEL
  version: 1                       // ACEX_HTML_HOST_BRIDGE_VERSION
}
```

Nepodporované verze se odmítnou s `invalid-message`.

### Hodnoty `outcome` při úspěchu

| Hodnota | Význam |
|---------|--------|
| `done` | Příkaz dokončen v prohlížeči |
| `awaiting-user` | V iframe se otevřel dialog souboru / barvy / textu; dokončete tam |

Zatímco je dialog otevřený, další akce se soubory obvykle selžou s `busy`.

### Chybové kódy

| Kód | Typická příčina |
|-----|-----------------|
| `invalid-message` | Špatná verze, chybí `requestId`, … |
| `invalid-command` | Neznámý tvar příkazu nebo špatný argument |
| `unsupported` | Funkce v tomto exportu není k dispozici (např. pouze prohlížení) |
| `not-ready` | Geometrie / OSNAP / výběr ještě není připravena |
| `busy` | Jiná modální akce je už otevřená |
| `access-blocked` | Brána hesla / expirace je stále zavřená |
| `operation-failed` | Neočekávané selhání za běhu |

Příkazy se serializují na straně prohlížeče: přepnutí rozvržení skončí, než poběží další příkaz.

---

## 4. Katalog příkazů

| Příkaz | Poznámky |
|--------|----------|
| `{ type: 'get-state' }` | Vrátí aktuální `AcExHtmlHostState` |
| `{ type: 'set-navigation', mode }` | `'select' \| 'pan' \| 'zoom-window'` |
| `{ type: 'zoom', mode }` | `'saved' \| 'extents' \| 'smart' \| 'in' \| 'out'` |
| `{ type: 'cancel' }` | Zruší aktivní nástroj |
| `{ type: 'layer-panel', open }` | Otevře / zavře zásuvku vrstev |
| `{ type: 'set-layer', name, visible }` | Přepne jednu vrstvu |
| `{ type: 'set-all-layers', visible }` | Zobrazí / skryje všechny vrstvy |
| `{ type: 'zoom-layer', name }` | Přiblíží na rozsah vrstvy |
| `{ type: 'set-layout', id }` | Přepne rozvržení podle id záznamu block table |
| `{ type: 'measure-mode', mode }` | `'distance' \| 'continuous' \| 'angle' \| 'arc' \| 'radius' \| 'area' \| 'coordinate'` |
| `{ type: 'measure-panel', open }` | Zásuvka měření |
| `{ type: 'measure-visible', visible }` | Zobrazí / skryje grafiku měření |
| `{ type: 'measure-clear' }` | Vymaže měření |
| `{ type: 'measure-import' }` / `'measure-export'` | Dialog souboru v iframe → `awaiting-user` |
| `{ type: 'markup-mode', mode }` | `'cloud' \| 'rect' \| 'circle' \| 'callout' \| 'arrow' \| 'text' \| 'stamp'` |
| `{ type: 'markup-panel', open }` | Zásuvka markup / review |
| `{ type: 'markup-visible', visible }` | Zobrazí / skryje markup |
| `{ type: 'markup-clear' }` | Vymaže markup |
| `{ type: 'markup-import' }` / `'markup-export'` | Dialog souboru v iframe → `awaiting-user` |
| `{ type: 'undo' }` / `'redo'` / `'erase'` | Historie / smazání výběru |
| `{ type: 'selection-color' }` / `'selection-text-height'` | Otevře editory v iframe → `awaiting-user` |
| `{ type: 'set-theme', theme }` | `'dark' \| 'light'` |
| `{ type: 'toggle-background' }` | Prohodí ink / pozadí plátna |
| `{ type: 'set-locale', locale }` | Jazyk offline prohlížeče (`en`, `zh`, …) |
| `{ type: 'set-simulated-mouse', enabled }` | Režim simulované myši pro dotyk |
| `{ type: 'set-ortho', enabled }` | Ortho režim |
| `{ type: 'polar-panel', open }` | Panel polárního úhlu |
| `{ type: 'set-polar', angle }` | `number` ze seznamu polárních přírůstků, nebo `null` pro vymazání |

Příkazy měření a markup vyžadují `viewerMode: 'measure'` (výchozí). Export pouze pro prohlížení je odmítne s `unsupported`.

---

## 5. Snapshot stavu

`AcExHtmlHostState` je JSON serializovatelné shrnutí vhodné pro vázání UI hostitele:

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

Před interaktivními nástroji počkejte, až `readiness.geometry` (a při měření `readiness.osnap`) bude `true`. Přepnutí rozvržení může dočasně vymazat readiness při načítání chunků.

---

## 6. Bezpečnostní kontrolní seznam

* Exportujte s **produkčním** originem rodiče — ne `*` a ne staging origin, na který později zapomenete rotovat
* Origin hostitele a prohlížeče se mohou lišit; bridge při exportu připne origin **rodiče** do HTML. Vložená hodnota `#mlcad-host-bridge` je **klientská kotva důvěry**: kdo může přepsat statické HTML (kompromitace CDN, špatné nasazení, MITM), může přesměrovat `parentOrigin`. Chraňte artefakt (soukromé úložiště, podepsané URL, kontroly integrity) stejně jako ostatní publikované balíčky výkresů
* Při změně originu rodiče znovu exportujte (nebo přestavte balíčky)
* Nepřeposílejte nedůvěryhodné zprávy třetích stran do iframe
* Prohlížeče chráněné heslem / s expirací hlásí `access-blocked`, dokud se brána neotevře; berete to jako tvrdé zastavení automatizace hostitele
* Kreslení a výběr souborů nikdy neopustí iframe — výběr souborů zůstane pod originem prohlížeče a uživatelským gestem
* Příkazy jsou serializované: pomalé `set-layout` blokuje další příkazy včetně `get-state`. Při načítání rozvržení raději čekejte na každý `result` místo pollování

Neoprávnění rodiče **nedostanou** žádný provoz bridge. Offline toolbar zůstane viditelný, aby šlo kreslení používat i mimo váš obal.

---

## 7. End-to-end příklad

```ts
// 1) Export jednou (CI / server)
await exportFileToHtml('plan.dwg', 'out/viewer.html', {
  exportFormat: 'single',
  viewerMode: 'measure',
  hostBridge: { parentOrigin: 'https://app.example.com' }
})

// 2) Nadřazená stránka na https://app.example.com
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

Pokrytí protokolu v prohlížečích je v `packages/cad-editor-demo/e2e/tests/html-host-bridge.spec.ts`.

---

## Související stránky

* [Sestavení cloudového DWG webového prohlížeče](./cloud-dwg-web-viewer) — vícesouborové balení ACEX a statické hostování
* [Vestavěné pluginy](./built-in-plugins) — přehled `cad-html-plugin`
* [Systém pluginů](./plugin-system) — registrace exportních pluginů
* Typy balíčku: [`AcExHtmlHostBridge.ts`](https://github.com/mlightcad/cad-viewer/blob/main/packages/cad-html-core/src/AcExHtmlHostBridge.ts) v `@mlightcad/cad-html-core`