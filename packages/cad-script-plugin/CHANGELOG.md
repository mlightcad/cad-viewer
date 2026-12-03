# @mlightcad/cad-script-plugin

## 1.8.2

### Patch Changes

- feat: adds AutoCAD-style ViewCube 3D navigation with compass overlay, UCS Z-axis when tilted, and smoother orbit/UCS interactions. Floating chrome is device-gated (shortcut toolbar on handhelds, ViewCube on desktop), with command-line, ribbon, and visibility commands plus per-viewer shortcut toolbars including the diff viewer. Speeds up ACEX HTML export encoding and adds ja/ko locales for the diff viewer.
- Updated dependencies [ad2e577]
- Updated dependencies
- Updated dependencies [0be046e]
- Updated dependencies [ad2e577]
  - @mlightcad/cad-simple-viewer@1.8.2
  - @mlightcad/cad-agent-core@1.8.2
  - @mlightcad/cad-script-core@1.8.2

## 1.8.1

### Patch Changes

- feat: adds SHADEMODE and VSCURRENT commands and paints hatch HPBACKGROUNDCOLOR in the viewer and in PDF/HTML exports, renders indexed triangle meshes, and splits exported INSERTs by layer so geometry on hidden layers stays hidden. Hatches no longer fill boundary paths AutoCAD treats as open, stale ByBlock MText glyphs follow the canvas foreground color, and UCS icon hit-testing plus zoom/pan are fixed.
- Updated dependencies [14f74e8]
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.8.1
  - @mlightcad/cad-agent-core@1.8.1
  - @mlightcad/cad-script-core@1.8.1

## 1.8.0

### Minor Changes

- f599e38: Add an `exportEmptyLayouts` option (default `false`) to HTML and PDF export. Empty paper-space layouts that only contain AutoCAD's default `*Paper_Space` viewport are skipped unless the option is enabled; model space is always kept. Dialogs, `-chtml`/`-cpdf`, script `cad.file.saveHtml`/`savePdf`, and the CLI exporters expose the toggle.
- 0dd562b: feat(ui): let plugins register ribbon, export menus, and palette tabs

  Plugin chrome (ribbon groups, File → Export rows, simple-UI toolbar buttons, and palette tabs) is declared by each plugin's `/register` module through `AcApUiRegistry`. The Vue editor and simple UI draw whatever is registered, so a package that is not installed contributes no buttons. `chtml` and `cpdf` open framework-free dialogs owned by the HTML and PDF plugins. `store.features` and the Vue export dialogs are removed. Headless hosts pass `dialog: false` so those commands stay prompts. See the upgrade guide.

- 05ce536: feat: completes PDF import with pdftext OCR, pdfhatch and pdfdim recovery plus review palettes, and adds Smart Blocks Search and Detect. New SCALE, LEADER/MLEADER, UCS, named-view and clipboard commands land alongside a shared LLM settings plugin, an SVG Open converter, the AI ribbon tab, and the simple UI folded into cad-simple-viewer.
- 0d92680: fix: makes published type declarations resolve under moduleResolution nodenext by emitting explicit .js import specifiers, keeps middle-button panning working while the PAN command is active, and upgrades realdwg-web to 1.15.30 to pick up the latest data-model and DWG conversion fixes.
- 39d0a82: feat: makes the Properties palette editable in Write mode, lets plugins register ribbon menus and palettes, and opens BDETECT with an options panel. Agent redraw adds evidence-tracked cad.redraw with pixel comparison plus a clearer busy and context meter. PDF import recognizes dimensions and exploded text via local PaddleOCR, honours image clips and hatch order, and HTML package zips include a drawing thumbnail. Also fixes elevated geometry clipping, block linework precision, and Model_Space placeholders while reading.
- 8ce90b5: feat: renames `@mlightcad/cad-viewer` to `@mlightcad/cad-editor`, adds headless PDF export with monochrome mode plus script savePdf/saveHtml APIs, and ships richer entity snapshots for drawing analysis. Agent settings move to a multi-provider model catalog with collapsible tool-call groups. Canvas typing starts commands with Space to confirm or repeat, and coordinate entry matches AutoCAD syntax. Public HTML/PDF core exports use AcExHtml/AcExPdf prefixes; hatch, wipeout, and PDF-export hangs are fixed
- feat: renames the published package to @mlightcad/cad-editor and delivers AutoCAD-style modify tools (TRIM, EXTEND, FILLET, CHAMFER, JOIN, MIRROR, EXPLODE, SCALE, arrays), HATCH parity, UCS/UCSICON, and an editable Properties palette. PDF import gains recover modes with dimension, hatch, block and exploded-text recognition (local PaddleOCR), Smart Blocks BSEARCH/BDETECT, shared LLM settings, and a plugin UI registry. Also opens SVG drawings, adds LEADER/MLEADER, and hardens PDF/HTML export framing and reading-mode display.

