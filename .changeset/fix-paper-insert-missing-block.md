---
'@mlightcad/cad-simple-viewer': patch
---

Do not commit paper-space INSERTs when their block definition is still missing, so an empty null batch placeholder cannot permanently hide title-block geometry (paired with LibreDWG two-pass BTR import).
