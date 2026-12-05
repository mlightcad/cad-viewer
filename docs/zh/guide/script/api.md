---
title: 脚本 API
---

# 脚本 API

脚本中通过 `cad` 对象与图纸交互。只有 `CAD_SCRIPT_API_TREE` 中声明的成员可以被访问，其余属性会触发 `unknown_api` 错误。

## 执行环境与浏览器 API

脚本在浏览器的严格模式沙箱中运行，只能访问 `cad` 对象和 ECMAScript 标准内置对象，无法操作页面 DOM 或发起网络请求。

### 可用的内置对象

所有 ECMAScript 标准内置对象均可使用：

- 数学与数值：`Math`、`Number`、`BigInt`、`parseFloat`、`parseInt`、`isNaN`、`isFinite`
- 数据结构：`Object`、`Array`、`Map`、`Set`、`WeakMap`、`WeakSet`、`Symbol`
- 文本与格式：`String`、`JSON`、`RegExp`、`Intl`、`encodeURIComponent`、`decodeURIComponent`
- 时间：`Date`（`Date.now()` 可用于统计脚本自身耗时）
- 其他：`Boolean`、`Promise`、`Error` 及其子类

输出信息请使用 `cad.log()`，不要依赖 `console.log`——结果面板只显示 `cad.log` 的内容。

### 被禁止的浏览器 API

以下内容会在脚本校验阶段被直接拒绝，触发 `forbidden_identifier` / `forbidden_syntax` / `forbidden_member` 错误。对象属性名如 `{ window: count }` 允许使用；自由标识符如 `window.foo` 不允许。

- 页面与 DOM：`window`、`document`、`globalThis`
- 网络与通信：`fetch`、`XMLHttpRequest`、`WebSocket`、`importScripts`
- 设备与环境：`navigator`、`location`、`parent`、`top`、`self`、`frames`（运行时被遮蔽为 `undefined`）
- 存储：`localStorage`、`sessionStorage`
- 动态执行：`eval`、`Function`
- 其他运行时：`process`、`require`、`module`、`exports`、`Deno`、`Bun`
- 语法：`import` / `export` 语句、动态 `import()`、`this`、`with`、`import.meta`、`super`
- 逃逸通道：`constructor`、`prototype`、`__proto__`、`__defineGetter__`、`__defineSetter__`、`__lookupGetter__`、`__lookupSetter__`

::: warning
除上述被禁止的对象外，其他浏览器全局变量（如 `alert`、`setTimeout`、`performance`、`console`）在技术上可能未被完全拦截，但它们不属于受支持的 API。脚本应只依赖 `cad` 对象和 ECMAScript 标准内置对象，其余访问可能在后续版本中被进一步限制。
:::

## cad.drawing

返回当前图纸的静态信息。

| 字段           | 类型                                          | 说明                 |
| -------------- | --------------------------------------------- | -------------------- |
| `title`        | `string`                                      | 图纸标题             |
| `currentLayer` | `string`                                      | 当前图层名           |
| `units`        | `number`                                      | 插入单位（INSUNITS） |
| `layers`       | `Array<{ name, isOn, isFrozen, isLocked }>`   | 所有图层列表         |
| `extents`      | `{ min: {x,y,z}, max: {x,y,z} } \| undefined` | 模型空间范围         |

```javascript
const info = cad.drawing
cad.log('当前图层:', info.currentLayer)
cad.log('图层总数:', info.layers.length)
```

## cad.entities

`where` / `count` / `inBox` 只扫描**模型空间和图纸空间**（块定义内实体请用 `inBlock(id)`）。块参照上的属性跟在该参照之后，`ownerId` 指向块参照；其余实体的 `ownerId` 指向所属块表记录。块参照的 `type` 为 `BlockReference`。

### `cad.entities.count(predicate)`

只计数、不建快照。统计数量请优先用它——`where(pred).length` 仍会对每个匹配项做完整快照，大图上容易 `script_timeout`。

```javascript
const n = cad.entities.count(e => e.type === 'Circle')
```

### `cad.entities.where(predicate)`

根据条件筛选实体快照，返回匹配的快照数组。请把过滤条件写进谓词，只对命中项做快照。

```javascript
const circles = cad.entities.where(e => e.type === 'Circle')
```