### Patch Changes

- 8279755: feat(agent): evidence-tracked image redraw with `cad.redraw`

  Port the image-to-CAD redraw workflow into the script runtime. Scripts build a
  semantic spec (profile, units, per-view calibration, evidence levels,
  constraints, entities, checks); `cad.redraw.validate` checks it,
  `cad.redraw.draw` draws it in one undo group on standard layers (OBJECT,
  HIDDEN, CENTER, DIM, TEXT, TABLE, BORDER, CONSTRUCTION, ASSUMPTION) with real
  dimensions, leaders, text, and line-drawn tables, and `cad.redraw.inspect`
  compares readable dimension values with the drawn geometry. Results carry a
  `pass` / `pass_with_warnings` / `needs_review` / `blocked` / `fail` status.
  Image pixel coordinates can be mapped through dimension-anchor, similarity,
  affine, or homography calibrations. Drawing sets `INSUNITS` from the spec
  units, uses a CJK-capable `REDRAW_TEXT` style for text and dimension text, and
  falls back to lines + text (or a leader) when a dimension cannot be created.

  Also add `tx.drawLeader` (LEADER with an associated MTEXT annotation),
  `rotationDeg` / `width` on `tx.drawText`, and fix two drawing bugs: `drawText`
  set an MTEXT height property that does not exist (text drew with height 0), and
  `drawArc` passed degrees where radians are expected. The agent prompt gains an
  IMAGE REDRAW section and a "Redraw image as editable CAD" suggested task, and
  the MCP `execute_cad_script` description includes the spec reference.

- 9667011: fix(agent): avoid script_timeout on large drawing queries

  Add per-block `entityCount` / `typeCounts` on `cad.blocks`, plus
  `cad.entities.count` / `inBlock(id, pred?)`. `where`/`count`/`inBox` scan
  layout spaces only (not block defs). Cap snapshot queries (`too_many_matches`),
  raise script budget to 5s and per-turn steps to 50/80, and steer agents off
  full-DB `extents` scans (use `inBox`; type is `BlockReference`).

- 228004a: Add layer preview mode to `cad.view.capturePreview`.
  - `cad.view.capturePreview({ layers: ['A', 'B'] })` renders only model-space geometry on those layers (INSERTs contribute just their fragments on those layers) and frames the PNG to the combined extents of the layers, so the image has no large empty margins. Names are case-insensitive; unknown names throw; `layers` cannot be combined with `selection`.
  - `CaptureDrawingPreviewFailure` adds `'no-layers'`; `normalizeCadCapturePreviewOptions` returns `NormalizedCadCapturePreviewOptions`.
  - New `AcApEntityPreviewConvertor.captureLayers`, `AcTrLayout.findLayers` / `computeLayerPreviewBoundsBox` / `createLayerPreviewRoot`, `AcTrLayer.getEntityIds` / `computeContentBoundingBox`, and `AcTrBatchedGroup.getEntityIds`.

