---
title: PDF to CAD
---

# PDF to CAD

## Overview

PDF drawings keep only what was printed: curves are Bézier paths, text is often strokes, and dimensions and blocks are loose lines. The **AI** ribbon tab's **PDF** panel turns such a drawing back into editable CAD objects. Clear-cut cases are converted automatically on import; for the rest you pick an example or confirm what was found.

| Button          | Command                    | What it does                                                               |
| --------------- | -------------------------- | -------------------------------------------------------------------------- |
| Import PDF      | `pdfimport` / `-pdfimport` | Imports a PDF page and rebuilds curves, blocks, line weights and linetypes |
| Calibrate Scale | `pdfscale`                 | Rescales the import to real-world size from one known distance             |
| Recover Text    | `pdftext`                  | Turns exploded text strokes back into text                                 |
| Recover Dims    | `pdfdim`                   | Turns exploded dimensions back into dimension objects                      |
| Recover Hatch   | `pdfhatch`                 | Turns the loose strokes of a hatch back into a hatch with its pattern      |

These commands need **Write** mode. Import can only recover information that actually exists in the PDF, so check the text, dimensions, hatches and repeated symbols against the original PDF after conversion.

## Recommended workflow

Work from the whole drawing to individual areas, set styles before creating objects, and recover simple elements before complex ones. Scale affects the real-world sizes of subsequently recovered text, hatches and dimensions. Setting styles first gives the recognition previews and final objects the correct appearance. Recovering blocks last prevents unrecognized text strokes and hatch lines from being mistaken for parts of a symbol.

```mermaid
flowchart LR
  A["1. Import PDF<br/>pdfimport"] --> B["2. Calibrate scale<br/>pdfscale"]
  B --> C["3. Recover simple elements<br/>Text style → pdftext<br/>pdfhatch"]
  C --> D["4. Recover complex elements<br/>Dimension style → pdfdim"]
  D --> E["5. Recover blocks<br/>BSEARCH / BDETECT"]
  E --> F["6. Check and save<br/>DWG / DXF"]
```

1. **Import the PDF**: run `pdfimport`, preferably in **Recover drawing** mode. After import, check the curves, linetypes, pictures, and any hatches and PDF form blocks that were recovered automatically.
2. **Calibrate the scale**: run `pdfscale`, select the objects imported from the page, and set their real-world size from a known distance. Use a relatively long, clearly dimensioned distance to reduce measurement error; do not guess the scale from the drawing title or scale note alone.
3. **Recover simple elements**: recover text first, then pattern hatches. After running `pdftext`, **select or create the text styles first** in the recognition panel. Check the fonts, big fonts, height scale and width factor, correct the text, and apply the result. Then use `pdfhatch` to recover pattern hatches that are still loose short lines. Lines, curves, solid hatches and pictures are normally handled during import and do not need to be recovered again.
4. **Recover complex elements**: run `pdfdim` to recover linear, radial, diameter and angular dimensions. **Select or create the dimension style first** in the recognition panel, check the arrows, dimension lines, text height and measurement scale, then verify the values and apply the result. Although `pdfdim` can recognize some numeric strokes that have not yet been converted, recovering text first usually makes checking and editing more consistent.
5. **Recover blocks**: use Smart Blocks for repeated symbols that are still loose geometry. If you have a complete sample, use **Search and Convert** (`BSEARCH`); if you do not know which symbols repeat, use **Detect and Convert** (`BDETECT`). PDF import normally assigns layers by color, so turn off **Same layer** when searching.
6. **Check and save**: compare the overall appearance and key areas with the original PDF, spot-check known distances, text content, dimension values, hatch boundaries, block references and attributes, then save as DWG or DXF.

## Import (`pdfimport`)

1. Choose the PDF file. The **Import PDF** dialog opens.
2. In **Page to import**, pick the page (multi-page files only). The preview shows the page; the thumbnail button next to it lists every page. **Browse...** picks another file.
3. In **Location**, enter the insertion point X/Y (the origin by default), or tick **Specify insertion point on-screen** to pick it in the drawing after OK. **Scale** is a uniform factor applied on import.
4. In **Import mode**, choose how the page is imported:
   - **Recover drawing** (default): tries to rebuild the original drawing, as described below.
   - **Keep PDF appearance**: keeps the PDF exactly as it looks. Every path becomes a line or a polyline (curves are flattened) and every text run its own text; nothing is merged, de-duplicated or turned into blocks. Use it when recovery changes how a page looks.
5. Click **OK**. The dialog remembers the location, scale and mode for the next `pdfimport`.

`-pdfimport` imports without the dialog: after the file picker it asks for the page (multi-page files only), then the insertion point with **Scale**, **Mode** and (in Recover) **Text** options on the command line. Enter accepts the origin.

In **Recover drawing** mode, the following is rebuilt automatically:

