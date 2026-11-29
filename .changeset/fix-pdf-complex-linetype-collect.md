---
'@mlightcad/pdf-renderer': patch
---

Speed up PDF export on drawings with complex linetypes by caching TEXT/SHAPE glyphs and converging collect after one warm-up pass instead of burning the full deferred-pass budget.
