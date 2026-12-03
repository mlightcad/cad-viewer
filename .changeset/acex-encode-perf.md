---
'@mlightcad/cad-html-core': patch
---

Speed up ACEX binary encoding and base85 embedding.

`AcExHtmlBinaryWriter` now stages scalars in a reusable block buffer instead of
allocating a `Uint8Array` and a `DataView` per value, and base85 embedding
writes character codes into one byte array instead of pushing per-character
strings. Encoded bytes are unchanged, so existing exports and their readers are
unaffected.

Both consumers go through this codec in `cad-html-core`, so
`@mlightcad/cad-html-exporter` (headless Node export) and
`@mlightcad/cad-html-plugin` (browser export) both get the speedup without any
API change.

On a 160 MB single-file export, packing dropped from ~22 s to ~7 s.
