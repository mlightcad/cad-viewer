import { AcApI18n, type AcApLocale } from './AcApI18n.js'
import {
  acapMouseBindingLabels as arMouse,
  acapViewCubeLabels as arCube
} from './ar/main.js'
import {
  acapMouseBindingLabels as csMouse,
  acapViewCubeLabels as csCube
} from './cs/main.js'
import {
  acapMouseBindingLabels as enMouse,
  acapViewCubeLabels as enCube
} from './en/main.js'
import {
  acapMouseBindingLabels as jaMouse,
  acapViewCubeLabels as jaCube
} from './ja/main.js'
import {
  acapMouseBindingLabels as koMouse,
  acapViewCubeLabels as koCube
} from './ko/main.js'
import {
  acapMouseBindingLabels as trMouse,
  acapViewCubeLabels as trCube
} from './tr/main.js'
import {
  acapMouseBindingLabels as zhMouse,
  acapViewCubeLabels as zhCube
} from './zh/main.js'

const messages = {
  en: { viewCube: enCube, mouseBindings: enMouse },
  zh: { viewCube: zhCube, mouseBindings: zhMouse },
  ja: { viewCube: jaCube, mouseBindings: jaMouse },
  ko: { viewCube: koCube, mouseBindings: koMouse },
  tr: { viewCube: trCube, mouseBindings: trMouse },
  cs: { viewCube: csCube, mouseBindings: csMouse },
  ar: { viewCube: arCube, mouseBindings: arMouse }
}

/**
 * Registers the ViewCube and mouse-settings translations and activates the
 * locale in the framework-free i18n registry.
 *
 * @param locale - Locale used by the standalone HTML viewer.
 */
export function acapRegisterHtmlViewerControlsI18n(locale: AcApLocale): void {
  const { viewCube, mouseBindings } = messages[locale]
  AcApI18n.mergeLocaleMessage(locale, {
    main: { viewCube, mouseBindings }
  })
  AcApI18n.setCurrentLocale(locale)
}