### `cad.entities.byId(id)`

根据实体 ID 获取单个快照，找不到时返回 `undefined`。模型空间以外的实体也可以用这个方法读取。

```javascript
const entity = cad.entities.byId('A1B2')
if (entity) {
  cad.log('类型:', entity.type, '所属:', entity.ownerId)
}
```

### `cad.entities.inBlock(blockId)`

快照某一个块定义（或模型/图纸空间）内直接存放的实体。需要块内实体时用它，不要遍历所有 `cad.blocks` 去拉全量实体。

```javascript
const widget = cad.blocks.find(block => block.name === 'Widget')
const ents = widget ? cad.entities.inBlock(widget.id) : []
```

### `cad.entities.inBox(min, max)`

返回世界坐标范围与指定矩形相交的实体快照（仅模型空间与图纸空间）。

```javascript
const inside = cad.entities.inBox({ x: 0, y: 0 }, { x: 100, y: 100 })
```

### 实体快照（EntitySnapshot）

| 字段            | 类型                                          | 说明                                            |
| --------------- | --------------------------------------------- | ----------------------------------------------- |
| `id`            | `string`                                      | 实体对象 ID                                     |
| `ownerId`       | `string`                                      | 所属块表记录的 ID。属性实体则为所属块参照的 ID  |
| `type`          | `string`                                      | 实体类型，不含 `AcDb` 前缀，如 `Circle`、`Line` |
| `layer`         | `string`                                      | 所在图层名                                      |
| `color`         | `EntityColor`                                 | 存储颜色（未解析 ByLayer / ByBlock）            |
| `resolvedColor` | `EntityColor`                                 | 已解析 ByLayer / ByBlock 的颜色                 |
| `lineType`      | `string`                                      | 线型名（`ByLayer` / `ByBlock` 按存储值返回）    |
| `lineWeight`    | `number`                                      | `AcGiLineWeight` 值，负值表示 ByLayer / ByBlock |
| `linetypeScale` | `number`                                      | 线型比例                                        |
| `visibility`    | `boolean`                                     | `false` 表示实体隐藏                            |
| `transparency`  | `EntityTransparency`                          | 透明度方式与 alpha                              |
| `thickness`     | `number \| undefined`                         | 拉伸厚度（该类型有时）                          |
| `normal`        | `{x,y,z} \| undefined`                        | 拉伸方向 / 平面法向（该类型有时）               |
| `extents`       | `{ min: {x,y,z}, max: {x,y,z} } \| undefined` | 世界坐标系范围                                  |
| `geometry`      | `object \| undefined`                         | 类型相关的几何数据                              |

`EntityColor` 为 `{ red?, green?, blue?, hex?, colorIndex?, isByColor, isByACI, isByLayer, isByBlock, isForeground }`。
ByLayer / ByBlock 颜色没有 RGB，需要真实颜色时读取 `resolvedColor`。
`EntityTransparency` 为 `{ method, alpha, percentage?, isByAlpha, isByLayer, isByBlock }`。

`cad.entities.where(...)` 的谓词中这些显示属性是懒读的：只解析谓词访问到的字段，且只有匹配的实体才会转换成完整快照。

`geometry` 覆盖 `@mlightcad/data-model` 中的全部具体实体类型。常用字段如下：

