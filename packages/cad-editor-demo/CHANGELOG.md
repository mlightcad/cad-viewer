# @mlightcad/cad-editor-demo

## 1.8.2

### Patch Changes

- feat: adds AutoCAD-style ViewCube 3D navigation with compass overlay, UCS Z-axis when tilted, and smoother orbit/UCS interactions. Floating chrome is device-gated (shortcut toolbar on handhelds, ViewCube on desktop), with command-line, ribbon, and visibility commands plus per-viewer shortcut toolbars including the diff viewer. Speeds up ACEX HTML export encoding and adds ja/ko locales for the diff viewer.
- Updated dependencies [ad2e577]
- Updated dependencies
- Updated dependencies [0be046e]
- Updated dependencies [ad2e577]
  - @mlightcad/cad-simple-viewer@1.8.2
  - @mlightcad/cad-editor@1.8.2
  - @mlightcad/cad-agent-core@1.8.2
  - @mlightcad/cad-agent-plugin@1.8.2
  - @mlightcad/cad-google-drive-plugin@1.8.2
  - @mlightcad/cad-html-plugin@1.8.2
  - @mlightcad/cad-llm-plugin@1.8.2
  - @mlightcad/cad-onedrive-plugin@1.8.2
  - @mlightcad/cad-paddleocr-plugin@1.8.2
  - @mlightcad/cad-pdf-core@1.8.2
  - @mlightcad/cad-pdf-plugin@1.8.2
  - @mlightcad/cad-script-core@1.8.2
  - @mlightcad/cad-script-plugin@1.8.2
  - @mlightcad/cad-svg-converter@1.8.2
  - @mlightcad/pdf-renderer@1.8.2
  - @mlightcad/three-renderer@1.8.2

## 1.8.1

### Patch Changes

- feat: adds SHADEMODE and VSCURRENT commands and paints hatch HPBACKGROUNDCOLOR in the viewer and in PDF/HTML exports, renders indexed triangle meshes, and splits exported INSERTs by layer so geometry on hidden layers stays hidden. Hatches no longer fill boundary paths AutoCAD treats as open, stale ByBlock MText glyphs follow the canvas foreground color, and UCS icon hit-testing plus zoom/pan are fixed.
- Updated dependencies [14f74e8]
- Updated dependencies [5d59256]
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.8.1
  - @mlightcad/three-renderer@1.8.1
  - @mlightcad/pdf-renderer@1.8.1
  - @mlightcad/cad-agent-core@1.8.1
  - @mlightcad/cad-agent-plugin@1.8.1
  - @mlightcad/cad-editor@1.8.1
  - @mlightcad/cad-google-drive-plugin@1.8.1
  - @mlightcad/cad-html-plugin@1.8.1
  - @mlightcad/cad-llm-plugin@1.8.1
  - @mlightcad/cad-onedrive-plugin@1.8.1
  - @mlightcad/cad-paddleocr-plugin@1.8.1
  - @mlightcad/cad-pdf-core@1.8.1
  - @mlightcad/cad-pdf-plugin@1.8.1
  - @mlightcad/cad-script-core@1.8.1
  - @mlightcad/cad-script-plugin@1.8.1
  - @mlightcad/cad-svg-converter@1.8.1

## 1.8.0

### Minor Changes

- 05ce536: feat: completes PDF import with pdftext OCR, pdfhatch and pdfdim recovery plus review palettes, and adds Smart Blocks Search and Detect. New SCALE, LEADER/MLEADER, UCS, named-view and clipboard commands land alongside a shared LLM settings plugin, an SVG Open converter, the AI ribbon tab, and the simple UI folded into cad-simple-viewer.
- 0d92680: fix: makes published type declarations resolve under moduleResolution nodenext by emitting explicit .js import specifiers, keeps middle-button panning working while the PAN command is active, and upgrades realdwg-web to 1.15.30 to pick up the latest data-model and DWG conversion fixes.
- 39d0a82: feat: makes the Properties palette editable in Write mode, lets plugins register ribbon menus and palettes, and opens BDETECT with an options panel. Agent redraw adds evidence-tracked cad.redraw with pixel comparison plus a clearer busy and context meter. PDF import recognizes dimensions and exploded text via local PaddleOCR, honours image clips and hatch order, and HTML package zips include a drawing thumbnail. Also fixes elevated geometry clipping, block linework precision, and Model_Space placeholders while reading.
- 8ce90b5: feat: renames `@mlightcad/cad-viewer` to `@mlightcad/cad-editor`, adds headless PDF export with monochrome mode plus script savePdf/saveHtml APIs, and ships richer entity snapshots for drawing analysis. Agent settings move to a multi-provider model catalog with collapsible tool-call groups. Canvas typing starts commands with Space to confirm or repeat, and coordinate entry matches AutoCAD syntax. Public HTML/PDF core exports use AcExHtml/AcExPdf prefixes; hatch, wipeout, and PDF-export hangs are fixed
- feat: renames the published package to @mlightcad/cad-editor and delivers AutoCAD-style modify tools (TRIM, EXTEND, FILLET, CHAMFER, JOIN, MIRROR, EXPLODE, SCALE, arrays), HATCH parity, UCS/UCSICON, and an editable Properties palette. PDF import gains recover modes with dimension, hatch, block and exploded-text recognition (local PaddleOCR), Smart Blocks BSEARCH/BDETECT, shared LLM settings, and a plugin UI registry. Also opens SVG drawings, adds LEADER/MLEADER, and hardens PDF/HTML export framing and reading-mode display.
- 19c1add: feat: renames the `@mlightcad/cad-viewer` package to `@mlightcad/cad-editor`

  The Vue 3 UI package is now published as `@mlightcad/cad-editor`, matching its
  folder under `packages/`. Consumers must update imports
  (`import { MlCadViewer } from '@mlightcad/cad-editor'`), the dependency name in
  `package.json`, and version-pinned CDN paths, which now point at
  `dist/cad-editor.js` / `dist/cad-editor.css`. The repository itself is still
  named `cad-viewer`. `@mlightcad/cad-viewer` stays at 1.7.x and receives no
  further releases.

### Patch Changes

- a6b5042: Add `@mlightcad/cad-simple-viewer/file-open-panel` so landing pages can load the file picker and data-source registry without pulling `AcApDocManager` / three-renderer. Demo apps lazy-load the full viewer after a drawing is chosen; `@mlightcad/cad-editor/locale` exposes i18n without mounting `MlCadViewer`.
- b9af87c: feat(cad-paddleocr-plugin): add lazy local PaddleOCR provider for exploded text

  Registers `paddleocr` in `AcApTextRecognitionService`. PDF import lists each
  _available_ OCR option under “Recognize exploded text”: local PaddleOCR and
  every configured vision-capable LLM **model** (e.g. `kkidc — model-id`), not
  a single provider row; long labels stay inside the dialog. The AI ribbon PDF
  “Recover Text” control is a dropdown so you can pick Auto or a specific model
  for `pdftext`. Unavailable options are omitted. Demos copy ONNX Runtime wasm
  to `vendor/onnxruntime/` and resolve that path against `document.baseURI` so
  PaddleOCR works with Vite `base: './'`. Wasm and ONNX models load only on
  first PaddleOCR use.

- 0dd562b: feat(ui): let plugins register ribbon, export menus, and palette tabs

  Plugin chrome (ribbon groups, File → Export rows, simple-UI toolbar buttons, and palette tabs) is declared by each plugin's `/register` module through `AcApUiRegistry`. The Vue editor and simple UI draw whatever is registered, so a package that is not installed contributes no buttons. `chtml` and `cpdf` open framework-free dialogs owned by the HTML and PDF plugins. `store.features` and the Vue export dialogs are removed. Headless hosts pass `dialog: false` so those commands stay prompts. See the upgrade guide.

