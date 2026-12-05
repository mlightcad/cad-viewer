---
title: '릴리스별 업그레이드 변경 기록'
---

# 릴리스별 업그레이드 변경 기록

이 문서는 `@mlightcad/cad-simple-viewer`, `@mlightcad/cad-editor` 및 관련 패키지의 공개 API와 모듈 업그레이드 변경 사항을 릴리스별로 기록합니다. 패키지 전체를 대상 버전으로 업그레이드하는 방법은 [동기화 업그레이드 가이드](./upgrade-guide)를 참조하세요.

## 최신 버전: 옵션, PICKBOX 및 기본 탐색 품질

::: info 선택적 HTML 뷰어 호스트 브리지
내보낸 오프라인 HTML 뷰어는 부모 앱 임베딩을 위해 origin 검증 `postMessage` 브리지를 선택할 수 있습니다. `AcApHtmlExportOptions` / HTML exporter에 `hostBridge: { parentOrigin }`을 전달하세요(정확한 `http:` / `https:` origin만). 단독 내보내기는 옵션을 생략하면 이전과 동일합니다. 호스트는 `?toolbar=host`를 붙이면 연결 성공 후 내장 오프라인 도구 모음을 숨길 수 있습니다. [HTML 뷰어 호스트 브리지](./html-viewer-host-bridge)를 참고하세요.
:::

::: info PDF 용지 Layout 플롯과 모델 공간 Smart 맞춤
용지 공간 PDF 페이지는 페이지 설정의 **용지 크기**가 있으면 AutoCAD Plot Area = Layout처럼 처리합니다(MediaBox는 `plotPaperSize`, 용지 단위 1:1, 원점은 배치 `(0,0)`). `LAYOUT.plotsettings`를 가져오는 `@mlightcad/libredwg-web` / `@mlightcad/libredwg-converter`가 필요합니다. 용지 크기가 없으면 클러스터된 그리기 범위로 폴백합니다(제목 블록을 잘라내던 기존 1.5× 뷰포트 INSERT 필터는 제거됨).

`AcExPdfExportOptions.modelSpaceFit`은 이제 `'display' | 'extents' | 'smart'`입니다. **`'extents'`**는 진짜 기하 합집합(AutoCAD Extents)입니다. **`'smart'`**는 이전 이상치 클러스터 동작이며 **기본값**입니다(잘못 이름 붙였던 이전 기본 `'extents'`를 대체). 이전 `'extents'` 이름 아래 클러스터에 의존했다면 `'smart'`를 명시하세요.
:::

