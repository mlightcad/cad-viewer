---
'@mlightcad/three-renderer': patch
'@mlightcad/cad-html-exporter': patch
---

Speed up HTML export's geometry batching phase.

Batching no longer clones each leaf geometry before baking its transform: the
positions are transformed while they are copied, into a scratch buffer
(`AcTrBufferGeometryUtil.transformForAppend`), and for corrupt input still
drop non-finite primitives. Buffer regrowth copies only the packed extent,
and headless export opts into a 2x growth factor
(`AcTrBatchedGroup.bufferGrowthFactor`) instead of the memory-minded 1.25x.