- 29d8375: feat: adds a lightweight `@mlightcad/cad-simple-viewer/file-open-panel` landing entry so demos can pick a drawing before loading the full viewer, and fuzzy layer-name search in the simple UI layer panel. PDF and HTML export now respect Off, Frozen, and no-plot layers; HTML keeps OLE/IMAGE layer toggles working after geometry release and skips baking selection overlays into the offline scene
- ea0c8b5: fix: keeps MTEXT background masks under their glyphs after INSERT compact by preserving original child order in the group compactor, and loads OrbitControls via an explicit .js import so ESM resolution does not break. Also upgrades mtext-renderer to 0.13.8 and mtext-input-box to 0.3.8
- d3ca80e: feat: adds drawDim\* script APIs for real dimensions, suggested-task prompts and a context-usage ring in the agent palette, and narrower entity queries so large drawings avoid script_timeout. Also frames the first Model visit from converted geometry when opening into a paper layout so ZOOM Original does not land on a blank view
- ac1f322: Add `@mlightcad/cad-svg-converter` so File → Open can load `.svg` as editable CAD entities (basic vector subset). `cad-simple-viewer` routes the `svg` converter key and accepts `.svg` in open UI; `cad-editor` registers the converter in `initializeCadViewer`.
- Updated dependencies [797e770]
- Updated dependencies [c987f64]
- Updated dependencies [64ca714]
- Updated dependencies [135bf80]
- Updated dependencies [5e6c08e]
- Updated dependencies [8279755]
- Updated dependencies [9667011]
- Updated dependencies [f6f75a4]
- Updated dependencies [64ca714]
- Updated dependencies [dd031f0]
- Updated dependencies [eedfef2]
- Updated dependencies [f8fac23]
- Updated dependencies [9c6be36]
- Updated dependencies [6551be6]
- Updated dependencies [2ee892d]
- Updated dependencies [2632f9e]
- Updated dependencies [03ff81b]
- Updated dependencies [206a3d2]
- Updated dependencies [2018b40]
- Updated dependencies [e2aea74]
- Updated dependencies [279f460]
- Updated dependencies [228004a]
- Updated dependencies [75c44d2]
- Updated dependencies [aa2a7f7]
- Updated dependencies [1477693]
- Updated dependencies [2632f9e]
- Updated dependencies [c3dcfa2]
- Updated dependencies [b03a34d]
- Updated dependencies [76a6673]
- Updated dependencies [b340dd6]
- Updated dependencies [ac569e8]
- Updated dependencies [663c251]
- Updated dependencies [e4d1399]
- Updated dependencies [f8fac23]
- Updated dependencies [b7a838f]
- Updated dependencies [10af594]
- Updated dependencies [f599e38]
- Updated dependencies [a6b5042]
- Updated dependencies [8a78a3e]
- Updated dependencies [2a75363]
- Updated dependencies [0b7c923]
- Updated dependencies [5926492]
- Updated dependencies [8d904c1]
- Updated dependencies [0acd637]
- Updated dependencies [8355362]
- Updated dependencies [8d904c1]
- Updated dependencies [f6dc17b]
- Updated dependencies [f6dc17b]
- Updated dependencies [8d904c1]
- Updated dependencies [e27a600]
- Updated dependencies [301b596]
- Updated dependencies [704af08]
- Updated dependencies [85cfbfc]
- Updated dependencies [8355362]
- Updated dependencies [96bda0d]
- Updated dependencies [663829e]
- Updated dependencies [8bfe54b]
- Updated dependencies [8355362]
- Updated dependencies [eedfef2]
- Updated dependencies [cfb4cc6]
- Updated dependencies [e27a600]
- Updated dependencies [5519a1e]
- Updated dependencies [5519a1e]
- Updated dependencies [b03a34d]
- Updated dependencies [b03a34d]
- Updated dependencies [9a09628]
- Updated dependencies [cafbb8f]
- Updated dependencies [f6dc17b]
- Updated dependencies [f6dc17b]
- Updated dependencies [f6dc17b]
- Updated dependencies [d89b4e3]
- Updated dependencies [f5b6152]
- Updated dependencies [f6dc17b]
- Updated dependencies [f6dc17b]
- Updated dependencies [d89b4e3]
- Updated dependencies [d89b4e3]
- Updated dependencies [4252a9d]
- Updated dependencies [7399150]
- Updated dependencies [67b0897]
- Updated dependencies [29d8375]
- Updated dependencies [2741958]
- Updated dependencies [f8fac23]
- Updated dependencies [a1a707b]
- Updated dependencies [1784dd4]
- Updated dependencies [1cf426f]
- Updated dependencies [c2cc263]
- Updated dependencies [17e4920]
- Updated dependencies [b340dd6]
- Updated dependencies [b340dd6]
- Updated dependencies [f39393b]
- Updated dependencies [aeaed4c]
- Updated dependencies [eb0f5e8]
- Updated dependencies [b9af87c]
- Updated dependencies [0dd562b]
- Updated dependencies [aad8aed]
- Updated dependencies [47c83c2]
- Updated dependencies [529b935]
- Updated dependencies [c525fa8]
- Updated dependencies [529b935]
- Updated dependencies [66328f6]
- Updated dependencies [c525fa8]
- Updated dependencies [47c83c2]
- Updated dependencies [d7787ad]
- Updated dependencies [d66d654]
- Updated dependencies [510b0dc]
- Updated dependencies [4e7a21a]
- Updated dependencies [0ff8b62]
- Updated dependencies [a3cba74]
- Updated dependencies [e4b1046]
- Updated dependencies [885bc1a]
- Updated dependencies [ec6b73d]
- Updated dependencies [ec6b73d]
- Updated dependencies [137e36e]
- Updated dependencies [cafbb8f]
- Updated dependencies [3fefca4]
- Updated dependencies [7b6bac6]
- Updated dependencies [1795cc0]
- Updated dependencies [242c8db]
- Updated dependencies [efe8963]
- Updated dependencies [1795cc0]
- Updated dependencies [90e5d82]
- Updated dependencies [7f15f66]
- Updated dependencies [f80a8c1]
- Updated dependencies [43c3a93]
- Updated dependencies [7f15f66]
- Updated dependencies [833c202]
- Updated dependencies [84f82ff]
- Updated dependencies [84f82ff]
- Updated dependencies [05b2041]
- Updated dependencies [7b6bac6]
- Updated dependencies [ed40d25]
- Updated dependencies [4bbb670]
- Updated dependencies [c571cbc]
- Updated dependencies [0dd562b]
- Updated dependencies [0617037]
- Updated dependencies [29d8375]
- Updated dependencies [ea0c8b5]
- Updated dependencies [d3ca80e]
- Updated dependencies [05ce536]
- Updated dependencies [0d92680]
- Updated dependencies [39d0a82]
- Updated dependencies [8ce90b5]
- Updated dependencies
- Updated dependencies [ee7d5da]
- Updated dependencies [19c1add]
- Updated dependencies [17e4920]
- Updated dependencies [e0738a9]
- Updated dependencies [17e4920]
- Updated dependencies [b340dd6]
- Updated dependencies [b8fbeac]
- Updated dependencies [ab2447c]
- Updated dependencies [75c44d2]
- Updated dependencies [b4306a7]
- Updated dependencies [68d4365]
- Updated dependencies [f6048ff]
- Updated dependencies [6d80103]
- Updated dependencies [ac1f322]
- Updated dependencies [e63a383]
- Updated dependencies [37494c6]
- Updated dependencies [c06985d]
- Updated dependencies [69825da]
- Updated dependencies [b03a34d]
- Updated dependencies [b03a34d]
- Updated dependencies [b03a34d]
- Updated dependencies [b03a34d]
- Updated dependencies [51b65c5]
  - @mlightcad/cad-simple-viewer@1.8.0
  - @mlightcad/cad-editor@1.8.0
  - @mlightcad/cad-agent-plugin@1.8.0
  - @mlightcad/cad-llm-plugin@1.8.0
  - @mlightcad/cad-script-core@1.8.0
  - @mlightcad/cad-agent-core@1.8.0
  - @mlightcad/cad-script-plugin@1.8.0
  - @mlightcad/three-renderer@1.8.0
  - @mlightcad/cad-html-plugin@1.8.0
  - @mlightcad/cad-pdf-core@1.8.0
  - @mlightcad/cad-pdf-plugin@1.8.0
  - @mlightcad/pdf-renderer@1.8.0
  - @mlightcad/cad-paddleocr-plugin@1.8.0
  - @mlightcad/cad-google-drive-plugin@1.8.0
  - @mlightcad/cad-onedrive-plugin@1.8.0
  - @mlightcad/cad-svg-converter@1.8.0

## 1.8.0-preview.6

### Minor Changes

- feat: makes the Properties palette editable in Write mode, lets plugins register ribbon menus and palettes, and opens BDETECT with an options panel. Agent redraw adds evidence-tracked cad.redraw with pixel comparison plus a clearer busy and context meter. PDF import recognizes dimensions and exploded text via local PaddleOCR, honours image clips and hatch order, and HTML package zips include a drawing thumbnail. Also fixes elevated geometry clipping, block linework precision, and Model_Space placeholders while reading.

### Patch Changes

- b9af87c: feat(cad-paddleocr-plugin): add lazy local PaddleOCR provider for exploded text

  Registers `paddleocr` in `AcApTextRecognitionService`. PDF import lists each
  _available_ OCR option under “Recognize exploded text”: local PaddleOCR and
  every configured vision-capable LLM **model** (e.g. `kkidc — model-id`), not
  a single provider row; long labels stay inside the dialog. The AI ribbon PDF
  “Recover Text” control is a dropdown so you can pick Auto or a specific model
  for `pdftext`. Unavailable options are omitted. Demos copy ONNX Runtime wasm
  to `vendor/onnxruntime/` and resolve that path against `document.baseURI` so
  PaddleOCR works with Vite `base: './'`. Wasm and ONNX models load only on
  first PaddleOCR use.

- 0dd562b: feat(ui): let plugins register ribbon, export menus, and palette tabs

  Plugin chrome (ribbon groups, File → Export rows, simple-UI toolbar buttons, and palette tabs) is declared by each plugin's `/register` module through `AcApUiRegistry`. The Vue editor and simple UI draw whatever is registered, so a package that is not installed contributes no buttons. `chtml` and `cpdf` open framework-free dialogs owned by the HTML and PDF plugins. `store.features` and the Vue export dialogs are removed. Headless hosts pass `dialog: false` so those commands stay prompts. See the upgrade guide.

