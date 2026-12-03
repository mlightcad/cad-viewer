# @mlightcad/cad-pdf-exporter

## 1.8.2

### Patch Changes

- feat: adds AutoCAD-style ViewCube 3D navigation with compass overlay, UCS Z-axis when tilted, and smoother orbit/UCS interactions. Floating chrome is device-gated (shortcut toolbar on handhelds, ViewCube on desktop), with command-line, ribbon, and visibility commands plus per-viewer shortcut toolbars including the diff viewer. Speeds up ACEX HTML export encoding and adds ja/ko locales for the diff viewer.
- Updated dependencies
- Updated dependencies [ad2e577]
  - @mlightcad/cad-pdf-core@1.8.2
  - @mlightcad/pdf-renderer@1.8.2
  - @mlightcad/three-renderer@1.8.2

## 1.8.1

### Patch Changes

- 14f74e8: Add SHADEMODE/VSCURRENT for mesh wireframe vs shaded drawing, paint hatch HPBACKGROUNDCOLOR in the viewer/PDF/HTML export, and retarget stale ByBlock MText glyphs to the canvas foreground.
- feat: adds SHADEMODE and VSCURRENT commands and paints hatch HPBACKGROUNDCOLOR in the viewer and in PDF/HTML exports, renders indexed triangle meshes, and splits exported INSERTs by layer so geometry on hidden layers stays hidden. Hatches no longer fill boundary paths AutoCAD treats as open, stale ByBlock MText glyphs follow the canvas foreground color, and UCS icon hit-testing plus zoom/pan are fixed.
- Updated dependencies [14f74e8]
- Updated dependencies [5d59256]
- Updated dependencies
  - @mlightcad/three-renderer@1.8.1
  - @mlightcad/pdf-renderer@1.8.1
  - @mlightcad/cad-pdf-core@1.8.1

## 1.8.0

### Minor Changes

- f599e38: Add an `exportEmptyLayouts` option (default `false`) to HTML and PDF export. Empty paper-space layouts that only contain AutoCAD's default `*Paper_Space` viewport are skipped unless the option is enabled; model space is always kept. Dialogs, `-chtml`/`-cpdf`, script `cad.file.saveHtml`/`savePdf`, and the CLI exporters expose the toggle.
- c525fa8: feat: headless PDF exporter and a monochrome PDF color mode

  PDF export logic moved into the new `@mlightcad/cad-pdf-core` package (option
  model, glyph provider, database → PDF pipeline), which does not depend on
  `cad-simple-viewer` or the DOM. `@mlightcad/cad-pdf-plugin` now builds on it,
  and the new `@mlightcad/cad-pdf-exporter` uses it to export DXF/DWG to PDF in
  Node without a browser (`exportFileToPdf`, `convertDatabaseToPdf`), mirroring
  `cad-html-core` / `cad-html-exporter`.

  PDF export gains a `colorMode` option: `color` (default, unchanged output) or
  `monochrome` — white paper with black linework and text, and solid/gradient
  fills in grey by luminance so linework on top of them stays readable.
  Wipeouts still mask in white. The option is available in the `cpdf` dialog,
  as a new last `-cpdf` prompt (`Color` / `Monochrome`, default `Color`), in
  `pdf-renderer` (`AcPdfExportOptions.colorMode`) and in the exporter
  (`--color-mode`). The CLI ships `export-pdf-monochrome.scr` and
  `batch-export-pdf.mjs`; existing `-cpdf` scripts should add a `Color` or empty
  line after the text-mode answer.

