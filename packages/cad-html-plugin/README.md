# @mlightcad/cad-html-plugin

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![npm version](https://img.shields.io/npm/v/@mlightcad/cad-html-plugin.svg)](https://www.npmjs.com/package/@mlightcad/cad-html-plugin)

HTML **export** for [`@mlightcad/cad-simple-viewer`](../cad-simple-viewer): snapshot format, offline viewer runtime, and optional plugin integration.

| Command | Description |
|---------|-------------|
| `-chtml` | Export via **command-line prompts** (no dialog; AutoCAD-style `-` prefix) |
| `chtml` | Same as `-chtml` when no UI command is registered (e.g. `cad-simple-viewer` only). In [`cad-editor`](../cad-editor), `chtml` opens an **export options dialog** instead |

The plugin path is designed for **lazy loading** so the export bundle is only downloaded when a user runs `-chtml` or confirms export from the `chtml` dialog (or runs `chtml` in a host that has no dialog command). Low-level APIs (`acexHtmlPackHtml`, snapshot types, scene collectors) are also exported for custom pipelines and the headless CLI [`@mlightcad/cad-simple-viewer-cli`](../cad-simple-viewer-cli).

## Key features

- **Display-only snapshot** — layers, layouts, line/mesh batches, extents, and drawing units (no editable DXF/DWG payload)
- **Self-contained HTML** — gzip/base64 snapshot + inline viewer runtime; opens offline in any modern browser
- **Multi-file ACEX package** — generic `viewer.html` + fixed `drawing.acex.json` + per-chunk `*.acex.gz` (+ `preview.jpg` when the drawing has a thumbnail); export downloads a zip (unzip before hosting for progressive load). The shell does not hard-code a drawing-specific data path: it probes sibling `drawing.acex.json`, supports `?manifest=` / `?acex=` URLs, and can open a local package folder or a pasted manifest URL when the default file is missing
- **Offline viewer** — select / pan / zoom (extents, window, original view), layer panel, layout switching, measurement, Design Review markup annotations, object snap (OSNAP). Select, pan, and zoom tools exit any active measurement or review drawing tool.
- **3D navigation** — model-space orbit with the normal viewer's ViewCube and compass, plus configurable 2D / 3D mouse buttons
- **i18n** — embedded English / Chinese / Japanese / Korean / Czech / Turkish / Arabic UI; initial language follows the browser unless a language choice is stored in `localStorage`
- **Plugin API** — implements `AcApPlugin`; register once with `registerLazyHtmlPlugin`
- **Composable API** — build snapshots from your own pipeline or call `acexHtmlPackHtml` / `acexHtmlBuildPackage` with a pre-built snapshot

## Installation

```bash
pnpm add @mlightcad/cad-html-plugin
```

Peer dependencies:

- `@mlightcad/cad-simple-viewer` (for `-chtml` / scene snapshot builder)
- `@mlightcad/data-model`
- `@mlightcad/three-renderer`
- `three`

Runtime dependency (bundled with this package):

- `fflate`

## Build

The package produces two artifacts:

| Output | Description |
|--------|-------------|
| `dist/index.js` | Library entry (snapshot types, codec, `acexHtmlPackHtml`, `createHtmlPlugin`, …) |
| `dist/register.js` | Lightweight lazy-registration entry (safe for static import in app bundles) |
| `dist/viewer-runtime.iife.js` | Offline viewer bootstrap (loaded/inlined into exported HTML) |

```bash
pnpm --filter @mlightcad/cad-html-plugin build
```

Copy or serve `viewer-runtime.iife.js` from your app assets when using the browser export path (see **Integration** below).

## Usage

### Lazy registration (recommended)

Register the plugin with the document manager's plugin manager. Import from the `/register` subpath so only the registration stub enters your initial bundle; the main plugin chunk loads on first use of `-chtml` or `chtml` (see command table above):

```typescript
import { AcApDocManager } from '@mlightcad/cad-simple-viewer'
import { registerLazyHtmlPlugin } from '@mlightcad/cad-html-plugin/register'

AcApDocManager.createInstance({
  container: document.getElementById('cad-container')!
})

// viewerRuntimeUrl is HTML-export only — not required to open DXF/DWG
registerLazyHtmlPlugin(AcApDocManager.instance.pluginManager, {
  viewerRuntimeUrl: './viewer-runtime.iife.js'
})
```

Do **not** import `registerLazyHtmlPlugin` from the package root (`@mlightcad/cad-html-plugin`) in application code — that resolves to the full library build and defeats lazy loading.

After registration (command-line export):

```typescript
await AcApDocManager.instance.editor.executeCommand('-chtml')
// or
AcApDocManager.instance.sendStringToExecute('-chtml')
```

In [`cad-editor`](../cad-editor), use `chtml` to open the export options dialog; `-chtml` remains available on the command line for prompt-based export.

`cad-viewer` registers this plugin automatically via `registerLazyPlugins()` in its app bootstrap and registers the `chtml` dialog command separately.

### End-to-end export (command or convertor)

```typescript
import { AcApHtmlConvertor } from '@mlightcad/cad-html-plugin'

// Self-contained .html (default)
await new AcApHtmlConvertor().convert('my-drawing.dwg')

// Multi-file package as one .zip download (unzip before hosting)
await new AcApHtmlConvertor().convert('my-drawing.dwg', {
  exportFormat: 'multi'
})
```

`-chtml` prompts for export format (Single / Multi). In `cad-viewer`, the `chtml` dialog offers the same choice.

### Multi-file package (low-level)

See **[docs/acex-package-format.md](./docs/acex-package-format.md)** for the on-disk format, and **[docs/acex-web-hosting-guide.md](./docs/acex-web-hosting-guide.md)** for static hosting / CDN deployment (includes a live progressive demo).

> **1.8.0:** Public helpers use the `acexHtml*` / `AcExHtml*` prefixes (`acexHtmlBuildPackage`, `acexHtmlPackHtml`, …). On 1.7.x they were still `buildAcExPackage`, `packHtml`, and so on — see the [release upgrade notes](../../docs/development/upgrade-notes.md).

```typescript
import {
  ACEX_DEFAULT_MANIFEST_FILE,
  acexHtmlBuildPackage,
  acexHtmlZipPackageFiles,
  acexHtmlPackHtmlPackage
} from '@mlightcad/cad-html-plugin'

// Always writes viewer.html + drawing.acex.json + chunks/
// (baseName is retained for API compatibility; it does not rename the manifest).
const pkg = acexHtmlBuildPackage(snapshot, {
  viewerRuntime: runtime,
  baseName: 'my-drawing'
})
// pkg.manifestFileName === ACEX_DEFAULT_MANIFEST_FILE ('drawing.acex.json')
const zipBytes = acexHtmlZipPackageFiles(pkg)
// Or serve pkg.files as a static directory after unzip
```

**How generic `viewer.html` finds data** (in order):

1. Query string — `?manifest=<url>` or `?acex=<url>` (relative or absolute `http(s)`)
2. Sibling file — `./drawing.acex.json` next to the HTML
3. If missing — UI to pick a local package folder (must contain `drawing.acex.json`) or paste a manifest URL

Unsupported package / snapshot versions surface as an on-page error.

### Low-level snapshot assembly

```typescript
import {
  ACEX_SNAPSHOT_VERSION,
  type AcExHtmlSnapshot,
  acexHtmlBuildViewerMetadata,
  acexHtmlCollectBatchesFromObject3D,
  acexHtmlBuildOsnapCatalog,
  acexHtmlPackHtml,
  HTML_VIEWER_RUNTIME_FILE
} from '@mlightcad/cad-html-plugin'

const snapshot: AcExHtmlSnapshot = /* built via AcApHtmlSnapshotBuilder or manually */

const runtime = await fetch(`./${HTML_VIEWER_RUNTIME_FILE}`).then(r => r.text())
const html = acexHtmlPackHtml(snapshot, {
  title: 'My Drawing',
  viewerRuntime: runtime
})
```

### Scene → snapshot (viewer integration)

```typescript
import { AcApHtmlSnapshotBuilder } from '@mlightcad/cad-html-plugin'

const snapshot = await new AcApHtmlSnapshotBuilder().buildAsync(
  view.cadScene,
  document.database,
  { title: 'Drawing', background: view.backgroundColor }
)
```

### Headless / CLI

For DXF/DWG → HTML without a browser UI, use [`@mlightcad/cad-simple-viewer-cli`](../cad-simple-viewer-cli) with `examples/export-html.scr` (single-file) or `examples/export-html-multi.scr` (multi-file zip), or your own `.scr` that runs `-chtml`. It runs the same snapshot + pack pipeline inside Playwright.

## Integration checklist

When embedding HTML export in a web app:

1. Build `@mlightcad/cad-html-plugin` and expose `viewer-runtime.iife.js` at a URL your app can `fetch` (e.g. Vite `public/` copy — see `cad-editor-demo` / `cad-simple-viewer-demo` vite configs). **Skip this step if you do not use HTML export** — opening DXF/DWG does not need this file or this package.
2. Register via `@mlightcad/cad-html-plugin/register` (or load the plugin eagerly).
3. Pass `viewerRuntimeUrl` to `registerLazyHtmlPlugin` / `createHtmlPlugin` / `AcApHtmlConvertor` (default `./viewer-runtime.iife.js`). Do **not** put this on `AcApDocManager.createInstance()`.
4. Ensure fonts used by the drawing are reachable during export if you rely on web-font substitution.

The generated HTML itself needs **no backend**; only the export step may fetch the runtime bundle and fonts.

### 3D navigation in exported HTML

The viewer opens in 2D. In model space, select **3D Orbit** or a ViewCube
face, edge, or corner to navigate the model. The shared ViewCube also supports
drag orbit, the compass, roll, Home, and a custom Home orientation. Use
**Settings → Mouse bindings** to configure 2D and 3D buttons; these choices
are stored separately from the editor's mouse settings in browser `localStorage`.
Enabling **3D Orbit** preserves the current view angle; use the ViewCube or
drag to change it. Returning to 2D restores the previous 2D view.

HTML snapshots contain no live UCS database, so the compass uses WCS. Orbit is
unavailable in paper space; selection, measurement, and markup use the 2D view
and their tools leave 3D orbit mode. Existing 2D annotations are hidden while
orbiting.

Subpath exports:

```typescript
import { registerLazyHtmlPlugin } from '@mlightcad/cad-html-plugin/register'
import '@mlightcad/cad-html-plugin/viewer-runtime' // dist/viewer-runtime.iife.js
```

## Main exports

| Export | Role |
|--------|------|
| `createHtmlPlugin` | Async factory used by the lazy loader |
| `HTML_PLUGIN_NAME`, `HTML_PLUGIN_TRIGGERS` | Plugin id and command triggers |
| `@mlightcad/cad-html-plugin/register` | `registerLazyHtmlPlugin` and registration constants |
| `AcApExportHtmlCmd`, `AcApHtmlConvertor` | `-chtml` command and full export workflow |
| `AcApHtmlSnapshotBuilder` | Live Three.js scene → `AcExHtmlSnapshot` |
| `acexHtmlPackHtml`, `AcExHtmlPackHtmlOptions` | Assemble self-contained HTML from snapshot + runtime |
| `acexHtmlPackHtmlEmbeddedPackage`, `acexHtmlShouldEmbedChunks` | Progressive self-contained HTML (large drawings) |
| `acexHtmlPackHtmlPackage`, `acexHtmlBuildPackage`, `acexHtmlZipPackageFiles` | Multi-file package shell, builder, and export zip |
| `acexHtmlAppendPackagePreview`, `acapHtmlThumbnailToJpeg`, `ACEX_PACKAGE_PREVIEW_FILE` | Add the drawing thumbnail as `preview.jpg` to package files |
| `ACEX_DEFAULT_MANIFEST_FILE`, `ACEX_DEFAULT_MANIFEST_HREF`, package bootstrap helpers | Canonical `drawing.acex.json` name and generic viewer resolve / probe / directory-fetch helpers |
| `HTML_VIEWER_RUNTIME_FILE` | Default runtime filename (`viewer-runtime.iife.js`) |
| `AcExHtmlSnapshot`, `ACEX_SNAPSHOT_VERSION`, batch/layer types | Snapshot schema |
| Package format doc | [`docs/acex-package-format.md`](./docs/acex-package-format.md) |
| Web hosting guide | [`docs/acex-web-hosting-guide.md`](./docs/acex-web-hosting-guide.md) |
| `acexHtmlEncodeSnapshot`, `acexHtmlDecodeSnapshot` | Gzip/base64 codec for embedded payloads |
| `acexHtmlCollectBatchesFromObject3D` | THREE.js scene → line/mesh batches |
| `acexHtmlBuildViewerMetadata` | Database → viewer meta (units, extents, background, …) |
| `acexHtmlBuildOsnapCatalog`, OSNAP primitive helpers | Analytic snap geometry for the offline viewer |
| `AcExHtmlI18n`, `acexHtmlDetectLocale`, `acexHtmlDetectBrowserLocale`, `acexHtmlResolveLocale` | Viewer UI strings and locale detection |

## Project layout

| Path | Role |
|------|------|
| `src/register.ts` | Lazy plugin registration (`/register` entry) and `createHtmlPlugin` |
| `src/AcApHtmlPlugin.ts` | Plugin lifecycle (`onLoad` / `onUnload`) |
| `src/AcApExportHtmlCmd.ts` | `-chtml` command (command-line prompts) |
| `src/AcApHtmlConvertor.ts` | Export orchestration (snapshot, runtime fetch, download) |
| `src/AcApHtmlSnapshotBuilder.ts` | Three.js scene → snapshot builder |
| `@mlightcad/cad-html-core` | Snapshot schema, codecs, packagers, package builder/loader (`AcExHtml*` / `acexHtml*`) |
| `src/AcExHtmlPackageSourceGate.ts` | Folder / URL picker when sibling `drawing.acex.json` is missing |
| `src/AcExHtmlViewerRuntime.ts` | Offline viewer (built as IIFE) |
| `src/AcExOsnap*.ts` | Object snap index and primitives |
| `src/AcExMeasurement.ts` | Distance/area measurement in the offline viewer |
| `src/AcExMeasurementSidecar.ts` | Measurement sidecar JSON import/export (`*.measurement.json`, compatible with cad-simple-viewer) |
| `src/AcExMarkup.ts` | Design Review markup tools (cloud, callout, text, rect, circle, arrow, stamp) with sidecar JSON import/export |

## Role in MLightCAD

This package combines the **export format / offline viewer runtime** with **viewer integration** (plugin, snapshot builder, `-chtml` command). `@mlightcad/cad-simple-viewer` stays free of HTML export code; heavy export logic can be lazy-loaded. [`cad-editor`](../cad-editor) adds a `chtml` dialog command on top. [`@mlightcad/cad-simple-viewer-cli`](../cad-simple-viewer-cli) provides a Node/Playwright entry point for batch conversion via `.scr` scripts.

## License

MIT
