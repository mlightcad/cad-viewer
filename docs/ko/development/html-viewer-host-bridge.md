---
title: "HTML 뷰어 호스트 브리지"
---

# 호스트 브리지로 오프라인 HTML 뷰어 임베딩

내보낸 오프라인 HTML 뷰어(`chtml` / `@mlightcad/cad-html-plugin`)는 독립 실행형 페이지입니다. 자체 웹 앱에 임베딩할 때 도면과 파일 대화상자는 iframe 안에 두고 **부모 페이지**에서 탐색, 도면층, 측정, 마크업, 설정을 제어하고 싶은 경우가 많습니다.

**HTML 뷰어 호스트 브리지**는 이를 위한 옵트인, 오리진 검증 `postMessage` 채널입니다. 단독 내보내기는 그대로입니다. 옵션을 생략하면 브리지는 시작되지 않습니다.

이 가이드는 호스트 앱 개발자용입니다. 다중 파일 ACEX 패키지 패키징 및 정적 호스팅은 [클라우드 DWG 웹 뷰어 구축](./cloud-dwg-web-viewer)을 참조하십시오. 프로토콜 타입은 `@mlightcad/cad-html-core`(`AcExHtmlHostBridge.ts`)에 있습니다.

## 온라인 데모

호스트 소유 크롬이 있는 부모 페이지에서 브리지가 켜진 canteen HTML을 조작해 보세요.

