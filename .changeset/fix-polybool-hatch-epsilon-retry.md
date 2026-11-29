---
'@mlightcad/three-renderer': patch
---

Retry PolyBool hatch loop repair with nearby epsilon values when the primary epsilon hits a zero-length segment, so near-coincident self-intersections no longer fall back unrepaired with a console warning.
