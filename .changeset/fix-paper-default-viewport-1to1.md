---
'@mlightcad/three-renderer': patch
'@mlightcad/pdf-renderer': patch
'@mlightcad/cad-simple-viewer': patch
'@mlightcad/cad-pdf-plugin': patch
'@mlightcad/cad-pdf-exporter': patch
---

Keep ~1:1 paper-default viewport detection on the tight position window so real model viewports whose viewCenter lands inside the paper box are not skipped (r14-frozen Layout1); only zoomed paper views use the wider title-block pan tolerance.