- c3dcfa2: Complete the UI translations for every supported language. Japanese and Korean were mostly English (ribbon, menus, dialogs, properties, command prompts, plugins, and the exported HTML viewer); Turkish, Czech and Arabic were missing the dimension/multileader style dialogs, view and UCS managers, and many command prompts. All of these now show in the selected language instead of falling back to English.
- 0617037: feat(redraw): pixel-level comparison with the reference image

  Add `cad.redraw.compare(spec, options?)`. It renders the drawing over the
  reference image's CAD footprint, registers it into the image frame through the
  spec calibration (similarity, affine, or homography), thins both to 1-pixel
  centerlines, and measures them with distance transforms. The tool result's
  `redrawCompare` reports a verdict (`aligned` / `offset` / `incomplete` /
  `cluttered` / `mismatch`), coverage, precision, F1, mean and p95 distances in
  pixels and CAD units, a suggested move for systematic offsets, and hotspot
  regions, with an overlay and a difference image attached for the model.

  The pure algorithms (`acexExtractInk`, `acexThinInk`, `acexDistanceTransform`,
  `acexCompareInk`, overlay / difference rendering) live in
  `@mlightcad/cad-script-core`; viewer sessions supply decoding, WebGL rendering,
  and PNG encoding through the new `CadSession.redrawRaster` host
  (`createViewerRedrawRasterHost`). The CAD agent registers the conversation's
  attached images as references and iterates draw → inspect → compare.

- 29d8375: feat: adds a lightweight `@mlightcad/cad-simple-viewer/file-open-panel` landing entry so demos can pick a drawing before loading the full viewer, and fuzzy layer-name search in the simple UI layer panel. PDF and HTML export now respect Off, Frozen, and no-plot layers; HTML keeps OLE/IMAGE layer toggles working after geometry release and skips baking selection overlays into the offline scene
- ea0c8b5: fix: keeps MTEXT background masks under their glyphs after INSERT compact by preserving original child order in the group compactor, and loads OrbitControls via an explicit .js import so ESM resolution does not break. Also upgrades mtext-renderer to 0.13.8 and mtext-input-box to 0.3.8
- d3ca80e: feat: adds drawDim\* script APIs for real dimensions, suggested-task prompts and a context-usage ring in the agent palette, and narrower entity queries so large drawings avoid script_timeout. Also frames the first Model visit from converted geometry when opening into a paper layout so ZOOM Original does not land on a blank view
- b8fbeac: feat(agent): queue follow-ups, edit/resend messages, and relative timestamps

  Add Cursor-style follow-up queueing while the agent is busy, inline edit/resend
  for prior user turns, message copy, and relative timestamps. Also document
  common `tx.draw*` argument names and allow object property keys named like
  banned globals (`{ window: n }`) while still blocking free identifiers.

- 75c44d2: Show `cad.view.capturePreview` images in the script console result panel, with download and clipboard-copy actions beside each preview.
- Updated dependencies [797e770]
- Updated dependencies [c987f64]
- Updated dependencies [8279755]
- Updated dependencies [9667011]
- Updated dependencies [eedfef2]
- Updated dependencies [f8fac23]
- Updated dependencies [9c6be36]
- Updated dependencies [2ee892d]
- Updated dependencies [2632f9e]
- Updated dependencies [03ff81b]
- Updated dependencies [279f460]
- Updated dependencies [228004a]
- Updated dependencies [75c44d2]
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
- Updated dependencies [17e4920]
- Updated dependencies [b340dd6]
- Updated dependencies [b8fbeac]
- Updated dependencies [ab2447c]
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
  - @mlightcad/cad-script-core@1.8.0
  - @mlightcad/cad-agent-core@1.8.0

## 1.8.0-preview.6

### Minor Changes

- 0dd562b: feat(ui): let plugins register ribbon, export menus, and palette tabs

  Plugin chrome (ribbon groups, File → Export rows, simple-UI toolbar buttons, and palette tabs) is declared by each plugin's `/register` module through `AcApUiRegistry`. The Vue editor and simple UI draw whatever is registered, so a package that is not installed contributes no buttons. `chtml` and `cpdf` open framework-free dialogs owned by the HTML and PDF plugins. `store.features` and the Vue export dialogs are removed. Headless hosts pass `dialog: false` so those commands stay prompts. See the upgrade guide.

- feat: makes the Properties palette editable in Write mode, lets plugins register ribbon menus and palettes, and opens BDETECT with an options panel. Agent redraw adds evidence-tracked cad.redraw with pixel comparison plus a clearer busy and context meter. PDF import recognizes dimensions and exploded text via local PaddleOCR, honours image clips and hatch order, and HTML package zips include a drawing thumbnail. Also fixes elevated geometry clipping, block linework precision, and Model_Space placeholders while reading.

### Patch Changes