- Updated dependencies [64ca714]
- Updated dependencies [8279755]
- Updated dependencies [64ca714]
- Updated dependencies [2ee892d]
- Updated dependencies [206a3d2]
- Updated dependencies [663c251]
- Updated dependencies [e4d1399]
- Updated dependencies [704af08]
- Updated dependencies [9a09628]
- Updated dependencies [67b0897]
- Updated dependencies [b9af87c]
- Updated dependencies [0dd562b]
- Updated dependencies [4e7a21a]
- Updated dependencies [0ff8b62]
- Updated dependencies [7b6bac6]
- Updated dependencies [43c3a93]
- Updated dependencies [7b6bac6]
- Updated dependencies [0dd562b]
- Updated dependencies [0617037]
- Updated dependencies
- Updated dependencies [51b65c5]
  - @mlightcad/cad-agent-plugin@1.8.0-preview.6
  - @mlightcad/cad-llm-plugin@1.8.0-preview.6
  - @mlightcad/cad-script-core@1.8.0-preview.6
  - @mlightcad/cad-agent-core@1.8.0-preview.6
  - @mlightcad/cad-script-plugin@1.8.0-preview.6
  - @mlightcad/cad-editor@1.8.0-preview.6
  - @mlightcad/cad-simple-viewer@1.8.0-preview.6
  - @mlightcad/three-renderer@1.8.0-preview.6
  - @mlightcad/cad-html-plugin@1.8.0-preview.6
  - @mlightcad/cad-paddleocr-plugin@1.8.0-preview.6
  - @mlightcad/cad-pdf-plugin@1.8.0-preview.6
  - @mlightcad/cad-google-drive-plugin@1.8.0-preview.6
  - @mlightcad/cad-onedrive-plugin@1.8.0-preview.6
  - @mlightcad/cad-pdf-core@1.8.0-preview.6
  - @mlightcad/cad-svg-converter@1.8.0-preview.6
  - @mlightcad/pdf-renderer@1.8.0-preview.6

## 1.8.0-preview.5

### Minor Changes

- fix: makes published type declarations resolve under moduleResolution nodenext by emitting explicit .js import specifiers, keeps middle-button panning working while the PAN command is active, and upgrades realdwg-web to 1.15.30 to pick up the latest data-model and DWG conversion fixes.

### Patch Changes

- Updated dependencies [ac569e8]
- Updated dependencies [aad8aed]
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.8.0-preview.5
  - @mlightcad/cad-agent-core@1.8.0-preview.5
  - @mlightcad/cad-agent-plugin@1.8.0-preview.5
  - @mlightcad/cad-editor@1.8.0-preview.5
  - @mlightcad/cad-google-drive-plugin@1.8.0-preview.5
  - @mlightcad/cad-html-plugin@1.8.0-preview.5
  - @mlightcad/cad-llm-plugin@1.8.0-preview.5
  - @mlightcad/cad-onedrive-plugin@1.8.0-preview.5
  - @mlightcad/cad-pdf-core@1.8.0-preview.5
  - @mlightcad/cad-pdf-plugin@1.8.0-preview.5
  - @mlightcad/cad-script-core@1.8.0-preview.5
  - @mlightcad/cad-script-plugin@1.8.0-preview.5
  - @mlightcad/cad-svg-converter@1.8.0-preview.5
  - @mlightcad/pdf-renderer@1.8.0-preview.5
  - @mlightcad/three-renderer@1.8.0-preview.5

## 1.8.0-preview.4

### Minor Changes

- feat: completes PDF import with pdftext OCR, pdfhatch and pdfdim recovery plus review palettes, and adds Smart Blocks Search and Detect. New SCALE, LEADER/MLEADER, UCS, named-view and clipboard commands land alongside a shared LLM settings plugin, an SVG Open converter, the AI ribbon tab, and the simple UI folded into cad-simple-viewer.

### Patch Changes

- ac1f322: Add `@mlightcad/cad-svg-converter` so File → Open can load `.svg` as editable CAD entities (basic vector subset). `cad-simple-viewer` routes the `svg` converter key and accepts `.svg` in open UI; `cad-editor` registers the converter in `initializeCadViewer`.
- Updated dependencies [c987f64]
- Updated dependencies [9c6be36]
- Updated dependencies [2632f9e]
- Updated dependencies [03ff81b]
- Updated dependencies [2018b40]
- Updated dependencies [e2aea74]
- Updated dependencies [279f460]
- Updated dependencies [228004a]
- Updated dependencies [75c44d2]
- Updated dependencies [aa2a7f7]
- Updated dependencies [1477693]
- Updated dependencies [2632f9e]
- Updated dependencies [c3dcfa2]
- Updated dependencies [76a6673]
- Updated dependencies [b340dd6]
- Updated dependencies [f599e38]
- Updated dependencies [2a75363]
- Updated dependencies [0b7c923]
- Updated dependencies [0acd637]
- Updated dependencies [8bfe54b]
- Updated dependencies [cafbb8f]
- Updated dependencies [4252a9d]
- Updated dependencies [2741958]
- Updated dependencies [a1a707b]
- Updated dependencies [1784dd4]
- Updated dependencies [1cf426f]
- Updated dependencies [c2cc263]
- Updated dependencies [17e4920]
- Updated dependencies [b340dd6]
- Updated dependencies [b340dd6]
- Updated dependencies [f39393b]
- Updated dependencies [eb0f5e8]
- Updated dependencies [47c83c2]
- Updated dependencies [529b935]
- Updated dependencies [529b935]
- Updated dependencies [47c83c2]
- Updated dependencies [d7787ad]
- Updated dependencies [d66d654]
- Updated dependencies [510b0dc]
- Updated dependencies [a3cba74]
- Updated dependencies [e4b1046]
- Updated dependencies [885bc1a]
- Updated dependencies [ec6b73d]
- Updated dependencies [ec6b73d]
- Updated dependencies [137e36e]
- Updated dependencies [cafbb8f]
- Updated dependencies [3fefca4]
- Updated dependencies [1795cc0]
- Updated dependencies [242c8db]
- Updated dependencies [efe8963]
- Updated dependencies [1795cc0]
- Updated dependencies [90e5d82]
- Updated dependencies [7f15f66]
- Updated dependencies [f80a8c1]
- Updated dependencies [7f15f66]
- Updated dependencies [833c202]
- Updated dependencies [84f82ff]
- Updated dependencies [84f82ff]
- Updated dependencies [05b2041]
- Updated dependencies [ed40d25]
- Updated dependencies [4bbb670]
- Updated dependencies
- Updated dependencies [ee7d5da]
- Updated dependencies [17e4920]
- Updated dependencies [e0738a9]
- Updated dependencies [17e4920]
- Updated dependencies [b340dd6]
- Updated dependencies [b8fbeac]
- Updated dependencies [75c44d2]
- Updated dependencies [b4306a7]
- Updated dependencies [68d4365]
- Updated dependencies [f6048ff]
- Updated dependencies [6d80103]
- Updated dependencies [ac1f322]
- Updated dependencies [69825da]
  - @mlightcad/cad-simple-viewer@1.8.0-preview.4
  - @mlightcad/cad-editor@1.8.0-preview.4
  - @mlightcad/three-renderer@1.8.0-preview.4
  - @mlightcad/cad-script-core@1.8.0-preview.4
  - @mlightcad/cad-agent-core@1.8.0-preview.4
  - @mlightcad/cad-script-plugin@1.8.0-preview.4
  - @mlightcad/cad-agent-plugin@1.8.0-preview.4
  - @mlightcad/cad-html-plugin@1.8.0-preview.4
  - @mlightcad/cad-pdf-core@1.8.0-preview.4
  - @mlightcad/cad-pdf-plugin@1.8.0-preview.4
  - @mlightcad/pdf-renderer@1.8.0-preview.4
  - @mlightcad/cad-llm-plugin@1.8.0-preview.4
  - @mlightcad/cad-google-drive-plugin@1.8.0-preview.4
  - @mlightcad/cad-onedrive-plugin@1.8.0-preview.4
  - @mlightcad/cad-svg-converter@1.8.0-preview.4

## 1.8.0-preview.3

### Patch Changes

- feat: adds drawDim\* script APIs for real dimensions, suggested-task prompts and a context-usage ring in the agent palette, and narrower entity queries so large drawings avoid script_timeout. Also frames the first Model visit from converted geometry when opening into a paper layout so ZOOM Original does not land on a blank view
- Updated dependencies [5e6c08e]
- Updated dependencies [9667011]
- Updated dependencies [dd031f0]
- Updated dependencies [5926492]
- Updated dependencies
- Updated dependencies [ab2447c]
  - @mlightcad/cad-agent-plugin@1.8.0-preview.3
  - @mlightcad/cad-script-core@1.8.0-preview.3
  - @mlightcad/cad-script-plugin@1.8.0-preview.3
  - @mlightcad/cad-editor@1.8.0-preview.3
  - @mlightcad/cad-simple-viewer@1.8.0-preview.3
  - @mlightcad/cad-agent-core@1.8.0-preview.3
  - @mlightcad/cad-google-drive-plugin@1.8.0-preview.3
  - @mlightcad/cad-html-plugin@1.8.0-preview.3
  - @mlightcad/cad-onedrive-plugin@1.8.0-preview.3
  - @mlightcad/cad-pdf-core@1.8.0-preview.3
  - @mlightcad/cad-pdf-plugin@1.8.0-preview.3
  - @mlightcad/pdf-renderer@1.8.0-preview.3
  - @mlightcad/three-renderer@1.8.0-preview.3