👉 [**HTML 뷰어 호스트 브리지 데모**](https://mlightcad.com/mlightcad/host-bridge-demo/)

갤러리는 CI에서 `hostBridge.parentOrigin=https://mlightcad.com`으로 `canteen-bridge.html`을 만듭니다(GitHub Pages가 github.io에서 리다이렉트하므로 브라우저 origin은 이 도메인입니다). 로컬에서는 `packages/cad-demo-gallery`에서 `HOST_BRIDGE_PARENT_ORIGIN=http://localhost:3000 pnpm export:demo-html`을 실행하세요.

---

## 사용 시기

호스트 브리지는 다음과 같은 경우에 사용합니다.

* 제품 셸이 UI 크롬(리본, 사이드 패널, 모바일 바)을 소유하고 뷰어는 iframe 안의 캔버스와 서랍만 담당
* 테마, 로케일, 도면층, 레이아웃 선택을 주변 앱과 동기화해야 함
* 오프라인 뷰어를 다시 구현하지 않고 호스트 UI에서 측정 / 마크업 모드를 트리거하고 싶음

사용자가 더블 클릭이나 이메일로 파일을 열거나 프로그래밍 방식 제어가 필요 없다면 일반 단독 HTML(또는 브리지 없는 iframe)을 선호하십시오.

---

## 아키텍처

```mermaid
sequenceDiagram
  participant Host as 부모 페이지
  participant IFrame as 오프라인 HTML 뷰어
  Note over Host,IFrame: hostBridge.parentOrigin = 호스트 오리진으로 내보내기
  IFrame-->>Host: ready (state)
  Host->>IFrame: hello
  IFrame-->>Host: ready (state)
  Host->>IFrame: command + requestId
  IFrame-->>Host: result (ok / error) + state
  Note over IFrame: 사용자가 iframe 안에서 팬 / UI 전환
  IFrame-->>Host: state-changed
```

중요한 특성:

* **옵트인.** `hostBridge: { parentOrigin }`을 전달한 내보내기만 `#mlcad-host-bridge` JSON 구성을 포함합니다. 없으면 리스너가 등록되지 않습니다.
* **정확한 오리진.** `parentOrigin`은 `http:` / `https:` 오리진(스킴 + 호스트 + 비기본 포트)과 정확히 일치해야 합니다. 경로, 와일드카드, 자격 증명, 불투명한 `null` 오리진은 내보내기 시와 런타임에 거부됩니다.
* **직접 부모만.** 뷰어는 해당 오리진의 `window.parent`에서 온 메시지만 수락합니다. 형제 프레임은 브리지를 제어할 수 없습니다.
* **허용 목록 명령.** 알 수 없거나 잘못된 명령은 `invalid-command`를 반환합니다. 도면 / 파일 선택기는 iframe에 남고, 가져오기 / 내보내기 명령은 `awaiting-user`를 반환하여 사용자가 뷰어 안에서 확인합니다.

---

## 1. 내보낼 때 브리지 활성화

내보낼 때 부모 페이지의 오리진을 전달합니다. 단일 파일 HTML과 다중 파일 패키지에 동일한 옵션이 적용됩니다.

### 브라우저 플러그인(`chtml` / `AcApHtmlConvertor`)

```ts
import type { AcApHtmlExportOptions } from '@mlightcad/cad-html-plugin'

const options: AcApHtmlExportOptions = {
  exportFormat: 'single', // 또는 'multi'
  viewerMode: 'measure',
  hostBridge: {
    // iframe을 호스트할 페이지의 정확한 오리진
    parentOrigin: 'https://app.example.com'
  }
}
```

### 헤드리스 내보내기(`@mlightcad/cad-html-exporter`)

```ts
await exportFileToHtml(inputPath, outputPath, {
  hostBridge: { parentOrigin: 'https://app.example.com' }
})
```

호스트를 로컬에서 제공할 때는 비기본 포트를 포함하십시오(예: `http://127.0.0.1:5173`). `https://app.example.com/`(끝 슬래시만)은 `https://app.example.com`으로 정규화됩니다. 경로에 그 외 내용이 있으면 오류입니다.

패키저가 HTML에 안전한 JSON 스크립트를 씁니다:

```html
<script id="mlcad-host-bridge" type="application/json">
  {"parentOrigin":"https://app.example.com"}
</script>
```

---

## 2. 뷰어 임베딩 및 채널 열기

가능하면 내보낸 `viewer.html`(또는 단일 `.html` 파일)을 별도 오리진에서 호스팅하십시오. cookie / CSP 경계가 명확해집니다. 신뢰할 수 있는 부모에서 임베딩합니다:

```html
<iframe
  id="viewer"
  src="https://cdn.example.com/drawings/demo/viewer.html?toolbar=host"
  style="width:100%;height:100%;border:0"
></iframe>
```

`?toolbar=host`는 선택 사항입니다. 부모 페이지가 `hello`를 성공적으로 보낸 뒤(또는 첫 번째로 수락된 명령 이후) 뷰어는 내장 오프라인 도구 모음과 단축 UI를 제거하여 셸이 해당 컨트롤을 소유할 수 있게 합니다. 시작 시 `ready`만 기다리는 것으로는 부족합니다 — iframe이 로드된 뒤 `hello`를 한 번 보내십시오. 서랍(도면층, 측정, 마크업)은 호스트가 패널 명령을 보낼 때 여전히 iframe 안에서 열립니다. 쿼리를 생략하거나 `?toolbar=native`를 사용하면 브리지를 쓰면서 오프라인 도구 모음을 유지할 수 있습니다.

최소 호스트 연결 코드:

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

// iframe이 그려진 후 선택적 핸드셰이크. 액세스 게이트가 열려 있으면
// 뷰어는 시작 시에도 한 번 `ready`를 보냅니다.
post({ channel: CHANNEL, version: VERSION, type: 'hello' })

function sendCommand(command: AcExHtmlHostCommand, requestId = crypto.randomUUID()) {
  post({ channel: CHANNEL, version: VERSION, type: 'command', requestId, command })
}

function renderHostUi(_state: AcExHtmlHostState) {
  // 직렬화 가능한 state 스냅샷으로 리본 / 상태 표시줄을 구동합니다.
}
```

`postMessage`에서는 항상 `viewerOrigin`을 대상으로 하십시오(`'*'` 사용 금지). 응답에서는 항상 `event.source`와 `event.origin`을 확인하십시오.

---

## 3. 메시지 프로토콜

| 방향 | `type` | 의미 |
|------|--------|------|
| 호스트 → 뷰어 | `hello` | 새 `ready` 스냅샷 요청(부모 연결 표시) |
| 호스트 → 뷰어 | `command` | 허용 목록 작업 하나 실행. `requestId` 필요(1–128자) |
| 뷰어 → 호스트 | `ready` | 브리지 가동(또는 hello 응답). `state` 포함 |
| 뷰어 → 호스트 | `result` | 명령 완료: `ok: true`와 `outcome` + `state`, 또는 `ok: false`와 `error` |
| 뷰어 → 호스트 | `state-changed` | 연결 후 사용자 또는 UI가 변경. `state` 포함 |
| 뷰어 → 호스트 | `error` | 요청과 무관한 프로토콜 / 액세스 문제 |

모든 메시지에 포함:

```ts
{
  channel: 'mlightcad-html-viewer', // ACEX_HTML_HOST_BRIDGE_CHANNEL
  version: 1                       // ACEX_HTML_HOST_BRIDGE_VERSION
}
```

지원하지 않는 버전은 `invalid-message`로 거부됩니다.

### 성공 시 `outcome` 값

| 값 | 의미 |
|----|------|
| `done` | 명령이 뷰어 안에서 완료됨 |
| `awaiting-user` | iframe에서 파일 / 색 / 텍스트 대화상자가 열림. 그곳에서 완료 |

대화상자가 열려 있는 동안 추가 파일 작업은 일반적으로 `busy`로 실패합니다.

### 오류 코드

| 코드 | 일반적인 원인 |
|------|----------------|
| `invalid-message` | 잘못된 버전, `requestId` 누락 등 |
| `invalid-command` | 알 수 없는 명령 형태 또는 잘못된 인수 |
| `unsupported` | 이 내보내기에서 사용 불가(예: 보기 전용 모드) |
| `not-ready` | 지오메트리 / OSNAP / 선택이 아직 준비되지 않음 |
| `busy` | 다른 모달 작업이 이미 열려 있음 |
| `access-blocked` | 암호 / 만료 게이트가 아직 닫혀 있음 |
| `operation-failed` | 예기치 않은 런타임 실패 |

명령은 뷰어 쪽에서 직렬화됩니다. 레이아웃 전환이 끝난 후 다음 명령이 실행됩니다.

---

## 4. 명령 카탈로그

| 명령 | 참고 |
|------|------|
| `{ type: 'get-state' }` | 현재 `AcExHtmlHostState` 반환 |
| `{ type: 'set-navigation', mode }` | `'select' \| 'pan' \| 'zoom-window'` |
| `{ type: 'zoom', mode }` | `'saved' \| 'extents' \| 'smart' \| 'in' \| 'out'` |
| `{ type: 'cancel' }` | 활성 도구 취소 |
| `{ type: 'layer-panel', open }` | 도면층 서랍 열기 / 닫기 |
| `{ type: 'set-layer', name, visible }` | 한 도면층 표시 전환 |
| `{ type: 'set-all-layers', visible }` | 모든 도면층 표시 / 숨기기 |
| `{ type: 'zoom-layer', name }` | 도면층 범위로 확대 |
| `{ type: 'set-layout', id }` | 블록 테이블 레코드 id로 레이아웃 전환 |
| `{ type: 'measure-mode', mode }` | `'distance' \| 'continuous' \| 'angle' \| 'arc' \| 'radius' \| 'area' \| 'coordinate'` |
| `{ type: 'measure-panel', open }` | 측정 서랍 |
| `{ type: 'measure-visible', visible }` | 측정 그래픽 표시 / 숨기기 |
| `{ type: 'measure-clear' }` | 측정 지우기 |
| `{ type: 'measure-import' }` / `'measure-export'` | iframe의 파일 대화상자 → `awaiting-user` |
| `{ type: 'markup-mode', mode }` | `'cloud' \| 'rect' \| 'circle' \| 'callout' \| 'arrow' \| 'text' \| 'stamp'` |
| `{ type: 'markup-panel', open }` | 마크업 / 검토 서랍 |
| `{ type: 'markup-visible', visible }` | 마크업 표시 / 숨기기 |
| `{ type: 'markup-clear' }` | 마크업 지우기 |
| `{ type: 'markup-import' }` / `'markup-export'` | iframe의 파일 대화상자 → `awaiting-user` |
| `{ type: 'undo' }` / `'redo'` / `'erase'` | 기록 / 선택 지우기 |
| `{ type: 'selection-color' }` / `'selection-text-height'` | iframe 내 편집기 열기 → `awaiting-user` |
| `{ type: 'set-theme', theme }` | `'dark' \| 'light'` |
| `{ type: 'toggle-background' }` | 캔버스 잉크 / 배경 교환 |
| `{ type: 'set-locale', locale }` | 오프라인 뷰어 로케일(`en`, `zh` 등) |
| `{ type: 'set-simulated-mouse', enabled }` | 터치 시뮬레이션 마우스 모드 |
| `{ type: 'set-ortho', enabled }` | 직교 모드 |
| `{ type: 'polar-panel', open }` | 극좌표 각도 패널 |
| `{ type: 'set-polar', angle }` | 극좌표 증분 목록의 `number`, 또는 `null`로 지우기 |

측정 및 마크업 명령은 `viewerMode: 'measure'`(기본값)가 필요합니다. 보기 전용 내보내기에서는 `unsupported`로 거부됩니다.

---

## 5. 상태 스냅샷

`AcExHtmlHostState`는 호스트 UI 바인딩에 적합한 JSON 직렬화 가능 요약입니다:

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

대화형 도구를 보내기 전에 `readiness.geometry`(측정 시 `readiness.osnap`도)가 `true`가 될 때까지 기다리십시오. 레이아웃 전환 중 청크 로드로 readiness가 일시적으로 비워질 수 있습니다.

---

## 6. 보안 체크리스트

* **프로덕션** 부모 오리진으로 내보내기 — `*`가 아니고, 나중에 로테이션을 잊기 쉬운 스테이징 오리진도 아님
* 호스트와 뷰어 오리진은 달라도 됨. 브리지는 내보낼 때 **부모** 오리진을 HTML에 고정합니다. 임베드된 `#mlcad-host-bridge` 값은 **클라이언트 측 신뢰 앵커**입니다. 정적 HTML을 바꿀 수 있는 사람(CDN 침해, 잘못된 배포, MITM)은 `parentOrigin`을 바꿀 수 있습니다. 다른 게시된 도면 패키지와 같이 산출물을 보호하십시오(비공개 저장소, 서명된 URL, 무결성 검사)
* 부모 오리진이 바뀌면 다시 내보내기(또는 패키지 재빌드)
* 신뢰할 수 없는 제3자 메시지를 iframe으로 전달하지 않기
* 암호 보호 / 만료 뷰어는 게이트가 열릴 때까지 `access-blocked` 보고. 호스트 자동화는 여기서 확실히 중단
* 도면과 파일 선택은 iframe을 벗어나지 않음 — 파일 선택기를 뷰어 오리진과 사용자 제스 아래에 유지
* 명령은 직렬화됩니다. 느린 `set-layout`은 `get-state`를 포함한 이후 명령을 막습니다. 레이아웃 로드 중에는 폴링 대신 각 `result`를 기다리는 편이 좋습니다

권한 없는 부모에는 브리지 트래픽이 **전혀** 가지 않습니다. 셸 밖에서 열어도 도면을 사용할 수 있도록 오프라인 도구 모음은 표시된 채로 둡니다.

---

## 7. 엔드투엔드 예제

```ts
// 1) 한 번 내보내기(CI / 서버)
await exportFileToHtml('plan.dwg', 'out/viewer.html', {
  exportFormat: 'single',
  viewerMode: 'measure',
  hostBridge: { parentOrigin: 'https://app.example.com' }
})

// 2) https://app.example.com 의 부모 페이지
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

프로토콜의 브라우저 커버리지는 `packages/cad-editor-demo/e2e/tests/html-host-bridge.spec.ts`에 있습니다.

---

## 관련 페이지

* [클라우드 DWG 웹 뷰어 구축](./cloud-dwg-web-viewer) — 다중 파일 ACEX 패키징 및 정적 호스팅
* [내장 플러그인](./built-in-plugins) — `cad-html-plugin` 개요
* [플러그인 시스템](./plugin-system) — 내보내기 플러그인 등록 방식
* 패키지 타입: `@mlightcad/cad-html-core`의 [`AcExHtmlHostBridge.ts`](https://github.com/mlightcad/cad-viewer/blob/main/packages/cad-html-core/src/AcExHtmlHostBridge.ts)