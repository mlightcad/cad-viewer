import type { AcGiFontMapping } from '@mlightcad/data-model'

import type { AcPdfTextFontResolver } from './pdf/AcPdfFontManager.js'
import type { AcPdfColorMode } from './renderer/AcPdfStyle.js'
import type { AcPdfGlyphProvider } from './text/AcPdfGlyphProvider.js'

/**
 * Options for {@link exportDatabaseToPdf}.
 *
 * Viewer-specific types such as `AcApContext` are intentionally absent so this
 * package can run without `@mlightcad/cad-simple-viewer`.
 */
export interface AcPdfExportOptions {
  /**
   * Block table record name to export. Defaults to model space.
   */
  blockName?: string
  /**
   * Page size. `'extents'` fits the drawing bounding box (default).
   */
  paper?: 'extents' | { widthMm: number; heightMm: number }
  /** Margin around extents, in millimetres. Defaults to 0 (2% padding is still applied). */
  marginMm?: number
  /**
   * Page background. `'none'` leaves white paper (default). A 24-bit RGB
   * paints a full-page rectangle first.
   */
  background?: 'none' | number
  /** Mirrors LWDISPLAY. Defaults to the database `lwdisplay` flag when omitted. */
  showLineWeight?: boolean
  /** Global linetype scale. Defaults to the database `ltscale`. */
  ltscale?: number
  /** Entity linetype scale. Defaults to the database `celtscale`. */
  celtscale?: number
  /** Font name substitutions passed to the glyph provider. */
  fontMapping?: AcGiFontMapping
  /**
   * When true, frozen/off layers are still walked if the database policy
   * allows it. Defaults to false.
   */
  includeHiddenLayers?: boolean
  /** Wrap exploded text with PDF `/ActualText`. Defaults to true. */
  embedTextActualText?: boolean
  /**
   * Emit `/Entity <<…>> BDC` markers (handle / type / name / layer) around
   * each drawable. Off by default: the markers dominate file size on dense
   * drawings and have tripped Acrobat's content-stream validator when block
   * names contained bytes that broke PDF literals. Enable only when a
   * downstream tool needs the metadata.
   */
  embedEntityMarkedContent?: boolean
  /** Overlay invisible PDF text for search. Defaults to false. */
  embedInvisibleText?: boolean
  /** Embed a CAD JSON sidecar. Defaults to false. */
  embedCadJson?: boolean
  /** PDF document title. */
  title?: string
  /**
   * Optional WCS box used to size and frame the page (model-space Display).
   * When omitted, framing follows {@link fit}.
   */
  fitBox?: {
    min: { x: number; y: number }
    max: { x: number; y: number }
  }
  /**
   * Model-space page framing when {@link fitBox} is absent.
   *
   * - `'smart'` (default): outlier-aware drawable cluster
   * - `'extents'`: true union of visible drawable AABBs (AutoCAD Extents)
   * - `'current'`: live viewport; requires {@link fitBox}
   *
   * Paper-space pages ignore this and use layout page-setup paper size when
   * available (AutoCAD Layout plot), else smart extents.
   */
  fit?: 'smart' | 'extents' | 'current'
  /**
   * When `'all'`, every layout (model + paper space) is exported as its
   * own PDF page. Defaults to the current space only.
   */
  layouts?: 'current' | 'all'
  /**
   * When `true`, empty paper-space layouts are still exported as blank
   * pages. When `false` (default), paper tabs with no content other than
   * the default `*Paper_Space` viewport are skipped. Model space is always
   * kept when {@link AcPdfExportOptions.layouts} is `'all'`.
   */
  exportEmptyLayouts?: boolean
  /**
   * Optional glyph engine for MTEXT / SHAPE. When omitted, text entities
   * produce no visible geometry (ActualText may still be reserved later).
   */
  glyphProvider?: AcPdfGlyphProvider
  /**
   * How MTEXT/TEXT are painted.
   *
   * - `'vector'` (default): glyphs are tessellated into line/fill geometry
   *   through {@link glyphProvider}. Self-contained but heavy — dense text
   *   dominates the PDF size.
   * - `'text'`: laid-out text lines are painted as real PDF text objects
   *   through fonts embedded (subset) via {@link textFontResolver}. Keeps
   *   text selectable/searchable and shrinks the file dramatically; text
   *   whose font cannot be resolved/embedded, or that the font does not
   *   cover, silently falls back to `'vector'`.
   */
  textMode?: 'vector' | 'text'
  /**
   * Resolves embeddable font programs (TTF/OTF/WOFF bytes) by CAD font name
   * for {@link textMode} `'text'`. Return `undefined` for fonts without an
   * embeddable program (SHX shapes).
   */
  textFontResolver?: AcPdfTextFontResolver
  /**
   * Block table record object id to export. Overrides {@link blockName}
   * and the current space when set.
   */
  blockId?: string
  /**
   * Colour treatment of the exported pages.
   *
   * - `'color'` (default): entity colours are kept.
   * - `'monochrome'`: white paper; linework, hatch patterns, points and
   *   text print black, solid/gradient fill areas print grey by luminance
   *   so linework on top of them stays readable. {@link background} is
   *   ignored so the page stays white. Wipeouts keep masking in white and
   *   raster images keep their pixels.
   */
  colorMode?: AcPdfColorMode
}