## 1.8.0-preview.2

### Patch Changes

- fix: keeps MTEXT background masks under their glyphs after INSERT compact by preserving original child order in the group compactor, and loads OrbitControls via an explicit .js import so ESM resolution does not break. Also upgrades mtext-renderer to 0.13.8 and mtext-input-box to 0.3.8
- Updated dependencies [aeaed4c]
- Updated dependencies
  - @mlightcad/three-renderer@1.8.0-preview.2
  - @mlightcad/cad-agent-core@1.8.0-preview.2
  - @mlightcad/cad-agent-plugin@1.8.0-preview.2
  - @mlightcad/cad-editor@1.8.0-preview.2
  - @mlightcad/cad-google-drive-plugin@1.8.0-preview.2
  - @mlightcad/cad-html-plugin@1.8.0-preview.2
  - @mlightcad/cad-onedrive-plugin@1.8.0-preview.2
  - @mlightcad/cad-pdf-core@1.8.0-preview.2
  - @mlightcad/cad-pdf-plugin@1.8.0-preview.2
  - @mlightcad/cad-script-core@1.8.0-preview.2
  - @mlightcad/cad-script-plugin@1.8.0-preview.2
  - @mlightcad/cad-simple-viewer@1.8.0-preview.2
  - @mlightcad/pdf-renderer@1.8.0-preview.2

## 1.8.0-preview.1

### Patch Changes

- a6b5042: Add `@mlightcad/cad-simple-viewer/file-open-panel` so landing pages can load the file picker and data-source registry without pulling `AcApDocManager` / three-renderer. Demo apps lazy-load the full viewer after a drawing is chosen; `@mlightcad/cad-editor/locale` exposes i18n without mounting `MlCadViewer`.
- feat: adds a lightweight `@mlightcad/cad-simple-viewer/file-open-panel` landing entry so demos can pick a drawing before loading the full viewer, and fuzzy layer-name search in the simple UI layer panel. PDF and HTML export now respect Off, Frozen, and no-plot layers; HTML keeps OLE/IMAGE layer toggles working after geometry release and skips baking selection overlays into the offline scene
- Updated dependencies [a6b5042]
- Updated dependencies [7399150]
- Updated dependencies
- Updated dependencies [66328f6]
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.8.0-preview.1
  - @mlightcad/cad-editor@1.8.0-preview.1
  - @mlightcad/cad-html-plugin@1.8.0-preview.1
  - @mlightcad/three-renderer@1.8.0-preview.1
  - @mlightcad/pdf-renderer@1.8.0-preview.1
  - @mlightcad/cad-agent-core@1.8.0-preview.1
  - @mlightcad/cad-agent-plugin@1.8.0-preview.1
  - @mlightcad/cad-google-drive-plugin@1.8.0-preview.1
  - @mlightcad/cad-onedrive-plugin@1.8.0-preview.1
  - @mlightcad/cad-pdf-core@1.8.0-preview.1
  - @mlightcad/cad-pdf-plugin@1.8.0-preview.1
  - @mlightcad/cad-script-core@1.8.0-preview.1
  - @mlightcad/cad-script-plugin@1.8.0-preview.1

## 1.8.0-preview.0

### Minor Changes

- feat: renames `@mlightcad/cad-viewer` to `@mlightcad/cad-editor`, adds headless PDF export with monochrome mode plus script savePdf/saveHtml APIs, and ships richer entity snapshots for drawing analysis. Agent settings move to a multi-provider model catalog with collapsible tool-call groups. Canvas typing starts commands with Space to confirm or repeat, and coordinate entry matches AutoCAD syntax. Public HTML/PDF core exports use AcExHtml/AcExPdf prefixes; hatch, wipeout, and PDF-export hangs are fixed
- 19c1add: feat: renames the `@mlightcad/cad-viewer` package to `@mlightcad/cad-editor`

  The Vue 3 UI package is now published as `@mlightcad/cad-editor`, matching its
  folder under `packages/`. Consumers must update imports
  (`import { MlCadViewer } from '@mlightcad/cad-editor'`), the dependency name in
  `package.json`, and version-pinned CDN paths, which now point at
  `dist/cad-editor.js` / `dist/cad-editor.css`. The repository itself is still
  named `cad-viewer`. `@mlightcad/cad-viewer` stays at 1.7.x and receives no
  further releases.

### Patch Changes

- Updated dependencies [135bf80]
- Updated dependencies [f6f75a4]
- Updated dependencies [6551be6]
- Updated dependencies [b7a838f]
- Updated dependencies [f5b6152]
- Updated dependencies [c525fa8]
- Updated dependencies [c525fa8]
- Updated dependencies [c571cbc]
- Updated dependencies
- Updated dependencies [19c1add]
- Updated dependencies [c06985d]
  - @mlightcad/cad-agent-plugin@1.8.0-preview.0
  - @mlightcad/three-renderer@1.8.0-preview.0
  - @mlightcad/cad-script-core@1.8.0-preview.0
  - @mlightcad/cad-pdf-core@1.8.0-preview.0
  - @mlightcad/cad-pdf-plugin@1.8.0-preview.0
  - @mlightcad/pdf-renderer@1.8.0-preview.0
  - @mlightcad/cad-editor@1.8.0-preview.0
  - @mlightcad/cad-simple-viewer@1.8.0-preview.0
  - @mlightcad/cad-agent-core@1.8.0-preview.0
  - @mlightcad/cad-google-drive-plugin@1.8.0-preview.0
  - @mlightcad/cad-html-plugin@1.8.0-preview.0
  - @mlightcad/cad-onedrive-plugin@1.8.0-preview.0
  - @mlightcad/cad-script-plugin@1.8.0-preview.0

## 1.7.8

### Patch Changes

- feat: adds dimension drawing commands with an annotation scale selector, rebuilds the Dimension Style Manager with AutoCAD-style tabs, and moves the ribbon dimension tools into the Annotation dropdown. Adds a script-first MCP server with headed/idle session control and `cad.file.saveDxf`, and splits the script runtime into `@mlightcad/cad-script-core`. Fixes repeated redo and redone-entity rendering, box selection through paper-space viewports, offline HTML layout framing, coordinate-bubble drift, embedded raster images, ACI-7 block colours on layer 0, and large-coordinate glyph precision.
- Updated dependencies [d2f9e04]
- Updated dependencies [05fdcf3]
- Updated dependencies
- Updated dependencies [d2f9e04]
  - @mlightcad/cad-agent-plugin@1.7.8
  - @mlightcad/cad-script-core@1.7.8
  - @mlightcad/three-renderer@1.7.8
  - @mlightcad/cad-agent-core@1.7.8
  - @mlightcad/cad-google-drive-plugin@1.7.8
  - @mlightcad/cad-html-plugin@1.7.8
  - @mlightcad/cad-onedrive-plugin@1.7.8
  - @mlightcad/cad-pdf-plugin@1.7.8
  - @mlightcad/cad-script-plugin@1.7.8
  - @mlightcad/cad-simple-viewer@1.7.8
  - @mlightcad/cad-viewer@1.7.8
  - @mlightcad/pdf-renderer@1.7.8

## 1.7.8-preview.6

### Patch Changes

- fix: box selection in paper-space viewports now reaches model entities, offline HTML exports frame every layout with its own export-time extents, and the coordinate bubble stays anchored to its point while zooming. Explicit ACI-7 block colours on layer 0 keep their colour instead of inheriting the INSERT layer, and the layer-material cache no longer leaks ByLayer provenance between entities.
- Updated dependencies [4e7ed11]
- Updated dependencies [9220b20]
- Updated dependencies [42351f3]
- Updated dependencies [57c330c]
- Updated dependencies
  - @mlightcad/cad-html-plugin@1.7.8-preview.6
  - @mlightcad/three-renderer@1.7.8-preview.6
  - @mlightcad/cad-simple-viewer@1.7.8-preview.6
  - @mlightcad/cad-viewer@1.7.8-preview.6
  - @mlightcad/cad-agent-core@1.7.8-preview.6
  - @mlightcad/cad-agent-plugin@1.7.8-preview.6
  - @mlightcad/cad-google-drive-plugin@1.7.8-preview.6
  - @mlightcad/cad-onedrive-plugin@1.7.8-preview.6
  - @mlightcad/cad-pdf-plugin@1.7.8-preview.6
  - @mlightcad/cad-script-plugin@1.7.8-preview.6
  - @mlightcad/pdf-renderer@1.7.8-preview.6

## 1.7.8-preview.5

### Patch Changes