| 实体类型                          | `geometry` 字段                                                                                                                                                                                                                                                                                                                                             |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Circle`                          | `{ center, radius, area, circumference, closed }`                                                                                                                                                                                                                                                                                                           |
| `Line`                            | `{ start, end, length, midPoint, direction, closed }`                                                                                                                                                                                                                                                                                                       |
| `Arc`                             | `{ center, radius, startAngle, endAngle, startAngleDeg, endAngleDeg, length, area, startPoint, endPoint, midPoint, closed }`                                                                                                                                                                                                                                |
| `Ellipse`                         | `{ center, majorAxis, majorRadius, minorRadius, startAngle, endAngle, startAngleDeg, endAngleDeg, area, isCircular, closed }`                                                                                                                                                                                                                               |
| `Polyline`                        | `{ points, vertices: [{ bulge, startWidth, endWidth }], bulges, hasBulges, hasWidths, closed, elevation, length, area }`                                                                                                                                                                                                                                    |
| `2dPolyline`                      | `{ points, vertices, bulges, hasBulges, closed, polyType, elevation, length, area }`                                                                                                                                                                                                                                                                        |
| `3dPolyline`                      | `{ points, closed, polyType, length }`                                                                                                                                                                                                                                                                                                                      |
| `Spline`                          | `{ points, controlPoints, fitPoints, knots, weights, degree, length, area, isFitPointSpline, isControlPointSpline, startPoint, endPoint, closed, normal }`                                                                                                                                                                                                  |
| `Point` / `2dVertex` / `3dVertex` | `{ position }`，`Point` 另有 `ecsRotation`                                                                                                                                                                                                                                                                                                                  |
| `Ray` / `Xline`                   | `{ basePoint, unitDir }`                                                                                                                                                                                                                                                                                                                                    |
| `Text`                            | `{ position, text, height, rotation, styleName, alignmentPoint, hasAlignmentPoint, oblique, obliqueDeg, horizontalMode, verticalMode, widthFactor, isBackward, isUpsideDown }`                                                                                                                                                                              |
| `MText`                           | `{ position, text, plainText, height, width, extentsWidth, rotation, styleName, attachmentPoint, direction, lineSpacingFactor, lineSpacingStyle, backgroundFill, backgroundFillColor, backgroundScaleFactor, drawingDirection, columnType, columnCount, columnWidth, columnGutter, columnFlowReversed }`                                                    |
| `Attribute`                       | 文字字段，另加 `{ tag, invisible, isMTextAttribute, mtextContents }`                                                                                                                                                                                                                                                                                        |
| `AttributeDefinition`             | 文字字段，另加 `{ tag, prompt, invisible }`                                                                                                                                                                                                                                                                                                                 |
| `ArcAlignedText`                  | `{ text, height, center, radius, startAngle, endAngle, startAngleDeg, endAngleDeg, styleName, arcId, xScale, characterSpacing, offsetFromArc, leftOffset, rightOffset, alignment, isReverse }`                                                                                                                                                              |
| `BlockReference`                  | `{ name, effectiveName, isDynamicBlock, position, rotation, scale, columnCount, rowCount, columnSpacing, rowSpacing, blockTransform, attributes: [{ tag, text, position, invisible }] }`                                                                                                                                                                    |
| `Table`                           | 块参照字段，另加 `{ rows, columns, attachmentPoint, rowHeights, columnWidths, tableWidth, tableHeight, cells }`                                                                                                                                                                                                                                             |
| `Hatch`                           | `{ patternName, patternType, patternAngle, patternScale, patternDouble, hatchStyle, isSolidFill, isHatch, isGradient, backgroundColor, elevation, associative, area, gradientAngle, gradientShift, gradientType, gradientName, gradientOneColorMode, shadeTintValue, gradientStartColor, gradientEndColor, boundary, loops: [{ closed, points, length }] }` |
| `Leader`                          | `{ vertices, dimensionStyle, hasArrowHead, hasHookLine, isSplined, numVertices, textHeight, textWidth, annoType, associatedAnnotation }`                                                                                                                                                                                                      |
| `MLeader`                         | `{ contents, textLocation, textHeight, textWidth, textRotation, landingPoint, contentType, numberOfLeaders, doglegLength, doglegEnabled, leaderLineType, leaderLineColor, leaders: [{ vertices, lastLeaderLinePoint, landingPoint }] }`                                                                                                                     |
| `MLine`                           | `{ styleName, scale, justification, closed, startPosition, vertices }`                                                                                                                                                                                                                                                                                      |
| `Solid` / `Trace` / `Face`        | `{ points, area }`                                                                                                                                                                                                                                                                                                                                          |
| `PolyFaceMesh`                    | `{ vertices, faces }`                                                                                                                                                                                                                                                                                                                                 |
| `PolygonMesh`                     | `{ mCount, nCount, closedM, closedN, vertices }`                                                                                                                                                                                                                                                                                                      |
| `RasterImage` / `Wipeout`         | `{ position, rotation, width, height, imageSize, scale, clipBoundary, clipBoundaryType, brightness, contrast, fade, isImageShown, isImageTransparent, imageFileName, imageDisplayName, isClipped }`                                                                                                                                                         |
| `Ole2Frame`                       | `{ upperLeft, lowerRight, userType, oleObjectType }`                                                                                                                                                                                                                                                                                                        |
| `Viewport`                        | `{ number, center, width, height, viewCenter, viewTarget, viewDirection, viewHeight, viewTwistAngle, sheetName, status, frozenLayerIds }`                                                                                                                                                                                                                   |
| `Shape`                           | `{ name, position, size, rotation, styleName, shapeNumber, widthFactor, oblique, isPlanar }`                                                                                                                                                                                                                                                                |
| `Fcf`                             | `{ position, text, dimensionStyle, textHeight, direction, annotative }`                                                                                                                                                                                                                                                                                     |
| `3dSolid`                         | `{ version, guid, hasRenderableGeometry }`。不包含 ACIS 体数据                                                                                                                                                                                                                                                                                              |
| `ProxyEntity`                     | `{ originalDxfName, originalClassName, applicationName }`。不包含代理图形二进制                                                                                                                                                                                                                                                                             |
| 各类 `Dimension`                  | `{ text, annotationText, measurement, dimensionType, textPosition, styleName, rotation, horizontalRotation, horizontalRotationDeg, attachmentPoint, textLineSpacingFactor, textLineSpacingStyle, normal }`，并带定义点，如 `xLine1Point`、`chordPoint`、`definingPoint`                                                                                     |

点均为 `{ x, y, z }`。角度字段 `startAngle` / `endAngle` 使用弧度，`startAngleDeg` / `endAngleDeg` 使用度数。
`plainText` 已去掉 MTEXT 控制码（`\P`、`\fSimSun|b0|i0;`、花括号），可直接用于检索。
标注的 `measurement` 在实体没有存值时由定义点计算得出。

## cad.tables

只读访问数据库中的全部符号表，对应 `AcDbDatabase.tables`。每张表都是 `{ id, records }`。`records` 中的每一项至少包含 `id` 和 `name`，并带有该表特有的字段。

| 属性             | 内容                                                                                         |
| ---------------- | -------------------------------------------------------------------------------------------- |
| `appIdTable`     | 已注册的应用程序名                                                                           |
| `blockTable`     | 块表记录。这里只有定义信息；块内实体用 `cad.entities.inBlock(id)` 加载                        |
| `dimStyleTable`  | 标注样式，包含 `dimtxt`、`dimscale` 等标注变量                                               |
| `linetypeTable`  | 线型，包含 `numDashes`、`patternLength`、`comments`                                          |
| `textStyleTable` | 文字样式，包含 `fileName`、`textSize`、`xScale`                                              |
| `ucsTable`       | 命名用户坐标系，包含 `origin`、`xAxis`、`yAxis`                                              |
| `viewTable`      | 命名视图                                                                                     |
| `layerTable`     | 图层，包含 `color`、`linetype`、`lineWeight`、`isOff`、`isFrozen`、`isLocked`、`isPlottable` |
| `viewportTable`  | 模型空间视口表记录（`*Active` 等 VPORT），不是图纸空间里的 `Viewport` 实体                   |

```javascript
const layers = cad.tables.layerTable.records
  .filter(record => !record.isOff)
  .map(record => record.name)