- 05ce536: feat: completes PDF import with pdftext OCR, pdfhatch and pdfdim recovery plus review palettes, and adds Smart Blocks Search and Detect. New SCALE, LEADER/MLEADER, UCS, named-view and clipboard commands land alongside a shared LLM settings plugin, an SVG Open converter, the AI ribbon tab, and the simple UI folded into cad-simple-viewer.
- 0d92680: fix: makes published type declarations resolve under moduleResolution nodenext by emitting explicit .js import specifiers, keeps middle-button panning working while the PAN command is active, and upgrades realdwg-web to 1.15.30 to pick up the latest data-model and DWG conversion fixes.
- 39d0a82: feat: makes the Properties palette editable in Write mode, lets plugins register ribbon menus and palettes, and opens BDETECT with an options panel. Agent redraw adds evidence-tracked cad.redraw with pixel comparison plus a clearer busy and context meter. PDF import recognizes dimensions and exploded text via local PaddleOCR, honours image clips and hatch order, and HTML package zips include a drawing thumbnail. Also fixes elevated geometry clipping, block linework precision, and Model_Space placeholders while reading.
- 8ce90b5: feat: renames `@mlightcad/cad-viewer` to `@mlightcad/cad-editor`, adds headless PDF export with monochrome mode plus script savePdf/saveHtml APIs, and ships richer entity snapshots for drawing analysis. Agent settings move to a multi-provider model catalog with collapsible tool-call groups. Canvas typing starts commands with Space to confirm or repeat, and coordinate entry matches AutoCAD syntax. Public HTML/PDF core exports use AcExHtml/AcExPdf prefixes; hatch, wipeout, and PDF-export hangs are fixed
- feat: renames the published package to @mlightcad/cad-editor and delivers AutoCAD-style modify tools (TRIM, EXTEND, FILLET, CHAMFER, JOIN, MIRROR, EXPLODE, SCALE, arrays), HATCH parity, UCS/UCSICON, and an editable Properties palette. PDF import gains recover modes with dimension, hatch, block and exploded-text recognition (local PaddleOCR), Smart Blocks BSEARCH/BDETECT, shared LLM settings, and a plugin UI registry. Also opens SVG drawings, adds LEADER/MLEADER, and hardens PDF/HTML export framing and reading-mode display.

### Patch Changes

- 85cfbfc: Keep ~1:1 paper-default viewport detection on the tight position window so real model viewports whose viewCenter lands inside the paper box are not skipped (r14-frozen Layout1); only zoomed paper views use the wider title-block pan tolerance.
- 66328f6: fix: headless PDF/HTML export now omits non-plottable layers by default (matching cad-editor), so no-plot markup like `不打印` / `仪表确认层` no longer appears as misplaced geometry
- 663829e: fix: PDF export page framing ignores absurd and oversized INSERT AABBs so paper sheets and survey geometry fill the page instead of shrinking to a corner speck
- 8355362: Fix PDF paper-space framing that collapsed onto a title-block stamp: size-weight extent clustering, skip zero-size TEXT points, keep INSERT parent boxes, and treat paper defaults panned within the viewport rectangle as non-model viewports.
- 9a09628: Pin the default font CDN to `cad-data@main`, bump `@mlightcad/mtext-renderer` to 0.13.10 (catalog refresh + preferred-type glyph fallback), and give headless PDF/HTML export the same stale-`fonts.json` revalidation and GitHub raw fallback as the browser viewer.
- 47c83c2: Fix Hangul PDF text and frozen-viewport layer plotting

  Embed Hangul-capable TrueType faces without pdf-lib subsetting so Korean
  glyphs stay visible in Acrobat, and keep plotting model content through
  viewports whose border layer is Off/Frozen (AutoCAD frame-hide workflow).

