# @mlightcad/cad-paddleocr-plugin

## 1.8.2

### Patch Changes

- feat: adds AutoCAD-style ViewCube 3D navigation with compass overlay, UCS Z-axis when tilted, and smoother orbit/UCS interactions. Floating chrome is device-gated (shortcut toolbar on handhelds, ViewCube on desktop), with command-line, ribbon, and visibility commands plus per-viewer shortcut toolbars including the diff viewer. Speeds up ACEX HTML export encoding and adds ja/ko locales for the diff viewer.
- Updated dependencies [ad2e577]
- Updated dependencies
- Updated dependencies [0be046e]
- Updated dependencies [ad2e577]
  - @mlightcad/cad-simple-viewer@1.8.2

## 1.8.1

### Patch Changes

- feat: adds SHADEMODE and VSCURRENT commands and paints hatch HPBACKGROUNDCOLOR in the viewer and in PDF/HTML exports, renders indexed triangle meshes, and splits exported INSERTs by layer so geometry on hidden layers stays hidden. Hatches no longer fill boundary paths AutoCAD treats as open, stale ByBlock MText glyphs follow the canvas foreground color, and UCS icon hit-testing plus zoom/pan are fixed.
- Updated dependencies [14f74e8]
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.8.1

## 1.8.0

### Minor Changes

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

- 39d0a82: feat: makes the Properties palette editable in Write mode, lets plugins register ribbon menus and palettes, and opens BDETECT with an options panel. Agent redraw adds evidence-tracked cad.redraw with pixel comparison plus a clearer busy and context meter. PDF import recognizes dimensions and exploded text via local PaddleOCR, honours image clips and hatch order, and HTML package zips include a drawing thumbnail. Also fixes elevated geometry clipping, block linework precision, and Model_Space placeholders while reading.
- feat: renames the published package to @mlightcad/cad-editor and delivers AutoCAD-style modify tools (TRIM, EXTEND, FILLET, CHAMFER, JOIN, MIRROR, EXPLODE, SCALE, arrays), HATCH parity, UCS/UCSICON, and an editable Properties palette. PDF import gains recover modes with dimension, hatch, block and exploded-text recognition (local PaddleOCR), Smart Blocks BSEARCH/BDETECT, shared LLM settings, and a plugin UI registry. Also opens SVG drawings, adds LEADER/MLEADER, and hardens PDF/HTML export framing and reading-mode display.

### Patch Changes

- 7b6bac6: `pdftext` Auto no longer waits forever on a hung local OCR engine. Model CDN fetches time out, and unread lines still open in the review panel so the command can be used without PaddleOCR models cached.
- Updated dependencies [797e770]
- Updated dependencies [c987f64]
- Updated dependencies [eedfef2]
- Updated dependencies [f8fac23]
- Updated dependencies [9c6be36]
- Updated dependencies [2ee892d]
- Updated dependencies [2632f9e]
- Updated dependencies [03ff81b]
- Updated dependencies [279f460]
- Updated dependencies [228004a]
- Updated dependencies [aa2a7f7]
- Updated dependencies [1477693]
- Updated dependencies [2632f9e]
- Updated dependencies [c3dcfa2]
- Updated dependencies [76a6673]
- Updated dependencies [b340dd6]
- Updated dependencies [ac569e8]
- Updated dependencies [663c251]
- Updated dependencies [e4d1399]
- Updated dependencies [f8fac23]
- Updated dependencies [10af594]
- Updated dependencies [f599e38]
- Updated dependencies [a6b5042]
- Updated dependencies [8a78a3e]
- Updated dependencies [2a75363]
- Updated dependencies [0b7c923]
- Updated dependencies [5926492]
- Updated dependencies [8d904c1]
- Updated dependencies [0acd637]
- Updated dependencies [f6dc17b]
- Updated dependencies [f6dc17b]
- Updated dependencies [301b596]
- Updated dependencies [704af08]
- Updated dependencies [85cfbfc]
- Updated dependencies [8355362]
- Updated dependencies [8355362]
- Updated dependencies [eedfef2]
- Updated dependencies [e27a600]
- Updated dependencies [5519a1e]
- Updated dependencies [b03a34d]
- Updated dependencies [b03a34d]
- Updated dependencies [9a09628]
- Updated dependencies [cafbb8f]
- Updated dependencies [f6dc17b]
- Updated dependencies [f6dc17b]
- Updated dependencies [f6dc17b]
- Updated dependencies [d89b4e3]
- Updated dependencies [f6dc17b]
- Updated dependencies [f6dc17b]
- Updated dependencies [d89b4e3]
- Updated dependencies [4252a9d]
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
- Updated dependencies [eb0f5e8]
- Updated dependencies [b9af87c]
- Updated dependencies [0dd562b]
- Updated dependencies [aad8aed]
- Updated dependencies [47c83c2]
- Updated dependencies [529b935]
- Updated dependencies [c525fa8]
- Updated dependencies [529b935]
- Updated dependencies [510b0dc]
- Updated dependencies [0ff8b62]
- Updated dependencies [e4b1046]
- Updated dependencies [ec6b73d]
- Updated dependencies [3fefca4]
- Updated dependencies [7b6bac6]
- Updated dependencies [242c8db]
- Updated dependencies [1795cc0]
- Updated dependencies [7f15f66]
- Updated dependencies [f80a8c1]
- Updated dependencies [833c202]
- Updated dependencies [84f82ff]
- Updated dependencies [05b2041]
- Updated dependencies [ed40d25]
- Updated dependencies [0dd562b]
- Updated dependencies [29d8375]
- Updated dependencies [ea0c8b5]
- Updated dependencies [d3ca80e]
- Updated dependencies [05ce536]
- Updated dependencies [0d92680]
- Updated dependencies [39d0a82]
- Updated dependencies [8ce90b5]
- Updated dependencies
- Updated dependencies [ee7d5da]
- Updated dependencies [17e4920]
- Updated dependencies [b340dd6]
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
  - @mlightcad/cad-simple-viewer@1.8.0

## 1.8.0-preview.6

### Minor Changes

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

- feat: makes the Properties palette editable in Write mode, lets plugins register ribbon menus and palettes, and opens BDETECT with an options panel. Agent redraw adds evidence-tracked cad.redraw with pixel comparison plus a clearer busy and context meter. PDF import recognizes dimensions and exploded text via local PaddleOCR, honours image clips and hatch order, and HTML package zips include a drawing thumbnail. Also fixes elevated geometry clipping, block linework precision, and Model_Space placeholders while reading.

### Patch Changes

- 7b6bac6: `pdftext` Auto no longer waits forever on a hung local OCR engine. Model CDN fetches time out, and unread lines still open in the review panel so the command can be used without PaddleOCR models cached.
- Updated dependencies [2ee892d]
- Updated dependencies [663c251]
- Updated dependencies [e4d1399]
- Updated dependencies [704af08]
- Updated dependencies [9a09628]
- Updated dependencies [b9af87c]
- Updated dependencies [0dd562b]
- Updated dependencies [0ff8b62]
- Updated dependencies [7b6bac6]
- Updated dependencies [0dd562b]
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.8.0-preview.6
