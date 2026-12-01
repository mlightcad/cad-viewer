import { AcApDocManager } from '@mlightcad/cad-simple-viewer'
import {
  type AcDbColorTheme,
  AcDbDatabase,
  AcDbSystemVariables,
  AcDbSysVarManager
} from '@mlightcad/data-model'
import { reactive } from 'vue'

export const COLOR_THEME_SYSVAR_NAME = AcDbSystemVariables.COLORTHEME
export const DYNAMIC_MODE_SYSVAR_NAME = AcDbSystemVariables.DYNMODE
export const LINEWIDTH_DISPLAY_SYSVAR_NAME = AcDbSystemVariables.LWDISPLAY
export const ORTHO_MODE_SYSVAR_NAME = AcDbSystemVariables.ORTHOMODE
export const POLAR_MODE_SYSVAR_NAME = AcDbSystemVariables.POLARMODE
export const POLAR_ANGLE_SYSVAR_NAME = AcDbSystemVariables.POLARANG
export const POLAR_ADD_ANGLE_SYSVAR_NAME = AcDbSystemVariables.POLARADDANG
export const CANNOSCALE_SYSVAR_NAME = AcDbSystemVariables.CANNOSCALE
export const ANNOALLVISIBLE_SYSVAR_NAME = AcDbSystemVariables.ANNOALLVISIBLE
export const LAYOUT_TAB_SYSVAR_NAME = AcDbSystemVariables.LAYOUTTAB
export const STATUS_BAR_SYSVAR_NAME = AcDbSystemVariables.STATUSBAR

export interface SystemVariables {
  pdmode?: number
  pdsize?: number
  colortheme?: AcDbColorTheme
  dynmode?: number
  lwdisplay?: number
  orthomode?: number
  polarmode?: number
  polarang?: number
  polaraddang?: string
  cannoscale?: string
  annoallvisible?: number
  layouttab?: number
  statusbar?: number
}

function getDatabaseSysVarValue(database: AcDbDatabase, name: string): unknown {
  const manager = AcDbSysVarManager.instance()
  const value = manager.getVar(name, database)
  if (value !== undefined) return value

  const bag = database as unknown as Record<string, unknown>
  const lowerName = name.toLowerCase()
  return bag[lowerName] ?? bag[name]
}

export function normalizeColorTheme(value: unknown): AcDbColorTheme {
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase()
    if (normalized === 'dark' || normalized === '0' || normalized === 'false')
      return 'dark'
    if (normalized === 'light' || normalized === '1' || normalized === 'true')
      return 'light'
  }

  if (typeof value === 'number') {
    return value === 0 ? 'dark' : 'light'
  }

  if (typeof value === 'boolean') {
    return value ? 'light' : 'dark'
  }

  return 'dark'
}

export function getColorThemeFromDatabase(
  database: AcDbDatabase
): AcDbColorTheme {
  return normalizeColorTheme(
    getDatabaseSysVarValue(database, COLOR_THEME_SYSVAR_NAME)
  )
}

export function normalizeDynamicInput(value: unknown): number {
  const normalized = Number(value)
  if (Number.isNaN(normalized)) return 3

  return Math.min(3, Math.max(0, Math.trunc(normalized)))
}

export function normalizeLineWidthDisplay(value: unknown): number {
  const normalized = Number(value)
  if (Number.isNaN(normalized)) return 1

  return normalized === 0 ? 0 : 1
}

export function normalizeOrthoMode(value: unknown): number {
  const normalized = Number(value)
  if (Number.isNaN(normalized)) return 0

  return normalized === 0 ? 0 : 1
}

export function normalizeAnnoAllVisible(value: unknown): number {
  if (typeof value === 'boolean') return value ? 1 : 0
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase()
    if (normalized === '0' || normalized === 'false' || normalized === 'off') {
      return 0
    }
    if (normalized === '1' || normalized === 'true' || normalized === 'on') {
      return 1
    }
  }
  const asNumber = Number(value)
  if (Number.isNaN(asNumber)) return 1
  return asNumber === 0 ? 0 : 1
}

export function normalizeLayoutTab(value: unknown): number {
  const normalized = Number(value)
  if (Number.isNaN(normalized)) return 1
  return normalized === 0 ? 0 : 1
}

export function normalizeStatusBar(value: unknown): number {
  const normalized = Number(value)
  if (Number.isNaN(normalized)) return 1
  return normalized === 0 ? 0 : 1
}

export function normalizePolarmode(value: unknown): number {
  const normalized = Number(value)
  if (Number.isNaN(normalized)) return 0

  return Math.trunc(normalized)
}

export function normalizePolarang(value: unknown): number {
  const normalized = Number(value)
  if (Number.isNaN(normalized)) return 90

  return normalized
}

export function normalizePolaraddang(value: unknown): string {
  if (value == null) return ''
  return String(value)
}

