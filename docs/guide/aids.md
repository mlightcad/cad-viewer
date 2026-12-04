---
title: Drawing Aids
---

# Drawing Aids

Drawing aids help you more precisely locate points, directions, and objects.

## Object Snap (OSNAP)

Object snap automatically snaps to snappable positions when the cursor is near them, and displays a snap marker.

Supported snap modes:

| Mode | Marker | Description |
|---|---|---|
| EndPoint | Square | Line segment endpoint |
| MidPoint | Triangle | Line segment midpoint |
| Center | Circle | Center of a circle/arc/ellipse |
| Quadrant | Diamond | The four quadrant points of a circle |
| Nearest | Cross | The point nearest to the cursor |
| Intersection | × | Intersection of two lines |

OSNAP can be quickly toggled on the status bar; click it to open the detailed configuration panel and select which snap modes to enable.

## Orthogonal Mode (ORTHO)

When enabled, the next line is restricted to horizontal or vertical direction only. Useful for drawing axis-aligned rectangles, equilateral triangles, etc.

- Shortcut: `F8` (if supported)
- Toggle on the status bar

## Polar Tracking (POLAR)

When enabled, the cursor automatically aligns along the configured angle increment. The default angle increment is 90°; you can choose 5°, 10°, 15°, 18°, 22.5°, 30°, 45°, or 90°.

Polar and orthogonal are mutually exclusive: turning on Ortho automatically turns off Polar, and vice versa.

## Dynamic Input (DYN)

Displays a floating input box near the cursor. During command execution, you can type values (distances, angles, etc.) directly in the input box without operating the command line.

## Rubber Band Preview

Almost all drawing commands show a real-time temporary preview line segment ("rubber band") from "the previous point" to "the current cursor" as you move the cursor, helping you judge direction and length.

## 3D View and Orbit

In model space, turn on the status-bar **Orbit** button to enable free 3D navigation. The ViewCube remains available to choose standard views when Orbit is off; dragging it, rolling the view, and right-dragging on the canvas to freely rotate the camera require Orbit to be on. The middle button pans and the wheel zooms. Turning **Orbit** off returns to the XY plane and preserves the current XY center and zoom. Orbit is unavailable in paper space.

ViewCube Home defaults to the top view; its menu can set the current view as Home.

Right-click **Orbit** or use its adjacent arrow to choose a navigation detail level. **Performance** and **Balanced** turn on navigation LOD and temporarily hide objects under 6 / 3 pixels while navigating; **Quality** turns LOD off and keeps all details. Options → Display can also toggle LOD without changing the quality preset. TrueType mesh-glyph text is never culled. Hidden objects return when navigation stops.

The UCS icon is visible and pinned to the corner by default. Use **View → Coordinates → UCS Icon** in the ribbon to toggle it; the UCS manager and `UCSICON` command control its placement and other properties.

Corner placement keeps all axes and labels inside the viewport during orbit. When displaying the icon at the UCS origin, it falls back to the lower-left corner if the complete icon would cross a viewport edge.

The demo can set the default navigation quality with `VITE_NAVIGATION_QUALITY=performance|balanced|quality` (Performance/Balanced also enable LOD by default). Saved user preferences take precedence.