- 1020d4d: fix: leader entities now expose their properties in the properties palette with localized labels, and TrueType text glyphs are parented to the layout that owns them, so model-space text no longer disappears inside paper-space viewports or headless HTML exports. Dependencies move to data-model 1.15.19 and libredwg-converter 3.15.19.
- Updated dependencies [1020d4d]
  - @mlightcad/cad-agent-core@1.7.8-preview.5
  - @mlightcad/cad-agent-plugin@1.7.8-preview.5
  - @mlightcad/cad-google-drive-plugin@1.7.8-preview.5
  - @mlightcad/cad-html-plugin@1.7.8-preview.5
  - @mlightcad/cad-onedrive-plugin@1.7.8-preview.5
  - @mlightcad/cad-pdf-plugin@1.7.8-preview.5
  - @mlightcad/cad-script-plugin@1.7.8-preview.5
  - @mlightcad/cad-simple-viewer@1.7.8-preview.5
  - @mlightcad/cad-viewer@1.7.8-preview.5
  - @mlightcad/pdf-renderer@1.7.8-preview.5
  - @mlightcad/three-renderer@1.7.8-preview.5

## 1.7.8-preview.4

### Patch Changes

- fix: headless HTML export now embeds raster and OLE images. Node has no canvas, so IMAGE and OLE textures were omitted from offline HTML. The exporter decodes PNG, JPEG, and BMP and writes those pixels back into the snapshot as PNG, so pictures in paper drawings survive a headless export.
- Updated dependencies
  - @mlightcad/cad-agent-core@1.7.8-preview.4
  - @mlightcad/cad-agent-plugin@1.7.8-preview.4
  - @mlightcad/cad-google-drive-plugin@1.7.8-preview.4
  - @mlightcad/cad-html-plugin@1.7.8-preview.4
  - @mlightcad/cad-onedrive-plugin@1.7.8-preview.4
  - @mlightcad/cad-pdf-plugin@1.7.8-preview.4
  - @mlightcad/cad-script-plugin@1.7.8-preview.4
  - @mlightcad/cad-simple-viewer@1.7.8-preview.4
  - @mlightcad/cad-viewer@1.7.8-preview.4
  - @mlightcad/pdf-renderer@1.7.8-preview.4
  - @mlightcad/three-renderer@1.7.8-preview.4

## 1.7.8-preview.3

### Patch Changes

- fix: HTML export now includes instanced block geometry from a hidden model layout, so paper viewports keep walls, fills, and borders. ACI color 7 is remapped onto the selected canvas background, and gradient hatch endpoints flip when the offline viewer changes that background. This preview also upgrades realdwg-web to 1.15.18.
- Updated dependencies
  - @mlightcad/cad-agent-core@1.7.8-preview.3
  - @mlightcad/cad-agent-plugin@1.7.8-preview.3
  - @mlightcad/cad-google-drive-plugin@1.7.8-preview.3
  - @mlightcad/cad-html-plugin@1.7.8-preview.3
  - @mlightcad/cad-onedrive-plugin@1.7.8-preview.3
  - @mlightcad/cad-pdf-plugin@1.7.8-preview.3
  - @mlightcad/cad-script-plugin@1.7.8-preview.3
  - @mlightcad/cad-simple-viewer@1.7.8-preview.3
  - @mlightcad/cad-viewer@1.7.8-preview.3
  - @mlightcad/pdf-renderer@1.7.8-preview.3
  - @mlightcad/three-renderer@1.7.8-preview.3

## 1.7.8-preview.2

### Patch Changes

- feat: adds dimension drawing commands and annotation scale UI, rebuilds the Dimension Style Manager tabs to follow AutoCAD layouts for lines, symbols, text, fit, units, and tolerances, and moves the ribbon dimension commands into the Annotation panel dropdown. Undo/redo is fixed so repeated redo steps work and redone entities reappear, and the proprietary parser document now describes pricing as a one-time payment with an annual license fee.
- Updated dependencies [8a2d140]
- Updated dependencies [07ef40e]
- Updated dependencies [07ef40e]
- Updated dependencies
  - @mlightcad/cad-viewer@1.7.8-preview.2
  - @mlightcad/cad-simple-viewer@1.7.8-preview.2
  - @mlightcad/cad-agent-core@1.7.8-preview.2
  - @mlightcad/cad-agent-plugin@1.7.8-preview.2
  - @mlightcad/cad-google-drive-plugin@1.7.8-preview.2
  - @mlightcad/cad-html-plugin@1.7.8-preview.2
  - @mlightcad/cad-onedrive-plugin@1.7.8-preview.2
  - @mlightcad/cad-pdf-plugin@1.7.8-preview.2
  - @mlightcad/cad-script-plugin@1.7.8-preview.2
  - @mlightcad/pdf-renderer@1.7.8-preview.2
  - @mlightcad/three-renderer@1.7.8-preview.2

## 1.7.8-preview.1

### Patch Changes

- fix: include the Node-safe cad-agent-core script-api Vite bundle in the Nx CI build so npm packages ship dist/cad-agent-core-script-api.js. Without it, @mlightcad/cad-mcp-server failed to resolve @mlightcad/cad-agent-core/script-api after install because the project build only ran the main lib Vite step and skipped vite.script-api.config.ts
- Updated dependencies
  - @mlightcad/cad-agent-core@1.7.8-preview.1
  - @mlightcad/cad-agent-plugin@1.7.8-preview.1
  - @mlightcad/cad-google-drive-plugin@1.7.8-preview.1
  - @mlightcad/cad-html-plugin@1.7.8-preview.1
  - @mlightcad/cad-onedrive-plugin@1.7.8-preview.1
  - @mlightcad/cad-pdf-plugin@1.7.8-preview.1
  - @mlightcad/cad-script-plugin@1.7.8-preview.1
  - @mlightcad/cad-simple-viewer@1.7.8-preview.1
  - @mlightcad/cad-viewer@1.7.8-preview.1
  - @mlightcad/pdf-renderer@1.7.8-preview.1
  - @mlightcad/three-renderer@1.7.8-preview.1

## 1.7.8-preview.0

### Patch Changes

- feat: adds a script-first cad-mcp-server for third-party agents, batches TrueType mesh glyphs with harder MTEXT editing, keeps INSERT block TEXT when PDF glyphs settle late, and updates the demo gallery landing page plus plugin documentation
- Updated dependencies
  - @mlightcad/cad-agent-core@1.7.8-preview.0
  - @mlightcad/cad-agent-plugin@1.7.8-preview.0
  - @mlightcad/cad-google-drive-plugin@1.7.8-preview.0
  - @mlightcad/cad-html-plugin@1.7.8-preview.0
  - @mlightcad/cad-onedrive-plugin@1.7.8-preview.0
  - @mlightcad/cad-pdf-plugin@1.7.8-preview.0
  - @mlightcad/cad-script-plugin@1.7.8-preview.0
  - @mlightcad/cad-simple-viewer@1.7.8-preview.0
  - @mlightcad/cad-viewer@1.7.8-preview.0
  - @mlightcad/pdf-renderer@1.7.8-preview.0
  - @mlightcad/three-renderer@1.7.8-preview.0

## 1.7.7

### Patch Changes

- feat: adds Node HTML export with thumbnails and complex linetype SVG previews, plus a script-first CAD agent with measure APIs, searchable built-in scripts, and a Vue-free script console. Fixes layout framing via openViewMode, locked-layer edits, INSERT highlight/pan stability, agent tool streaming, and MTEXT ribbon hangs in production. Externalizes data-model in the HTML exporter Node build, pins @mlightcad packages to exact releases, and upgrades data-model/libredwg-converter and three.js rendering deps
- Updated dependencies
  - @mlightcad/cad-agent-core@1.7.7
  - @mlightcad/cad-agent-plugin@1.7.7
  - @mlightcad/cad-google-drive-plugin@1.7.7
  - @mlightcad/cad-html-plugin@1.7.7
  - @mlightcad/cad-onedrive-plugin@1.7.7
  - @mlightcad/cad-pdf-plugin@1.7.7
  - @mlightcad/cad-script-plugin@1.7.7
  - @mlightcad/cad-simple-viewer@1.7.7
  - @mlightcad/cad-viewer@1.7.7
  - @mlightcad/pdf-renderer@1.7.7
  - @mlightcad/three-renderer@1.7.7

## 1.7.7-preview.1

### Patch Changes

- fix: stops the MTEXT ribbon from hanging in production builds and externalizes data-model in the HTML exporter Node build so Node consumers resolve correctly. Pins @mlightcad package versions to exact releases for reproducible installs, and adds a development guide for contributors
- Updated dependencies
  - @mlightcad/cad-agent-core@1.7.7-preview.1
  - @mlightcad/cad-agent-plugin@1.7.7-preview.1
  - @mlightcad/cad-google-drive-plugin@1.7.7-preview.1
  - @mlightcad/cad-html-plugin@1.7.7-preview.1
  - @mlightcad/cad-onedrive-plugin@1.7.7-preview.1
  - @mlightcad/cad-pdf-plugin@1.7.7-preview.1
  - @mlightcad/cad-script-plugin@1.7.7-preview.1
  - @mlightcad/cad-simple-viewer@1.7.7-preview.1
  - @mlightcad/cad-viewer@1.7.7-preview.1
  - @mlightcad/pdf-renderer@1.7.7-preview.1
  - @mlightcad/three-renderer@1.7.7-preview.1

## 1.7.7-preview.0

### Patch Changes