- 8279755: feat(agent): evidence-tracked image redraw with `cad.redraw`

  Port the image-to-CAD redraw workflow into the script runtime. Scripts build a
  semantic spec (profile, units, per-view calibration, evidence levels,
  constraints, entities, checks); `cad.redraw.validate` checks it,
  `cad.redraw.draw` draws it in one undo group on standard layers (OBJECT,
  HIDDEN, CENTER, DIM, TEXT, TABLE, BORDER, CONSTRUCTION, ASSUMPTION) with real
  dimensions, leaders, text, and line-drawn tables, and `cad.redraw.inspect`
  compares readable dimension values with the drawn geometry. Results carry a
  `pass` / `pass_with_warnings` / `needs_review` / `blocked` / `fail` status.
  Image pixel coordinates can be mapped through dimension-anchor, similarity,
  affine, or homography calibrations. Drawing sets `INSUNITS` from the spec
  units, uses a CJK-capable `REDRAW_TEXT` style for text and dimension text, and
  falls back to lines + text (or a leader) when a dimension cannot be created.

  Also add `tx.drawLeader` (LEADER with an associated MTEXT annotation),
  `rotationDeg` / `width` on `tx.drawText`, and fix two drawing bugs: `drawText`
  set an MTEXT height property that does not exist (text drew with height 0), and
  `drawArc` passed degrees where radians are expected. The agent prompt gains an
  IMAGE REDRAW section and a "Redraw image as editable CAD" suggested task, and
  the MCP `execute_cad_script` description includes the spec reference.

- 0617037: feat(redraw): pixel-level comparison with the reference image

  Add `cad.redraw.compare(spec, options?)`. It renders the drawing over the
  reference image's CAD footprint, registers it into the image frame through the
  spec calibration (similarity, affine, or homography), thins both to 1-pixel
  centerlines, and measures them with distance transforms. The tool result's
  `redrawCompare` reports a verdict (`aligned` / `offset` / `incomplete` /
  `cluttered` / `mismatch`), coverage, precision, F1, mean and p95 distances in
  pixels and CAD units, a suggested move for systematic offsets, and hotspot
  regions, with an overlay and a difference image attached for the model.

  The pure algorithms (`acexExtractInk`, `acexThinInk`, `acexDistanceTransform`,
  `acexCompareInk`, overlay / difference rendering) live in
  `@mlightcad/cad-script-core`; viewer sessions supply decoding, WebGL rendering,
  and PNG encoding through the new `CadSession.redrawRaster` host
  (`createViewerRedrawRasterHost`). The CAD agent registers the conversation's
  attached images as references and iterates draw → inspect → compare.

- Updated dependencies [8279755]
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
- Updated dependencies [0617037]
- Updated dependencies
  - @mlightcad/cad-script-core@1.8.0-preview.6
  - @mlightcad/cad-agent-core@1.8.0-preview.6
  - @mlightcad/cad-simple-viewer@1.8.0-preview.6

## 1.8.0-preview.5

### Minor Changes

- fix: makes published type declarations resolve under moduleResolution nodenext by emitting explicit .js import specifiers, keeps middle-button panning working while the PAN command is active, and upgrades realdwg-web to 1.15.30 to pick up the latest data-model and DWG conversion fixes.

### Patch Changes

- Updated dependencies [ac569e8]
- Updated dependencies [aad8aed]
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.8.0-preview.5
  - @mlightcad/cad-agent-core@1.8.0-preview.5
  - @mlightcad/cad-script-core@1.8.0-preview.5

## 1.8.0-preview.4

### Minor Changes

- f599e38: Add an `exportEmptyLayouts` option (default `false`) to HTML and PDF export. Empty paper-space layouts that only contain AutoCAD's default `*Paper_Space` viewport are skipped unless the option is enabled; model space is always kept. Dialogs, `-chtml`/`-cpdf`, script `cad.file.saveHtml`/`savePdf`, and the CLI exporters expose the toggle.
- feat: completes PDF import with pdftext OCR, pdfhatch and pdfdim recovery plus review palettes, and adds Smart Blocks Search and Detect. New SCALE, LEADER/MLEADER, UCS, named-view and clipboard commands land alongside a shared LLM settings plugin, an SVG Open converter, the AI ribbon tab, and the simple UI folded into cad-simple-viewer.