export function setColorThemeForDatabase(
  database: AcDbDatabase,
  theme: AcDbColorTheme
) {
  AcDbSysVarManager.instance().setVar(
    COLOR_THEME_SYSVAR_NAME,
    theme === 'dark' ? 0 : 1,
    database
  )
}

export function useSystemVars(editor: AcApDocManager) {
  const reactiveSystemVars = reactive<SystemVariables>({})
  const doc = editor.curDocument

  const reset = (doc: AcDbDatabase) => {
    reactiveSystemVars.pdmode = doc.pdmode
    reactiveSystemVars.pdsize = doc.pdsize
    reactiveSystemVars.colortheme = getColorThemeFromDatabase(doc)
    reactiveSystemVars.dynmode = AcDbSysVarManager.instance().getDefaultValue(
      DYNAMIC_MODE_SYSVAR_NAME
    ) as number
    reactiveSystemVars.lwdisplay = AcDbSysVarManager.instance().getDefaultValue(
      LINEWIDTH_DISPLAY_SYSVAR_NAME
    ) as number
    reactiveSystemVars.orthomode = normalizeOrthoMode(doc.orthomode)
    reactiveSystemVars.polarmode = normalizePolarmode(
      getDatabaseSysVarValue(doc, POLAR_MODE_SYSVAR_NAME)
    )
    reactiveSystemVars.polarang = normalizePolarang(
      getDatabaseSysVarValue(doc, POLAR_ANGLE_SYSVAR_NAME)
    )
    reactiveSystemVars.polaraddang = normalizePolaraddang(
      getDatabaseSysVarValue(doc, POLAR_ADD_ANGLE_SYSVAR_NAME)
    )
    reactiveSystemVars.cannoscale = String(
      getDatabaseSysVarValue(doc, CANNOSCALE_SYSVAR_NAME) ?? doc.cannoscale ?? '1:1'
    )
    reactiveSystemVars.annoallvisible = doc.annoallvisible === false ? 0 : 1
    reactiveSystemVars.layouttab = normalizeLayoutTab(
      getDatabaseSysVarValue(doc, LAYOUT_TAB_SYSVAR_NAME) ??
        AcDbSysVarManager.instance().getDefaultValue(LAYOUT_TAB_SYSVAR_NAME)
    )
    reactiveSystemVars.statusbar = normalizeStatusBar(
      getDatabaseSysVarValue(doc, STATUS_BAR_SYSVAR_NAME) ??
        AcDbSysVarManager.instance().getDefaultValue(STATUS_BAR_SYSVAR_NAME)
    )
  }
  reset(doc.database)

  AcDbSysVarManager.instance().events.sysVarChanged.addEventListener(args => {
    const name = args.name.toLowerCase()
    if (name === COLOR_THEME_SYSVAR_NAME.toLowerCase()) {
      reactiveSystemVars.colortheme = normalizeColorTheme(args.newVal)
      return
    }

    if (name === DYNAMIC_MODE_SYSVAR_NAME.toLowerCase()) {
      reactiveSystemVars.dynmode = normalizeDynamicInput(args.newVal)
      return
    }

    if (name === LINEWIDTH_DISPLAY_SYSVAR_NAME.toLowerCase()) {
      reactiveSystemVars.lwdisplay = normalizeLineWidthDisplay(args.newVal)
      return
    }

    if (name === ORTHO_MODE_SYSVAR_NAME.toLowerCase()) {
      reactiveSystemVars.orthomode = normalizeOrthoMode(args.newVal)
      return
    }

    if (name === POLAR_MODE_SYSVAR_NAME.toLowerCase()) {
      reactiveSystemVars.polarmode = normalizePolarmode(args.newVal)
      return
    }

    if (name === POLAR_ANGLE_SYSVAR_NAME.toLowerCase()) {
      reactiveSystemVars.polarang = normalizePolarang(args.newVal)
      return
    }

    if (name === POLAR_ADD_ANGLE_SYSVAR_NAME.toLowerCase()) {
      reactiveSystemVars.polaraddang = normalizePolaraddang(args.newVal)
      return
    }

    if (name === CANNOSCALE_SYSVAR_NAME.toLowerCase()) {
      reactiveSystemVars.cannoscale = String(args.newVal ?? '1:1')
      return
    }

    if (name === ANNOALLVISIBLE_SYSVAR_NAME.toLowerCase()) {
      reactiveSystemVars.annoallvisible = normalizeAnnoAllVisible(args.newVal)
      return
    }

    if (name === LAYOUT_TAB_SYSVAR_NAME.toLowerCase()) {
      reactiveSystemVars.layouttab = normalizeLayoutTab(args.newVal)
      return
    }

    if (name === STATUS_BAR_SYSVAR_NAME.toLowerCase()) {
      reactiveSystemVars.statusbar = normalizeStatusBar(args.newVal)
      return
    }

    // @ts-expect-error no good way to fix type errors here
    reactiveSystemVars[name] = args.database[name]
  })

  editor.events.documentActivated.addEventListener(args => {
    reset(args.doc.database)
  })

  return reactiveSystemVars
}
