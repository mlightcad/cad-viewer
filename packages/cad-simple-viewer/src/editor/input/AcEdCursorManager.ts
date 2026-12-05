import {
  ACDB_CURSORSIZE_DEFAULT,
  ACDB_PICKBOX_DEFAULT,
  type AcDbDatabase,
  AcDbSystemVariables,
  AcDbSysVarManager
} from '@mlightcad/data-model'

import {
  ACGI_MODEL_SPACE_BACKGROUND,
  cursorColorForBackground
} from '../global/AcEdUiColor.js'
import { AcEdBaseView } from '../view/index.js'

/**
 * Enumeration of cursor types available in the CAD editor.
 *
 * These cursor types provide visual feedback to users about the current
 * operation mode or expected input type. Each cursor has a specific
 * appearance and is used in different contexts.
 *
 * @example
 * ```typescript
 * // Set crosshair cursor for precise point input
 * editor.setCursor(AcEdCorsorType.Crosshair);
 *
 * // Set grab cursor for pan operations
 * editor.setCursor(AcEdCorsorType.Grab);
 *
 * // Restore default cursor
 * editor.setCursor(AcEdCorsorType.NoSpecialCursor);
 * ```
 */
export enum AcEdCorsorType {
  /** No special cursor - uses browser default */
  NoSpecialCursor = -1,
  /** Crosshair cursor for precise point selection */
  Crosshair = 0,
  /** Rectangle cursor for area selection */
  RectCursor,
  /** Rubber band cursor for dynamic drawing */
  RubberBand,
  /** Non-rotated cursor */
  NotRotated,
  /** Target box cursor for object snapping */
  TargetBox,
  /** Rotated crosshair cursor */
  RotatedCrosshair,
  /** Crosshair that doesn't rotate with view */
  CrosshairNoRotate,
  /** Invisible cursor for hiding cursor */
  Invisible,
  /** Entity selection cursor */
  EntitySelect,
  /** Parallelogram cursor for skewed operations */
  Parallelogram,
  /** Entity select cursor without perspective */
  EntitySelectNoPersp,
  /** Cursor for pick-first or grips operations */
  PkfirstOrGrips,
  /** Dashed crosshair cursor */
  CrosshairDashed,
  /** Grab/hand cursor for panning */
  Grab
}

/**
 * Maps AutoCAD `CURSORSIZE` (1–100, default 5) to the SVG crosshair total
 * length in CSS pixels. Default 5 keeps the historical length of 20.
 */
export function acedCursorTotalLengthFromCursorSize(
  cursorSize: number
): number {
  const size =
    Number.isFinite(cursorSize) && cursorSize > 0
      ? cursorSize
      : ACDB_CURSORSIZE_DEFAULT
  return Math.max(2, Math.round(size * 4))
}

/**
 * Manages cursor appearance and behavior for the CAD editor.
 *
 * This class creates and applies custom cursors to HTML elements,
 * providing visual feedback for different CAD operations. It supports
 * both built-in browser cursors and custom SVG-based cursors.
 *
 * The cursor manager maintains a cache of cursor definitions to avoid
 * recreating them repeatedly, improving performance.
 */
export class AcEdCursorManager {
  /** The view associated with the cursor manager */
  private _view: AcEdBaseView

  /** The current curos type in the associated view */
  private _currentCursor!: AcEdCorsorType

  /** Cache of cursor definitions mapped by cursor type */
  private _cursorMap: Map<AcEdCorsorType, string>
  /** The current background color */
  private _backgroundColor: number = ACGI_MODEL_SPACE_BACKGROUND
  /** Total length of the cursor crosshair (from CURSORSIZE) */
  private _totalLength: number = acedCursorTotalLengthFromCursorSize(
    ACDB_CURSORSIZE_DEFAULT
  )
  /**
   * Edge length of the pickbox square in CSS pixels (`PICKBOX` — AutoCAD
   * object selection target height).
   */
  private _pickboxSize: number = ACDB_PICKBOX_DEFAULT

  /**
   * Creates a new cursor manager instance.
   * Initializes the cursor and creates default cursor definitions.
   * @param view - The view associated with the cursor manager
   */
  constructor(view: AcEdBaseView) {
    this._view = view
    this._cursorMap = new Map()
    this.setCursorColor(cursorColorForBackground(this._backgroundColor))
    this.applyPickbox(ACDB_PICKBOX_DEFAULT)
    AcDbSysVarManager.instance().events.sysVarChanged.addEventListener(args => {
      const name = args.name.toLowerCase()
      if (name === AcDbSystemVariables.PICKBOX.toLowerCase()) {
        this.applyPickbox(args.newVal as number)
      } else if (name === AcDbSystemVariables.CURSORSIZE.toLowerCase()) {
        this._totalLength = acedCursorTotalLengthFromCursorSize(
          args.newVal as number
        )
        this.rebuildCrosshair()
      }
    })
    this.setCursor(AcEdCorsorType.Crosshair)
  }