### Patch Changes

- 228004a: Add layer preview mode to `cad.view.capturePreview`.
  - `cad.view.capturePreview({ layers: ['A', 'B'] })` renders only model-space geometry on those layers (INSERTs contribute just their fragments on those layers) and frames the PNG to the combined extents of the layers, so the image has no large empty margins. Names are case-insensitive; unknown names throw; `layers` cannot be combined with `selection`.
  - `CaptureDrawingPreviewFailure` adds `'no-layers'`; `normalizeCadCapturePreviewOptions` returns `NormalizedCadCapturePreviewOptions`.
  - New `AcApEntityPreviewConvertor.captureLayers`, `AcTrLayout.findLayers` / `computeLayerPreviewBoundsBox` / `createLayerPreviewRoot`, `AcTrLayer.getEntityIds` / `computeContentBoundingBox`, and `AcTrBatchedGroup.getEntityIds`.

- c3dcfa2: Complete the UI translations for every supported language. Japanese and Korean were mostly English (ribbon, menus, dialogs, properties, command prompts, plugins, and the exported HTML viewer); Turkish, Czech and Arabic were missing the dimension/multileader style dialogs, view and UCS managers, and many command prompts. All of these now show in the selected language instead of falling back to English.
- b8fbeac: feat(agent): queue follow-ups, edit/resend messages, and relative timestamps

  Add Cursor-style follow-up queueing while the agent is busy, inline edit/resend
  for prior user turns, message copy, and relative timestamps. Also document
  common `tx.draw*` argument names and allow object property keys named like
  banned globals (`{ window: n }`) while still blocking free identifiers.

- 75c44d2: Show `cad.view.capturePreview` images in the script console result panel, with download and clipboard-copy actions beside each preview.
- Updated dependencies [c987f64]
- Updated dependencies [9c6be36]
- Updated dependencies [2632f9e]
- Updated dependencies [03ff81b]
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
- Updated dependencies [eb0f5e8]
- Updated dependencies [47c83c2]
- Updated dependencies [529b935]
- Updated dependencies [529b935]
- Updated dependencies [510b0dc]
- Updated dependencies [e4b1046]
- Updated dependencies [ec6b73d]
- Updated dependencies [3fefca4]
- Updated dependencies [242c8db]
- Updated dependencies [1795cc0]
- Updated dependencies [7f15f66]
- Updated dependencies [f80a8c1]
- Updated dependencies [833c202]
- Updated dependencies [84f82ff]
- Updated dependencies [05b2041]
- Updated dependencies [ed40d25]
- Updated dependencies
- Updated dependencies [ee7d5da]
- Updated dependencies [17e4920]
- Updated dependencies [b340dd6]
- Updated dependencies [b8fbeac]
- Updated dependencies [68d4365]
- Updated dependencies [f6048ff]
- Updated dependencies [6d80103]
- Updated dependencies [ac1f322]
- Updated dependencies [69825da]
  - @mlightcad/cad-simple-viewer@1.8.0-preview.4
  - @mlightcad/cad-script-core@1.8.0-preview.4
  - @mlightcad/cad-agent-core@1.8.0-preview.4

## 1.8.0-preview.3

### Patch Changes

- 9667011: fix(agent): avoid script_timeout on large drawing queries

  Add per-block `entityCount` / `typeCounts` on `cad.blocks`, plus
  `cad.entities.count` / `inBlock(id, pred?)`. `where`/`count`/`inBox` scan
  layout spaces only (not block defs). Cap snapshot queries (`too_many_matches`),
  raise script budget to 5s and per-turn steps to 50/80, and steer agents off
  full-DB `extents` scans (use `inBox`; type is `BlockReference`).

- feat: adds drawDim\* script APIs for real dimensions, suggested-task prompts and a context-usage ring in the agent palette, and narrower entity queries so large drawings avoid script_timeout. Also frames the first Model visit from converted geometry when opening into a paper layout so ZOOM Original does not land on a blank view
- Updated dependencies [9667011]
- Updated dependencies [5926492]
- Updated dependencies
- Updated dependencies [ab2447c]
  - @mlightcad/cad-script-core@1.8.0-preview.3
  - @mlightcad/cad-simple-viewer@1.8.0-preview.3
  - @mlightcad/cad-agent-core@1.8.0-preview.3

