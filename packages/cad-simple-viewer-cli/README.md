# @mlightcad/cad-simple-viewer-cli

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![npm version](https://img.shields.io/npm/v/@mlightcad/cad-simple-viewer-cli.svg)](https://www.npmjs.com/package/@mlightcad/cad-simple-viewer-cli)

AcCoreConsole-style **headless** CLI for MLight CAD Viewer. Install from npm, open a DXF/DWG (or start blank), run an AutoCAD-like **`.scr` command script**, and save exports (`pngout`, `-chtml`, `cdxf`, …) to disk.

Requires **Node.js 20+**. The CLI uses headless Chromium via Playwright; on first use you must install the browser once.

## Install

```bash
npm install -g @mlightcad/cad-simple-viewer-cli
npx playwright install chromium
```

Or as a project dependency:

```bash
npm install -D @mlightcad/cad-simple-viewer-cli
npx playwright install chromium
```

## Quick start

```bash
# Export a drawing to PNG (sample script shipped with the package)
cad-simple-viewer-cli \
  -i ./drawing.dwg \
  -s node_modules/@mlightcad/cad-simple-viewer-cli/examples/export-png.scr \
  -o ./out

# Global install: same, with your own script
cad-simple-viewer-cli -i ./drawing.dxf -s ./export-png.scr -o ./out

# Open from URL
cad-simple-viewer-cli \
  -i https://cdn.jsdelivr.net/gh/mlightcad/cad-data@main/data/canteen.dwg \
  -s ./export-png.scr \
  -o ./out

# No input file: start from a blank ISO drawing (write mode)
cad-simple-viewer-cli -s ./create-drawing-dxf.scr -o ./out --mode write

# Host fonts and templates yourself (fonts live under <base-url>/fonts/)
cad-simple-viewer-cli \
  -i ./drawing.dwg \
  -s ./export-png.scr \
  --base-url https://cdn.example.com/cad-data/
```

With a local install, use `npx`:

```bash
npx cad-simple-viewer-cli -i ./drawing.dwg -s ./export-png.scr -o ./out
```

## Options

| Option | Description |
|--------|-------------|
| `-i, --input <file-or-url>` | Local `.dxf` / `.dwg` path or `http(s)` URL. Omit to start from a blank ISO template |
| `-s, --script <file>` | `.scr` command script (**required**) |
| `-o, --output <dir>` | Directory for downloaded exports (default: input file’s directory, or cwd when no `-i`) |
| `--mode <read\|write>` | Document open mode (default: `read` with `-i`, `write` without `-i`) |
| `--open-view-mode <extents\|saved>` | Frame view after open: `extents` (full drawing) or `saved` (AutoCAD VPORT). Default: `extents` in read, `saved` in write |
| `--draw-no-plot-layers <true\|false>` | Draw entities on non-plottable layers (default: `false`) |
| `--circle-sides <n>` | Max segments for circle tessellation (default: `50` draft) |
| `--locale <code>` | Prompt/keyword locale (`en`, `zh`, …) |
| `--base-url <url>` | Resource base URL for fonts and templates (`http(s)`). Fonts load from `<url>/fonts/`. Default: CDN `cad-data` |
| `--disable-gpu` | Force software WebGL (SwiftShader). Without this flag, hardware GPU is preferred and the CLI falls back to software automatically when no usable GPU is present |
| `--logfile <path>` | Append start / finish / download log lines |

Progressive rendering is always off in CLI mode so drawings open as quickly as possible (headless scripts do not need mid-open paints).

Headless Chromium prefers a real GPU for WebGL by default. If the machine has no usable GPU (or the driver is blocked), the CLI automatically falls back to software rendering — you do not need `--disable-gpu` for that case.

## AcCoreConsole mapping

| AcCoreConsole | cad-simple-viewer-cli |
|---------------|------------------------|
| `accoreconsole /i drawing.dwg /s script.scr` | `cad-simple-viewer-cli -i drawing.dwg -s script.scr` |
| `/i` | `-i, --input` (optional path or URL) |
| `/s` | `-s, --script` |
| plot / export path | `-o, --output` (download directory) |

## Script format

1. First non-blank line of each command is the **command name**
2. Following lines answer prompts (empty line = Enter / default / None)
3. Full-line `;` comments are ignored
4. `QUIT` / `EXIT` ends the script

Example — zoom extents, then PNG (long side 2048):

```
; export-png.scr
zoom
e
pngout

2048
quit
```

Useful commands (non-exhaustive): `zoom`, `pngout`, `cdxf`, `-chtml`, `chtml`, `cpdf`, `csvg`, `-layer`, `qnew`, `line`, `circle`, …

### PDF export prompts (`-cpdf`)

`-cpdf` asks these questions, in order. An empty line accepts the default.
When export layouts is `No`, the empty-layouts prompt is skipped.

| Prompt | Keywords | Default |
|--------|----------|---------|
| Model space frame | `Smart` / `Extents` / `Display` | `Smart` |
| Export layouts | `Yes` / `No` | `Yes` |
| Export empty layouts | `Yes` / `No` | `No` (only when layouts = `Yes`) |
| Text rendering | `Text` / `Vector` | `Text` |
| Color mode | `Color` / `Monochrome` | `Color` |

`Smart` peels far outlier geometry; `Extents` is the true drawable union;
`Display` uses the live viewport. `Monochrome` writes white paper with black
linework and text; solid fills print in grey. Scripts written before the
Smart / empty-layouts / color prompts existed should insert matching answer
lines (or empty lines for defaults).

For PDF export without a browser, see [`@mlightcad/cad-pdf-exporter`](../cad-pdf-exporter).

Layer edits need `--mode write`. Export commands write files via browser download; the CLI captures them into `-o`.

## Sample scripts

After install, examples live under `node_modules/@mlightcad/cad-simple-viewer-cli/examples/` (or the global package folder):

| Script | Purpose |
|--------|---------|
| `export-png.scr` | Zoom extents → PNG |
| `export-html.scr` | Offline HTML (`-chtml`) |
| `export-html-multi.scr` | Multi-file ACEX package zip (`-chtml` Multi) |
| `export-html-multi-preview.scr` | Multi ACEX zip + zoom-extents JPEG preview (one run) |
| `export-pdf.scr` | Zoom extents → vector PDF in color, every layout (`-cpdf`) |
| `export-pdf-monochrome.scr` | Print-ready PDF: white paper, black linework and text, grey fills (`-cpdf` … `Monochrome`) |
| `export-dxf.scr` | DXF download (`cdxf`) |
| `create-drawing-dxf.scr` | Blank drawing + LINE → DXF (no `-i`) |
| `create-shapes-dxf.scr` | Blank drawing + LINE + CIRCLE → DXF |
| `create-drawing-png.scr` | Blank drawing → PNG |
| `freeze-layer-png.scr` | `-layer` Off then PNG (`--mode write`; edit `LAYER_NAME`) |
| `batch-export-png.mjs` | Scan a folder of drawings → PNG |
| `batch-export-html.mjs` | Scan a folder → HTML |
| `batch-export-pdf.mjs` | Scan a folder → PDF (`--color-mode monochrome` for black and white) |
| `batch-export-html-multi-preview.mjs` | Scan a folder → multi ACEX + preview, demo-drawings layout |

Batch helpers (from your project after `npm install -D`):

```bash
node node_modules/@mlightcad/cad-simple-viewer-cli/examples/batch-export-png.mjs ./drawings ./out-png
node node_modules/@mlightcad/cad-simple-viewer-cli/examples/batch-export-html.mjs ./drawings ./out-html
node node_modules/@mlightcad/cad-simple-viewer-cli/examples/batch-export-pdf.mjs ./drawings ./out-pdf --color-mode monochrome
node node_modules/@mlightcad/cad-simple-viewer-cli/examples/batch-export-html-multi-preview.mjs ./drawings ./out-demo
```

## Programmatic API

```js
import { runHeadless } from '@mlightcad/cad-simple-viewer-cli'

const { outputDir, savedFiles } = await runHeadless({
  inputPath: './drawing.dwg',   // optional; omit for blank drawing
  scriptPath: './export-png.scr',
  outputDir: './out',
  mode: 'read',                 // optional
  openViewMode: 'extents',      // optional: 'extents' | 'saved'
  drawNoPlotLayers: false,      // optional
  circleSides: 50,              // optional
  baseUrl: 'https://cdn.example.com/cad-data/', // optional
  locale: 'en',                 // optional
  useGpu: true,                 // optional; default true (pass false for --disable-gpu)
  logfile: './cli.log'          // optional
})

console.log(outputDir, savedFiles)
```

## How it works

1. The published package includes a prebuilt Playwright runner (`dist-runner/`).
2. The CLI starts headless Chromium (GPU WebGL by default, SwiftShader fallback), opens the drawing (or a blank template) with progressive rendering forced off, waits for entity convert / deferred text geometry, then runs `AcApDocManager.runScript()`.
3. Export commands trigger downloads; the CLI writes captured files under `-o`.