- feat: adds Node HTML export with thumbnails and complex linetype SVG previews, plus a script-first CAD agent with measure APIs, searchable built-in scripts, and a Vue-free script console. Fixes layout framing via openViewMode, locked-layer edits, INSERT highlight/pan stability, and agent tool streaming. Also upgrades data-model/libredwg-converter and three.js rendering deps
- Updated dependencies
  - @mlightcad/cad-agent-core@1.7.7-preview.0
  - @mlightcad/cad-agent-plugin@1.7.7-preview.0
  - @mlightcad/cad-google-drive-plugin@1.7.7-preview.0
  - @mlightcad/cad-html-plugin@1.7.7-preview.0
  - @mlightcad/cad-onedrive-plugin@1.7.7-preview.0
  - @mlightcad/cad-pdf-plugin@1.7.7-preview.0
  - @mlightcad/cad-script-plugin@1.7.7-preview.0
  - @mlightcad/cad-simple-viewer@1.7.7-preview.0
  - @mlightcad/cad-viewer@1.7.7-preview.0
  - @mlightcad/pdf-renderer@1.7.7-preview.0
  - @mlightcad/three-renderer@1.7.7-preview.0

## 1.7.6

### Patch Changes

- feat: ships whole-drawing FIND with one-click navigation, Quick Select by entity handle, and paper-space fixes for osnap, properties, VPLAYER-frozen layers, and annotative MTEXT viewport scales. INSERT rendering shares block geometry, hatch islands and pattern lines stay correct, and HTML export adds base85 snapshots plus optional gzip chunks. Also fixes shared-geometry reading-mode tint, viewer teardown, and linear-time MTEXT parsing
- Updated dependencies
  - @mlightcad/cad-agent-plugin@1.7.6
  - @mlightcad/cad-google-drive-plugin@1.7.6
  - @mlightcad/cad-html-plugin@1.7.6
  - @mlightcad/cad-onedrive-plugin@1.7.6
  - @mlightcad/cad-pdf-plugin@1.7.6
  - @mlightcad/cad-simple-viewer@1.7.6
  - @mlightcad/cad-viewer@1.7.6
  - @mlightcad/pdf-renderer@1.7.6
  - @mlightcad/three-renderer@1.7.6

## 1.7.6-preview.0

### Patch Changes

- feat: ships whole-drawing FIND search across all layouts with one-click navigation and an explicit current-layout-only mode in both the Vue and simple-UI shells. Paper-space viewports now hide VPLAYER-frozen layers, INSERT rendering shares block geometry and defers spatial indexes for faster opens, and headless export skips duplicate converts on a headless GPU. Plus mobile-bridge and DWG/DXF foundations, hatch pattern transform and mtext \pxq fixes, and Changesets pre mode for npm preview prereleases
- Updated dependencies
  - @mlightcad/cad-agent-plugin@1.7.6-preview.0
  - @mlightcad/cad-google-drive-plugin@1.7.6-preview.0
  - @mlightcad/cad-html-plugin@1.7.6-preview.0
  - @mlightcad/cad-onedrive-plugin@1.7.6-preview.0
  - @mlightcad/cad-pdf-plugin@1.7.6-preview.0
  - @mlightcad/cad-simple-viewer@1.7.6-preview.0
  - @mlightcad/cad-viewer@1.7.6-preview.0
  - @mlightcad/pdf-renderer@1.7.6-preview.0
  - @mlightcad/three-renderer@1.7.6-preview.0

## 1.7.5

### Patch Changes

- feat: adds OneDrive and Google Drive data-source plugins, upgrades the data model, and falls back when the linetype shader is broken. Speeds headless HTML export open and package builds, fixes SVG INSERT cloning and finite-extents framing, and stops dual font parse plus worker-pool fan-out during open. Also hides landing-page viewer chrome, defaults MSAL redirect to the current path, isolates the file-open theme, and swallows missed-font worker rejections.
- Updated dependencies
  - @mlightcad/cad-agent-plugin@1.7.5
  - @mlightcad/cad-google-drive-plugin@1.7.5
  - @mlightcad/cad-html-plugin@1.7.5
  - @mlightcad/cad-onedrive-plugin@1.7.5
  - @mlightcad/cad-pdf-plugin@1.7.5
  - @mlightcad/cad-simple-viewer@1.7.5
  - @mlightcad/cad-viewer@1.7.5
  - @mlightcad/pdf-renderer@1.7.5
  - @mlightcad/three-renderer@1.7.5

## 1.7.4

### Patch Changes

- feat: adds a radius measure tool and async smart extents with cache and busy overlay, and maps PDF optional content groups to CAD layers. Fixes cover wipeout paint order, drawable scene extents, stalled font open overlays, PDF MText colours and INSERT labels, inline ACI-7 MText, selection glow scaling, Fit-to-screen measure badges, multi-attribute edit, and a font CDN notice
- Updated dependencies
  - @mlightcad/cad-agent-plugin@1.7.4
  - @mlightcad/cad-html-plugin@1.7.4
  - @mlightcad/cad-pdf-plugin@1.7.4
  - @mlightcad/cad-simple-viewer@1.7.4
  - @mlightcad/cad-viewer@1.7.4
  - @mlightcad/pdf-renderer@1.7.4
  - @mlightcad/three-renderer@1.7.4

## 1.7.3

### Patch Changes

- feat: brings smart extents and AutoCAD saved-view zoom to live viewer toolbars, and cuts open-time stalls by speeding INSERT indexing and font regeneration. Fallback fonts preload before the first glyph bake so text no longer flashes with missing glyphs, and docs link the proprietary DWG converter install guide to the wiki
- Updated dependencies
  - @mlightcad/cad-agent-plugin@1.7.3
  - @mlightcad/cad-html-plugin@1.7.3
  - @mlightcad/cad-pdf-plugin@1.7.3
  - @mlightcad/cad-simple-viewer@1.7.3
  - @mlightcad/cad-viewer@1.7.3
  - @mlightcad/pdf-renderer@1.7.3
  - @mlightcad/three-renderer@1.7.3

## 1.7.2

### Patch Changes

- feat: draws complex TEXT and SHAPE linetypes as strokes and glyphs, renders closed wide polylines as offset rings, and adds HTML export smart extents plus AutoCAD saved-view zoom. The CLI gains a self-hosted base URL and open-view, no-plot, and circle-sides options. Dynamic blocks and arc-aligned text come with the data-model upgrade. Drawing open is faster with font preload and lighter line batches, and fixes cover raster and OLE textures, PDF PDMODE, and progressive open.
- Updated dependencies
  - @mlightcad/cad-agent-plugin@1.7.2
  - @mlightcad/cad-html-plugin@1.7.2
  - @mlightcad/cad-pdf-plugin@1.7.2
  - @mlightcad/cad-simple-viewer@1.7.2
  - @mlightcad/pdf-renderer@1.7.2
  - @mlightcad/cad-viewer@1.7.2
  - @mlightcad/three-renderer@1.7.2

## 1.7.1

### Patch Changes

- feat: adds a native AcGi PDF renderer with direct vector export and lower-memory text modes, plus HTML export that embeds progressive ACEX chunks, multi-file ZIP packages, and leaner multi-layout switching. Shared toolbar and notification engines land across viewers, with reading mode, mobile session accessories, and parallel package downloads. Fixes cover font sync, hatch shaders, mirrored INSERTs, OLE2Frame embeds, selection, and PDSIZE/highlight/dashed-line rendering
- Updated dependencies
  - @mlightcad/cad-agent-plugin@1.7.1
  - @mlightcad/cad-html-plugin@1.7.1
  - @mlightcad/cad-pdf-plugin@1.7.1
  - @mlightcad/cad-simple-viewer@1.7.1
  - @mlightcad/cad-viewer@1.7.1
  - @mlightcad/pdf-renderer@1.7.1
  - @mlightcad/three-renderer@1.7.1

## 1.7.0

### Minor Changes

- feat: expands mobile and touch review with responsive phone/pad toolbars, a long-press snap loupe, confirmed pick marks, and a command session panel with live metrics. Measurement gains continuous distance, a results list palette, endpoint grips with osnap, unit conversion, and zoom-scaled hairline overlays. HTML export adds multi-file ACEX packages, paper-space background choice, and lazy font catalogs, plus reading mode and a VitePress multi-language docs site

### Patch Changes

- Updated dependencies
  - @mlightcad/cad-agent-plugin@1.7.0
  - @mlightcad/cad-html-plugin@1.7.0
  - @mlightcad/cad-pdf-plugin@1.7.0
  - @mlightcad/cad-simple-viewer@1.7.0
  - @mlightcad/cad-viewer@1.7.0
  - @mlightcad/three-renderer@1.7.0

## 1.6.3

### Patch Changes

- feat: ships a CAD diff viewer with MDI document sessions, COMPARE sysvar support, revision-cloud grouping, and polished compare display with shared toolbar icons and a locale picker. Design Review gains callouts attached to shape markups and a reordered review toolbar. HTML export can require expiry and a password. Arabic locale is complete, UI-component locales sync with the CAD viewer, and toolbar SVGs are consolidated with a unified clear icon
- Updated dependencies
  - @mlightcad/cad-agent-plugin@1.6.3
  - @mlightcad/cad-html-plugin@1.6.3
  - @mlightcad/cad-pdf-plugin@1.6.3
  - @mlightcad/cad-simple-viewer@1.6.3
  - @mlightcad/cad-viewer@1.6.3
  - @mlightcad/three-renderer@1.6.3