## 1.8.0-preview.2

### Patch Changes

- fix: keeps MTEXT background masks under their glyphs after INSERT compact by preserving original child order in the group compactor, and loads OrbitControls via an explicit .js import so ESM resolution does not break. Also upgrades mtext-renderer to 0.13.8 and mtext-input-box to 0.3.8
- Updated dependencies
  - @mlightcad/cad-agent-core@1.8.0-preview.2
  - @mlightcad/cad-script-core@1.8.0-preview.2
  - @mlightcad/cad-simple-viewer@1.8.0-preview.2

## 1.8.0-preview.1

### Patch Changes

- feat: adds a lightweight `@mlightcad/cad-simple-viewer/file-open-panel` landing entry so demos can pick a drawing before loading the full viewer, and fuzzy layer-name search in the simple UI layer panel. PDF and HTML export now respect Off, Frozen, and no-plot layers; HTML keeps OLE/IMAGE layer toggles working after geometry release and skips baking selection overlays into the offline scene
- Updated dependencies [a6b5042]
- Updated dependencies
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.8.0-preview.1
  - @mlightcad/cad-agent-core@1.8.0-preview.1
  - @mlightcad/cad-script-core@1.8.0-preview.1

## 1.8.0-preview.0

### Minor Changes

- feat: renames `@mlightcad/cad-viewer` to `@mlightcad/cad-editor`, adds headless PDF export with monochrome mode plus script savePdf/saveHtml APIs, and ships richer entity snapshots for drawing analysis. Agent settings move to a multi-provider model catalog with collapsible tool-call groups. Canvas typing starts commands with Space to confirm or repeat, and coordinate entry matches AutoCAD syntax. Public HTML/PDF core exports use AcExHtml/AcExPdf prefixes; hatch, wipeout, and PDF-export hangs are fixed

## 1.7.8

### Patch Changes

- feat: adds dimension drawing commands with an annotation scale selector, rebuilds the Dimension Style Manager with AutoCAD-style tabs, and moves the ribbon dimension tools into the Annotation dropdown. Adds a script-first MCP server with headed/idle session control and `cad.file.saveDxf`, and splits the script runtime into `@mlightcad/cad-script-core`. Fixes repeated redo and redone-entity rendering, box selection through paper-space viewports, offline HTML layout framing, coordinate-bubble drift, embedded raster images, ACI-7 block colours on layer 0, and large-coordinate glyph precision.
- Updated dependencies [d2f9e04]
- Updated dependencies
- Updated dependencies [d2f9e04]
  - @mlightcad/cad-script-core@1.7.8
  - @mlightcad/cad-agent-core@1.7.8
  - @mlightcad/cad-simple-viewer@1.7.8

## 1.7.8-preview.6

### Patch Changes

- fix: box selection in paper-space viewports now reaches model entities, offline HTML exports frame every layout with its own export-time extents, and the coordinate bubble stays anchored to its point while zooming. Explicit ACI-7 block colours on layer 0 keep their colour instead of inheriting the INSERT layer, and the layer-material cache no longer leaks ByLayer provenance between entities.
- Updated dependencies [42351f3]
- Updated dependencies [57c330c]
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.7.8-preview.6
  - @mlightcad/cad-agent-core@1.7.8-preview.6

## 1.7.8-preview.5

### Patch Changes

- 1020d4d: fix: leader entities now expose their properties in the properties palette with localized labels, and TrueType text glyphs are parented to the layout that owns them, so model-space text no longer disappears inside paper-space viewports or headless HTML exports. Dependencies move to data-model 1.15.19 and libredwg-converter 3.15.19.
- Updated dependencies [1020d4d]
  - @mlightcad/cad-agent-core@1.7.8-preview.5
  - @mlightcad/cad-simple-viewer@1.7.8-preview.5

## 1.7.8-preview.4

### Patch Changes

