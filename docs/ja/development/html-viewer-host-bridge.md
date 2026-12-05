---
title: "HTML ビューア ホスト ブリッジ"
---

# ホスト ブリッジでオフライン HTML ビューアを埋め込む

エクスポートされたオフライン HTML ビューア（`chtml` / `@mlightcad/cad-html-plugin`）は自己完結型のページです。独自の Web アプリに埋め込む場合、図面操作やファイル ダイアログは iframe 内に残しつつ、**親ページ**からナビゲーション、画層、計測、マークアップ、設定を操作したいことがよくあります。

そのための**HTML ビューア ホスト ブリッジ**は、オプトインでオリジン検証付きの `postMessage` チャネルです。スタンドアロン エクスポートは従来どおりです。このオプションを省略すればブリッジは起動しません。

このガイドはホスト アプリの開発者向けです。複数ファイルの ACEX パッケージのパッケージ化と静的ホスティングについては [クラウド DWG Web ビューアの構築](./cloud-dwg-web-viewer) を参照してください。プロトコル型は `@mlightcad/cad-html-core`（`AcExHtmlHostBridge.ts`）にあります。

## オンライン デモ

ホスト側クローム付きの親ページで、ブリッジ有効の食堂サンプル HTML を操作できます。

👉 [**HTML ビューア ホスト ブリッジ デモ**](https://mlightcad.com/mlightcad/host-bridge-demo/)

ギャラリーは CI で `hostBridge.parentOrigin=https://mlightcad.com` により `canteen-bridge.html` を生成します（GitHub Pages は github.io からリダイレクトするため、ブラウザーの origin はこちらになります）。ローカルでは `packages/cad-demo-gallery` で `HOST_BRIDGE_PARENT_ORIGIN=http://localhost:3000 pnpm export:demo-html` を実行してください。

---

## 利用する場面

ホスト ブリッジは次のような場合に使います。

* 製品のシェルが UI クローム（リボン、サイド パネル、モバイル バー）を所有し、ビューアは iframe 内のキャンバスとドロワーのみである
* テーマ、ロケール、画層、レイアウト選択を周辺アプリと同期する必要がある
* オフライン ビューアを再実装せず、ホスト UI から計測 / マークアップ モードを起動したい

ユーザーがダブルクリックやメールでファイルを開く場合、またはプログラムからの制御が不要な場合は、通常のスタンドアロン HTML（またはブリッジなしの iframe）を選んでください。

---

## アーキテクチャ

```mermaid
sequenceDiagram
  participant Host as 親ページ
  participant IFrame as オフライン HTML ビューア
  Note over Host,IFrame: hostBridge.parentOrigin = ホストのオリジンでエクスポート
  IFrame-->>Host: ready (state)
  Host->>IFrame: hello
  IFrame-->>Host: ready (state)
  Host->>IFrame: command + requestId
  IFrame-->>Host: result (ok / error) + state
  Note over IFrame: ユーザーが iframe 内でパン / UI 切り替え
  IFrame-->>Host: state-changed
```

重要な性質:

* **オプトイン。** `hostBridge: { parentOrigin }` を渡したエクスポートのみが `#mlcad-host-bridge` JSON 設定を埋め込みます。それ以外ではリスナーは登録されません。
* **完全一致のオリジン。** `parentOrigin` は `http:` / `https:` のオリジン（スキーム + ホスト + 非デフォルト ポート）と完全一致する必要があります。パス、ワイルドカード、認証情報、不透明な `null` オリジンはエクスポート時および実行時に拒否されます。
* **直接の親のみ。** ビューアは、そのオリジンの `window.parent` からのメッセージのみを受け付けます。兄弟フレームはブリッジを操作できません。
* **許可リストのコマンド。** 不明または不正なコマンドは `invalid-command` を返します。図面 / ファイル ピッカーは iframe 内に留まります。インポート / エクスポート コマンドは `awaiting-user` を返し、ユーザーがビューア内で確認します。

---

## 1. エクスポート時にブリッジを有効にする

エクスポート時に親ページのオリジンを渡します。単一ファイル HTML と複数ファイル パッケージのどちらでも同じオプションが使えます。

### ブラウザ プラグイン（`chtml` / `AcApHtmlConvertor`）

```ts
import type { AcApHtmlExportOptions } from '@mlightcad/cad-html-plugin'

const options: AcApHtmlExportOptions = {
  exportFormat: 'single', // または 'multi'
  viewerMode: 'measure',
  hostBridge: {
    // iframe をホストするページの完全一致オリジン
    parentOrigin: 'https://app.example.com'
  }
}
```

### ヘッドレス エクスポーター（`@mlightcad/cad-html-exporter`）

```ts
await exportFileToHtml(inputPath, outputPath, {
  hostBridge: { parentOrigin: 'https://app.example.com' }
})
```

ホストをローカルで配信する場合は非デフォルト ポートを含めます（例: `http://127.0.0.1:5173`）。`https://app.example.com/`（末尾スラッシュのみ）は `https://app.example.com` に正規化されます。パスにそれ以外が含まれる場合はエラーです。

パッケージャは安全な JSON スクリプトを HTML に書き込みます:

```html
<script id="mlcad-host-bridge" type="application/json">
  {"parentOrigin":"https://app.example.com"}
</script>
```

---

## 2. ビューアを埋め込みチャネルを開く

可能であればエクスポートした `viewer.html`（または単一の `.html` ファイル）を別オリジンでホストしてください。cookie / CSP の境界が明確になります。信頼できる親から埋め込みます:

```html
<iframe
  id="viewer"
  src="https://cdn.example.com/drawings/demo/viewer.html?toolbar=host"
  style="width:100%;height:100%;border:0"
></iframe>
```

`?toolbar=host` は任意です。親ページが `hello` を正常に送信した後（または最初に受理されたコマンドの後）、ビューアは組み込みのオフライン ツールバーとショートカット UI を除去し、シェルがそれらのコントロールを所有できるようにします。起動時の `ready` だけを待つのは不十分です — iframe の読み込みが完了したら `hello` を送ってください。ドロワー（画層、計測、マークアップ）は、ホストがパネル コマンドを送ったときに引き続き iframe 内で開きます。クエリを省略する（または `?toolbar=native` を使う）と、ブリッジを使いながらオフライン ツールバーを残せます。

最小限のホスト側の接続コード:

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

// iframe の描画後の任意のハンドシェイク。アクセス ゲートが開いているとき、
// ビューアは起動時にも一度 `ready` を送ります。
post({ channel: CHANNEL, version: VERSION, type: 'hello' })

function sendCommand(command: AcExHtmlHostCommand, requestId = crypto.randomUUID()) {
  post({ channel: CHANNEL, version: VERSION, type: 'command', requestId, command })
}

function renderHostUi(_state: AcExHtmlHostState) {
  // シリアライズ可能な state スナップショットからリボン / ステータス バーを駆動する。
}
```

`postMessage` では常に `viewerOrigin` を指定してください（`'*'` は使わない）。返信では常に `event.source` と `event.origin` を検証してください。

---

## 3. メッセージ プロトコル

| 方向 | `type` | 意味 |
|------|--------|------|
| ホスト → ビューア | `hello` | 新しい `ready` スナップショットを要求（親の接続をマーク） |
| ホスト → ビューア | `command` | 許可リストの操作を 1 つ実行。`requestId` が必要（1〜128 文字） |
| ビューア → ホスト | `ready` | ブリッジ起動（または hello 応答）。`state` を含む |
| ビューア → ホスト | `result` | コマンド完了: `ok: true` で `outcome` + `state`、または `ok: false` で `error` |
| ビューア → ホスト | `state-changed` | 接続後にユーザーまたは UI が変更。`state` を含む |
| ビューア → ホスト | `error` | リクエストに紐づかないプロトコル / アクセスの問題 |

すべてのメッセージに含まれるもの:

```ts
{
  channel: 'mlightcad-html-viewer', // ACEX_HTML_HOST_BRIDGE_CHANNEL
  version: 1                       // ACEX_HTML_HOST_BRIDGE_VERSION
}
```

サポートされていないバージョンは `invalid-message` で拒否されます。

### 成功時の `outcome` 値

| 値 | 意味 |
|----|------|
| `done` | コマンドがビューア内で完了した |
| `awaiting-user` | ファイル / 色 / テキスト ダイアログが iframe で開いた。そこで完了する |

ダイアログが開いている間、さらにファイル操作を行うと通常 `busy` で失敗します。

### エラー コード

| コード | 典型的な原因 |
|--------|----------------|
| `invalid-message` | バージョン不一致、`requestId` 欠落、など |
| `invalid-command` | 不明なコマンド形状または不正な引数 |
| `unsupported` | このエクスポートで利用不可（例: 表示専用モード） |
| `not-ready` | ジオメトリ / OSNAP / 選択がまだ準備できていない |
| `busy` | 別のモーダル操作が既に開いている |
| `access-blocked` | パスワード / 有効期限ゲートがまだ閉じている |
| `operation-failed` | 予期しない実行時エラー |

コマンドはビューア側で直列化されます。レイアウト切り替えが終わってから次のコマンドが実行されます。

---

## 4. コマンド一覧

| コマンド | 備考 |
|----------|------|
| `{ type: 'get-state' }` | 現在の `AcExHtmlHostState` を返す |
| `{ type: 'set-navigation', mode }` | `'select' \| 'pan' \| 'zoom-window'` |
| `{ type: 'zoom', mode }` | `'saved' \| 'extents' \| 'smart' \| 'in' \| 'out'` |
| `{ type: 'cancel' }` | アクティブなツールをキャンセル |
| `{ type: 'layer-panel', open }` | 画層ドロワーを開く / 閉じる |
| `{ type: 'set-layer', name, visible }` | 1 つの画層の表示を切り替え |
| `{ type: 'set-all-layers', visible }` | すべての画層を表示 / 非表示 |
| `{ type: 'zoom-layer', name }` | 画層の範囲にズーム |
| `{ type: 'set-layout', id }` | ブロック テーブル レコード id でレイアウトを切り替え |
| `{ type: 'measure-mode', mode }` | `'distance' \| 'continuous' \| 'angle' \| 'arc' \| 'radius' \| 'area' \| 'coordinate'` |
| `{ type: 'measure-panel', open }` | 計測ドロワー |
| `{ type: 'measure-visible', visible }` | 計測グラフィックの表示 / 非表示 |
| `{ type: 'measure-clear' }` | 計測をクリア |
| `{ type: 'measure-import' }` / `'measure-export'` | iframe 内のファイル ダイアログ → `awaiting-user` |
| `{ type: 'markup-mode', mode }` | `'cloud' \| 'rect' \| 'circle' \| 'callout' \| 'arrow' \| 'text' \| 'stamp'` |
| `{ type: 'markup-panel', open }` | マークアップ / レビュー ドロワー |
| `{ type: 'markup-visible', visible }` | マークアップの表示 / 非表示 |
| `{ type: 'markup-clear' }` | マークアップをクリア |
| `{ type: 'markup-import' }` / `'markup-export'` | iframe 内のファイル ダイアログ → `awaiting-user` |
| `{ type: 'undo' }` / `'redo'` / `'erase'` | 履歴 / 選択の消去 |
| `{ type: 'selection-color' }` / `'selection-text-height'` | iframe 内エディタを開く → `awaiting-user` |
| `{ type: 'set-theme', theme }` | `'dark' \| 'light'` |
| `{ type: 'toggle-background' }` | キャンバスのインク / 背景を入れ替え |
| `{ type: 'set-locale', locale }` | オフライン ビューアのロケール（`en`、`zh`、など） |
| `{ type: 'set-simulated-mouse', enabled }` | タッチの模擬マウス モード |
| `{ type: 'set-ortho', enabled }` | 直交モード |
| `{ type: 'polar-panel', open }` | 極座標角度パネル |
| `{ type: 'set-polar', angle }` | 極座標増分リストの `number`、またはクリアするには `null` |

計測とマークアップ コマンドには `viewerMode: 'measure'`（デフォルト）が必要です。表示専用エクスポートでは `unsupported` で拒否されます。

---

## 5. 状態スナップショット

`AcExHtmlHostState` はホスト UI のバインディングに適した JSON シリアライズ可能な要約です:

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

対話ツールを発行する前に、`readiness.geometry`（計測時は `readiness.osnap` も）が `true` になるまで待ってください。レイアウト切り替え中はチャンク読み込みのため一時的に readiness がクリアされることがあります。

---

## 6. セキュリティ チェックリスト

* **本番**の親オリジンでエクスポートする — `*` でも、後でローテーションを忘れがちなステージング オリジンでもないこと
* ホストとビューアのオリジンは異なってよい。ブリッジはエクスポート時に**親**オリジンを HTML に固定する。埋め込まれた `#mlcad-host-bridge` の値は**クライアント側の信頼アンカー**です。静的 HTML を書き換えられる者（CDN の侵害、誤ったデプロイ、MITM）は `parentOrigin` を差し替えられます。他の公開図面パッケージと同様に、成果物を保護してください（非公開ストレージ、署名付き URL、整合性チェック）
* 親オリジンが変わったら再エクスポート（またはパッケージの再ビルド）する
* 信頼できない第三者のメッセージを iframe に転送しない
* パスワード保護 / 期限切れビューアはゲートが開くまで `access-blocked` を報告する。ホストの自動化はここで硬く停止する
* 図面とファイル選択は決して iframe を出ない — ファイル ピッカーをビューアのオリジンとユーザー ジェスチャの下に保つ
* コマンドは直列化されます。遅い `set-layout` は `get-state` を含む後続のコマンドをブロックします。レイアウト読み込み中はポーリングではなく、各 `result` を待つことを推奨します

権限のない親にはブリッジ トラフィックは**一切**届きません。シェル外で開いた場合でも図面が使えるよう、オフライン ツールバーは表示されたままです。

---

## 7. エンドツーエンドの例

```ts
// 1) 一度エクスポート（CI / サーバー）
await exportFileToHtml('plan.dwg', 'out/viewer.html', {
  exportFormat: 'single',
  viewerMode: 'measure',
  hostBridge: { parentOrigin: 'https://app.example.com' }
})

// 2) https://app.example.com の親ページ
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

プロトコルのブラウザ カバレッジは `packages/cad-editor-demo/e2e/tests/html-host-bridge.spec.ts` にあります。

---

## 関連ページ

* [クラウド DWG Web ビューアの構築](./cloud-dwg-web-viewer) — 複数ファイル ACEX パッケージと静的ホスティング
* [組み込みプラグイン](./built-in-plugins) — `cad-html-plugin` の概要
* [プラグイン システム](./plugin-system) — エクスポート プラグインの登録方法
* パッケージ型: `@mlightcad/cad-html-core` の [`AcExHtmlHostBridge.ts`](https://github.com/mlightcad/cad-viewer/blob/main/packages/cad-html-core/src/AcExHtmlHostBridge.ts)