- 29d8375: feat: adds a lightweight `@mlightcad/cad-simple-viewer/file-open-panel` landing entry so demos can pick a drawing before loading the full viewer, and fuzzy layer-name search in the simple UI layer panel. PDF and HTML export now respect Off, Frozen, and no-plot layers; HTML keeps OLE/IMAGE layer toggles working after geometry release and skips baking selection overlays into the offline scene
- ea0c8b5: fix: keeps MTEXT background masks under their glyphs after INSERT compact by preserving original child order in the group compactor, and loads OrbitControls via an explicit .js import so ESM resolution does not break. Also upgrades mtext-renderer to 0.13.8 and mtext-input-box to 0.3.8
- d3ca80e: feat: adds drawDim\* script APIs for real dimensions, suggested-task prompts and a context-usage ring in the agent palette, and narrower entity queries so large drawings avoid script_timeout. Also frames the first Model visit from converted geometry when opening into a paper layout so ZOOM Original does not land on a blank view
- Updated dependencies [6551be6]
- Updated dependencies [2632f9e]
- Updated dependencies [206a3d2]
- Updated dependencies [2018b40]
- Updated dependencies [228004a]
- Updated dependencies [e4d1399]
- Updated dependencies [f8fac23]
- Updated dependencies [f599e38]
- Updated dependencies [8d904c1]
- Updated dependencies [8355362]
- Updated dependencies [85cfbfc]
- Updated dependencies [96bda0d]
- Updated dependencies [663829e]
- Updated dependencies [8bfe54b]
- Updated dependencies [8355362]
- Updated dependencies [cfb4cc6]
- Updated dependencies [e27a600]
- Updated dependencies [5519a1e]
- Updated dependencies [9a09628]
- Updated dependencies [cafbb8f]
- Updated dependencies [f5b6152]
- Updated dependencies [7399150]
- Updated dependencies [29d8375]
- Updated dependencies [f8fac23]
- Updated dependencies [1cf426f]
- Updated dependencies [aeaed4c]
- Updated dependencies [c525fa8]
- Updated dependencies [66328f6]
- Updated dependencies [c525fa8]
- Updated dependencies [47c83c2]
- Updated dependencies [d7787ad]
- Updated dependencies [43c3a93]
- Updated dependencies [84f82ff]
- Updated dependencies [05b2041]
- Updated dependencies [29d8375]
- Updated dependencies [ea0c8b5]
- Updated dependencies [d3ca80e]
- Updated dependencies [05ce536]
- Updated dependencies [0d92680]
- Updated dependencies [39d0a82]
- Updated dependencies [8ce90b5]
- Updated dependencies
- Updated dependencies [b4306a7]
  - @mlightcad/three-renderer@1.8.0
  - @mlightcad/cad-pdf-core@1.8.0
  - @mlightcad/pdf-renderer@1.8.0

## 1.8.0-preview.6

### Minor Changes

- feat: makes the Properties palette editable in Write mode, lets plugins register ribbon menus and palettes, and opens BDETECT with an options panel. Agent redraw adds evidence-tracked cad.redraw with pixel comparison plus a clearer busy and context meter. PDF import recognizes dimensions and exploded text via local PaddleOCR, honours image clips and hatch order, and HTML package zips include a drawing thumbnail. Also fixes elevated geometry clipping, block linework precision, and Model_Space placeholders while reading.

### Patch Changes

- 9a09628: Pin the default font CDN to `cad-data@main`, bump `@mlightcad/mtext-renderer` to 0.13.10 (catalog refresh + preferred-type glyph fallback), and give headless PDF/HTML export the same stale-`fonts.json` revalidation and GitHub raw fallback as the browser viewer.
- Updated dependencies [206a3d2]
- Updated dependencies [e4d1399]
- Updated dependencies [9a09628]
- Updated dependencies [43c3a93]
- Updated dependencies
  - @mlightcad/three-renderer@1.8.0-preview.6
  - @mlightcad/cad-pdf-core@1.8.0-preview.6
  - @mlightcad/pdf-renderer@1.8.0-preview.6

## 1.8.0-preview.5

### Minor Changes

- fix: makes published type declarations resolve under moduleResolution nodenext by emitting explicit .js import specifiers, keeps middle-button panning working while the PAN command is active, and upgrades realdwg-web to 1.15.30 to pick up the latest data-model and DWG conversion fixes.

### Patch Changes

- Updated dependencies
  - @mlightcad/cad-pdf-core@1.8.0-preview.5
  - @mlightcad/pdf-renderer@1.8.0-preview.5
  - @mlightcad/three-renderer@1.8.0-preview.5

## 1.8.0-preview.4

### Minor Changes

