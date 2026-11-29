---
'@mlightcad/pdf-renderer': patch
'@mlightcad/cad-pdf-core': patch
'@mlightcad/cad-pdf-exporter': patch
'@mlightcad/cad-pdf-plugin': patch
---

fix: PDF export page framing ignores absurd and oversized INSERT AABBs so paper sheets and survey geometry fill the page instead of shrinking to a corner speck
