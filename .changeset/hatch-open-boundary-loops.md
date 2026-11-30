---
'@mlightcad/three-renderer': patch
---

Hatch: skip boundary paths whose edges do not form a closed loop, matching AutoCAD. Such paths were closed implicitly and filled, so stray hatches that AutoCAD hides showed up in the viewer and in HTML export.