- f599e38: Add an `exportEmptyLayouts` option (default `false`) to HTML and PDF export. Empty paper-space layouts that only contain AutoCAD's default `*Paper_Space` viewport are skipped unless the option is enabled; model space is always kept. Dialogs, `-chtml`/`-cpdf`, script `cad.file.saveHtml`/`savePdf`, and the CLI exporters expose the toggle.
- feat: completes PDF import with pdftext OCR, pdfhatch and pdfdim recovery plus review palettes, and adds Smart Blocks Search and Detect. New SCALE, LEADER/MLEADER, UCS, named-view and clipboard commands land alongside a shared LLM settings plugin, an SVG Open converter, the AI ribbon tab, and the simple UI folded into cad-simple-viewer.

### Patch Changes

- 47c83c2: Fix Hangul PDF text and frozen-viewport layer plotting

  Embed Hangul-capable TrueType faces without pdf-lib subsetting so Korean
  glyphs stay visible in Acrobat, and keep plotting model content through
  viewports whose border layer is Off/Frozen (AutoCAD frame-hide workflow).

- Updated dependencies [2632f9e]
- Updated dependencies [2018b40]
- Updated dependencies [228004a]
- Updated dependencies [f599e38]
- Updated dependencies [8bfe54b]
- Updated dependencies [cafbb8f]
- Updated dependencies [1cf426f]
- Updated dependencies [47c83c2]
- Updated dependencies [d7787ad]
- Updated dependencies [84f82ff]
- Updated dependencies [05b2041]
- Updated dependencies
- Updated dependencies [b4306a7]
  - @mlightcad/three-renderer@1.8.0-preview.4
  - @mlightcad/cad-pdf-core@1.8.0-preview.4
  - @mlightcad/pdf-renderer@1.8.0-preview.4

## 1.8.0-preview.3

### Patch Changes

- feat: adds drawDim\* script APIs for real dimensions, suggested-task prompts and a context-usage ring in the agent palette, and narrower entity queries so large drawings avoid script_timeout. Also frames the first Model visit from converted geometry when opening into a paper layout so ZOOM Original does not land on a blank view
- Updated dependencies
  - @mlightcad/cad-pdf-core@1.8.0-preview.3
  - @mlightcad/pdf-renderer@1.8.0-preview.3
  - @mlightcad/three-renderer@1.8.0-preview.3

## 1.8.0-preview.2

### Patch Changes

- fix: keeps MTEXT background masks under their glyphs after INSERT compact by preserving original child order in the group compactor, and loads OrbitControls via an explicit .js import so ESM resolution does not break. Also upgrades mtext-renderer to 0.13.8 and mtext-input-box to 0.3.8
- Updated dependencies [aeaed4c]
- Updated dependencies
  - @mlightcad/three-renderer@1.8.0-preview.2
  - @mlightcad/cad-pdf-core@1.8.0-preview.2
  - @mlightcad/pdf-renderer@1.8.0-preview.2

## 1.8.0-preview.1

### Patch Changes

- 66328f6: fix: headless PDF/HTML export now omits non-plottable layers by default (matching cad-editor), so no-plot markup like `不打印` / `仪表确认层` no longer appears as misplaced geometry
- feat: adds a lightweight `@mlightcad/cad-simple-viewer/file-open-panel` landing entry so demos can pick a drawing before loading the full viewer, and fuzzy layer-name search in the simple UI layer panel. PDF and HTML export now respect Off, Frozen, and no-plot layers; HTML keeps OLE/IMAGE layer toggles working after geometry release and skips baking selection overlays into the offline scene
- Updated dependencies [7399150]
- Updated dependencies
- Updated dependencies [66328f6]
- Updated dependencies
  - @mlightcad/three-renderer@1.8.0-preview.1
  - @mlightcad/pdf-renderer@1.8.0-preview.1
  - @mlightcad/cad-pdf-core@1.8.0-preview.1

## 1.8.0-preview.0

### Minor Changes

