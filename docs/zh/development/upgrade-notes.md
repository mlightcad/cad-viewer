---
title: '版本升级变更记录'
---

# 版本升级变更记录

本文按发布版本记录 `@mlightcad/cad-simple-viewer`、`@mlightcad/cad-editor` 及相关包的公开 API 与模块升级变更。如何把整组包一起升级到目标版本，见[同步升级指南](./upgrade-guide)。

## 最新版本：选项、PICKBOX 与默认导航质量

::: info 可选的 HTML 查看器宿主桥接
导出的离线 HTML 查看器可选择启用经 origin 校验的 `postMessage` 桥接，便于嵌进父页面应用。向 `AcApHtmlExportOptions` / HTML 导出器传入 `hostBridge: { parentOrigin }`（仅接受精确的 `http:` / `https:` origin）。独立导出省略该选项，行为与以前相同。宿主可附加 `?toolbar=host`，在成功连接后隐藏内置离线工具条。详见 [HTML 查看器宿主桥接](./html-viewer-host-bridge)。
:::

::: info PDF 图纸空间按 Layout 出图与模型空间 Smart
图纸空间 PDF 在存在页面设置纸张大小时按 AutoCAD Plot Area = Layout 出图（MediaBox 来自 `plotPaperSize`，纸张单位 1:1，原点在布局 `(0,0)`）。需要能导入 `LAYOUT.plotsettings` 的 `@mlightcad/libredwg-web` / `@mlightcad/libredwg-converter`。缺少纸张大小时回退为聚类后的可绘范围（已移除原先会裁切标题栏的 1.5× 视口 INSERT 过滤）。

`AcExPdfExportOptions.modelSpaceFit` 现为 `'display' | 'extents' | 'smart'`。**`'extents'`** 为真正的几何并集（AutoCAD Extents）。**`'smart'`** 为原先的离群点聚类行为，且为**默认值**（取代旧版误称为 `'extents'` 的默认）。若你曾依赖旧 `'extents'` 名称下的聚类行为，请显式传入 `'smart'`。
:::

