---
'@mlightcad/pdf-renderer': patch
'@mlightcad/cad-pdf-core': patch
'@mlightcad/cad-pdf-exporter': patch
'@mlightcad/cad-pdf-plugin': patch
'@mlightcad/three-renderer': patch
'@mlightcad/cad-simple-viewer': patch
'@mlightcad/cad-html-core': patch
'@mlightcad/cad-svg-plugin': patch
---

Fix PDF paper-space framing that collapsed onto a title-block stamp: size-weight extent clustering, skip zero-size TEXT points, keep INSERT parent boxes, and treat paper defaults panned within the viewport rectangle as non-model viewports.
