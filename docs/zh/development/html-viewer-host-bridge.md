---
title: "HTML 查看器宿主桥接"
---

# 用宿主桥接嵌入离线 HTML 查看器

导出的离线 HTML 查看器（`chtml` / `@mlightcad/cad-html-plugin`）是自包含页面。当你把它嵌进自己的 Web 应用时，往往希望**父页面**驱动导航、图层、测量、批注和设置，同时把绘图与文件对话框留在 iframe 内。

**HTML 查看器宿主桥接**是为此提供的、可选、且校验来源的 `postMessage` 通道。独立导出不受影响：不传该选项时，桥接不会启动。

本文面向宿主应用开发者。多文件 ACEX 包的打包与静态托管见[构建云端 DWG Web 查看器](./cloud-dwg-web-viewer)。协议类型位于 `@mlightcad/cad-html-core`（`AcExHtmlHostBridge.ts`）。

## 在线演示

在父页面用宿主自有界面操控桥接导出的食堂样例 HTML：

👉 [**HTML 查看器宿主桥接演示**](https://mlightcad.com/mlightcad/host-bridge-demo/)

图库在 CI 中用 `hostBridge.parentOrigin=https://mlightcad.com` 生成 `canteen-bridge.html`（GitHub Pages 会从 github.io 重定向到该域名，浏览器 origin 必须一致）。本地请在 `packages/cad-demo-gallery` 下运行 `HOST_BRIDGE_PARENT_ORIGIN=http://localhost:3000 pnpm export:demo-html` 重新导出。

---

## 适用场景

在以下情况使用宿主桥接：

* 产品外壳拥有界面（功能区、侧栏、移动端工具条），查看器只负责 iframe 内的画布与抽屉
* 需要与外围应用同步主题、语言、图层或布局选择
* 希望从宿主 UI 触发测量 / 批注模式，而不重写离线查看器

用户通过双击 / 邮件打开文件，或不需要程序化控制时，使用普通独立 HTML（或不带桥接的 iframe）即可。

---

## 架构

```mermaid
sequenceDiagram
  participant Host as 父页面
  participant IFrame as 离线 HTML 查看器
  Note over Host,IFrame: 导出时 hostBridge.parentOrigin = 父页面 origin
  IFrame-->>Host: ready（含 state）
  Host->>IFrame: hello
  IFrame-->>Host: ready（含 state）
  Host->>IFrame: command + requestId
  IFrame-->>Host: result（ok / error）+ state
  Note over IFrame: 用户在 iframe 内平移 / 切换 UI
  IFrame-->>Host: state-changed
```

关键属性：

* **可选。** 只有传入 `hostBridge: { parentOrigin }` 的导出才会嵌入 `#mlcad-host-bridge` JSON 配置。未传入则不注册监听。
* **精确 origin。** `parentOrigin` 必须是精确的 `http:` / `https:` origin（协议 + 主机 + 非默认端口）。路径、通配符、凭据与不透明的 `null` origin 在导出与运行时都会被拒绝。
* **仅限直接父窗口。** 查看器只接受来自 `window.parent` 且 origin 匹配的消息。同级 frame 无法驱动桥接。
* **命令白名单。** 未知或格式错误的命令返回 `invalid-command`。绘图 / 文件选择留在 iframe；导入 / 导出命令返回 `awaiting-user`，由用户在查看器内确认。

---

## 1. 导出时启用桥接

导出时传入父页面的 origin。单文件 HTML 与多文件包均支持同一选项。

### 浏览器插件（`chtml` / `AcApHtmlConvertor`）

```ts
import type { AcApHtmlExportOptions } from '@mlightcad/cad-html-plugin'

const options: AcApHtmlExportOptions = {
  exportFormat: 'single', // 或 'multi'
  viewerMode: 'measure',
  hostBridge: {
    // 将承载 iframe 的页面的精确 origin
    parentOrigin: 'https://app.example.com'
  }
}
```

### 无头导出器（`@mlightcad/cad-html-exporter`）

```ts
await exportFileToHtml(inputPath, outputPath, {
  hostBridge: { parentOrigin: 'https://app.example.com' }
})
```

本地开发若使用非默认端口，请一并写入，例如 `http://127.0.0.1:5173`。仅有尾部斜杠的 `https://app.example.com/` 会规范化为 `https://app.example.com`；路径上出现其它内容会报错。

打包器会在 HTML 中写入安全的 JSON 脚本：

```html
<script id="mlcad-host-bridge" type="application/json">
  {"parentOrigin":"https://app.example.com"}
</script>
```

---

## 2. 嵌入查看器并打开通道

尽量把导出的 `viewer.html`（或单个 `.html`）放在独立 origin 上托管，以便 cookie / CSP 边界清晰。从受信任的父页面嵌入：

```html
<iframe
  id="viewer"
  src="https://cdn.example.com/drawings/demo/viewer.html?toolbar=host"
  style="width:100%;height:100%;border:0"
></iframe>
```

`?toolbar=host` 是可选的。父页面成功发送 `hello`（或第一条被接受的命令）后，查看器会移除内置离线工具条与快捷工具，以便由你的外壳接管这些控件。仅监听启动时的 `ready` 不够 — iframe 加载完成后请发送一次 `hello`。图层 / 测量 / 批注抽屉仍可在宿主发送面板命令时在 iframe 内打开。省略该查询参数（或使用 `?toolbar=native`）可在继续使用桥接的同时保留离线工具条。

最小宿主粘合代码：

```ts
import {
  ACEX_HTML_HOST_BRIDGE_CHANNEL,
  ACEX_HTML_HOST_BRIDGE_VERSION,
  type AcExHtmlHostCommand,
  type AcExHtmlHostResponse,
  type AcExHtmlHostState
} from '@mlightcad/cad-html-core'

const CHANNEL = ACEX_HTML_HOST_BRIDGE_CHANNEL
const VERSION = ACEX_HTML_HOST_BRIDGE_VERSION

const iframe = document.querySelector<HTMLIFrameElement>('#viewer')!
const viewerOrigin = new URL(iframe.src).origin

function post(message: object) {
  iframe.contentWindow!.postMessage(message, viewerOrigin)
}

window.addEventListener('message', (event: MessageEvent<AcExHtmlHostResponse>) => {
  if (event.source !== iframe.contentWindow) return
  if (event.origin !== viewerOrigin) return
  if (event.data?.channel !== CHANNEL) return

  switch (event.data.type) {
    case 'ready':
    case 'state-changed':
      renderHostUi(event.data.state)
      break
    case 'result':
      if (event.data.ok) renderHostUi(event.data.state)
      else console.warn(event.data.error)
      break
    case 'error':
      console.warn(event.data.error)
      break
  }
})

// iframe 绘制完成后可选握手；访问门打开时查看器也会在启动时发送一次 ready
post({ channel: CHANNEL, version: VERSION, type: 'hello' })

function sendCommand(command: AcExHtmlHostCommand, requestId = crypto.randomUUID()) {
  post({ channel: CHANNEL, version: VERSION, type: 'command', requestId, command })
}

function renderHostUi(_state: AcExHtmlHostState) {
  // 用可序列化的状态快照驱动功能区 / 状态栏
}
```

`postMessage` 目标务必使用 `viewerOrigin`（不要用 `'*'`）。回程消息始终校验 `event.source` 与 `event.origin`。

---

## 3. 消息协议

| 方向 | `type` | 含义 |
|------|--------|------|
| 宿主 → 查看器 | `hello` | 请求一份新的 `ready` 快照（并标记父页面已连接） |
| 宿主 → 查看器 | `command` | 执行一条白名单操作；需要 `requestId`（1–128 字符） |
| 查看器 → 宿主 | `ready` | 桥接已就绪（或响应 hello）；含 `state` |
| 查看器 → 宿主 | `result` | 命令结束：`ok: true` 带 `outcome` + `state`，或 `ok: false` 带 `error` |
| 查看器 → 宿主 | `state-changed` | 连接后用户或 UI 发生了变化；含 `state` |
| 查看器 → 宿主 | `error` | 与某次请求无关的协议 / 访问问题 |

每条消息都带有：

```ts
{
  channel: 'mlightcad-html-viewer', // ACEX_HTML_HOST_BRIDGE_CHANNEL
  version: 1                       // ACEX_HTML_HOST_BRIDGE_VERSION
}
```

不支持的版本会以 `invalid-message` 拒绝。

### 成功时的 `outcome`

| 值 | 含义 |
|----|------|
| `done` | 命令已在查看器内完成 |
| `awaiting-user` | iframe 内打开了文件 / 颜色 / 文本对话框；请在那里完成 |

对话框打开期间，后续文件操作通常会以 `busy` 失败。

### 错误码

| 代码 | 常见原因 |
|------|----------|
| `invalid-message` | 版本错误、缺少 `requestId` 等 |
| `invalid-command` | 未知命令形态或参数非法 |
| `unsupported` | 当前导出不支持该功能（例如纯查看模式） |
| `not-ready` | 几何 / OSNAP / 选择尚未就绪 |
| `busy` | 已有模态操作打开 |
| `access-blocked` | 密码 / 过期门仍关闭 |
| `operation-failed` | 未预期的运行时失败 |

查看器侧会对命令串行化：布局切换完成后再执行下一条命令。

---

## 4. 命令一览

| 命令 | 说明 |
|------|------|
| `{ type: 'get-state' }` | 返回当前 `AcExHtmlHostState` |
| `{ type: 'set-navigation', mode }` | `'select' \| 'pan' \| 'zoom-window'` |
| `{ type: 'zoom', mode }` | `'saved' \| 'extents' \| 'smart' \| 'in' \| 'out'` |
| `{ type: 'cancel' }` | 取消当前工具 |
| `{ type: 'layer-panel', open }` | 打开 / 关闭图层抽屉 |
| `{ type: 'set-layer', name, visible }` | 切换单个图层 |
| `{ type: 'set-all-layers', visible }` | 显示 / 隐藏全部图层 |
| `{ type: 'zoom-layer', name }` | 缩放到图层范围 |
| `{ type: 'set-layout', id }` | 按块表记录 id 切换布局 |
| `{ type: 'measure-mode', mode }` | `'distance' \| 'continuous' \| 'angle' \| 'arc' \| 'radius' \| 'area' \| 'coordinate'` |
| `{ type: 'measure-panel', open }` | 测量抽屉 |
| `{ type: 'measure-visible', visible }` | 显示 / 隐藏测量图形 |
| `{ type: 'measure-clear' }` | 清除测量 |
| `{ type: 'measure-import' }` / `'measure-export'` | iframe 内文件对话框 → `awaiting-user` |
| `{ type: 'markup-mode', mode }` | `'cloud' \| 'rect' \| 'circle' \| 'callout' \| 'arrow' \| 'text' \| 'stamp'` |
| `{ type: 'markup-panel', open }` | 批注 / 审阅抽屉 |
| `{ type: 'markup-visible', visible }` | 显示 / 隐藏批注 |
| `{ type: 'markup-clear' }` | 清除批注 |
| `{ type: 'markup-import' }` / `'markup-export'` | iframe 内文件对话框 → `awaiting-user` |
| `{ type: 'undo' }` / `'redo'` / `'erase'` | 历史 / 删除选择 |
| `{ type: 'selection-color' }` / `'selection-text-height'` | 打开 iframe 内编辑器 → `awaiting-user` |
| `{ type: 'set-theme', theme }` | `'dark' \| 'light'` |
| `{ type: 'toggle-background' }` | 切换画布墨水 / 背景 |
| `{ type: 'set-locale', locale }` | 离线查看器语言（`en`、`zh` 等） |
| `{ type: 'set-simulated-mouse', enabled }` | 触摸模拟鼠标模式 |
| `{ type: 'set-ortho', enabled }` | 正交模式 |
| `{ type: 'polar-panel', open }` | 极轴角度面板 |
| `{ type: 'set-polar', angle }` | 极轴增量列表中的 `number`，或 `null` 清除 |

测量与批注命令需要 `viewerMode: 'measure'`（默认）。纯查看导出以 `unsupported` 拒绝它们。

---

## 5. 状态快照

`AcExHtmlHostState` 是适合绑定宿主 UI 的可 JSON 序列化摘要：

```ts
{
  viewerMode: 'view' | 'measure'
  readiness: { geometry: boolean; osnap: boolean }
  exportLayouts: boolean
  activeLayoutId: string
  layouts: { id: string; name: string; isModelSpace: boolean }[]
  layers: { name: string; visible: boolean }[]
  layerPanelOpen: boolean
  navigation: 'select' | 'pan' | 'zoom-window'
  camera: { centerX: number; centerY: number; zoom: number }
  measurement: { mode; visible; panelOpen } | null
  markup: { mode; visible; panelOpen } | null
  history: { canUndo: boolean; canRedo: boolean; canErase: boolean }
  settings: {
    theme: 'dark' | 'light'
    locale: string
    simulatedMouse: boolean
    backgroundSwapped: boolean
    ortho: boolean
    polar: boolean
    polarAngle: number | null
    polarPanelOpen: boolean
  }
}
```

在发出交互工具前，请等待 `readiness.geometry`（测量时还有 `readiness.osnap`）为 `true`。切换布局时，块加载期间 readiness 可能暂时清空。

---

## 6. 安全清单

* 用**生产环境**父页面 origin 导出 — 不要用 `*`，也不要长期留着事后忘记更换的预发 origin
* 宿主与查看器 origin 可以不同；桥接在导出时把**父页面** origin 写入 HTML。嵌入的 `#mlcad-host-bridge` 是**客户端信任锚**：任何能改写静态 HTML 的人（CDN 失陷、错误部署、中间人）都可以改掉 `parentOrigin`。请像保护其他已发布图纸包一样保护该产物（私有存储、签名 URL、完整性校验）
* 父页面 origin 变更后请重新导出（或重建包）
* 不要把不可信的第三方消息转发进 iframe
* 受密码 / 过期保护的查看器在门打开前会报告 `access-blocked`；宿主自动化应将其视为硬停止
* 绘图与文件选择不会离开 iframe — 文件选择器留在查看器 origin 与用户手势之下
* 命令会串行执行：较慢的 `set-layout` 会挡住后续命令（包括 `get-state`）。布局加载期间请等待每次 `result`，而不是轮询

未授权的父页面**收不到**任何桥接流量。在外壳外打开时，离线工具条仍可见，图纸仍可使用。

---

## 7. 端到端示例

```ts
// 1) 导出一次（CI / 服务端）
await exportFileToHtml('plan.dwg', 'out/viewer.html', {
  exportFormat: 'single',
  viewerMode: 'measure',
  hostBridge: { parentOrigin: 'https://app.example.com' }
})

// 2) 父页面位于 https://app.example.com
const iframe = document.querySelector('iframe')!
const origin = new URL(iframe.src).origin

iframe.addEventListener('load', () => {
  iframe.contentWindow!.postMessage(
    {
      channel: 'mlightcad-html-viewer',
      version: 1,
      type: 'hello'
    },
    origin
  )
})

document.getElementById('btn-extents')!.onclick = () => {
  iframe.contentWindow!.postMessage(
    {
      channel: 'mlightcad-html-viewer',
      version: 1,
      type: 'command',
      requestId: crypto.randomUUID(),
      command: { type: 'zoom', mode: 'extents' }
    },
    origin
  )
}
```

协议的浏览器覆盖测试见 `packages/cad-editor-demo/e2e/tests/html-host-bridge.spec.ts`。

---

## 相关页面

* [构建云端 DWG Web 查看器](./cloud-dwg-web-viewer) — 多文件 ACEX 打包与静态托管
* [内置插件](./built-in-plugins) — `cad-html-plugin` 概览
* [插件系统](./plugin-system) — 导出插件如何注册
* 包内类型：[`AcExHtmlHostBridge.ts`](https://github.com/mlightcad/cad-viewer/blob/main/packages/cad-html-core/src/AcExHtmlHostBridge.ts)（`@mlightcad/cad-html-core`）
