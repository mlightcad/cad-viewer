import type { AcPdfColorMode } from '@mlightcad/pdf-renderer'

/**
 * Model-space page framing for PDF export.
 *
 * - `display` — fit the live viewport (on-screen view). Needs a host view;
 *   headless exporters fall back to `smart`.
 * - `extents` — true union of drawable geometry in the current space
 *   (AutoCAD Extents). Outliers stay in the box.
 * - `smart` — outlier-aware dominant cluster (default). Matches the former
 *   misnamed `extents` behaviour.
 *
 * Paper-space pages ignore this option and use the layout page-setup paper
 * size when present (AutoCAD Plot Area = Layout), otherwise smart extents.
 */
export type AcExPdfModelSpaceFit = 'display' | 'extents' | 'smart'

/**
 * How MTEXT/TEXT are painted in the PDF.
 *
 * - `'text'`: real PDF text through embedded (subset) fonts — selectable,
 *   searchable and small. SHX or non-embeddable fonts fall back to vectors.
 * - `'vector'`: glyphs tessellated into line/fill geometry.
 */
export type AcExPdfTextMode = 'vector' | 'text'

/**
 * Colour treatment of the exported PDF.
 *
 * - `'color'`: keep entity colours (current behaviour).
 * - `'monochrome'`: white paper; linework and text in black, solid fill
 *   areas in grey by luminance.
 */
export type AcExPdfColorMode = AcPdfColorMode

/**
 * User-configurable PDF export options shared by the `cpdf` dialog, the
 * `-cpdf` command, the headless exporter and the API.
 */
export interface AcExPdfExportOptions {
  /**
   * How to frame model-space pages. Defaults to `'smart'`.
   * Paper-space pages use layout page-setup paper size when available.
   */
  modelSpaceFit?: AcExPdfModelSpaceFit
  /**
   * When `true`, every layout (model + paper space) becomes a PDF page.
   * When `false`, only the current space is exported. Defaults to `true`.
   */
  exportLayouts?: boolean
  /**
   * When `true`, empty paper-space layouts (no entities other than the
   * default `*Paper_Space` viewport) are still exported as blank pages.
   * When `false` (default), those layouts are skipped. Model space is
   * always kept when {@link AcExPdfExportOptions.exportLayouts} is `true`.
   */
  exportEmptyLayouts?: boolean
  /** How MTEXT/TEXT are painted. Defaults to `'text'`. */
  textMode?: AcExPdfTextMode
  /**
   * Colour treatment. `'color'` (default) keeps entity colours;
   * `'monochrome'` exports black linework and text (grey fills) on white
   * paper.
   */
  colorMode?: AcExPdfColorMode
}

/** Default PDF export options. */
export const ACEXPDF_DEFAULT_EXPORT_OPTIONS: Readonly<
  Required<AcExPdfExportOptions>
> = Object.freeze({
  modelSpaceFit: 'smart',
  exportLayouts: true,
  exportEmptyLayouts: false,
  textMode: 'text',
  colorMode: 'color'
})

/**
 * Resolves PDF export options with package defaults. Unknown values fall back
 * to the defaults so callers can pass loosely typed input (CLI flags, JSON).
 *
 * @param options - Partial options
 * @returns Fully populated options
 */
export function acexPdfResolveExportOptions(
  options: AcExPdfExportOptions = {}
): Required<AcExPdfExportOptions> {
  const fit = options.modelSpaceFit
  const modelSpaceFit: AcExPdfModelSpaceFit =
    fit === 'display' || fit === 'extents' || fit === 'smart' ? fit : 'smart'
  return {
    modelSpaceFit,
    exportLayouts: options.exportLayouts !== false,
    exportEmptyLayouts: options.exportEmptyLayouts === true,
    textMode: options.textMode === 'vector' ? 'vector' : 'text',
    colorMode: options.colorMode === 'monochrome' ? 'monochrome' : 'color'
  }
}