## 1.6.2

### Patch Changes

- feat: adds an in-browser DWG/DXF to offline HTML converter, HTML export of paper-space viewports with layout switching, and a drawing layout switcher in the simple-ui toolbar. Object snap gains AutoCAD-style center ticks and intersection snaps. Overlay toolbars keep style controls while markup or measure is selected, restore named ACI colors, and restore undo for deleted entities. Arc-length measure locks onto circles, and hatch fills stay below linework in HTML export.
- Updated dependencies
  - @mlightcad/cad-agent-plugin@1.6.2
  - @mlightcad/cad-html-plugin@1.6.2
  - @mlightcad/cad-pdf-plugin@1.6.2
  - @mlightcad/cad-simple-viewer@1.6.2
  - @mlightcad/cad-viewer@1.6.2
  - @mlightcad/three-renderer@1.6.2

## 1.6.1

### Patch Changes

- feat: extends Design Review markup and measurement to the HTML viewer with sidecar persistence, aligned review icons, and HTML-only measure overlays that avoid forcing WebGL redraws. Also preserves absolute hatch colours when only lineweight is ByLayer, and documents GitMCP servers in the README and Cursor config
- Updated dependencies
  - @mlightcad/cad-agent-plugin@1.6.1
  - @mlightcad/cad-html-plugin@1.6.1
  - @mlightcad/cad-pdf-plugin@1.6.1
  - @mlightcad/cad-simple-viewer@1.6.1
  - @mlightcad/cad-viewer@1.6.1
  - @mlightcad/three-renderer@1.6.1

## 1.6.0

### Minor Changes

- feat: adds Design Review markup and measurement overlays with sidecar JSON persistence, undoable edits, draw-style controls, and AutoCAD-style REVCLOUD/SKETCH tools. Review overlays pick by stroke, support in-place text and window/crossing selection, and render on HTML canvas without forcing WebGL redraws. Ships a zero-build CDN bootstrap example, makes LibreDWG DWG support host opt-in, and retires cad-html-exporter-cli in favor of cad-simple-viewer-cli

### Patch Changes

- Updated dependencies
  - @mlightcad/cad-agent-plugin@1.6.0
  - @mlightcad/cad-html-plugin@1.6.0
  - @mlightcad/cad-pdf-plugin@1.6.0
  - @mlightcad/cad-simple-viewer@1.6.0
  - @mlightcad/cad-viewer@1.6.0
  - @mlightcad/three-renderer@1.6.0

## 1.5.11

### Patch Changes

- feat: adds headless .scr script support to the simple-viewer CLI and waits for the scene to become idle before export so rendered output is complete. Example app bundles are split so data-model and three stay cacheable, isolating example chunks, and HTML runtime plugin options are fixed for more reliable offline HTML export workflows.
- Updated dependencies
  - @mlightcad/cad-agent-plugin@1.5.11
  - @mlightcad/cad-html-plugin@1.5.11
  - @mlightcad/cad-pdf-plugin@1.5.11
  - @mlightcad/cad-simple-viewer@1.5.11
  - @mlightcad/cad-viewer@1.5.11
  - @mlightcad/three-renderer@1.5.11

## 1.5.10

### Patch Changes

- feat: speeds up drawing open with progressive loading by default, a direct-batch convert fast path, and smarter rendering-cache heuristics that share compacted INSERT template geometry. Fonts load on demand during text draw, and picking is fixed so hollow lines are not selected via bbox while hatch islands stay selectable
- Updated dependencies
  - @mlightcad/cad-agent-plugin@1.5.10
  - @mlightcad/cad-html-plugin@1.5.10
  - @mlightcad/cad-pdf-plugin@1.5.10
  - @mlightcad/cad-simple-viewer@1.5.10
  - @mlightcad/cad-viewer@1.5.10

## 1.5.9

### Patch Changes

- feat: this release adds Czech localization, an Attribute Definition dialog, and an About dialog; improves XREF overlays, XATTACH defaults, and INSERT Off/Freeze layer behavior; ships a faster DXF pipeline with compacted block templates; expands offline HTML locales (Czech, Turkish); and documents the proprietary DWG converter plus Read the Docs API publishing
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.5.9
  - @mlightcad/cad-agent-plugin@1.5.9
  - @mlightcad/cad-html-plugin@1.5.9
  - @mlightcad/cad-pdf-plugin@1.5.9
  - @mlightcad/cad-viewer@1.5.9

## 1.5.8

### Patch Changes

- feat: expanded the CAD Viewer with Blocks, Layer Manager, Attribute Editor, Count, Memory, and Missing Resources palettes, plus -INSERT support, Xref overlays, overlay drawing support, and numerous rendering, interaction, and workflow improvements
- Updated dependencies
  - @mlightcad/cad-agent-plugin@1.5.8
  - @mlightcad/cad-html-plugin@1.5.8
  - @mlightcad/cad-pdf-plugin@1.5.8
  - @mlightcad/cad-simple-viewer@1.5.8
  - @mlightcad/cad-viewer@1.5.8

## 1.5.7

### Patch Changes

- feat: added file open dialog, web worker readiness, collapsible toolbar UI, layer/entity refactors, undo/redo, GPU batch previews, and synchronization fixes
- Updated dependencies
  - @mlightcad/cad-html-plugin@1.5.7
  - @mlightcad/cad-pdf-plugin@1.5.7
  - @mlightcad/cad-simple-viewer@1.5.7
  - @mlightcad/cad-viewer@1.5.7

## 1.5.6

### Patch Changes

- feat: major update featuring grip point editing, proxy entity support, enhanced HTML export, AutoCAD-style command input, improved large-drawing rendering, SHAPE and dimension support, mobile usability enhancements, and extensive performance, rendering, and stability improvements
- Updated dependencies
  - @mlightcad/cad-html-plugin@1.5.6
  - @mlightcad/cad-pdf-plugin@1.5.6
  - @mlightcad/cad-simple-viewer@1.5.6
  - @mlightcad/cad-viewer@1.5.6

## 1.5.5

### Patch Changes

- chore: add version sync check and update deps
- Updated dependencies
  - @mlightcad/cad-html-plugin@1.5.5
  - @mlightcad/cad-pdf-plugin@1.5.5
  - @mlightcad/cad-simple-viewer@1.5.5
  - @mlightcad/cad-viewer@1.5.5

## 1.5.4

### Patch Changes

- feat: Text Style dialog, SHAPE rendering, batch visibility/HIDEOBJECTS, and font fallback/CDN; fix zoom-fit bounds, PNG export frustum, paper-space viewport detection, and dev startup deps; add demo links to README
- Updated dependencies
  - @mlightcad/cad-html-plugin@1.5.4
  - @mlightcad/cad-pdf-plugin@1.5.4
  - @mlightcad/cad-simple-viewer@1.5.4
  - @mlightcad/cad-viewer@1.5.4

## 1.5.3

### Patch Changes

- chore(deps): reclassify package dependencies and pin lodash-es via pnpm overrides
- Updated dependencies
  - @mlightcad/cad-html-plugin@1.5.3
  - @mlightcad/cad-pdf-plugin@1.5.3
  - @mlightcad/cad-simple-viewer@1.5.3
  - @mlightcad/cad-viewer@1.5.3

## 1.5.2

### Patch Changes

- feat: HTML/SVG export plugins, offline viewer enhancements, and ortho/polar tracking
- Updated dependencies
  - @mlightcad/cad-html-plugin@1.5.2
  - @mlightcad/cad-pdf-plugin@1.5.2
  - @mlightcad/cad-simple-viewer@1.5.2
  - @mlightcad/cad-viewer@1.5.2

## 1.5.1

### Patch Changes

- feat: adds offline HTML export (self-contained viewer, Playwright CLI, measurement, object snap, OrbitControls), MTEXT editing with ribbon integration and positioning fixes, the OFFSET command, and a Drawing Units (UNITS) dialog with LUNITS/AUNITS formatting. It improves paper-space layout switching, viewport picking, hatch rendering, and DXF/DWG load UX. Infrastructure updates include Node.js 24, pnpm 10, dependency upgrades, and production build/tree-shaking fixes
- Updated dependencies
  - @mlightcad/cad-html-exporter@1.5.1
  - @mlightcad/cad-simple-viewer@1.5.1
  - @mlightcad/cad-viewer@1.5.1

## 1.5.0

### Minor Changes

- fix: upgrade dependencies to fix some position issues on rendering texts

### Patch Changes

- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.5.0
  - @mlightcad/cad-viewer@1.6.0

## 1.4.13

### Patch Changes

- feat: add commands polygon, ellipse, hatch, layer, move, qselect, and pngout
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.4.13
  - @mlightcad/cad-viewer@1.4.13

## 1.4.12

### Patch Changes

- fix: fix lots of bugs
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.4.12
  - @mlightcad/cad-viewer@1.4.12

## 1.4.11

### Patch Changes

- feat: add measurement feature
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.4.11
  - @mlightcad/cad-viewer@1.4.11

## 1.4.10

### Patch Changes