  /**
   * Syncs pickbox and crosshair size from the current document sysvars.
   * Call after a drawing is opened so the cursor matches registry values.
   */
  syncFromDatabase(database: AcDbDatabase) {
    const manager = AcDbSysVarManager.instance()
    const pickbox = manager.getVar(AcDbSystemVariables.PICKBOX, database) as
      | number
      | undefined
    this.applyPickbox(
      typeof pickbox === 'number' && Number.isFinite(pickbox) && pickbox >= 0
        ? pickbox
        : ACDB_PICKBOX_DEFAULT
    )
    const cursorSize = manager.getVar(
      AcDbSystemVariables.CURSORSIZE,
      database
    ) as number | undefined
    this._totalLength = acedCursorTotalLengthFromCursorSize(
      typeof cursorSize === 'number' ? cursorSize : ACDB_CURSORSIZE_DEFAULT
    )
    this.rebuildCrosshair()
  }

  /**
   * Applies `PICKBOX` as the drawn square edge length and sets the pick hit
   * half-width (`selectionBoxSize` = `PICKBOX / 2`), matching AutoCAD.
   */
  private applyPickbox(size: number) {
    this._pickboxSize =
      typeof size === 'number' && Number.isFinite(size) && size >= 0 ? size : 0
    this._view.selectionBoxSize = this._pickboxSize / 2
    this.rebuildCrosshair()
  }

  /**
   * The current cursor type for the associated view.
   */
  get currentCursor() {
    return this._currentCursor
  }

  /**
   * Sets the current cursor for the associated view.
   *
   * @param cursorType - The type of cursor to set
   */
  setCursor(cursorType: AcEdCorsorType) {
    const element = this._view.canvas
    if (cursorType <= AcEdCorsorType.NoSpecialCursor) {
      element.style.cursor = 'default'
    } else if (cursorType == AcEdCorsorType.Grab) {
      element.style.cursor = 'grab'
    } else {
      const cursor = this._cursorMap.get(cursorType)
      if (cursor) {
        element.style.cursor = cursor
      }
    }
    this._currentCursor = cursorType
  }

  /**
   * Syncs crosshair colour with the canvas background set by the view.
   */
  syncBackgroundColor(backgroundColor: number) {
    this._backgroundColor = backgroundColor
    this.setCursorColor(cursorColorForBackground(backgroundColor))
  }

  /**
   * Sets the cursor color for the crosshair cursor
   *
   * @param color - The color for the cursor
   */
  setCursorColor(color: string) {
    this.rebuildCrosshair(color)
  }

  private rebuildCrosshair(color?: string) {
    const lineColor = color ?? cursorColorForBackground(this._backgroundColor)
    // PICKBOX is the full square edge length (AutoCAD selection-target height).
    const rectSize = this._pickboxSize
    const armLength = Math.max(0, this._totalLength - rectSize)
    const cursor = this.createRectCrossIcon(rectSize, armLength, lineColor)
    this._cursorMap.set(AcEdCorsorType.Crosshair, cursor)
    if (this._currentCursor === AcEdCorsorType.Crosshair) {
      this._view.canvas.style.cursor = cursor
    }
  }

  /**
   * Encodes an SVG string into a CSS cursor URL.
   *
   * This method converts SVG markup into a data URI that can be used
   * as a CSS cursor value, with specified hotspot coordinates.
   *
   * @param svgString - The SVG markup as a string
   * @param xOffset - X coordinate of the cursor hotspot
   * @param yOffset - Y coordinate of the cursor hotspot
   * @returns CSS cursor string in url() format
   *
   * @example
   * ```typescript
   * const svgCursor = '<svg width="20" height="20">...</svg>';
   * const cursorUrl = cursorManager.encodeSvgToCursor(svgCursor, 10, 10);
   * element.style.cursor = cursorUrl;
   * ```
   */
  encodeSvgToCursor(svgString: string, xOffset: number, yOffset: number) {
    return `url('data:image/svg+xml;base64,${btoa(svgString)}') ${xOffset} ${yOffset}, auto`
  }

  /**
   * Create one svg icon with one rectangle plus two cross lines
   * @param rectSize Input the width and height of rectangle
   * @param crossLineLength Input the length of one cross line
   * @param lineColor Input line color
   * @returns Return svg string of the icon
   */
  private createRectCrossIcon(
    rectSize: number,
    lineLength: number,
    lineColor: string = 'white'
  ) {
    const halfSize = rectSize / 2
    const svgSize = rectSize + 2 * lineLength
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="${svgSize}" height="${svgSize}" viewBox="0 0 ${svgSize} ${svgSize}">
        <rect x="${lineLength}" y="${lineLength}" width="${rectSize}" height="${rectSize}" fill="none" stroke="${lineColor}" />
        <line x1="${halfSize + lineLength}" y1="0" x2="${halfSize + lineLength}" y2="${lineLength}" stroke="${lineColor}" />
        <line x1="${rectSize + lineLength}" y1="${halfSize + lineLength}" x2="${rectSize + 2 * lineLength}" y2="${halfSize + lineLength}" stroke="${lineColor}" />
        <line x1="${halfSize + lineLength}" y1="${rectSize + lineLength}" x2="${halfSize + lineLength}" y2="${rectSize + 2 * lineLength}" stroke="${lineColor}" />
        <line x1="0" y1="${halfSize + lineLength}" x2="${lineLength}" y2="${halfSize + lineLength}" stroke="${lineColor}" />
      </svg>
    `
    return this.encodeSvgToCursor(
      svg,
      halfSize + lineLength,
      halfSize + lineLength
    )
  }
}