- c525fa8: feat: headless PDF exporter and a monochrome PDF color mode

  PDF export logic moved into the new `@mlightcad/cad-pdf-core` package (option
  model, glyph provider, database → PDF pipeline), which does not depend on
  `cad-simple-viewer` or the DOM. `@mlightcad/cad-pdf-plugin` now builds on it,
  and the new `@mlightcad/cad-pdf-exporter` uses it to export DXF/DWG to PDF in
  Node without a browser (`exportFileToPdf`, `convertDatabaseToPdf`), mirroring
  `cad-html-core` / `cad-html-exporter`.

  PDF export gains a `colorMode` option: `color` (default, unchanged output) or
  `monochrome` — white paper with black linework and text, and solid/gradient
  fills in grey by luminance so linework on top of them stays readable.
  Wipeouts still mask in white. The option is available in the `cpdf` dialog,
  as a new last `-cpdf` prompt (`Color` / `Monochrome`, default `Color`), in
  `pdf-renderer` (`AcPdfExportOptions.colorMode`) and in the exporter
  (`--color-mode`). The CLI ships `export-pdf-monochrome.scr` and
  `batch-export-pdf.mjs`; existing `-cpdf` scripts should add a `Color` or empty
  line after the text-mode answer.

- feat: renames `@mlightcad/cad-viewer` to `@mlightcad/cad-editor`, adds headless PDF export with monochrome mode plus script savePdf/saveHtml APIs, and ships richer entity snapshots for drawing analysis. Agent settings move to a multi-provider model catalog with collapsible tool-call groups. Canvas typing starts commands with Space to confirm or repeat, and coordinate entry matches AutoCAD syntax. Public HTML/PDF core exports use AcExHtml/AcExPdf prefixes; hatch, wipeout, and PDF-export hangs are fixed

### Patch Changes

- Updated dependencies [6551be6]
- Updated dependencies [f5b6152]
- Updated dependencies [c525fa8]
- Updated dependencies [c525fa8]
- Updated dependencies
  - @mlightcad/three-renderer@1.8.0-preview.0
  - @mlightcad/cad-pdf-core@1.8.0-preview.0
  - @mlightcad/pdf-renderer@1.8.0-preview.0

## 2.0.0-preview.0

### Minor Changes

- c525fa8: feat: headless PDF exporter and a monochrome PDF color mode

  PDF export logic moved into the new `@mlightcad/cad-pdf-core` package (option
  model, glyph provider, database → PDF pipeline), which does not depend on
  `cad-simple-viewer` or the DOM. `@mlightcad/cad-pdf-plugin` now builds on it,
  and the new `@mlightcad/cad-pdf-exporter` uses it to export DXF/DWG to PDF in
  Node without a browser (`exportFileToPdf`, `convertDatabaseToPdf`), mirroring
  `cad-html-core` / `cad-html-exporter`.

  PDF export gains a `colorMode` option: `color` (default, unchanged output) or
  `monochrome` — white paper with black linework and text, and solid/gradient
  fills in grey by luminance so linework on top of them stays readable.
  Wipeouts still mask in white. The option is available in the `cpdf` dialog,
  as a new last `-cpdf` prompt (`Color` / `Monochrome`, default `Color`), in
  `pdf-renderer` (`AcPdfExportOptions.colorMode`) and in the exporter
  (`--color-mode`). The CLI ships `export-pdf-monochrome.scr` and
  `batch-export-pdf.mjs`; existing `-cpdf` scripts should add a `Color` or empty
  line after the text-mode answer.

- feat: renames `@mlightcad/cad-viewer` to `@mlightcad/cad-editor`, adds headless PDF export with monochrome mode plus script savePdf/saveHtml APIs, and ships richer entity snapshots for drawing analysis. Agent settings move to a multi-provider model catalog with collapsible tool-call groups. Canvas typing starts commands with Space to confirm or repeat, and coordinate entry matches AutoCAD syntax. Public HTML/PDF core exports use AcExHtml/AcExPdf prefixes; hatch, wipeout, and PDF-export hangs are fixed

### Patch Changes

- Updated dependencies [6551be6]
- Updated dependencies [f5b6152]
- Updated dependencies [c525fa8]
- Updated dependencies [c525fa8]
- Updated dependencies
  - @mlightcad/three-renderer@2.0.0-preview.0
  - @mlightcad/cad-pdf-core@2.0.0-preview.0
  - @mlightcad/pdf-renderer@2.0.0-preview.0