::: info Write 모드 Auto는 화면 밖 저장 모델 뷰에서 폴백합니다
`openViewMode`를 생략하고 Write 모드가 Saved로 해석되는 경우(데모의 **Auto**), 모델 공간 VPORT `*ACTIVE`가 변환된 도면 범위**완전히 밖**에 있으면 지오메트리가 준비된 뒤 해당 범위로 다시 프레이밍합니다. `openViewMode: AcApOpenViewMode.Saved`를 명시하면 화면 밖이어도 저장된 뷰를 복원합니다. Read/Review 기본값(Extents)은 그대로입니다. [Simple CAD Viewer 통합](./integrate-simple-cad-viewer.md#viewer-options)을 참고하세요.
:::

::: info `PICKBOX`가 AutoCAD 높이 의미에 맞춰집니다
이 변경이 포함된 릴리스부터(일치하는 `@mlightcad/data-model` 필요) `PICKBOX`는 객체 선택 대상의**전체 높이**(픽셀)이며 AutoCAD와 같은 의미입니다(절반 크기가 아님). 기본값은 **10**에서 AutoCAD의 **3**으로 바뀝니다(범위 **0–50**). 옵션 대화 상자 미리 보기, 십자선 픽박스, 픽 히트 반경(`selectionBoxSize` = `PICKBOX / 2`)이 모두 이 값을 따릅니다. 이전 절반 크기 해석으로 큰 `PICKBOX`를 저장했다면 업그레이드 후 다시 조정하세요.
:::

::: info 초점이동/궤도의 기본값은 전체 세부 표시
이 변경이 포함된 릴리스부터 **`AcApSettings.navigationQuality`** 기본값은 **`quality`**입니다(이전 `performance`). 가운데 단추로 패닝할 때 모든 세부 사항이 유지됩니다. 성능 우선 / 균형은 제스처 중에 각각 6 / 3픽셀 미만 객체를 숨깁니다. 옵션 → 표시와 상태 표시줄 Orbit 메뉴가 동일한 3단 제어를 공유합니다.

이전처럼 항상 간략화에 의존하던 호스트:

- `AcApSettingManager.instance`에 처음 접근하기 전에 `configure({ defaults: { navigationQuality: 'performance' } })`를 호출하세요.
- 미리보기 빌드의 `isNavigationLodEnabled`를 썼다면 제거하세요. 저장된 값은 로드 시 제거됩니다.
  :::

::: info 구성 가능한 마우스 동작
이 릴리스에는 `AcApSettings.mouseBindings`도 추가됩니다. 내장 제스처는 기존 조작을 유지합니다. 완전한 `AcApSettings` 객체를 만드는 코드에는 예를 들어 `mouseBindings: acapDefaultMouseBindings()`처럼 `mouseBindings`를 추가해야 합니다. `Partial<AcApSettings>`를 사용하는 코드는 변경할 필요가 없습니다. 호스트는 `acapResolveMouseBindings`로 일부 기본값을 검증한 다음 `configure`에 전달할 수 있습니다. 저장된 마우스 설정이 호스트 기본값보다 우선하며, 대화 상자에서 내장 기본값을 복원하고 저장하면 해당 값이 사용자 설정이 됩니다.
:::

## 1.8.2: 탐색 및 UCS 기본 설정

이번 릴리스에는 `AcApSettings.navigationQuality` 설정과 `AcApSettingManager.configure({ defaults })`를 통한 호스트 기본값이 추가됩니다. 기존 호스트는 마이그레이션할 필요가 없습니다. 내장 기본값이 자동 적용되고 사용자 설정이 호스트 기본값보다 우선하며 `AcTrView2d`의 새 자유 궤도 메서드는 추가 API입니다. `AcApSettingManager.instance`에 처음 접근하기 전에 호스트 기본값을 구성하세요. 이후 기본값 변경은 위의 **초점이동/궤도의 기본값은 전체 세부 표시**도 참고하세요.

::: info 설정 마이그레이션
이전 불리언 설정 `navigationPerformance`는 자동으로 `navigationQuality`로 마이그레이션됩니다(`true` → `'performance'`, `false` → `'quality'`). 더 이상 사용되지 않는 `ucsIconVisible` / `ucsIconOpacity`는 제거됩니다. 사용자가 `localStorage`를 직접 정리할 필요는 없습니다.
:::

::: info ViewCube 탐색, UCS 표시 및 UI 명령
이 버전은 AutoCAD 스타일의 ViewCube 3D 탐색(클릭 가능한 26개 면 / 모서리 / 꼭짓점, 드래그 회전, SW 등각투영 복귀)을 추가하고, `AcTrView2d`에 `canOrbit`, `isFreeOrbit`, `setFreeOrbitEnabled` 등의 증분 API를 추가하며, 뷰가 기울어지면 UCS 아이콘에 Z축을 표시합니다.

`@mlightcad/cad-simple-viewer`는 또한 `COMMANDLINE` / `COMMANDLINEHIDE`, `RIBBON` / `RIBBONCLOSE`, `SHORTCUTTOOLBAR` / `SHORTCUTTOOLBARHIDE`를 등록하고, 읽기 전용 시스템 변수 `RIBBONSTATE`(항상 `isShowRibbon`과 동기화)를 추가합니다.

`isShowShortCutToolbar`는 이제 휴대용 기기에서만, `isShowViewCubeCompass`는 데스크톱 브라우저에서만 적용됩니다. 둘 다 뷰포트 너비가 아니라 기기 유형으로 판단합니다. 기존 호스트는 마이그레이션이 필요 없습니다.
:::

## 1.8.1: 시각 스타일 및 셰이딩

::: info `SHADEMODE` / `VSCURRENT`
이 버전은 `SHADEMODE`(별칭 `SHADE`)와 `VSCURRENT`(별칭 `VS`)를 등록하여 서브 메시 그리기를 `2Dwireframe` / `3Dwireframe` / `Gouraud` 사이에서 전환할 수 있게 하고, `@mlightcad/cad-simple-viewer`에 `AcApVisualStyleService`와 `ACAP_MESH_VISUAL_STYLE_PRESETS`를 추가합니다. 시각 스타일은 도면의 `ACAD_VISUALSTYLE` 사전과 활성 뷰포트의 `renderMode`에 기록되며 DXF로 왕복됩니다.

해치 배경색 `HPBACKGROUNDCOLOR`가 이제 뷰어, PDF 및 HTML 내보내기에 반영됩니다. 이 버전에는 호스트 API의 호환성 깨지는 변경이 없습니다. `data-model` / `libredwg-converter` / `libredwg-web`은 `1.16.9` / `3.16.9` / `0.9.6`으로 함께 업그레이드됩니다.
:::

## 1.8.0: 플러그인 UI, PDF 가져오기/내보내기, 그룹 및 배열

::: info 플러그인 UI는 `AcApUiRegistry`에서 제공
이 변경이 포함된 릴리스부터, 플러그인에 속한 리본 그룹, 파일 → 내보내기 항목, 심플 UI 도구 모음 버튼, 팔레트 탭은 해당 플러그인의 `/register` 모듈이 **`AcApUiRegistry`**에 선언합니다. 호스트는 등록된 항목만 그립니다. 설치되지 않은 패키지의 UI는 나타나지 않습니다.

마이그레이션:

- `@mlightcad/cad-editor`는 에이전트, 모델 설정, 스크립트, PDF, HTML, SVG 버튼을 더 이상 하드코딩하지 않습니다. `@mlightcad/cad-pdf-plugin/register`, `@mlightcad/cad-html-plugin/register`, `@mlightcad/cad-svg-plugin/register`를 에이전트 / LLM / 스크립트 / PaddleOCR과 같이 동적 `import()`로 불러옵니다. 에디터를 번들할 때 이 지정자는 external로 두세요.
- `store.features` 플래그(`agentPlugin`, `llmPlugin`, `paddleOcrPlugin`, `scriptPlugin`)는 제거되었습니다.
- 플러그인은 `/register`에서 `AcApUiRegistry.register`를 호출해 리본 그룹, `file.export` 메뉴 행, 팔레트 `mount`, 로캘 문구를 등록합니다. `/register`가 실행되면 버튼이 나타나고, 무거운 모듈은 명령 실행 때 불러옵니다.
- 심플 UI의 내보내기 메뉴와 추가 도구 모음 버튼도 같은 레지스트리를 읽습니다. 손으로 넣은 에이전트 / 스크립트 버튼은 제거하세요.
- `setAgentPaletteOpener`와 `setCadScriptPaletteOpener`는 레지스트리 팔레트 id를 열지 않는 호스트를 위해 남습니다. `cad-editor`와 심플 UI는 이 id를 직접 엽니다.
- `chtml`과 `cpdf`는 `cad-html-plugin`과 `cad-pdf-plugin`에 있는 프레임워크 없는 대화상자를 엽니다. 브라우저에서는 `/register`가 이 명령을 등록하고, 확인 시 `-chtml` / `-cpdf`로 플러그인을 불러옵니다. 헤드리스 호스트는 `dialog: false`를 넘겨 `chtml`과 `cpdf`를 명령행 프롬프트로 유지합니다. Vue 대화상자 `MlExportHtmlDlg` / `MlExportPdfDlg`와 편집기 명령 클래스는 제거되었습니다.
  :::

::: info 심플 UI가 `cad-simple-viewer`로 통합됨
이 변경이 포함된 릴리스부터 **`@mlightcad/cad-simple-ui-plugin`이 제거**됩니다. 툴바·도크 탭·기본 `AcApPaletteHost`는 **`@mlightcad/cad-simple-viewer`**에 있습니다. `simpleUi`(기본 켜짐)로 설정하고, `cad-editor`/CLI 등은 `simpleUi: false`로 끄세요. `@mlightcad/cad-simple-viewer/find` 서브경로는 제거되었으므로 찾기 API는 `@mlightcad/cad-simple-viewer`에서 import하세요. `/simple-ui`와 `/find` 서브경로는 제거되었습니다.
:::

::: info Dock 패널 chrome이 `cad-simple-viewer`로 이동
순수 DOM **dock 패널 chrome**(`AcUiDockPanel`)은 **`@mlightcad/cad-simple-viewer`**에 있습니다. 내장 simple UI가 dock에 탭 콘텐츠(도면층·찾기·검토·측정)를 올리고 `AcApPaletteHost`를 등록하며, `cad-editor`는 Vue 도구 팔레트 호스트를 등록합니다.

마이그레이션:

- `AcUiDockPanel` 등은 `@mlightcad/cad-simple-viewer`에서 import.
- i18n 키는 **`main.dockPanel.*`**(예: `main.dockPanel.tab.layers`).
- 호스트가 없으면 `AcApPaletteService.open`이 `AcUiDockPanel`(오른쪽 dock / 폰 sheet)을 사용.
- 이름 있는 탭은 `AcApPaletteService.openNamedTab` / `ACAP_PALETTE_NAMED_TAB`이며 **등록된 호스트가 필요**(이름 있는 탭용 dock 폴백 없음). 호스팅된 `HTMLElement` 패널은 계속 `AcApPaletteService.open`.
  :::

::: info 로컬 PaddleOCR(`@mlightcad/cad-paddleocr-plugin`)
이 변경이 포함된 릴리스부터 호스트는 **`@mlightcad/cad-paddleocr-plugin`**을 설치해 분해된 PDF 문자를 브라우저에서 OCR할 수 있습니다(`pdftext` / PDF 가져오기 OCR). `AcApTextRecognitionService`에 `paddleocr` 인식기를 등록하며, Wasm과 ONNX 모델은 첫 OCR 요청 때만 로드됩니다. PDF 가져오기의 「분해된 문자 인식」 목록에는 _사용 가능한_ OCR마다 항목이 표시됩니다: 로컬 PaddleOCR과 구성된 이미지 지원 LLM **모델** 각각(예: `kkidc — model-id`). 공급자당 한 줄이 아닙니다.

마이그레이션:

- `@mlightcad/cad-paddleocr-plugin`을 설치하고 `registerLazyLlmPlugin` **앞에** `registerLazyPaddleOcrPlugin`을 호출하세요. 읽지 못한 줄은 비전 LLM으로 넘어갑니다. 패키지가 있으면 `@mlightcad/cad-editor`가 자동 등록합니다.
- ONNX Runtime Web wasm을 동일 출처로 제공하고(데모는 `./vendor/onnxruntime/`) `wasmPaths`를 넘기세요.
- `AcApTextRecognitionService.has(id)`로 인식기 등록 여부를 확인할 수 있습니다(예: `paddleocr`가 있으면 LLM의 「OCR 미구성」 힌트를 건너뜀).

```ts
import { registerLazyPaddleOcrPlugin } from '@mlightcad/cad-paddleocr-plugin/register'
import { registerLazyLlmPlugin } from '@mlightcad/cad-llm-plugin/register'

registerLazyPaddleOcrPlugin(pluginManager, {
  wasmPaths: './vendor/onnxruntime/'
})
registerLazyLlmPlugin(pluginManager)
```

:::

::: info 공유 AI 모델 설정(`@mlightcad/cad-llm-plugin`)
이 변경이 포함된 릴리스부터 LLM 공급자 설정이 `@mlightcad/cad-agent-plugin`에서 새 **`@mlightcad/cad-llm-plugin`**으로 옮겨져, CAD 에이전트와 `pdftext` 문자 인식(OCR)이 같은 설정을 공유합니다. 새 패키지는 **LLMSETTINGS** 명령과 UI 프레임워크에 의존하지 않는 설정 대화상자(`@mlightcad/cad-editor`의 AI 리본 탭에서도 열 수 있음)를 제공하며, `@mlightcad/cad-simple-viewer`에는 `AcApLlmSettingsService`가 추가되어 어떤 기능에서든 대화상자를 열거나 이미지 지원 모델이 설정되었는지 확인할 수 있습니다.

호스트 마이그레이션:

- `@mlightcad/cad-llm-plugin`(이제 `@mlightcad/cad-agent-plugin`의 peer 의존성)을 설치하고 `registerLazyAgentPlugin`과 함께 `registerLazyLlmPlugin`을 호출합니다. 패키지가 설치되어 있으면 `@mlightcad/cad-editor`가 자동으로 등록합니다.
- `registerLazyAgentPlugin`은 더 이상 문자 인식기를 등록하지 않습니다. 인식기 id는 `cad-llm`(이전 `cad-agent`)이며 `registerLazyLlmPlugin`이 등록합니다. `acapAgentRecognizeText` / `cleanRecognizedText`는 `@mlightcad/cad-llm-plugin`의 `acapLlmRecognizeText` / `acapLlmCleanRecognizedText`로 바뀌었습니다.
- 에이전트 패널의 내장 설정 카드는 대화상자로 대체되며, 톱니바퀴 버튼이 LLMSETTINGS를 엽니다.
- 저장된 설정은 유지됩니다. `localStorage` 키 `cad-agent-plugin.llm-config`는 바뀌지 않습니다.
- 사용 중인 모델이 텍스트 전용이면 OCR은 설정된 첫 번째 이미지 지원 모델을 사용합니다.

```ts
import { registerLazyAgentPlugin } from '@mlightcad/cad-agent-plugin/register'
import { registerLazyLlmPlugin } from '@mlightcad/cad-llm-plugin/register'

registerLazyLlmPlugin(pluginManager)
registerLazyAgentPlugin(pluginManager)
```

:::

::: info PDF 가져오기: `ipdf`가 `PDFIMPORT` / `-PDFIMPORT`로
이 변경이 포함된 릴리스(1.8.0)부터 `@mlightcad/cad-pdf-plugin`의 PDF 가져오기 명령은 AutoCAD와 같은 이름을 씁니다:

- **PDFIMPORT**는 파일을 고른 뒤 [PDF 가져오기] 대화상자(`AcUiPdfImportDialog`)를 엽니다: 미리보기가 있는 페이지, 삽입점(X/Y 또는 화면상에 지정), 축척, 모드(도면 복원 / PDF 모양 유지).
- **-PDFIMPORT**는 `ipdf`의 명령행 프롬프트(페이지 번호, [축척]·[모드] 옵션이 있는 삽입점)를 유지합니다. 클래스는 `AcApImportPdfPromptCmd`입니다.

마이그레이션: `ipdf`는 더 이상 없습니다. `executeCommand('ipdf')`로 프롬프트에 답하던 스크립트는 `-pdfimport`를 사용하세요. 리본을 직접 그리는 호스트는 `pdfimport`를 사용합니다(cad-editor 리본 항목 ID는 이제 `cmd-pdfimport`). 명령 설명은 `command.ACAD.ipdf`에서 `command.ACAD.pdfimport` / `command.ACAD.-pdfimport`로, 프롬프트 문자열은 `jig.ipdf`에서 `jig.pdfimport`로 옮겨졌습니다(대화상자 문자열은 `jig.pdfimport.dialog`). `AcApPdfImportConvertor.importFromFilePicker`는 이제 대화상자를 표시하고, `importFromCommandLine`이 프롬프트 흐름입니다.
:::

::: info 스마트 블록: 검색 및 변환(`BSEARCH`)
이 변경이 포함된 릴리스부터 `@mlightcad/cad-simple-viewer`는 **-BSEARCH**를 등록하고, `@mlightcad/cad-editor`는 도구 팔레트의 검색 및 변환 탭(찾은 인스턴스 목록)과 블록으로 변환 대화상자가 있는 **BSEARCH**(별칭 `BCONVERT`)를 추가합니다(리본의 삽입 및 AI 탭).

형상 일치가 `@mlightcad/cad-pdf-plugin`에서 `@mlightcad/cad-simple-viewer`로 이동했습니다. 가져오기를 옮기십시오:

| `@mlightcad/cad-pdf-plugin`(사용 중단)                                     | `@mlightcad/cad-simple-viewer`                                                   |
| -------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `findPdfShapeMatches`                                                      | `acedFindShapeMatches`                                                           |
| `applyPdfAffine`                                                           | `acedApplyAffine2d`                                                              |
| `pdfEntityToFeature`                                                       | `acedEntityToShapeFeature(entity, id, { matchLayer: false })`                    |
| `PdfMatchFeature` / `PdfAffine` / `PdfShapeMatch` / `PdfShapeMatchOptions` | `AcEdShapeFeature` / `AcEdAffine2d` / `AcEdShapeMatch` / `AcEdShapeMatchOptions` |

이전 이름은 사용 중단된 별칭으로 계속 동작합니다. 문자열은 특징의 `kind`에서 `label`로 옮겨졌습니다. `@mlightcad/cad-pdf-plugin`의 `pdfblock` 명령은 제거되었습니다. 대신 `BSEARCH` / `-BSEARCH`를 사용하세요(PDF 가져오기 후에는 도면층 일치를 끄세요. PDF 도면층은 색상 기준입니다).
:::

::: info AutoCAD 그룹(`GROUP` / `PICKSTYLE` / `GROUPDISPLAYMODE`)
이 변경이 포함된 릴리스부터 `@mlightcad/cad-simple-viewer`는 **GROUP**, **-GROUP**, **UNGROUP**, **GROUPEDIT**를 등록하고, `PICKSTYLE`이 `1` 또는 `3`일 때 선택을 확장하며, 선택 가능한 그룹에 `GROUPDISPLAYMODE` 그립을 적용합니다. `@mlightcad/cad-editor`는 **CLASSICGROUP**(객체 그룹화 대화상자)과 홈 → 그룹 리본 패널을 추가합니다.

`PICKSTYLE`(0–3, 기본 `1`)과 `GROUPDISPLAYMODE`(0–2, 기본 `2`)가 등록된 `@mlightcad/data-model`이 필요합니다. 연관 해치 동시 선택(`PICKSTYLE` 2/3)은 `AcDbHatch`의 해치 ↔ 경계 soft-pointer(DXF 97/330)를 확장합니다.
:::

::: info 연관 해치 soft-pointer (DXF 71 / 97 / 330)
이 변경이 포함된 릴리스부터 `@mlightcad/data-model`은 `AcDbHatch`에 경로별 소스 경계 id(`pathSourceIds` / `setPathSourceIds`)를 저장하고 DXF 그룹 **71** / **97** / **330**으로 왕복하며, 연결된 경계가 수정되면 `AcDbDatabase.hatchAssociationIndex`로 루프를 재구축합니다(마지막 소스가 삭제되면 연관 해제). `AcApHatchCmd`는 선택한 경계로 연관 해치를 만들 때 소스 id를 붙입니다. 소스를 복구할 수 없는 픽 포인트 생성은 비연관으로 유지됩니다.
:::

::: info 연관 배열(`ARRAY` / `ARRAYRECT` / `ARRAYPOLAR` / `ARRAYPATH` / `ARRAYEDIT` / `ARRAYCLOSE`)
이 변경이 포함된 릴리스부터 `@mlightcad/data-model`은 `object/assoc/` 아래에 ObjectARX 스타일 연관 프레임워크(`AcDbAssocNetwork`, `AcDbAssocAction`, `AcDbAssocDependency`, `AcDbAssocArrayActionBody`, 직사각형 / 극좌표 / 경로 매개변수)를 추가합니다. 연관 배열은 계속 익명 `*U` 블록의 `AcDbBlockReference`로 그려지며, 액션 본문이 매개변수를 소유하고 평가 시 항목 변환을 다시 만듭니다.

`@mlightcad/cad-simple-viewer`는 **ARRAY**, **-ARRAY**, **ARRAYRECT**, **ARRAYPOLAR**, **ARRAYPATH**, **ARRAYEDIT**, **ARRAYCLOSE**를 등록합니다(별칭 `AR` → `ARRAY`). 기본값: **`ARRAYASSOCIATIVITY`**(`0` / `1`, 기본 `1`), **`ARRAYTYPE`**(`0` 직사각형 / `1` 경로 / `2` 극좌표, 기본 `0`), 읽기 전용 **`ARRAYEDITSTATE`**(`0` / `1`, 기본 `0`; 호스트는 `setArrayEditState`). ARRAYEDIT Source 구현 전 ARRAYCLOSE는 배열 편집 상태가 아님을 알립니다. 연관 배열을 EXPLODE하면 독립 리프 엔티티가 되고 액션 그래프가 해제됩니다. 배열 그립으로 열 / 행 / 항목 수를 조정할 수 있습니다. `@mlightcad/cad-editor`는 홈 → 수정에 **배열** 드롭다운(직사각형 / 극좌표 / 경로)을 추가합니다.

호스트 마이그레이션:

- `@mlightcad/data-model`(및 DWG를 열 때 `libredwg-converter`)를 `@mlightcad/cad-simple-viewer` / `@mlightcad/cad-editor`와 함께 올리세요. 뷰어는 쓰기 명령 종료 시 `AcDbAssocManager.evaluateTopLevelNetwork`를 호출합니다.
- 새 공개 API에는 `AcDbAssocArray.createArray` / `AcDbAssocArrayActionBody.createInstance`, `acdbAllocateAnonymousUserBlockName`, `AcDbCurve`의 `getPointAtDist` / `getFirstDeriv`가 포함됩니다.
- **DWG 참고:** LibreDWG가 아직 연관 객체를 왕복하지 못할 수 있습니다. DWG에서 연 배열은 액션 본문 없는 일반 INSERT로 보일 수 있습니다. DWG 가져오기가 확장되기 전에는 연관 배열 보존에 DXF를 우선하세요.
  :::

::: info `cad.view.capturePreview` 선택 미리보기
이 변경이 포함된 릴리스부터 `CadSession.capturePreview`는 단독 `longSide` 숫자 대신 옵션 객체를 받습니다.

```ts
capturePreview?(options?: {
  longSide?: number
  selection?: boolean
}): Promise<CaptureDrawingPreviewResult>
```

스크립트에서는 `cad.view.capturePreview({ longSide?, selection? })`를 사용합니다. `cad.selection.replace(ids)` 이후 `selection: true`를 전달하면 ENTPREVIEW와 같은 batch 미리보기 경로로 선택 엔티티를 추출하고(장면 bounds로 프레이밍, 데이터베이스 `geometricExtents` 아님) PNG를 도구 결과에 첨부합니다. 선택이 비어 있으면 `reason: 'no-selection'`을 반환합니다. 렌더러가 없는 `createDatabaseSession`은 여전히 미리보기를 건너뜁니다.
:::

::: info `cad.view.capturePreview` 도면층 미리보기
이 변경이 포함된 릴리스부터 `CadCapturePreviewOptions`에 `layers?: string | string[]`가, `CaptureDrawingPreviewFailure`에 `'no-layers'`가 추가됩니다.

```ts
cad.view.capturePreview({ layers: ['WALL', 'DOOR'], longSide: 1024 })
```

모델 공간에서 해당 도면층의 객체만 렌더링하며(INSERT는 해당 도면층에 있는 부분만), 도면 전체가 아니라 도면층들을 합친 범위로 프레이밍합니다. 도면층 이름은 대소문자를 구분하지 않으며, 존재하지 않는 이름은 스크립트 실행 중 오류를 발생시키고, `layers`는 `selection: true`와 함께 쓸 수 없습니다. `normalizeCadCapturePreviewOptions`는 이제 `NormalizedCadCapturePreviewOptions`(`layers`는 중복 제거된 `string[]`)를 반환합니다. 사용자 정의 `CadSession.capturePreview` 구현은 `options.layers`를 처리하거나 `reason: 'no-layers'`를 반환해야 합니다. 뷰어 구현은 새 `AcApEntityPreviewConvertor.captureLayers(layerNames, longSide)`를 사용합니다.
:::

::: info 가벼운 파일 열기 랜딩 엔트리
**1.8.0**부터 `@mlightcad/cad-simple-viewer`는 DocManager에 의존하지 않는 랜딩용 서브경로를 제공합니다. **`acuiCreateFileOpenSession`**(지연 `createDocManager` + 자동 열기 / `attachSourcesTo`)을 우선하십시오. 도면을 직접 여는 경우(예: Vue `MlCadViewer`)에는 `AcUiFileOpenLanding`을 사용하십시오.

```ts
import { acuiCreateFileOpenSession } from '@mlightcad/cad-simple-viewer/file-open-panel'
```

홈 / 파일 선택 화면에서 사용해 도면이 열릴 때까지 전체 뷰어를 lazy로 유지하십시오. Vue 에디터 쪽은 `@mlightcad/cad-editor/locale`로 `MlCadViewer` 없이 i18n을 쓸 수 있습니다.

전체 설명은 [파일 열기 패널](./file-open-panel)을 참조하십시오. 클라우드 소스 계약은 [데이터 소스 플러그인](./data-source-plugin)을 참조하십시오.
:::

::: warning 패키지 이름 변경: `@mlightcad/cad-viewer` → `@mlightcad/cad-editor`
**1.8.0**부터 패키지 이름이 실제 기능을 드러내도록 `@mlightcad/cad-viewer`의 이름이 `@mlightcad/cad-editor`로 변경되었습니다.

- **이전 패키지는 더 이상 업데이트되지 않습니다.** `@mlightcad/cad-viewer`는 1.7.x에서 멈추고 이후 버전은 registry에 게시되지 않으므로 `pnpm add @mlightcad/cad-viewer@1.8.0`은 404 오류가 납니다. 프로젝트가 중단된 것이 아니라 이름만 바뀐 것이므로 새 이름을 사용하세요.
- **API는 전혀 바뀌지 않았습니다.** 패키지 이름과 산출물 파일 이름만 변경되었고 `MlCadViewer`, `i18n` 등 내보내기와 사용법은 동일합니다.
- **나머지 패키지와 같은 버전으로 올리면서 이름도 한 번에 변경하세요:**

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

CDN 파일을 버전으로 고정해 사용한다면(jsDelivr, unpkg 등) 파일 이름도 함께 변경하세요:

```diff
- https://cdn.jsdelivr.net/npm/@mlightcad/cad-viewer@1.7.8/dist/cad-viewer.js
- https://cdn.jsdelivr.net/npm/@mlightcad/cad-viewer@1.7.8/dist/cad-viewer.css
+ https://cdn.jsdelivr.net/npm/@mlightcad/cad-editor@1.8.0/dist/cad-editor.js
+ https://cdn.jsdelivr.net/npm/@mlightcad/cad-editor@1.8.0/dist/cad-editor.css
```

::: tip 저장소 이름은 변경되지 않았습니다
GitHub 저장소는 여전히 [`mlightcad/cad-viewer`](https://github.com/mlightcad/cad-viewer)이며 문서 사이트와 라이브 데모도 기존 경로를 유지합니다. **npm 패키지 이름**만 변경되었으므로 이 가이드의 저장소·이슈 링크는 그대로 유효합니다.
:::
:::

::: warning HTML 내보내기 공개 API 이름 변경(`AcExHtml` / `acexHtml`)
**1.8.0**부터 `@mlightcad/cad-html-core`(`@mlightcad/cad-html-plugin`에서 재내보내기)의 공개 타입과 함수는 레이어 접두사 `AcExHtml*`(타입)와 `acexHtml*`(함수)를 사용하며, 모노레포의 다른 부분과 동일한 명명 규칙을 따릅니다.

동작은 그대로이고 심볼 이름만 바뀝니다. 1.7.x에서 업그레이드할 때 import를 갱신하세요.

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

다른 HTML-core 헬퍼도 같습니다(예: `captureAcExSavedViewExtents` → `acexHtmlCaptureSavedViewExtents`, `buildOsnapCatalog` → `acexHtmlBuildOsnapCatalog`). `AcApHtmlConvertor` 및 `chtml` / `-chtml` 같은 명령 수준 API는 영향을 받지 않습니다. 개발 가이드에 나오는 새 이름은 **1.8.0+** 기준이며, 1.7.x에서는 이전 심볼을 계속 사용하세요.
:::

::: tip 스크립트 호스트: 실제 치수 엔티티 생성(`drawDim*`)
**1.8.0-preview.2** 이후 릴리스부터 `@mlightcad/cad-script-core`의 `cad.edit.transaction`으로 치수 엔티티를 만들 수 있습니다(이전에는 스냅샷 읽기만 가능):

- `drawDimAligned`, `drawDimLinear`, `drawDimDiameter`, `drawDimRadius`
- `drawDimAngular`, `drawDimArc`, `drawDimOrdinate`

Agent/스크립트는 선·화살표·문자로 치수를 흉내 내지 말고 이 API를 호출하세요. 지름/반지름은 `center` + `radius`를 받으므로 원 스냅샷을 바로 넘길 수 있습니다. 자세한 내용: [스크립트 API](../guide/script/api.md).
:::

::: tip 스크립트 호스트: 블록별 집계는 `cad.blocks`
이 변경이 포함된 릴리스부터 `cad.blocks`는 블록별 `entityCount` / `typeCounts` 메타데이터를 제공하며 전체 `entities` 배열은 넣지 않습니다. 집계는 이 필드 또는 `count(pred)`를 쓰세요. 스냅샷은 `where` / `inBlock(id, pred)` — 공간 전체 스냅샷은 약 500개에서 `too_many_matches`로 중단됩니다. `where` / `count` / `inBox`는 모형/도면 공간만 스캔합니다.
:::

::: info SVG File → Open
**1.8.0**부터 일반 File → Open / `openDocument` / `openUrl`로 `.svg`를 도면으로 열 수 있습니다. 변환은 새 패키지 [`@mlightcad/cad-svg-converter`](https://github.com/mlightcad/cad-viewer/tree/main/packages/cad-svg-converter)(`@mlightcad/data-model`만 의존)에 있습니다. `cad-editor`의 `initializeCadViewer`가 자동 등록합니다. `cad-simple-viewer`만 쓰는 경우 시작 시 `registerSvgConverter()`를 한 번 호출하세요. 보내기는 계속 `cad-svg-plugin`의 `csvg`입니다.
:::

::: info HTML/PDF 내보내기는 기본적으로 빈 배치를 건너뜀
이 변경이 포함된 릴리스부터 HTML·PDF 내보내기에 **`exportEmptyLayouts`**(기본값 **`false`**)가 추가됩니다. AutoCAD 기본 `*Paper_Space` 뷰포트만 있는 도면 공간 배치는 옵션을 `true`로 켜지 않으면 생략됩니다. 배치를 내보낼 때 모형 공간은 항상 유지됩니다.

마이그레이션: 빈 도면 공간 탭도 결과에 포함하려면 `exportEmptyLayouts: true`를 전달하세요(내보내기 대화상자 토글, `-chtml` / `-cpdf` 프롬프트, 스크립트 `cad.file.saveHtml` / `savePdf`, 또는 exporter CLI의 `--export-empty-layouts`).
:::

::: info PDF 내보내기를 공유 코어로 분리(브라우저 + Node)
**1.8.0**부터 PDF 내보내기는 HTML 내보내기와 같은 계층을 사용합니다. 공유 로직은 `@mlightcad/cad-pdf-core`(옵션 모델과 database → PDF 파이프라인, `cad-simple-viewer` / DOM에 **의존하지 않음**)에 있으며, 다음 두 프론트엔드가 이를 사용합니다.

| 패키지                        | 역할                                                              |
| ----------------------------- | ----------------------------------------------------------------- |
| `@mlightcad/cad-pdf-plugin`   | 브라우저 `cpdf` / `-cpdf` / `pdfimport`(및 Vue 내보내기 대화상자) |
| `@mlightcad/cad-pdf-exporter` | Node 헤드리스 DXF/DWG → PDF — **브라우저 불필요**                 |

**브라우저 통합 측 — 대부분 동일.** `cpdf` / `-cpdf` / `pdfimport`, `AcApPdfConvertor`, `AcApPdfExportOptions`, `resolveAcApPdfExportOptions`를 그대로 사용하세요. 새 peer `@mlightcad/cad-pdf-core`를 플러그인과 같은 버전으로 함께 설치하세요.

**사용자에게 영향을 주는 API / 동작 변경:**

- 새 옵션 `colorMode: 'color' | 'monochrome'`(기본 `'color'`). `cpdf` 대화상자, `-cpdf`의 **마지막** 프롬프트(`Color` / `Monochrome`), 그리고 `AcApPdfExportOptions`에서 사용할 수 있습니다. 기존 `-cpdf` 스크립트는 텍스트 모드 응답 뒤에 이 프롬프트에 답해야 합니다(또는 빈 줄로 기본값).
- 브라우저 없는 서버 / CI: Playwright로 `cpdf`를 돌리는 대신 `@mlightcad/cad-pdf-exporter`(`exportFileToPdf`, `convertDatabaseToPdf`)를 사용하세요.

```ts
// 브라우저(이름 변경 없음)
import {
  AcApPdfConvertor,
  resolveAcApPdfExportOptions
} from '@mlightcad/cad-pdf-plugin'

await new AcApPdfConvertor().convert(
  context,
  resolveAcApPdfExportOptions({ colorMode: 'monochrome' })
)

// Node, 브라우저 불필요
import { exportFileToPdf } from '@mlightcad/cad-pdf-exporter'

await exportFileToPdf('drawing.dwg', 'drawing.pdf', {
  colorMode: 'monochrome'
})
```

공유 파이프라인을 직접 호출하는 고급 사용은 `@mlightcad/cad-pdf-core`의 `acexPdfExportDatabase` / `acexPdfResolveExportOptions`를 참고하세요. 글꼴·레이아웃·텍스트 모드 세부 사항은 각 패키지 README에 있습니다.
:::