return layers
```

图层颜色是 `{ red, green, blue, colorIndex, isByACI, isByLayer, isByBlock }`。

## cad.blocks

返回全部块定义的**元数据**（对应 DXF BLOCKS 段）。模型空间 `*Model_Space` 和各个图纸空间 `*Paper_Space` 也在其中。**不**内嵌实体几何——需要时用 `cad.entities.inBlock(id)`。大图上对每个块做完整实体快照会 `script_timeout`。

| 字段           | 类型                  | 说明                                  |
| -------------- | --------------------- | ------------------------------------- |
| `id`           | `string`              | 块表记录 ID，也是块内实体的 `ownerId` |
| `name`         | `string`              | 块名                                  |
| `origin`       | `{ x, y, z }`         | 基点                                  |
| `isModelSpace` | `boolean`             | 是否为模型空间                        |
| `isPaperSpace` | `boolean`             | 是否为图纸空间                        |
| `flags`        | `number`              | BLOCK 组码 70                         |
| `pathName`     | `string`              | 外部参照路径，本地块为空字符串        |
| `isXref`       | `boolean`             | 是否为外部参照                        |
| `layoutId`     | `string \| undefined` | 关联的布局 ID                         |
| `entityCount`  | `number`              | 块内实体数量（不做快照）              |
| `typeCounts`   | `Record<string, number>` | 块内按类型计数（不做快照）         |

```javascript
const widget = cad.blocks.find(block => block.name === 'Widget')
const ents = widget ? cad.entities.inBlock(widget.id) : []
return {
  count: widget ? widget.entityCount : 0,
  types: ents.map(entity => entity.type)
}
```

## cad.selection

用于高亮和选择实体。

### `cad.selection.ids`

当前已选中实体的 ID 数组。这是属性，不是方法。

```javascript
const ids = cad.selection.ids
```

### `cad.selection.entities`

选择集中每个实体的快照。已经不存在的 ID 会被略过。快照字段与 `cad.entities.byId` 相同，包含 `ownerId`。

```javascript
const circles = cad.selection.entities.filter(e => e.type === 'Circle')
```

### `cad.selection.replace(ids)`

清空选择集并设置为指定 ID 列表。

```javascript
cad.selection.replace(circles.map(e => e.id))
```

### `cad.selection.add(ids)`

将指定 ID 加入当前选择集。

```javascript
cad.selection.add(['A1B2', 'C3D4'])
```

### `cad.selection.remove(ids)`

从当前选择集中移除指定 ID。

```javascript
cad.selection.remove(['A1B2'])
```

### `cad.selection.clear()`

清空选择集。

```javascript
cad.selection.clear()
```

## cad.view

用于控制视图。

### `cad.view.zoomExtents()`

将视图缩放到模型空间范围。

```javascript
cad.view.zoomExtents()
```

### `cad.view.capturePreview({ longSide?, selection?, layers? })`

脚本主体结束后排队截取 PNG。返回 `{ queued: true, index }`。默认按模型空间图纸范围取景。传入 `selection: true`（通常在 `cad.selection.replace(ids)` 之后）则只提取当前选中图元（ENTPREVIEW 同款 batch 路径）。传入 `layers`（单个图层名或图层名数组，不区分大小写）则只渲染模型空间中这些图层上的图元，并按这些图层叠加后的范围取景（而不是整张图纸），图片不会有大片留白。忽略图层的开/关状态；图层名不存在时抛错；`layers` 不能与 `selection` 同时使用。在 Agent 对话中，图片会作为工具结果附件交给模型（不会以 JSON data URL 返回）。

```javascript
cad.view.zoomExtents()
cad.view.capturePreview()
// 可选：cad.view.capturePreview({ longSide: 512 })
// 仅选中：cad.view.capturePreview({ selection: true })
// 仅指定图层：cad.view.capturePreview({ layers: ['WALL', 'DOOR'] })
```

## cad.file

导出当前图纸。DXF 正文不会作为脚本返回值。

### `cad.file.saveDxf(path?)`

在脚本成功结束后排队导出 DXF。参数为路径字符串，或 `{ path?, fileName? }`。缺少扩展名时会补上 `.dxf`。返回 `{ queued: true, index, fileName }`。

- 应用内 Agent 和脚本面板会触发浏览器下载。
- 在 `cad-mcp-server` 中，服务器把文件写到 `path`。相对路径相对于服务器进程的工作目录。工具结果的 `savedFiles` 给出绝对路径和字节数。

```javascript
cad.file.saveDxf('./plan-out.dxf')
// 或：cad.file.saveDxf({ path: './plan-out.dxf' })
```

### `cad.file.savePdf(path?)`

在脚本成功结束后排队导出 PDF。参数为路径字符串，或 `{ path?, fileName?, exportLayouts?, exportEmptyLayouts?, colorMode?, textMode?, modelSpaceFit? }`。缺少扩展名时会补上 `.pdf`。默认值：`exportLayouts: true`、`exportEmptyLayouts: false`、`colorMode: 'color'`、`textMode: 'text'`、`modelSpaceFit: 'smart'`。返回 `{ queued: true, index, fileName }`。

交付方式与 `saveDxf` 相同（浏览器下载或 MCP 写盘）。

```javascript
cad.file.savePdf('./plan.pdf')
// 或：cad.file.savePdf({ path: './plan.pdf', colorMode: 'monochrome' })
```

### `cad.file.saveHtml(path?)`

Queues offline HTML (or a multi-file `.zip`) after success. Pass a path string or `{ path?, fileName?, exportFormat?, exportLayouts?, exportEmptyLayouts?, background? }`. Requires a viewer host (`exportHtml`). Headless sessions skip with a log note.

```javascript
cad.file.saveHtml('./plan.html')
cad.file.saveHtml({ path: './plan.zip', exportFormat: 'multi' })
```

## cad.measure

绘图后用于数值自检的辅助 API。优先使用这些方法，而不是手写 `Math.hypot` / `atan2`。点均为 WCS 下的 `{ x, y }`。

| 方法                                                    | 返回值                                                                 |
| ------------------------------------------------------- | ---------------------------------------------------------------------- |
| `cad.measure.distance(a, b)`                            | 两点距离                                                               |
| `cad.measure.angleDeg(a, b)`                            | a→b 相对 +X 的方位角，度，范围 (-180, 180]                             |
| `cad.measure.angleDeg(a, b, c)`                         | 以 b 为顶点的内角 (a–b–c)，度，范围 [0, 180]                           |
| `cad.measure.deltaAngleDeg(fromDeg, toDeg)`             | 两方位角的最小绝对差，范围 [0, 180]                                    |
| `cad.measure.center(id)`                                | 圆/弧/椭圆圆心，或点/文字位置；否则 `undefined`                        |
| `cad.measure.radius(id)`                                | 圆/弧半径或椭圆长半轴；否则 `undefined`                                |
| `cad.measure.length(id)`                                | 直线长度，或多段线/样条/2dPolyline/3dPolyline 路径长；否则 `undefined` |
| `cad.measure.area(id)`                                  | 实体报告的面积；无面积时按边界点用多边形面积计算；否则 `undefined`     |
| `cad.measure.check(name, expected, actual, tolerance?)` | `{ name, expected, actual, pass }`（默认容差 `1e-3`）                  |
| `cad.measure.report(checks)`                            | `{ ok, checks }` — 全部通过时 `ok` 为 true                             |

非平凡绘制后推荐的返回格式：

```javascript
const origin = { x: 0, y: 0 }
let circleId = ''
cad.edit.transaction('draw', tx => {
  circleId = tx.drawCircle({ center: { x: 30, y: 40 }, radius: 10 })
})
const center = cad.measure.center(circleId)
return {
  ...cad.measure.report([
    cad.measure.check('r', 10, cad.measure.radius(circleId)),
    cad.measure.check('pcd', 50, cad.measure.distance(origin, center), 0.01)
  ]),
  entityIds: [circleId]
}
```

## cad.redraw

基于参考图片（扫描件、照片、截图）进行带证据追踪的图纸重建。脚本构建一个普通的 spec 对象；`cad.redraw` 负责校验，在一个撤销组内按标准图层（OBJECT、HIDDEN、CENTER、DIM、TEXT、TABLE、BORDER、CONSTRUCTION、ASSUMPTION）绘制，并检查结果。完整的 spec 说明以 `CAD_REDRAW_SPEC_SUMMARY` 导出，并已嵌入智能体提示词。

| 方法 | 说明 |
| --- | --- |
| `cad.redraw.validate(spec, { profile? }?)` | 不绘图，仅检查字段、ID、单位、标定和约束 → `{ status, errors, warnings, evidence, calibrations }` |
| `cad.redraw.draw(spec, { profile?, omit?, offset?, allowBlocked? }?)` | 绘制 spec → `{ status, drawn, idMap, entityCount, skipped, checks, dimensionChecks, errors, warnings }` |
| `cad.redraw.inspect(spec, idMap, { profile? }?)` | 重新运行检查，并将尺寸 `value` 读数与已绘制尺寸的实测值比较 |
| `cad.redraw.compare(spec, { referenceIndex?, calibration?, viewId?, tolerancePx?, maxSide?, images? }?)` | 与附带的参考图片进行像素级比较：通过 spec 标定配准渲染后的图纸，返回 `redrawCompare`（结论、覆盖率、精确率、距离、`suggestedMove`、热点区域），并附带叠加图和差异图 |

- 配置：`general`（默认）、`strict-dimensioned`、`hybrid`、`visual-trace`、`geometry-only`（跳过文字、尺寸标注、引线和表格文字）。
- 每个数值的证据等级：`known`、`scaled`、`inferred`、`unreadable`。单位默认为 `unitless`，绝不默认毫米。
- 实体默认使用 CAD 坐标。设置 `coords: 'source'` 时为图片像素坐标（左上角为原点，y 向下），通过标定（`dimension-anchor`、`similarity`、`affine`、`homography`、`sheet-scale`）映射。
- 状态：`pass`、`pass_with_warnings`、`needs_review`（尺寸或约束冲突）、`blocked`（严格配置缺少证据）、`fail`（spec 无效，不绘制任何内容）。
- 表格以直线和文字绘制，而不是 AcDbTable。
- 绘制时会按 `units` 设置 `INSUNITS`，文字和尺寸文字使用支持中日韩文字的 `REDRAW_TEXT` 样式（`simsun` + `hztxt.shx`）；无法创建的尺寸标注会改为直线加文字绘制（半径/直径改为引线）并给出警告，`fallbacks` 记录其数量。

```javascript
const r = cad.redraw.draw({
  profile: 'general',
  units: 'mm',
  entities: [
    { id: 'plate', type: 'rectangle', x: 0, y: 0, width: 120, height: 80, evidence: 'known' },
    { id: 'hole', type: 'circle', center: [60, 40], radius: 10, evidence: 'known' },
    { id: 'w', type: 'linear_dimension', p1: [0, 0], p2: [120, 0], dimLine: [60, -12], value: 120, evidence: 'known' },
    { id: 'note', type: 'leader', points: [[67, 47], [85, 65], [95, 65]], text: 'THRU' }
  ],
  checks: [{ measure: 'radius', entity: 'hole', expected: 10 }]
})
return { status: r.status, checks: r.checks, dimensionChecks: r.dimensionChecks }
```

### 像素级比较

`cad.redraw.compare` 会按参考图片（或 `views[].sourceRoi`）对应的 CAD 范围渲染图纸，通过标定（相似、仿射或单应变换）变换到图片坐标系，将两者细化为 1 像素中心线，再用距离变换相互测量。

- `coverage`：参考图线条中在容差内有对应图形的比例（缺失图形会降低该值）。
- `precision`：已绘制线条中在容差内有对应参考线的比例（多余或错位的图形会降低该值）。
- `meanDistance*` / `p95Distance*`：参考线到图纸的距离，分别以参考图像素和 CAD 单位表示。
- `verdict`：`aligned`、`offset`（平移即可修正大部分偏差，见 `suggestedMove`）、`incomplete`、`cluttered` 或 `mismatch`。
- `hotspots`：差异最大的网格区域，以 `sourceRoi`（图片像素）和 `cadBox` 表示。

叠加图以淡化的参考图为底，绿色为匹配线条，红色为缺失线条，蓝色为多余线条。比较需要渲染器和附带图片，因此在应用内智能体中可用；无界面会话会返回 `reason: 'no_raster_host'`。像素指标只是视觉证据，不能证明尺寸。

## cad.edit.transaction

执行编辑操作，所有修改会作为一个撤销组。图纸必须处于可编辑状态（非只读模式）。

```javascript
cad.edit.transaction('批量修改', tx => {
  tx.drawCircle({ center: { x: 50, y: 50 }, radius: 10, layer: '0' })
  tx.move(entityIds, 10, 20)
})
```

事务中可用的方法：

### 绘图方法

| 方法                                                                                                       | 参数                                  | 返回值    |
| ---------------------------------------------------------------------------------------------------------- | ------------------------------------- | --------- |
| `tx.drawLine({ start, end, layer? })`                                                                      | `start/end: {x,y}`                    | 新实体 ID |
| `tx.drawCircle({ center, radius, layer? })`                                                                | `center: {x,y}`                       | 新实体 ID |
| `tx.drawArc({ center, radius, startAngleDeg, endAngleDeg, layer? })`                                       | `center: {x,y}`                       | 新实体 ID |
| `tx.drawRectangle({ corner1, corner2, layer? })`                                                           | `corner1/corner2: {x,y}`              | 新实体 ID |
| `tx.drawPolyline({ points, closed?, layer? })`                                                             | `points: Array<{x,y}>`                | 新实体 ID |
| `tx.drawEllipse({ center, majorRadius, minorRadius, rotationDeg?, startAngleDeg?, endAngleDeg?, layer? })` | `center: {x,y}`                       | 新实体 ID |
| `tx.drawHatch({ boundary, patternName?, patternScale?, patternAngleDeg?, layer? })`                        | `boundary: Array<{x,y}>`（至少 3 点） | 新实体 ID |
| `tx.drawPoint({ position, layer? })`                                                                       | `position: {x,y}`                     | 新实体 ID |
| `tx.drawRay({ start, through, layer? })`                                                                   | `start/through: {x,y}`                | 新实体 ID |
| `tx.drawXline({ start, through, layer? })`                                                                 | `start/through: {x,y}`                | 新实体 ID |
| `tx.drawSpline({ points, closed?, layer? })`                                                               | `points: Array<{x,y}>`                | 新实体 ID |
| `tx.drawText({ position, text, height?, rotationDeg?, width?, layer? })`                                                         | `position: {x,y}`                     | 新实体 ID |
| `tx.drawDimAligned({ xLine1Point, xLine2Point, dimLinePoint, text?, styleName?, layer? })`                 | 点 `{x,y}`                            | 新实体 ID |
| `tx.drawDimLinear({ xLine1Point, xLine2Point, dimLinePoint, rotationDeg?, text?, styleName?, layer? })`     | 省略 `rotationDeg` 时按放置推断水平/垂直 | 新实体 ID |
| `tx.drawDimDiameter({ center, radius, angleDeg?, leaderLength?, … } \| { chordPoint, farChordPoint, … })` | 圆心+半径 或 弦点对                   | 新实体 ID |
| `tx.drawDimRadius({ center, radius, angleDeg?, leaderLength?, … } \| { center, chordPoint, … })`           | 圆心+半径 或 圆心+弦点                | 新实体 ID |
| `tx.drawDimAngular({ center, xLine1Point, xLine2Point, arcPoint, text?, styleName?, layer? })`             | 三点角度                              | 新实体 ID |
| `tx.drawDimArc({ center, xLine1Point, xLine2Point, arcPoint, text?, styleName?, layer? })`                  | 弧长                                  | 新实体 ID |
| `tx.drawDimOrdinate({ definingPoint, leaderEndPoint, useXAxis?, origin?, text?, styleName?, layer? })`     | 坐标标注                              | 新实体 ID |
| `tx.drawLeader({ points, text?, textPosition?, textHeight?, textLayer?, arrowHead?, styleName?, layer? })` | 箭头位于 `points[0]` | 引线 ID（注释多行文字 ID 也会计入新建 ID） |

请使用 `drawDim*` 创建真正的标注实体，不要用直线、箭头和文字拼假标注。默认使用图纸当前 `$DIMSTYLE`；也可传入 `cad.tables.dimStyleTable` 中的 `styleName`。

### 编辑方法

| 方法                               | 参数                       | 返回值         |
| ---------------------------------- | -------------------------- | -------------- |
| `tx.erase(ids)`                    | `string[]`                 | 删除的实体数量 |
| `tx.setLayer(ids, layer)`          | `string[], string`         | —              |
| `tx.move(ids, dx, dy)`             | `string[], number, number` | 移动的实体数量 |
| `tx.rotate(ids, center, angleDeg)` | `string[], {x,y}, number`  | 旋转的实体数量 |
| `tx.createLayer(name)`             | `string`                   | —              |
| `tx.setCurrentLayer(name)`         | `string`                   | —              |

## cad.log

向结果面板输出日志信息。

```javascript
cad.log('实体数量:', count)
cad.log({ layer: '0', count })
```

## 返回值

脚本中可以使用 `return` 返回任意可 JSON 序列化的值。返回值会显示在结果面板中。

```javascript
return {
  total: all.length,
  circles: circles.length,
  onLayer0: onLayer0.length
}
```

如果返回值超过 65536 个字符，会被截断并标记为 `truncated`。