- feat: add line weight supports
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.4.10
  - @mlightcad/cad-viewer@1.4.10

## 1.4.9

### Patch Changes

- fix: fix issue 103 and update cad-simple-viewer-demo to be able to verify it
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.4.9
  - @mlightcad/cad-viewer@1.4.9

## 1.4.8

### Patch Changes

- feat: support annotation
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.4.8
  - @mlightcad/cad-viewer@1.4.8

## 1.4.7

### Patch Changes

- fix: fix issues 89 and 90
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.4.7
  - @mlightcad/cad-viewer@1.4.7

## 1.4.6

### Patch Changes

- feat: support ATTDEF ATTRIB entities when reading DXF file
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.4.6
  - @mlightcad/cad-viewer@1.4.6

## 1.4.5

### Patch Changes

- fix: fix issues 79 andn 80
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.4.5
  - @mlightcad/cad-viewer@1.4.5

## 1.4.4

### Patch Changes

- fix: fix issues 64 and 73
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.4.4
  - @mlightcad/cad-viewer@1.4.4

## 1.4.3

### Patch Changes

- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.4.3
  - @mlightcad/cad-viewer@1.4.3

## 1.4.2

### Patch Changes

- feat: supports setting webworker javascript bundle urls in AcApDocManagerOptions
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.4.2
  - @mlightcad/cad-viewer@1.4.2

## 1.4.1

### Patch Changes

- feat: fix some issues on rendering linetype and hatch
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.4.1
  - @mlightcad/cad-viewer@1.4.1

## 1.4.0

### Minor Changes

- feat: support osnap for insert entity

### Patch Changes

- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.4.0
  - @mlightcad/cad-viewer@1.6.0

## 1.3.4

### Patch Changes

- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.3.4
  - @mlightcad/cad-viewer@1.3.4

## 1.3.3

### Patch Changes

- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.3.3
  - @mlightcad/cad-viewer@1.3.3

## 1.3.2

### Patch Changes

- fix: fix regression isssue on rendering block with wrong color
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.3.2
  - @mlightcad/cad-viewer@1.3.2

## 1.3.1

### Patch Changes

- feat: upgrade dependencies to fix issue on reading color from dwg file
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.3.1
  - @mlightcad/cad-viewer@1.3.1

## 1.3.0

### Minor Changes

- feat: support changing layer color

### Patch Changes

- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.3.0
  - @mlightcad/cad-viewer@1.6.0

## 1.2.5

### Patch Changes

- feat: refine input mangager and jig system
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.2.5
  - @mlightcad/cad-viewer@1.2.5

## 1.2.4

### Patch Changes

- fix: fix bundle size issue in lastest version of cad-simple-viewer
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.2.4
  - @mlightcad/cad-viewer@1.2.4

## 1.2.3

### Patch Changes

- fix: fix bugs on rendering polyline2d and polyline3d
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.2.3
  - @mlightcad/cad-viewer@1.2.3

## 1.2.2

### Patch Changes

- fix: fix bugs on rendering polyline2d, polyline3d, and linear dimension
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.2.2
  - @mlightcad/cad-viewer@1.2.2

## 1.2.1

### Patch Changes

- fix: fix bug on baseUrl
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.2.1
  - @mlightcad/cad-viewer@1.2.1

## 1.2.0

### Minor Changes

- feat: support dxf file with gbk encoding

### Patch Changes

- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.2.0
  - @mlightcad/cad-viewer@1.6.0

## 1.1.12

### Patch Changes

- feat: bump version to fix some bugs
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.1.12
  - @mlightcad/cad-viewer@1.1.12

## 1.1.11

### Patch Changes

- feat: upgrade dependencies version to fix some bugs
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.1.11
  - @mlightcad/cad-viewer@1.1.11

## 1.1.10

### Patch Changes

- fix: fix issue 74, 75, and 76
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.1.10
  - @mlightcad/cad-viewer@1.1.10

## 1.1.9

### Patch Changes

- Updated dependencies
  - @mlightcad/cad-viewer@1.1.9
  - @mlightcad/cad-simple-viewer@1.1.9

## 1.1.8

### Patch Changes

- feat: fix bug on zoomToFit
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.1.8
  - @mlightcad/cad-viewer@1.1.8

## 1.1.7

### Patch Changes

- feat: show warning message if found some unknown entities after parsed drawing
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.1.7
  - @mlightcad/cad-viewer@1.1.7

## 1.1.6

### Patch Changes

- fix: upgrade dependencies to fix issue on parsing entity color when its color is byBlock
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.1.6
  - @mlightcad/cad-viewer@1.1.6

## 1.1.5

### Patch Changes

- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.1.5
  - @mlightcad/cad-viewer@1.1.5

## 1.1.4

### Patch Changes

- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.1.4
  - @mlightcad/cad-viewer@1.1.4

## 1.1.3

### Patch Changes

- fix: add logic to load default font back due to some bugs on rendering texts in blocks
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.1.3
  - @mlightcad/cad-viewer@1.1.3

## 1.1.2

### Patch Changes

- fix: fix regression issue #60
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.1.2
  - @mlightcad/cad-viewer@1.1.2

## 1.1.1

### Patch Changes

- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.1.1
  - @mlightcad/cad-viewer@1.1.1

## 1.1.0

### Patch Changes

- feat: simplify styles of cad-viewer component
- Updated dependencies
  - @mlightcad/cad-viewer@1.0.24
  - @mlightcad/cad-simple-viewer@1.0.24

## 1.0.23

### Patch Changes

- feat: remove property 'canvasId' and add property 'localFile' for cad-viewer component
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.0.23
  - @mlightcad/cad-viewer@1.0.23

## 1.0.22

### Patch Changes

- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.0.22
  - @mlightcad/cad-viewer@1.0.22

## 1.0.21

### Patch Changes

- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.0.21
  - @mlightcad/cad-viewer@1.0.21

## 1.0.20

### Patch Changes

- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.0.20
  - @mlightcad/cad-viewer@1.0.20

## 1.0.19

### Patch Changes

- feat: render mtexts in web worker
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.0.19
  - @mlightcad/cad-viewer@1.0.19

## 1.0.18

### Patch Changes

- feat: support batch append for entities
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.0.18
  - @mlightcad/cad-viewer@1.0.18

## 1.0.17

### Patch Changes

- fix: fix issue on opening one empty dxf/dwg file
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.0.17
  - @mlightcad/cad-viewer@1.0.17

## 1.0.16

### Patch Changes

- feat: add new property 'background' for component MlCadViewer
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.0.16
  - @mlightcad/cad-viewer@1.0.16

## 1.0.15

### Patch Changes

- feat: simplify usage of cad-simple-viewer and cad-viewer by using web worker
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.0.15
  - @mlightcad/cad-viewer@1.0.15

## 1.0.14

### Patch Changes

- feat: upgrade version of dependencies
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.0.14
  - @mlightcad/cad-viewer@1.0.14

## 1.0.13

### Patch Changes

- feat: use extents value from AcDbDatabase to zoom to extents
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.0.13
  - @mlightcad/cad-viewer@1.0.13

## 1.0.12

### Patch Changes

- fix: fix bug on getting tranlated entity name in order to show entity information when hovering on one entity
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.0.12
  - @mlightcad/cad-viewer@1.0.12

## 1.0.11

### Patch Changes

- fix: upgrade new version of dependencies to fix bugs on getting layer name and line type name
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.0.11
  - @mlightcad/cad-viewer@1.0.11

## 1.0.10

### Patch Changes

- fix: upgrade new version of libredwg-web and libredwg-converter to fix bugs on decoding texts
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.0.10
  - @mlightcad/cad-viewer@1.0.10

## 1.0.9

### Patch Changes

- fix: upgrade new version of libredwg-web and libredwg-converter to fix bugs on decoding texts
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.0.9
  - @mlightcad/cad-viewer@1.0.9

## 1.0.8

### Patch Changes

- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.0.8
  - @mlightcad/cad-viewer@1.0.8

## 1.0.7

### Patch Changes

- feat: upgrade realdwg-web to version 1.1.8 to fix some bugs
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.0.7
  - @mlightcad/cad-viewer@1.0.7

## 1.0.6

### Patch Changes

- feat: upgrade version of realdwg-web to fix some bugs
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.0.6
  - @mlightcad/cad-viewer@1.0.6

## 1.0.5

### Patch Changes

- fix: fix dependencies of cad-simple-viewer
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.0.5
  - @mlightcad/cad-viewer@1.0.5

## 1.0.4

### Patch Changes

- feat: add property 'canvasId' for MlCadViewer component and update its example and readme
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.0.4
  - @mlightcad/cad-viewer@1.0.4

## 1.0.3

### Patch Changes

- feat: upgrade version of data-model package to fix issue on refreshing multiple times when opening one drawing
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.0.3
  - @mlightcad/cad-viewer@1.0.3

## 1.0.2

### Patch Changes

- feat: refine MlCadViewer component by adding properties 'url' and 'wait'
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.0.2
  - @mlightcad/cad-viewer@1.0.2

## 1.0.1

### Patch Changes

- feat: removing logic to create one example drawing when launching viewer
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.0.1
  - @mlightcad/cad-viewer@1.0.1