- **Curves**: Bézier circles, arcs and ellipses become circles, arcs and ellipses. Outlines mixing lines and arcs become polylines with arc segments. Arcs that the producer already broke into short lines are refitted. Free-form curves become splines.
- **Blocks**: content drawn several times from the same PDF form becomes one block (`PDF_FORM_n`) with a reference per copy, including rotated and mirrored ones. Symbols drawn inline (not as forms) stay as loose geometry; turn them into blocks afterward with Smart Blocks **Search and Convert** (`BSEARCH`) — turn off **Same layer**, because PDF import assigns layers by color.
- **Styles**: stroke widths become line weights, dashed lines get a `PDF_DASH_*` linetype, and text gets a `PDF_<font>` text style. Fragmented text runs of one line are joined.
- **Exploded text**: SHX / outline stroke text that the glyph dictionary (and optionally the host OCR service registered in `AcApTextRecognitionService`) can read becomes text objects. Choose **Off**, **Local dictionary** or **OCR service** in the import dialog; unread strokes stay for `pdftext`. Recognition always clusters strokes and, for OCR, re-rasterizes each line at a fixed text height — the whole page is never sent as one image.
- **Clean-up**: exact duplicate outlines are dropped.

Filled areas (coloured panels, filled logos and text outlines) import as solid hatches in their fill colour, drawn in the same order as on the page. Integrations can set the `fillHatches` option to `false` to import them as outlines only.

Pattern hatches (ANSI31, brick, cross-hatch, ...) reach a PDF as thousands of short lines. In **Recover drawing** mode they are rebuilt as hatch objects: the lines are matched against the standard `acadiso.pat` patterns, or a user-defined single or crossed pattern, with the scale, angle and origin they were drawn with. The boundary comes from a drawn closed outline, the PDF clip path or the line ends. A hatch is kept only when drawing it reproduces the lines on the page; anything else stays as lines. Integrations can set `recognizeHatches` to `false` to keep every line.

In both modes, text is stretched or squeezed to the width it had in the PDF, because the viewer usually draws it with a different font. Pictures (photos, logos, QR codes) are imported as raster images named `PDF_IMAGE_n.png`; their pixels stay in the open drawing only, because DWG and DXF reference images as separate files. Black-on-transparent pictures such as QR codes are placed on white, as on the PDF page.

## Calibrate scale (`pdfscale`)

PDFs are usually printed at a scale such as 1:50 or 1:100.

1. Select the objects to rescale.
2. Pick the two ends of a known distance, for example a dimensioned edge.
3. Type the real length.

If the selection contains exploded dimensions, the scale their texts imply is filled in for you; press Enter to accept it.

After calibration, measure several other known distances to verify the result. If different locations produce noticeably different scales, the source PDF may have been scaled non-uniformly, distorted by scanning, or assembled from multiple pages. Confirm the reference before continuing instead of applying one scale to the whole page.

## Recover text (`pdftext`)

1. Select the area with the text. Frames and other large lines are ignored.
2. The strokes are grouped into lines. Each line is detected as **SHX** text (open line strokes) or **TrueType** text (closed outlines). Lines made only of character shapes you typed before are read right away.
3. When an AI model with image support is configured (`LLMSETTINGS`), all other lines are sent to it at once, in a few requests. If recognition fails, a message tells you why (for example an invalid API key).
4. The **Recover Text** panel opens in the palette, and the result is previewed in the drawing. You can pan and zoom while it is open.
   - **Set the text styles first**: for SHX text and for TrueType text separately, choose an existing **text style** or create a new one, and check the **font** and **big font** it uses. Replace them if they do not match the original; a warning tells you when a font is missing and what is drawn instead, or when changing the fonts of an existing style also changes the texts already using it. By default SHX text uses a `PDF_SHX` style (`txt` + `gbcbig`), so it keeps the look and size of SHX text.
   - Adjust the **height scale**, and fit the **width factor** to the original width or set it yourself. Confirm the appearance on several representative text lines before applying it broadly, so that all recovered text does not end up with the wrong height or font.
   - The list shows every line with its text and where it came from (learned, OCR, edited or unread). Lines nothing could read come first. Click a line to frame it in the drawing, fix or type its text, and press Enter to go to the next unread line; typing one line also fills other lines that reuse its characters. Clear a line's check box to skip it, or switch a wrongly detected line between SHX and TrueType.
   - Characters that should be one text but came out as separate lines can be merged into one multiline text (MTEXT): select the lines with Ctrl+click or Shift+click and click **Merge into MText**, or click **Merge adjacent** to merge everything that stands next to each other on one baseline. Lines on different baselines become separate lines of the MTEXT, with the original line spacing. **Split** turns a merged text back into its lines.
   - **Hide original strokes** shows the preview alone.
5. Click **Apply** to convert. **Cancel**, or closing the palette, changes nothing.

Every character shape you type is remembered in the browser, so drawings that use the same font benefit too. Text read by the AI model is not remembered. The whole command is one undo step, and converted texts can be edited like any other text.

## Recover hatches (`pdfhatch`)

A PDF keeps a pattern hatch only as many short strokes, already cut to the boundary.

