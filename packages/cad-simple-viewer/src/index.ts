export * from './app/index.js'
export * from './util/index.js'
export * from './service/index.js'
export * from './command/index.js'
// Not re-exported from command/modify barrel: DocManager imports that barrel
// while initializing, and a CJS cycle would leave the class undefined.
export { AcApTxt2MtxtCmd } from './command/modify/AcApTxt2MtxtCmd.js'
export * from './editor/index.js'
export * from './find/index.js'
export * from './i18n/index.js'
export * from './plugin/index.js'
export * from './smartBlock/index.js'
export * from './view/index.js'
export { AcApViewCubeCompassController } from './view/AcApViewCubeCompassController.js'
export type {
  AcApViewCubeCompassHost,
  AcApViewCubeSetOrientationOptions
} from './view/AcApViewCubeCompassController.js'
export type { AcApViewCubeCardinal } from './view/AcApViewCubeCompassMath.js'
export { AcApViewCubeCompassOverlay } from './view/AcApViewCubeCompassOverlay.js'
export type { AcApViewCubeCompassHitKind } from './view/AcApViewCubeCompassOverlay.js'
export type {
  AcApViewCubeFace,
  AcApViewCubeOrientation,
  AcApViewCubePart,
  AcApViewCubePartKind,
  AcApViewCubeVec3
} from './view/AcApViewCubeOrientation.js'
export * from './ui/index.js'
// Public view APIs (e.g. `AcTrLayout.spatialIndexStats`) return these types;
// without a root export, inferred declarations in dependents reference
// `lib/spatialIndex`, which the package `exports` map does not expose.
export type {
  AcTrSpatialIndexBBox,
  AcTrSpatialIndexKind,
  AcTrSpatialIndexStats,
  AcTrSpatialSearchOptions,
  AcTrSpatialSelectionMode
} from './spatialIndex/AcTrSpatialIndex.js'
export {
  MTextColor,
  MTextParagraphAlignment,
  MTextParagraphAlignment as AcGiTextParagraphAlignment
} from '@mlightcad/mtext-parser'
export { type MTextToolbarColorPickerFactory } from '@mlightcad/mtext-input-box'