- fix: headless HTML export now embeds raster and OLE images. Node has no canvas, so IMAGE and OLE textures were omitted from offline HTML. The exporter decodes PNG, JPEG, and BMP and writes those pixels back into the snapshot as PNG, so pictures in paper drawings survive a headless export.
- Updated dependencies
  - @mlightcad/cad-agent-core@1.7.8-preview.4
  - @mlightcad/cad-simple-viewer@1.7.8-preview.4

## 1.7.8-preview.3

### Patch Changes

- fix: HTML export now includes instanced block geometry from a hidden model layout, so paper viewports keep walls, fills, and borders. ACI color 7 is remapped onto the selected canvas background, and gradient hatch endpoints flip when the offline viewer changes that background. This preview also upgrades realdwg-web to 1.15.18.
- Updated dependencies
  - @mlightcad/cad-agent-core@1.7.8-preview.3
  - @mlightcad/cad-simple-viewer@1.7.8-preview.3

## 1.7.8-preview.2

### Patch Changes

- feat: adds dimension drawing commands and annotation scale UI, rebuilds the Dimension Style Manager tabs to follow AutoCAD layouts for lines, symbols, text, fit, units, and tolerances, and moves the ribbon dimension commands into the Annotation panel dropdown. Undo/redo is fixed so repeated redo steps work and redone entities reappear, and the proprietary parser document now describes pricing as a one-time payment with an annual license fee.
- Updated dependencies [8a2d140]
- Updated dependencies [07ef40e]
- Updated dependencies [07ef40e]
- Updated dependencies
  - @mlightcad/cad-simple-viewer@1.7.8-preview.2
  - @mlightcad/cad-agent-core@1.7.8-preview.2

## 1.7.8-preview.1

### Patch Changes

- fix: include the Node-safe cad-agent-core script-api Vite bundle in the Nx CI build so npm packages ship dist/cad-agent-core-script-api.js. Without it, @mlightcad/cad-mcp-server failed to resolve @mlightcad/cad-agent-core/script-api after install because the project build only ran the main lib Vite step and skipped vite.script-api.config.ts
- Updated dependencies
  - @mlightcad/cad-agent-core@1.7.8-preview.1
  - @mlightcad/cad-simple-viewer@1.7.8-preview.1

## 1.7.8-preview.0

### Patch Changes

- feat: adds a script-first cad-mcp-server for third-party agents, batches TrueType mesh glyphs with harder MTEXT editing, keeps INSERT block TEXT when PDF glyphs settle late, and updates the demo gallery landing page plus plugin documentation
- Updated dependencies
  - @mlightcad/cad-agent-core@1.7.8-preview.0
  - @mlightcad/cad-simple-viewer@1.7.8-preview.0

## 1.7.7

### Patch Changes

- feat: adds Node HTML export with thumbnails and complex linetype SVG previews, plus a script-first CAD agent with measure APIs, searchable built-in scripts, and a Vue-free script console. Fixes layout framing via openViewMode, locked-layer edits, INSERT highlight/pan stability, agent tool streaming, and MTEXT ribbon hangs in production. Externalizes data-model in the HTML exporter Node build, pins @mlightcad packages to exact releases, and upgrades data-model/libredwg-converter and three.js rendering deps
- Updated dependencies
  - @mlightcad/cad-agent-core@1.7.7
  - @mlightcad/cad-simple-viewer@1.7.7

## 1.7.7-preview.1

### Patch Changes

- fix: stops the MTEXT ribbon from hanging in production builds and externalizes data-model in the HTML exporter Node build so Node consumers resolve correctly. Pins @mlightcad package versions to exact releases for reproducible installs, and adds a development guide for contributors
- Updated dependencies
  - @mlightcad/cad-agent-core@1.7.7-preview.1
  - @mlightcad/cad-simple-viewer@1.7.7-preview.1

## 1.7.7-preview.0

### Patch Changes

- feat: adds Node HTML export with thumbnails and complex linetype SVG previews, plus a script-first CAD agent with measure APIs, searchable built-in scripts, and a Vue-free script console. Fixes layout framing via openViewMode, locked-layer edits, INSERT highlight/pan stability, and agent tool streaming. Also upgrades data-model/libredwg-converter and three.js rendering deps
- Updated dependencies
  - @mlightcad/cad-agent-core@1.7.7-preview.0
  - @mlightcad/cad-simple-viewer@1.7.7-preview.0