1. Select the hatched area together with the lines around it. A crossing window over the area is enough.
2. Regular strokes are matched against the `acadiso.pat` patterns (ANSI31, ANSI36, AR-B816, ...), then against user-defined single or crossed lines. If nothing fits, the spacing, stagger and dashes are measured and the hatch gets a custom `PDF_HATCH` pattern.
3. The boundary comes from closed outlines in the selection, or from the area the selected lines, arcs and polylines enclose, even where they cross or run past each other. Islands stay holes.
4. The **Recover Hatch** panel opens in the palette, with the hatches previewed in place of their strokes. You can pan and zoom while it is open.
   - The list shows every hatch with its pattern, scale and angle, a match score and how many objects it replaces. Hatches that do not redraw their strokes well are marked. Click a hatch to frame it in the drawing; clear its check box to skip it.
   - Choose another **pattern** (from `acadiso.pat`, or user-defined single or double lines), and its scale and angle are measured from the strokes again. You can also type the **scale** (or **spacing**) and **angle** yourself; **Auto fit** measures them again.
   - **Add area** picks a point inside an area the recognition missed: the best fitting pattern is matched to the strokes in the closed area around that point.
   - **Hide original strokes** (on by default) shows the result without the strokes it replaces.
5. Click **Apply** to convert. **Cancel**, or closing the palette, changes nothing.

A hatch is only found when drawing it again reproduces its strokes, and only objects a hatch redraws completely are erased, also after you change its pattern. Pattern scale and angle are given in drawing units, so a hatch imported at scale 1 has a small scale; run `pdfscale` first to get real values.

## Recover dimensions (`pdfdim`)

1. Select the area with the dimensions. Value text may be TEXT, or still exploded strokes (before `pdftext`): digits and CAD symbols are read with a built-in template matcher — no LLM. If strokes still cannot be read, linear dimensions fall back to the measured length.
2. These are recognized:
   - **Linear**: any angle, arrows inside or outside, architectural ticks, and chained dimensions. A dimension labelled with a symbol instead of a value (`a`, `e mini`) is recovered too: a text label becomes the dimension text, a label still drawn as strokes stays as drawn.
   - **Radius and diameter**: an arrow touching a circle, with an `R…` or `Ø…` text.
   - **Angular**: an arc with an arrow at each end.
3. The **Recover Dimensions** panel opens in the palette, with dimensions previewed in place of their strokes. You can pan and zoom while it is open.
   - **Set the dimension style first**: pick or create a dim style; the preview shows the recovered dimensions with that style's appearance. Check the text height, arrows or architectural ticks, dimension lines, extension lines and measurement scale to avoid having to rework the objects after recovery.
   - Edit each value and clear a check box to skip a dimension. Check the recovered values against the dimension texts in the original PDF instead of relying only on values calculated from geometric lengths.
   - **Hide original strokes** (on by default) shows the result without the strokes it replaces.
4. Click **Apply** to convert. **Cancel**, or closing the palette, changes nothing.

The dimensions use a `PDF_DIM` style (or a name you create) whose paper sizes match the PDF; entity overrides keep those sizes even if another style's DIMSCALE is large. Its linear scale factor equals the drawing scale read from the texts, so a 1:100 drawing still shows its real values. Texts that differ from the measurement, or carry extra symbols, are kept as written.

::: tip
Run `pdfscale` first if you want the geometry at real size. `pdfdim` then finds a scale of 1:1.
:::

## Recover blocks (`BSEARCH` / `BDETECT`)

A PDF does not retain the original CAD block definitions. During import, only content drawn repeatedly from the same PDF form can be recovered automatically as a `PDF_FORM_n` block. Doors, windows, columns, axis bubbles, equipment symbols and similar content drawn directly on the page remain loose geometry and need Smart Blocks for further recovery.

1. Recover the text and hatches inside the symbol first, then select all of its component geometry as the sample. Do not select only the outline, or you may leave out labels, details or hatches.
2. If you have a sample, use **Search and Convert** (`BSEARCH`) to find every matching copy. If you do not know which symbols repeat, use **Detect and Convert** (`BDETECT`) to scan the whole drawing.
3. PDF import normally assigns layers by color, so one symbol can span several layers; turn off **Same layer**. Turn on **Scale** when copies have different sizes, and keep **Text variation** enabled for differing room numbers, axis numbers and similar text so that they become block attributes.
4. Check the instances in the preview, exclude symbols that look similar but are not actually the same, and then convert them. Afterwards, check the block name, insertion point, rotation, mirroring and attribute values.

See [Smart Blocks](smart-blocks) for details about search options, detection thresholds and batch conversion. Smart Blocks runs entirely in the browser and does not need an LLM or a cloud recognition service.

## Check and save

- Compare the overall appearance with the original PDF, paying particular attention to dense text, complex dimensions, hatch boundaries and repeated symbols.
- Measure several known distances again to confirm a consistent scale. Spot-check dimension values to make sure a measured value has not been mistaken for the original dimension text.
- Check the fonts, heights, width factors and measurement scales of the text and dimension styles, and adjust them consistently if needed.
- Check block reference positions, rotations, mirroring and attributes, and make sure similar but different symbols have not been merged incorrectly.
- Save as DWG or DXF. If the drawing contains imported raster images, keep the corresponding image files with it as required for external image references.
