---
'@mlightcad/cad-simple-viewer': patch
'@mlightcad/cad-editor': patch
'@mlightcad/cad-editor-demo': patch
---

Fall back to converted drawing extents when Write-mode Auto restores a model `*ACTIVE` view that lies entirely outside the drawing; explicit `Saved` still keeps off-screen views.