::: info Write 模式 Auto 会从偏离图形的保存模型视图回退
当省略 `openViewMode` 且 Write 模式解析为 Saved（演示中的 **Auto**）时，若模型空间 VPORT `*ACTIVE` **完全落在**已转换图形范围之外，则在几何就绪后改为按该范围取景。显式传入 `openViewMode: AcApOpenViewMode.Saved` 仍会恢复保存的视图，即使它偏离画面。Read/Review 默认（Extents）不变。详见[集成 Simple CAD Viewer](./integrate-simple-cad-viewer.md#viewer-options)。
:::

::: info `PICKBOX` 与 AutoCAD 的高度语义对齐
从包含此变更的版本开始（并需匹配的 `@mlightcad/data-model`），`PICKBOX` 表示对象选择目标框的**完整高度**（像素），与 AutoCAD 含义一致，不再是半尺寸。默认值由 **10** 改为 AutoCAD 的 **3**（范围 **0–50**）。选项对话框预览、十字光标拾取框以及拾取命中半径（`selectionBoxSize` = `PICKBOX / 2`）均按该值生效。若你此前按旧的半尺寸语义保存了较大的 `PICKBOX`，升级后请重新调整。
:::

::: info 平移/环视默认保留全部细节
从包含此变更的版本开始，**`AcApSettings.navigationQuality`** 默认值为 **`quality`**（此前为 `performance`），以便中键平移时保留全部细节。性能优先 / 均衡仍会在手势期间分别隐藏小于 6 / 3 像素的对象。选项 → 显示 与状态栏 Orbit 菜单共用同一套三档控制。

若宿主依赖旧的默认始终剔除行为：

- 在首次访问 `AcApSettingManager.instance` 前调用 `configure({ defaults: { navigationQuality: 'performance' } })`。
- 若曾采用预览版中的 `isNavigationLodEnabled`，请删除相关用法；本地已存值会在加载时清除。
  :::

::: info 可配置的鼠标绑定
此版本还新增 `AcApSettings.mouseBindings`。内置手势保留原有操作。构造完整 `AcApSettings` 对象的代码必须添加 `mouseBindings`，例如 `mouseBindings: acapDefaultMouseBindings()`；使用 `Partial<AcApSettings>` 的代码无需更改。宿主可使用 `acapResolveMouseBindings` 校验部分默认设置，再传给 `configure`。保存的鼠标偏好优先于宿主默认值；在对话框中恢复内置默认值并保存后，它们会成为用户偏好。
:::

## 1.8.2：导航与 UCS 偏好设置

此版本新增设置 `AcApSettings.navigationQuality`，并支持通过 `AcApSettingManager.configure({ defaults })` 指定宿主默认值。现有宿主无需迁移：系统会自动应用内置默认值，用户偏好优先于宿主默认值；`AcTrView2d` 的自由环绕方法为增量 API。请在首次访问 `AcApSettingManager.instance` 前配置宿主默认值。另见上文 **平移/环视默认保留全部细节** 关于后续默认值变更的说明。

::: info 设置项迁移
旧的布尔设置 `navigationPerformance` 会自动迁移为 `navigationQuality`（`true` → `'performance'`，`false` → `'quality'`），已废弃的 `ucsIconVisible` / `ucsIconOpacity` 会被移除。用户无需手动清理 `localStorage`。
:::

::: info ViewCube 导航、UCS 显示与界面命令
本版本加入 AutoCAD 风格的 ViewCube 3D 导航（26 个可点击的面 / 边 / 角、拖拽环绕、SW 等轴测复位），`AcTrView2d` 新增 `canOrbit`、`isFreeOrbit`、`setFreeOrbitEnabled` 等增量 API，视图倾斜时 UCS 图标会显示 Z 轴。

`@mlightcad/cad-simple-viewer` 同时注册 `COMMANDLINE` / `COMMANDLINEHIDE`、`RIBBON` / `RIBBONCLOSE`、`SHORTCUTTOOLBAR` / `SHORTCUTTOOLBARHIDE`，并新增只读系统变量 `RIBBONSTATE`（始终与 `isShowRibbon` 同步）。

`isShowShortCutToolbar` 现在只在手持设备生效，`isShowViewCubeCompass` 只在桌面浏览器生效；两者按设备类型判断，而不是按视口宽度。现有宿主无需迁移。
:::

## 1.8.1：视觉样式与着色

::: info `SHADEMODE` / `VSCURRENT`
本版本注册 `SHADEMODE`（别名 `SHADE`）和 `VSCURRENT`（别名 `VS`），可在 `2Dwireframe` / `3Dwireframe` / `Gouraud` 之间切换子网格的线框 / 着色绘制，并新增 `AcApVisualStyleService` 与 `ACAP_MESH_VISUAL_STYLE_PRESETS`（位于 `@mlightcad/cad-simple-viewer`）。视觉样式写入图纸的 `ACAD_VISUALSTYLE` 字典和活动视口的 `renderMode`，会随 DXF 往返。

填充图案背景色 `HPBACKGROUNDCOLOR` 现在会贯通查看器、PDF 与 HTML 导出。此版本没有破坏性宿主 API 变更；`data-model` / `libredwg-converter` / `libredwg-web` 协调升级到 `1.16.9` / `3.16.9` / `0.9.6`。
:::

## 1.8.0：插件化界面、PDF 导入导出与编组 / 阵列

::: info 插件界面改由 `AcApUiRegistry` 提供
从包含此变更的版本开始，属于插件的功能区组、文件 → 导出菜单、简易 UI 工具栏按钮和选项板标签，都由该插件的 `/register` 模块通过 **`AcApUiRegistry`** 声明。宿主只绘制已注册的内容。未安装的包不会出现对应界面。

宿主与插件迁移：

- `@mlightcad/cad-editor` 不再内置智能体、模型设置、脚本、PDF、HTML、SVG 按钮。它用动态 `import()` 加载 `@mlightcad/cad-pdf-plugin/register`、`@mlightcad/cad-html-plugin/register` 和 `@mlightcad/cad-svg-plugin/register`，与智能体、LLM、脚本、PaddleOCR 相同。打包 editor 时请把这些说明符标为 external。
- `store.features` 标志（`agentPlugin`、`llmPlugin`、`paddleOcrPlugin`、`scriptPlugin`）已删除。
- 插件在 `/register` 中调用 `AcApUiRegistry.register`，提供功能区组、`file.export` 菜单行、选项板 `mount` 和各语言文案。`/register` 执行后按钮即出现，重模块仍在命令触发时加载。
- 简易 UI 的导出菜单和额外工具栏按钮也读这张注册表。请去掉手写的智能体和脚本工具栏按钮。
- `setAgentPaletteOpener` 与 `setCadScriptPaletteOpener` 仍可供不处理注册表选项板 id 的宿主使用。`cad-editor` 和简易 UI 会自己打开这些 id。
- `chtml` 和 `cpdf` 打开的是 `cad-html-plugin` 与 `cad-pdf-plugin` 里的无框架对话框。浏览器中由 `/register` 注册这两条命令，确定后通过 `-chtml` / `-cpdf` 加载插件。无界面宿主传入 `dialog: false`，`chtml` 和 `cpdf` 仍走命令行提示。Vue 对话框 `MlExportHtmlDlg` / `MlExportPdfDlg` 以及编辑器里的命令类已删除。
  :::

::: info 简易 UI 已并入 `cad-simple-viewer`
从包含此变更的版本开始，**`@mlightcad/cad-simple-ui-plugin` 已移除**。工具栏、停靠面板标签（图层 / 查找 / 审阅 / 测量）与默认 `AcApPaletteHost` 位于 **`@mlightcad/cad-simple-viewer`**。

迁移：卸载该插件；用 `AcApDocManager.createInstance({ simpleUi: { … } })`（默认开启）；`cad-editor` / CLI / 无头环境传 `simpleUi: false`；类型与辅助 API 从 `@mlightcad/cad-simple-viewer` 导入；用 `simpleUiReady` / `simpleUi` 代替 `getPlugin('SimpleUiPlugin')` / 旧的 `simpleUiPlugin`。`cad-editor` 仍使用 Vue 图层管理器，查找 / 审阅 / 测量复用共享 DOM 视图。`/simple-ui` 与 `/find` 子路径均已移除。
:::

::: info Dock 面板 chrome 迁入 `cad-simple-viewer`
纯 DOM 的 **dock 面板 chrome**（`AcUiDockPanel`）位于 **`@mlightcad/cad-simple-viewer`**。内置简易 UI 会在该 dock 上挂载标签内容（图层 / 查找 / 审阅 / 测量）并注册 `AcApPaletteHost`；`cad-editor` 则注册其 Vue 工具选项板宿主。

宿主迁移：

- 从 `@mlightcad/cad-simple-viewer` 导入 `AcUiDockPanel`、`AcUiDockPanelTab`、`AcUiDockPanelSide`。
- Dock chrome 的 i18n 键位于 **`main.dockPanel.*`**（含 `main.dockPanel.tab.layers` 等）。
- 未注册宿主时，`AcApPaletteService.open` 使用真正的 `AcUiDockPanel`（右侧停靠 / 手机底部 sheet）。
- 内置命名标签通过 **`AcApPaletteService.openNamedTab`** / 可选的 `AcApPaletteHost.openNamedTab` 打开（id 见 `ACAP_PALETTE_NAMED_TAB`），且**必须已注册宿主**——命名标签没有 dock 回退。托管的 `HTMLElement` 面板仍使用 `AcApPaletteService.open`。
  :::

::: info 本地 PaddleOCR（`@mlightcad/cad-paddleocr-plugin`）
从包含此变更的版本开始，宿主可安装 **`@mlightcad/cad-paddleocr-plugin`**，在浏览器内对打散的 PDF 文字做 OCR（`pdftext` / PDF 导入 OCR）。它在 `AcApTextRecognitionService` 中注册 `paddleocr` 识别器；Wasm 与 ONNX 模型仅在首次 OCR 时加载。PDF 导入的「识别打散文字」列表会列出每个*可用*的 OCR 选项：本地 PaddleOCR，以及每个已配置且支持图片的 LLM **模型**（例如 `kkidc — model-id`），而不是按服务商只显示一行。

宿主迁移：

- 安装 `@mlightcad/cad-paddleocr-plugin`，并在 `registerLazyLlmPlugin` **之前**调用 `registerLazyPaddleOcrPlugin`，以便未识别的行仍回退到视觉 LLM。安装该包后，`@mlightcad/cad-editor` 会自动完成注册。
- 从同源路径提供 ONNX Runtime Web 的 wasm 文件（示例使用 `./vendor/onnxruntime/`），并通过 `wasmPaths` 传给 `registerLazyPaddleOcrPlugin`。
- 可用 `AcApTextRecognitionService.has(id)` 检查某个识别器是否已注册（例如存在 `paddleocr` 时跳过「OCR 未配置」的 LLM 提示）。

```ts
import { registerLazyPaddleOcrPlugin } from '@mlightcad/cad-paddleocr-plugin/register'
import { registerLazyLlmPlugin } from '@mlightcad/cad-llm-plugin/register'

registerLazyPaddleOcrPlugin(pluginManager, {
  wasmPaths: './vendor/onnxruntime/'
})
registerLazyLlmPlugin(pluginManager)
```

:::

::: info 共享的 AI 模型设置（`@mlightcad/cad-llm-plugin`）
从包含此变更的版本开始，LLM 服务商设置从 `@mlightcad/cad-agent-plugin` 移到新的 **`@mlightcad/cad-llm-plugin`**，CAD 智能体和 `pdftext` 文字识别（OCR）共用同一份配置。新包提供 **LLMSETTINGS** 命令和一个不依赖 UI 框架的设置对话框（`@mlightcad/cad-editor` 的 AI 功能区选项卡中也有入口）；`@mlightcad/cad-simple-viewer` 新增 `AcApLlmSettingsService`，任何功能都可以通过它打开对话框，或检查是否配置了支持图片的模型。

宿主迁移：

- 安装 `@mlightcad/cad-llm-plugin`（现在是 `@mlightcad/cad-agent-plugin` 的 peer 依赖），并在 `registerLazyAgentPlugin` 旁调用 `registerLazyLlmPlugin`。安装该包后，`@mlightcad/cad-editor` 会自动完成注册。
- `registerLazyAgentPlugin` 不再注册文字识别器。识别器 id 改为 `cad-llm`（原为 `cad-agent`），由 `registerLazyLlmPlugin` 注册。`acapAgentRecognizeText` / `cleanRecognizedText` 改为 `@mlightcad/cad-llm-plugin` 中的 `acapLlmRecognizeText` / `acapLlmCleanRecognizedText`。
- 智能体面板中内嵌的设置卡片被对话框取代，齿轮按钮会打开 LLMSETTINGS。
- 已保存的设置不会丢失：`localStorage` 键 `cad-agent-plugin.llm-config` 保持不变。
- 当前使用的模型只支持文本时，OCR 会改用第一个已配置的支持图片的模型。

```ts
import { registerLazyAgentPlugin } from '@mlightcad/cad-agent-plugin/register'
import { registerLazyLlmPlugin } from '@mlightcad/cad-llm-plugin/register'

registerLazyLlmPlugin(pluginManager)
registerLazyAgentPlugin(pluginManager)
```

:::

::: info 输入 PDF：`ipdf` 改为 `PDFIMPORT` / `-PDFIMPORT`
从包含此改动的版本（1.8.0）起，`@mlightcad/cad-pdf-plugin` 的 PDF 导入命令改用 AutoCAD 的名称：

- **PDFIMPORT** 在选择文件后打开“输入 PDF”对话框（`AcUiPdfImportDialog`）：带预览的页面、插入点（X/Y 或在屏幕上指定）、比例和输入方式（复原图纸 / 保留 PDF 视觉效果）。
- **-PDFIMPORT** 保留原 `ipdf` 的命令行提示（页码，以及带“比例”和“模式”选项的插入点），对应类为 `AcApImportPdfPromptCmd`。

迁移：`ipdf` 已不存在。通过 `executeCommand('ipdf')` 并回答提示的脚本应改用 `-pdfimport`；自行渲染功能区的宿主应使用 `pdfimport`（cad-editor 功能区按钮 ID 现为 `cmd-pdfimport`）。命令说明从 `command.ACAD.ipdf` 移到 `command.ACAD.pdfimport` / `command.ACAD.-pdfimport`，提示文本从 `jig.ipdf` 移到 `jig.pdfimport`（对话框文本位于 `jig.pdfimport.dialog`）。`AcApPdfImportConvertor.importFromFilePicker` 现在显示对话框；`importFromCommandLine` 为命令行流程。
:::

::: info 智能块：搜索并转换（`BSEARCH`）
自包含本变更的版本起，`@mlightcad/cad-simple-viewer` 注册 **-BSEARCH**，`@mlightcad/cad-editor` 增加 **BSEARCH**（别名 `BCONVERT`），提供工具选项板中的「搜索并转换」选项卡（列出找到的实例）和「转换为块」对话框（位于功能区「插入」和「AI」选项卡）。

形状匹配已从 `@mlightcad/cad-pdf-plugin` 移至 `@mlightcad/cad-simple-viewer`，请迁移导入：

| `@mlightcad/cad-pdf-plugin`（已弃用）                                      | `@mlightcad/cad-simple-viewer`                                                   |
| -------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `findPdfShapeMatches`                                                      | `acedFindShapeMatches`                                                           |
| `applyPdfAffine`                                                           | `acedApplyAffine2d`                                                              |
| `pdfEntityToFeature`                                                       | `acedEntityToShapeFeature(entity, id, { matchLayer: false })`                    |
| `PdfMatchFeature` / `PdfAffine` / `PdfShapeMatch` / `PdfShapeMatchOptions` | `AcEdShapeFeature` / `AcEdAffine2d` / `AcEdShapeMatch` / `AcEdShapeMatchOptions` |

旧名称仍作为已弃用的别名可用。文字内容已从特征的 `kind` 移到 `label`（默认 `ignoreLabels: false` 时仍需一致）。`@mlightcad/cad-pdf-plugin` 的 `pdfblock` 命令已移除；请改用 `BSEARCH` / `-BSEARCH`（PDF 导入后请关闭按图层匹配——PDF 图层按颜色划分）。
:::

::: info AutoCAD 编组（`GROUP` / `PICKSTYLE` / `GROUPDISPLAYMODE`）
自包含本变更的版本起，`@mlightcad/cad-simple-viewer` 注册 **GROUP**、**-GROUP**、**UNGROUP**、**GROUPEDIT**；当 `PICKSTYLE` 为 `1` 或 `3` 时扩展选择；并对可选编组应用 `GROUPDISPLAYMODE` 夹点。`@mlightcad/cad-editor` 增加 **CLASSICGROUP**（对象编组对话框）以及「开始 → 编组」功能区面板。

需要已注册 `PICKSTYLE`（0–3，默认 `1`）和 `GROUPDISPLAYMODE`（0–2，默认 `2`）的 `@mlightcad/data-model`。关联填充共选（`PICKSTYLE` 2/3）会展开 `AcDbHatch` 上的填充 ↔ 边界软指针（DXF 97/330）。
:::

::: info 关联填充软指针（DXF 71 / 97 / 330）
自包含此变更的版本起，`@mlightcad/data-model` 在 `AcDbHatch` 上按边界路径存储源对象 id（`pathSourceIds` / `setPathSourceIds`），通过 DXF 组码 **71**、**97**、**330** 往返，并在关联边界被修改时通过 `AcDbDatabase.hatchAssociationIndex` 重建填充环（最后一个源被删除时解除关联）。`AcApHatchCmd` 在从所选边界创建关联填充时写入源 id；无法恢复源映射的拾取点模式保持非关联。
:::

::: info 关联阵列（`ARRAY` / `ARRAYRECT` / `ARRAYPOLAR` / `ARRAYPATH` / `ARRAYEDIT` / `ARRAYCLOSE`）
自包含本变更的版本起，`@mlightcad/data-model` 在 `object/assoc/` 下增加 ObjectARX 风格的关联框架（`AcDbAssocNetwork`、`AcDbAssocAction`、`AcDbAssocDependency`、`AcDbAssocArrayActionBody` 以及矩形 / 环形 / 路径参数）。关联阵列仍以匿名 `*U` 块的 `AcDbBlockReference` 绘制；动作体拥有参数，并在评估时重建各项目变换。

`@mlightcad/cad-simple-viewer` 注册 **ARRAY**、**-ARRAY**、**ARRAYRECT**、**ARRAYPOLAR**、**ARRAYPATH**、**ARRAYEDIT**、**ARRAYCLOSE**（别名 `AR` → `ARRAY`）。默认值：**`ARRAYASSOCIATIVITY`**（`0` / `1`，默认 `1`）、**`ARRAYTYPE`**（`0` 矩形 / `1` 路径 / `2` 环形，默认 `0`）、只读 **`ARRAYEDITSTATE`**（`0` / `1`，默认 `0`；宿主用 `setArrayEditState`）。在实现 ARRAYEDIT Source 之前，ARRAYCLOSE 会提示当前不在阵列编辑状态。对关联阵列执行 EXPLODE 会得到独立叶子实体并拆除动作图；阵列夹点可调整列 / 行 / 项目数。`@mlightcad/cad-editor` 在「开始 → 修改」增加 **阵列** 下拉（矩形 / 环形 / 路径）。

宿主迁移：

- 将 `@mlightcad/data-model`（以及加载 DWG 时的 `libredwg-converter`）与 `@mlightcad/cad-simple-viewer` / `@mlightcad/cad-editor` 一起升级——查看器在写命令结束时调用 `AcDbAssocManager.evaluateTopLevelNetwork`。
- 新增公共 API 包括 `AcDbAssocArray.createArray` / `AcDbAssocArrayActionBody.createInstance`、`acdbAllocateAnonymousUserBlockName`，以及 `AcDbCurve` 上的 `getPointAtDist` / `getFirstDeriv`。
- **DWG 说明：** LibreDWG 可能尚不能往返关联对象；从 DWG 打开的阵列可能只显示为普通 INSERT 而无动作体。在扩展 DWG 导入之前，关联阵列持久化请优先使用 DXF。
  :::

::: info `cad.view.capturePreview` 选中预览出图
自包含本变更的版本起，`CadSession.capturePreview` 改为接收选项对象，不再使用单独的 `longSide` 数字参数：

```ts
capturePreview?(options?: {
  longSide?: number
  selection?: boolean
}): Promise<CaptureDrawingPreviewResult>
```

脚本侧使用 `cad.view.capturePreview({ longSide?, selection? })`。在 `cad.selection.replace(ids)` 之后传入 `selection: true`，会通过与 ENTPREVIEW 相同的 batch 预览路径提取选中图元（按场景包围盒取景，而非数据库 `geometricExtents`），并将 PNG 附加到工具结果。空选中返回 `reason: 'no-selection'`。无渲染器的 `createDatabaseSession` 仍会跳过预览。
:::

::: info `cad.view.capturePreview` 按图层出图
自包含本变更的版本起，`CadCapturePreviewOptions` 新增 `layers?: string | string[]`，`CaptureDrawingPreviewFailure` 新增 `'no-layers'`：

```ts
cad.view.capturePreview({ layers: ['WALL', 'DOOR'], longSide: 1024 })
```

只渲染模型空间中这些图层上的图元（块参照只贡献其位于这些图层上的部分），并按这些图层叠加后的范围取景，而不是整张图纸。图层名不区分大小写；不存在的图层名会在脚本运行时抛错；`layers` 不能与 `selection: true` 同时使用。`normalizeCadCapturePreviewOptions` 现在返回 `NormalizedCadCapturePreviewOptions`（`layers` 为去重后的 `string[]`）。自定义的 `CadSession.capturePreview` 实现应处理 `options.layers`，或返回 `reason: 'no-layers'`。查看器实现使用新增的 `AcApEntityPreviewConvertor.captureLayers(layerNames, longSide)`。
:::

::: info 轻量文件打开落地页入口
从 **1.8.0** 起，`@mlightcad/cad-simple-viewer` 为落地页提供不依赖 DocManager 的子路径。请优先使用 **`acuiCreateFileOpenSession`**（延迟 `createDocManager` + 自动打开 / `attachSourcesTo`）。当你自行打开图纸时使用 `AcUiFileOpenLanding`（例如 Vue `MlCadViewer`）：

```ts
import { acuiCreateFileOpenSession } from '@mlightcad/cad-simple-viewer/file-open-panel'
```

在首页 / 文件选择界面使用，使完整查看器在打开图纸之前保持懒加载。Vue 编辑器对应的是 `@mlightcad/cad-editor/locale`，可在不挂载 `MlCadViewer` 时使用 i18n。

完整说明见[文件打开面板](./file-open-panel)。云端源契约见[数据源插件](./data-source-plugin)。
:::

::: warning 包改名：`@mlightcad/cad-viewer` → `@mlightcad/cad-editor`
从 **1.8.0** 开始，为了让包名体现出它真正的功能，原先的 `@mlightcad/cad-viewer` 已改名为 `@mlightcad/cad-editor`。

- **旧包不再更新**：`@mlightcad/cad-viewer` 停在 1.7.x，registry 上不会再出现新版本，所以直接 `pnpm add @mlightcad/cad-viewer@1.8.0` 会报 404——这并不表示项目停止维护，请改用新包名。
- **API 没有任何变化**：只有包名和产物文件名变了，`MlCadViewer`、`i18n` 等导出与用法完全一致。
- **升级时请一次性换名**，与本页其余包一起升级到同一版本：

```diff
  {
    "dependencies": {
-     "@mlightcad/cad-viewer": "1.7.8",
+     "@mlightcad/cad-editor": "1.8.0",
      "@mlightcad/cad-simple-viewer": "1.8.0"
    }
  }
```

```diff
- import { MlCadViewer, i18n } from '@mlightcad/cad-viewer'
+ import { MlCadViewer, i18n } from '@mlightcad/cad-editor'
```

如果你通过 jsDelivr 等 CDN 按版本固定文件路径，请一并修改文件名：

```diff
- https://cdn.jsdelivr.net/npm/@mlightcad/cad-viewer@1.7.8/dist/cad-viewer.js
- https://cdn.jsdelivr.net/npm/@mlightcad/cad-viewer@1.7.8/dist/cad-viewer.css
+ https://cdn.jsdelivr.net/npm/@mlightcad/cad-editor@1.8.0/dist/cad-editor.js
+ https://cdn.jsdelivr.net/npm/@mlightcad/cad-editor@1.8.0/dist/cad-editor.css
```

::: tip 仓库名没有变
GitHub 仓库仍然是 [`mlightcad/cad-viewer`](https://github.com/mlightcad/cad-viewer)，文档站和在线演示也沿用原路径。改名只涉及 **npm 包名**，因此本文档中的仓库链接、issue 链接都可以照旧使用。
:::
:::

::: warning HTML 导出公开 API 重命名（`AcExHtml` / `acexHtml`）
从 **1.8.0** 开始，`@mlightcad/cad-html-core`（并由 `@mlightcad/cad-html-plugin` 再导出）的公开类型与函数统一使用层前缀：`AcExHtml*`（类型）与 `acexHtml*`（函数），与仓库其余部分的命名约定一致。

行为不变，只改符号名。从 1.7.x 升级时请同步修改 import：

```diff
  import {
-   type AcExSnapshot,
-   buildAcExPackage,
-   zipAcExPackageFiles,
-   unzipAcExPackageFiles,
-   packHtml,
-   packHtmlPackage
+   type AcExHtmlSnapshot,
+   acexHtmlBuildPackage,
+   acexHtmlZipPackageFiles,
+   acexHtmlUnzipPackageFiles,
+   acexHtmlPackHtml,
+   acexHtmlPackHtmlPackage
  } from '@mlightcad/cad-html-plugin'
```

其他 HTML-core 辅助函数同样改名（例如 `captureAcExSavedViewExtents` → `acexHtmlCaptureSavedViewExtents`，`buildOsnapCatalog` → `acexHtmlBuildOsnapCatalog`）。命令级 API（如 `AcApHtmlConvertor` 以及 `chtml` / `-chtml`）不受影响。开发指南中展示的新名称面向 **1.8.0+**；若仍使用 1.7.x，请继续用旧符号名。
:::

::: tip 脚本宿主：创建真正的标注实体（`drawDim*`）
自 **1.8.0-preview.2** 之后的版本起，`@mlightcad/cad-script-core` 的 `cad.edit.transaction` 可创建标注实体（此前只能读取快照）：

- `drawDimAligned`、`drawDimLinear`、`drawDimDiameter`、`drawDimRadius`
- `drawDimAngular`、`drawDimArc`、`drawDimOrdinate`

Agent / 脚本应调用这些方法，而不是用直线、箭头和文字拼假标注。直径/半径支持 `center` + `radius`，可直接使用圆快照。详见 [脚本 API](../guide/script/api.md)。
:::

::: tip 脚本宿主：按块统计挂在 `cad.blocks`
包含此改动的版本起，`cad.blocks` 提供每个块的 `entityCount` / `typeCounts` 元数据，不再内嵌实体数组。统计请用这些字段或 `count(pred)`。快照用 `where` / `inBlock(id, pred)`——整空间裸快照会在约 500 条时以 `too_many_matches` 中止。`where` / `count` / `inBox` 只扫模型/图纸空间（块定义用 `inBlock`）。块参照的 `type` 为 `BlockReference`。
:::

::: info SVG File → Open
从 **1.8.0** 起，可通过常规 File → Open / `openDocument` / `openUrl` 打开 `.svg`。矢量转换在新包 [`@mlightcad/cad-svg-converter`](https://github.com/mlightcad/cad-viewer/tree/main/packages/cad-svg-converter)（仅依赖 `@mlightcad/data-model`）。

**使用 `@mlightcad/cad-editor`：** `initializeCadViewer` 会自动注册转换器；请与固定版本组一起安装 `@mlightcad/cad-svg-converter`。

**仅使用 `@mlightcad/cad-simple-viewer`：** 启动时调用一次 `registerSvgConverter()`。

v1 支持子集：`line`、`polyline`/`polygon`/`rect`、`circle`、`ellipse`（非均匀时折线近似）、`path`（细分）、`text`、嵌套 `g` + transform。导出仍用 `@mlightcad/cad-svg-plugin` 的 `csvg`；编辑后保存为 DXF（`cdxf`）或再导出 SVG，无原生 SVG 保存。
:::

::: info HTML/PDF 导出默认跳过空布局
从包含此改动的版本起，HTML 与 PDF 导出新增 **`exportEmptyLayouts`**（默认 **`false`**）。仅含 AutoCAD 默认 `*Paper_Space` 视口的图纸空间布局会被省略，除非将该选项设为 `true`。在导出布局时始终保留模型空间。

迁移：若输出中仍需空白图纸空间选项卡，请传入 `exportEmptyLayouts: true`（导出对话框开关、`-chtml` / `-cpdf` 提示、脚本 `cad.file.saveHtml` / `savePdf`，或导出器 CLI 的 `--export-empty-layouts`）。
:::

::: info PDF 导出拆分为共享核心（浏览器 + Node）
从 **1.8.0** 开始，PDF 导出与 HTML 导出采用相同的分层：共享逻辑放在 `@mlightcad/cad-pdf-core`（选项模型与 database → PDF 管线，**不**依赖 `cad-simple-viewer` / DOM）。两个前端都基于它：

| 包                            | 作用                                                           |
| ----------------------------- | -------------------------------------------------------------- |
| `@mlightcad/cad-pdf-plugin`   | 浏览器端 `cpdf` / `-cpdf` / `pdfimport`（以及 Vue 导出对话框） |
| `@mlightcad/cad-pdf-exporter` | Node 无头 DXF/DWG → PDF — **无需浏览器**                       |

**浏览器集成方——大体不变。** 继续使用 `cpdf` / `-cpdf` / `pdfimport`、`AcApPdfConvertor`、`AcApPdfExportOptions`、`resolveAcApPdfExportOptions`。请把新的 peer `@mlightcad/cad-pdf-core` 与插件一起安装（版本与 `cad-simple-viewer` 相同）。

**对用户有影响的 API / 行为变化：**

- 新增选项 `colorMode: 'color' | 'monochrome'`（默认 `'color'`）。出现在 `cpdf` 对话框、`-cpdf` 的**最后一个**提示（`Color` / `Monochrome`），以及 `AcApPdfExportOptions`。既有 `-cpdf` 脚本须在文字模式提示之后回答该提示（或回车取默认值）。
- 无浏览器的服务端 / CI：请使用 `@mlightcad/cad-pdf-exporter`（`exportFileToPdf`、`convertDatabaseToPdf`），不必再通过 Playwright 驱动 `cpdf`。

```ts
// 浏览器（名称不变）
import {
  AcApPdfConvertor,
  resolveAcApPdfExportOptions
} from '@mlightcad/cad-pdf-plugin'

await new AcApPdfConvertor().convert(
  context,
  resolveAcApPdfExportOptions({ colorMode: 'monochrome' })
)

// Node，无需浏览器
import { exportFileToPdf } from '@mlightcad/cad-pdf-exporter'

await exportFileToPdf('drawing.dwg', 'drawing.pdf', {
  colorMode: 'monochrome'
})
```

直接调用共享管线的高级用法见 `@mlightcad/cad-pdf-core` 的 `acexPdfExportDatabase` / `acexPdfResolveExportOptions`。字体、布局与文字模式细节见各包 README。
:::
