---
title: 'リリース別アップグレード変更履歴'
---

# リリース別アップグレード変更履歴

本書は `@mlightcad/cad-simple-viewer`、`@mlightcad/cad-editor` および関連パッケージの公開 API とモジュールのアップグレード変更をリリースごとに記録します。パッケージ一式を対象バージョンへアップグレードする手順は[同期アップグレードガイド](./upgrade-guide)を参照してください。

## 最新バージョン: オプション、PICKBOX、既定のナビゲーション品質

::: info オプトインの HTML ビューア ホスト ブリッジ
エクスポートしたオフライン HTML ビューアは、親アプリ埋め込み用に origin 検証付き `postMessage` ブリッジをオプトインできます。`AcApHtmlExportOptions` / HTML エクスポーターに `hostBridge: { parentOrigin }` を渡します（正確な `http:` / `https:` origin のみ）。スタンドアロン出力ではオプションを省略し、従来どおりです。ホストは `?toolbar=host` を付けると、接続成功後に組み込みオフライン ツールバーを隠せます。詳細は [HTML ビューア ホストブリッジ](./html-viewer-host-bridge) を参照してください。
:::

::: info PDF のペーパ Layout プロットとモデル空間 Smart フィット
ペーパ空間の PDF ページは、ページ設定の**用紙サイズ**がある場合 AutoCAD の Plot Area = Layout と同様に扱います（MediaBox は `plotPaperSize`、用紙単位 1:1、原点はレイアウト `(0,0)`）。`LAYOUT.plotsettings` を取り込む `@mlightcad/libredwg-web` / `@mlightcad/libredwg-converter` が必要です。用紙サイズがない場合は、クラスタ化した描画範囲にフォールバックします（タイトルブロックを切り落としていた旧来の 1.5× ビューポート INSERT フィルタは削除済み）。

`AcExPdfExportOptions.modelSpaceFit` は `'display' | 'extents' | 'smart'` になりました。**`'extents'`** は真の幾何和集合（AutoCAD Extents）です。**`'smart'`** は従来の外れ値クラスタ動作で、**デフォルト**です（旧デフォルトの誤称 `'extents'` を置き換え）。旧 `'extents'` 名でクラスタを使っていた場合は `'smart'` を明示してください。
:::

::: info Write モードの Auto は画面外の保存モデルビューからフォールバックします
`openViewMode` を省略し Write モードが Saved に解決される場合（デモの **Auto**）、モデル空間の VPORT `*ACTIVE` が変換済み図面範囲の**完全に外側**にあると、ジオメトリ準備後にその範囲へ再フレーミングします。`openViewMode: AcApOpenViewMode.Saved` を明示した場合は、画面外でも保存ビューを復元します。Read/Review の既定（Extents）は変わりません。詳細は[シンプル CAD ビューアの統合](./integrate-simple-cad-viewer.md#viewer-options)を参照してください。
:::

::: info `PICKBOX` は AutoCAD の高さ意味に合わせます
この変更を含むリリース以降（対応する `@mlightcad/data-model` も必要）、`PICKBOX` はオブジェクト選択ターゲットの**全高**（ピクセル）を表し、AutoCAD と同じ意味です（半分サイズではありません）。既定値は **10** から AutoCAD の **3** に変わります（範囲 **0–50**）。オプションダイアログのプレビュー、十字カーソルのピックボックス、ピックヒット半径（`selectionBoxSize` = `PICKBOX / 2`）はすべてこの値に従います。以前の半分サイズ解釈で大きな `PICKBOX` を保存していた場合は、アップグレード後に再調整してください。
:::

::: info 画面移動／オービットの既定は全詳細表示
この変更を含むリリース以降、**`AcApSettings.navigationQuality`** の既定値は **`quality`** です（以前は `performance`）。中ボタンドラッグ中も全詳細を保持します。パフォーマンス／バランスは操作中にそれぞれ 6 / 3 ピクセル未満のオブジェクトを非表示にします。オプション → 表示 とステータスバーの Orbit メニューは同じ三段階制御を共有します。

以前の常時間引き既定に依存していたホスト:

- `AcApSettingManager.instance` に初めてアクセスする前に `configure({ defaults: { navigationQuality: 'performance' } })` を呼び出してください。
- プレビュー版の `isNavigationLodEnabled` を使っていた場合は削除してください。保存済みの値は読み込み時に除去されます。
  :::

::: info 設定可能なマウスの割り当て
このリリースでは `AcApSettings.mouseBindings` も追加します。組み込みの操作は従来どおりです。完全な `AcApSettings` オブジェクトを作成するコードには、たとえば `mouseBindings: acapDefaultMouseBindings()` のように `mouseBindings` を追加してください。`Partial<AcApSettings>` を使う場合は変更不要です。ホストは `acapResolveMouseBindings` で部分的な既定値を検証してから `configure` に渡せます。保存済みのマウス設定はホストの既定値より優先され、ダイアログで組み込みの既定値に戻して保存すると、その値がユーザー設定になります。
:::

## 1.8.2: ナビゲーションと UCS の設定

このリリースでは、設定 `AcApSettings.navigationQuality` と、`AcApSettingManager.configure({ defaults })` によるホスト既定値を追加します。既存のホストで移行は不要です。組み込みの既定値が自動的に適用され、ユーザー設定はホスト既定値より優先されます。`AcTrView2d` の新しいフリー オービット メソッドも追加 API です。`AcApSettingManager.instance` に初めてアクセスする前にホスト既定値を設定してください。後続の既定値変更については、上記の **画面移動／オービットの既定は全詳細表示** も参照してください。

::: info 設定項目の移行
旧ブール設定 `navigationPerformance` は自動的に `navigationQuality` へ移行されます（`true` → `'performance'`、`false` → `'quality'`）。廃止された `ucsIconVisible` / `ucsIconOpacity` は削除されます。ユーザーが `localStorage` を手動で消す必要はありません。
:::

::: info ViewCube ナビゲーション、UCS 表示、UI コマンド
本バージョンでは AutoCAD 風の ViewCube 3D ナビゲーション（26 個のクリック可能な面 / 辺 / 角、ドラッグによる回転、SW 等軸測への復帰）を追加し、`AcTrView2d` に `canOrbit`、`isFreeOrbit`、`setFreeOrbitEnabled` などの増分 API を追加しました。ビューが傾くと UCS アイコンに Z 軸が表示されます。

`@mlightcad/cad-simple-viewer` は `COMMANDLINE` / `COMMANDLINEHIDE`、`RIBBON` / `RIBBONCLOSE`、`SHORTCUTTOOLBAR` / `SHORTCUTTOOLBARHIDE` も登録し、読み取り専用システム変数 `RIBBONSTATE`（常に `isShowRibbon` と同期）を追加しました。

`isShowShortCutToolbar` は携帯端末でのみ、`isShowViewCubeCompass` はデスクトップ ブラウザでのみ有効になります。どちらもビューポート幅ではなくデバイス種別で判定します。既存ホストの移行は不要です。
:::

## 1.8.1: 視覚スタイルとシェーディング

::: info `SHADEMODE` / `VSCURRENT`
本バージョンでは `SHADEMODE`（別名 `SHADE`）と `VSCURRENT`（別名 `VS`）を登録し、サブメッシュの描画を `2Dwireframe` / `3Dwireframe` / `Gouraud` の間で切り替えられるようにしました。また `@mlightcad/cad-simple-viewer` に `AcApVisualStyleService` と `ACAP_MESH_VISUAL_STYLE_PRESETS` を追加しました。視覚スタイルは図面の `ACAD_VISUALSTYLE` 辞書とアクティブ ビューポートの `renderMode` に書き込まれ、DXF で往復します。

ハッチ背景色 `HPBACKGROUNDCOLOR` がビューア、PDF、HTML エクスポートに反映されるようになりました。このバージョンに破壊的なホスト API 変更はありません。`data-model` / `libredwg-converter` / `libredwg-web` は `1.16.9` / `3.16.9` / `0.9.6` に揃えてアップグレードされます。
:::

## 1.8.0: プラグイン UI、PDF インポート/エクスポート、グループと配列

::: info プラグイン UI は `AcApUiRegistry` から提供
この変更を含むリリース以降、プラグインに属するリボン グループ、ファイル → 書き出し、シンプル UI のツールバー ボタン、パレット タブは、そのプラグインの `/register` モジュールが **`AcApUiRegistry`** に宣言します。ホストは登録されたものだけを描画します。インストールされていないパッケージの UI は出ません。

移行:

- `@mlightcad/cad-editor` はエージェント、モデル設定、スクリプト、PDF、HTML、SVG のボタンを内蔵しません。`@mlightcad/cad-pdf-plugin/register`、`@mlightcad/cad-html-plugin/register`、`@mlightcad/cad-svg-plugin/register` を、エージェント / LLM / スクリプト / PaddleOCR と同じ動的 `import()` で読み込みます。エディタをバンドルするときはこれらの指定子を external にしてください。
- `store.features` のフラグ（`agentPlugin`、`llmPlugin`、`paddleOcrPlugin`、`scriptPlugin`）は削除されました。
- プラグインは `/register` で `AcApUiRegistry.register` を呼び、リボングループ、`file.export` のメニュー行、パレットの `mount`、各言語の文言を渡します。`/register` の実行後にボタンが表示されます。重いモジュールはコマンド実行時に読み込まれます。
- シンプル UI の書き出しメニューと追加のツールバー ボタンも同じレジストリを読みます。手書きのエージェント / スクリプト ボタンは外してください。
- `setAgentPaletteOpener` と `setCadScriptPaletteOpener` は、レジストリのパレット id を開かないホスト向けに残します。`cad-editor` とシンプル UI はこれらの id を自ら開きます。
- `chtml` と `cpdf` は `cad-html-plugin` と `cad-pdf-plugin` にあるフレームワーク非依存のダイアログを開きます。ブラウザでは `/register` がこれらのコマンドを登録し、確定時に `-chtml` / `-cpdf` でプラグインを読み込みます。ヘッドレスなホストは `dialog: false` を渡し、`chtml` と `cpdf` をコマンドラインのプロンプトのままにします。Vue ダイアログ `MlExportHtmlDlg` / `MlExportPdfDlg` とエディタ側のコマンドクラスは削除されました。
  :::

::: info シンプル UI が `cad-simple-viewer` に統合
この変更を含むリリース以降、**`@mlightcad/cad-simple-ui-plugin` は削除**されました。ツールバー・ドックタブ・デフォルト `AcApPaletteHost` は **`@mlightcad/cad-simple-viewer`** にあります。`simpleUi` オプション（デフォルト有効）で有効化し、`cad-editor` / CLI などは `simpleUi: false` でオプトアウトしてください。`@mlightcad/cad-simple-viewer/find` サブパスは削除済みのため、検索 API は `@mlightcad/cad-simple-viewer` から import してください。`/simple-ui` と `/find` サブパスは削除済みです。
:::

::: info ドックパネルの chrome が `cad-simple-viewer` へ移動
プレーン DOM の **ドックパネル chrome**（`AcUiDockPanel`）は **`@mlightcad/cad-simple-viewer`** にあります。組み込み simple UI がドックにタブ内容（画層・検索・レビュー・計測）を載せ `AcApPaletteHost` を登録し、`cad-editor` は Vue ツールパレットホストを登録します。

移行の要点：

- `AcUiDockPanel` / `AcUiDockPanelTab` / `AcUiDockPanelSide` は `@mlightcad/cad-simple-viewer` から import。
- i18n キーは **`main.dockPanel.*`**（`main.dockPanel.tab.layers` など）。
- ホスト未登録時の `AcApPaletteService.open` は `AcUiDockPanel`（右ドック / スマホ sheet）を使用。
- 名前付きタブは `AcApPaletteService.openNamedTab`（`ACAP_PALETTE_NAMED_TAB`）で、**登録済みホストが必須**（名前付きタブにドックフォールバックはない）。ホスト付き `HTMLElement` パネルは引き続き `AcApPaletteService.open`。
  :::

::: info ローカル PaddleOCR（`@mlightcad/cad-paddleocr-plugin`）
この変更を含むリリースから、ホストは **`@mlightcad/cad-paddleocr-plugin`** を入れて、分解された PDF 文字をブラウザ内 OCR できます（`pdftext` / PDF 取り込み OCR）。`AcApTextRecognitionService` に `paddleocr` 認識器を登録し、Wasm と ONNX モデルは最初の OCR 時にだけ読み込みます。PDF 取り込みの「分解文字を認識」一覧には、利用可能な OCR ごとに行が出ます：ローカル PaddleOCR と、設定済みで画像対応の LLM **モデル**ごと（例: `kkidc — model-id`）。プロバイダ単位の 1 行ではありません。

移行:

- `@mlightcad/cad-paddleocr-plugin` を入れ、`registerLazyLlmPlugin` の**前に** `registerLazyPaddleOcrPlugin` を呼び出します。読めなかった行は視覚 LLM にフォールバックします。パッケージが入っていれば `@mlightcad/cad-editor` が自動登録します。
- ONNX Runtime Web の wasm を同一オリジンで配信し（デモは `./vendor/onnxruntime/`）、`wasmPaths` を渡します。
- `AcApTextRecognitionService.has(id)` で認識器の有無を確認できます（例: `paddleocr` があるとき LLM の「OCR 未設定」ヒントを出さない）。

```ts
import { registerLazyPaddleOcrPlugin } from '@mlightcad/cad-paddleocr-plugin/register'
import { registerLazyLlmPlugin } from '@mlightcad/cad-llm-plugin/register'

registerLazyPaddleOcrPlugin(pluginManager, {
  wasmPaths: './vendor/onnxruntime/'
})
registerLazyLlmPlugin(pluginManager)
```

:::

::: info 共有 AI モデル設定（`@mlightcad/cad-llm-plugin`）
この変更を含むリリースから、LLM プロバイダの設定は `@mlightcad/cad-agent-plugin` から新しい **`@mlightcad/cad-llm-plugin`** に移り、CAD エージェントと `pdftext` の文字認識（OCR）が同じ設定を共有します。新パッケージは **LLMSETTINGS** コマンドと UI フレームワークに依存しない設定ダイアログ（`@mlightcad/cad-editor` の AI リボン タブからも開けます）を提供し、`@mlightcad/cad-simple-viewer` には `AcApLlmSettingsService` が追加され、どの機能からもダイアログを開いたり、画像対応モデルが設定済みか確認したりできます。

ホストの移行：

- `@mlightcad/cad-llm-plugin`（`@mlightcad/cad-agent-plugin` の peer 依存になりました）をインストールし、`registerLazyAgentPlugin` と一緒に `registerLazyLlmPlugin` を呼び出します。パッケージがインストールされていれば、`@mlightcad/cad-editor` は自動的に登録します。
- `registerLazyAgentPlugin` は文字認識器を登録しなくなりました。認識器の id は `cad-llm`（以前は `cad-agent`）になり、`registerLazyLlmPlugin` が登録します。`acapAgentRecognizeText` / `cleanRecognizedText` は `@mlightcad/cad-llm-plugin` の `acapLlmRecognizeText` / `acapLlmCleanRecognizedText` になりました。
- エージェント パネル内の設定カードはダイアログに置き換わり、歯車ボタンで LLMSETTINGS が開きます。
- 保存済みの設定はそのまま使えます。`localStorage` のキー `cad-agent-plugin.llm-config` は変わりません。
- 使用中のモデルがテキスト専用の場合、OCR は設定済みで最初の画像対応モデルを使用します。

```ts
import { registerLazyAgentPlugin } from '@mlightcad/cad-agent-plugin/register'
import { registerLazyLlmPlugin } from '@mlightcad/cad-llm-plugin/register'

registerLazyLlmPlugin(pluginManager)
registerLazyAgentPlugin(pluginManager)
```

:::

::: info PDF 読み込み：`ipdf` は `PDFIMPORT` / `-PDFIMPORT` に
この変更を含むリリース（1.8.0）から、`@mlightcad/cad-pdf-plugin` の PDF 読み込みコマンドは AutoCAD と同じ名前になります：

- **PDFIMPORT** はファイル選択後に［PDF 読み込み］ダイアログ（`AcUiPdfImportDialog`）を開きます：プレビュー付きのページ、挿入点（X/Y または画面上で指定）、尺度、モード（図面を復元 / PDF の見た目を保持）。
- **-PDFIMPORT** は `ipdf` のコマンド ライン プロンプト（ページ番号と、［尺度］［モード］付きの挿入点）を引き継ぎます。クラスは `AcApImportPdfPromptCmd` です。

移行：`ipdf` はなくなりました。`executeCommand('ipdf')` でプロンプトに答えていたスクリプトは `-pdfimport` を使ってください。独自のリボンを描画するホストは `pdfimport` を使います（cad-editor のリボン項目 ID は `cmd-pdfimport` になりました）。コマンドの説明は `command.ACAD.ipdf` から `command.ACAD.pdfimport` / `command.ACAD.-pdfimport` へ、プロンプト文字列は `jig.ipdf` から `jig.pdfimport` へ移りました（ダイアログの文字列は `jig.pdfimport.dialog`）。`AcApPdfImportConvertor.importFromFilePicker` はダイアログを表示し、`importFromCommandLine` がプロンプトの流れです。
:::

::: info スマート ブロック：検索して変換（`BSEARCH`）
本変更を含むリリース以降、`@mlightcad/cad-simple-viewer` は **-BSEARCH** を登録し、`@mlightcad/cad-editor` はツール パレットの「検索して変換」タブ（見つかったインスタンスの一覧）と「ブロックに変換」ダイアログを備えた **BSEARCH**（別名 `BCONVERT`）を追加します（リボンの「挿入」と「AI」タブ）。

形状照合は `@mlightcad/cad-pdf-plugin` から `@mlightcad/cad-simple-viewer` に移動しました。インポートを移行してください：

| `@mlightcad/cad-pdf-plugin`（非推奨）                                      | `@mlightcad/cad-simple-viewer`                                                   |
| -------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `findPdfShapeMatches`                                                      | `acedFindShapeMatches`                                                           |
| `applyPdfAffine`                                                           | `acedApplyAffine2d`                                                              |
| `pdfEntityToFeature`                                                       | `acedEntityToShapeFeature(entity, id, { matchLayer: false })`                    |
| `PdfMatchFeature` / `PdfAffine` / `PdfShapeMatch` / `PdfShapeMatchOptions` | `AcEdShapeFeature` / `AcEdAffine2d` / `AcEdShapeMatch` / `AcEdShapeMatchOptions` |

旧名は非推奨の別名として引き続き使えます。文字列は特徴の `kind` から `label` に移りました。`@mlightcad/cad-pdf-plugin` の `pdfblock` コマンドは削除されました。代わりに `BSEARCH` / `-BSEARCH` を使ってください（PDF 読み込み後は画層一致をオフにしてください。PDF の画層は色ごとです）。
:::

::: info AutoCAD グループ（`GROUP` / `PICKSTYLE` / `GROUPDISPLAYMODE`）
この変更を含むリリースから、`@mlightcad/cad-simple-viewer` は **GROUP**、**-GROUP**、**UNGROUP**、**GROUPEDIT** を登録し、`PICKSTYLE` が `1` または `3` のとき選択を拡張し、選択可能なグループに `GROUPDISPLAYMODE` グリップを適用します。`@mlightcad/cad-editor` は **CLASSICGROUP**（オブジェクトグループ化ダイアログ）とホーム → グループのリボンパネルを追加します。

`PICKSTYLE`（0–3、既定 `1`）と `GROUPDISPLAYMODE`（0–2、既定 `2`）を登録した `@mlightcad/data-model` が必要です。連想ハッチの同時選択（`PICKSTYLE` 2/3）は、`AcDbHatch` 上のハッチ ↔ 境界ソフトポインタ（DXF 97/330）を展開します。
:::

::: info 連想ハッチのソフトポインタ（DXF 71 / 97 / 330）
この変更を含むリリース以降、`@mlightcad/data-model` は `AcDbHatch` にパス単位の境界ソース id（`pathSourceIds` / `setPathSourceIds`）を保持し、DXF グループ **71** / **97** / **330** で往復し、リンク先境界の変更時に `AcDbDatabase.hatchAssociationIndex` でループを再構築します（最後のソース削除時は連想解除）。`AcApHatchCmd` は選択境界から連想ハッチを作成するときにソース id を付けます。ソースを復元できないピックポイント作成は非連想のままです。
:::

::: info 連想配列（`ARRAY` / `ARRAYRECT` / `ARRAYPOLAR` / `ARRAYPATH` / `ARRAYEDIT` / `ARRAYCLOSE`）
この変更を含むリリースから、`@mlightcad/data-model` は `object/assoc/` 配下に ObjectARX 風の連想フレームワーク（`AcDbAssocNetwork`、`AcDbAssocAction`、`AcDbAssocDependency`、`AcDbAssocArrayActionBody`、矩形 / 極座標 / パスパラメータ）を追加します。連想配列は引き続き匿名 `*U` ブロックの `AcDbBlockReference` として描画され、アクションボディがパラメータを所有し、評価時に各項目の変換を再構築します。

`@mlightcad/cad-simple-viewer` は **ARRAY**、**-ARRAY**、**ARRAYRECT**、**ARRAYPOLAR**、**ARRAYPATH**、**ARRAYEDIT**、**ARRAYCLOSE** を登録します（エイリアス `AR` → `ARRAY`）。既定は **`ARRAYASSOCIATIVITY`**（`0` / `1`、既定 `1`）、**`ARRAYTYPE`**（`0` 矩形 / `1` パス / `2` 極座標、既定 `0`）、読み取り専用 **`ARRAYEDITSTATE`**（`0` / `1`、既定 `0`；ホストは `setArrayEditState`）。ARRAYEDIT Source 実装前は ARRAYCLOSE が配列編集状態ではないと通知します。連想配列の EXPLODE は独立したリーフエンティティを生成しアクショングラフを解体します。配列グリップで列 / 行 / 項目数を調整できます。`@mlightcad/cad-editor` はホーム → 修正に **配列** ドロップダウン（矩形 / 極座標 / パス）を追加します。

ホストの移行：

- `@mlightcad/data-model`（および DWG を開く場合は `libredwg-converter`）を `@mlightcad/cad-simple-viewer` / `@mlightcad/cad-editor` と合わせて更新してください。ビューアは書き込みコマンド終了時に `AcDbAssocManager.evaluateTopLevelNetwork` を呼び出します。
- 新しい公開 API には `AcDbAssocArray.createArray` / `AcDbAssocArrayActionBody.createInstance`、`acdbAllocateAnonymousUserBlockName`、および `AcDbCurve` の `getPointAtDist` / `getFirstDeriv` が含まれます。
- **DWG 注意：** LibreDWG はまだ連想オブジェクトを往復できない場合があります。DWG から開いた配列はアクションボディのない通常の INSERT として見えることがあります。DWG インポートが拡張されるまでは、連想配列の永続化に DXF を優先してください。
  :::

::: info `cad.view.capturePreview` の選択プレビュー
この変更を含むリリースから、`CadSession.capturePreview` は単独の `longSide` 数値ではなくオプションオブジェクトを受け取ります。

```ts
capturePreview?(options?: {
  longSide?: number
  selection?: boolean
}): Promise<CaptureDrawingPreviewResult>
```

スクリプトでは `cad.view.capturePreview({ longSide?, selection? })` を使います。`cad.selection.replace(ids)` の後に `selection: true` を渡すと、ENTPREVIEW と同じ batch プレビュー経路で選択図形を抽出し（シーン境界でフレーミング。データベースの `geometricExtents` ではない）、PNG をツール結果に添付します。選択が空のときは `reason: 'no-selection'` を返します。レンダラのない `createDatabaseSession` では従来どおりプレビューをスキップします。
:::

::: info `cad.view.capturePreview` の画層プレビュー
この変更を含むリリースから、`CadCapturePreviewOptions` に `layers?: string | string[]` が、`CaptureDrawingPreviewFailure` に `'no-layers'` が追加されます。

```ts
cad.view.capturePreview({ layers: ['WALL', 'DOOR'], longSide: 1024 })
```

モデル空間のそれらの画層上の図形だけを描画し（INSERT はそれらの画層上の部分のみ）、図面全体ではなく画層を合わせた範囲でフレーミングします。画層名は大文字小文字を区別しません。存在しない画層名はスクリプト実行中にエラーになります。`layers` は `selection: true` と併用できません。`normalizeCadCapturePreviewOptions` は `NormalizedCadCapturePreviewOptions`（`layers` は重複除去済みの `string[]`）を返すようになりました。独自の `CadSession.capturePreview` 実装は `options.layers` を処理するか、`reason: 'no-layers'` を返してください。ビューア実装は新しい `AcApEntityPreviewConvertor.captureLayers(layerNames, longSide)` を使います。
:::

::: info 軽量なファイルオープン用ランディング入口
**1.8.0** から、`@mlightcad/cad-simple-viewer` はランディングページ向けに DocManager 非依存のサブパスを公開します。**`acuiCreateFileOpenSession`**（遅延 `createDocManager` + 自動オープン / `attachSourcesTo`）を優先してください。図面のオープンを自前で行う場合（例: Vue `MlCadViewer`）は `AcUiFileOpenLanding` を使います。

```ts
import { acuiCreateFileOpenSession } from '@mlightcad/cad-simple-viewer/file-open-panel'
```

ホーム / ファイル選択画面で使い、図面が開くまで本体ビューアを lazy のままにします。Vue エディタ側は `@mlightcad/cad-editor/locale` で、`MlCadViewer` をマウントせずに i18n を使えます。

詳細は[ファイルを開くパネル](./file-open-panel)を参照してください。クラウドソースの契約は[データソースプラグイン](./data-source-plugin)を参照してください。
:::

::: warning パッケージ名の変更: `@mlightcad/cad-viewer` → `@mlightcad/cad-editor`
**1.8.0** から、パッケージ名が実際の機能を表すように、`@mlightcad/cad-viewer` を `@mlightcad/cad-editor` に改名しました。

- **旧パッケージは更新されません。** `@mlightcad/cad-viewer` は 1.7.x で止まり、それ以降のバージョンは registry に公開されないため、`pnpm add @mlightcad/cad-viewer@1.8.0` は 404 になります。プロジェクトが終了したわけではなく、新しい名前を使う必要があるだけです。
- **API は一切変わっていません。** 変わったのはパッケージ名と出力ファイル名だけで、`MlCadViewer` や `i18n` などのエクスポートと使い方は同じです。
- **他のパッケージと同じバージョンに上げる際に、まとめて名前を変更してください:**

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

CDN（jsDelivr、unpkg など）でファイルをバージョン固定している場合は、ファイル名も更新してください:

```diff
- https://cdn.jsdelivr.net/npm/@mlightcad/cad-viewer@1.7.8/dist/cad-viewer.js
- https://cdn.jsdelivr.net/npm/@mlightcad/cad-viewer@1.7.8/dist/cad-viewer.css
+ https://cdn.jsdelivr.net/npm/@mlightcad/cad-editor@1.8.0/dist/cad-editor.js
+ https://cdn.jsdelivr.net/npm/@mlightcad/cad-editor@1.8.0/dist/cad-editor.css
```

::: tip リポジトリ名は変わっていません
GitHub リポジトリは引き続き [`mlightcad/cad-viewer`](https://github.com/mlightcad/cad-viewer) で、ドキュメントサイトとライブデモも既存のパスを維持しています。変わったのは **npm パッケージ名**だけなので、このガイド内のリポジトリや issue へのリンクはすべてそのまま使えます。
:::
:::

::: warning HTML エクスポート公開 API の改名（`AcExHtml` / `acexHtml`）
**1.8.0** から、`@mlightcad/cad-html-core`（`@mlightcad/cad-html-plugin` が再エクスポート）の公開型と関数は、層プレフィックス `AcExHtml*`（型）と `acexHtml*`（関数）を使います。モノレポのほかの層と同じ命名規則です。

挙動は変わりません。シンボル名だけが変わります。1.7.x からアップグレードするときは import を更新してください。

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

ほかの HTML-core ヘルパーも同様です（例: `captureAcExSavedViewExtents` → `acexHtmlCaptureSavedViewExtents`、`buildOsnapCatalog` → `acexHtmlBuildOsnapCatalog`）。`AcApHtmlConvertor` や `chtml` / `-chtml` などのコマンド級 API は影響を受けません。開発ガイドに出てくる新しい名前は **1.8.0+** 向けです。1.7.x では従来のシンボルを使い続けてください。
:::

::: tip スクリプトホスト: 本物の寸法エンティティを作成（`drawDim*`）
**1.8.0-preview.2** 以降のリリースから、`@mlightcad/cad-script-core` の `cad.edit.transaction` で寸法エンティティを作成できます（以前はスナップショットの読み取りのみ）:

- `drawDimAligned`、`drawDimLinear`、`drawDimDiameter`、`drawDimRadius`
- `drawDimAngular`、`drawDimArc`、`drawDimOrdinate`

Agent / スクリプトは線・矢印・文字で寸法を模倣せず、これらを呼び出してください。直径/半径は `center` + `radius` を受け取り、円スナップショットをそのまま渡せます。詳細は [スクリプト API](../guide/script/api.md)。
:::

::: tip スクリプトホスト: ブロック単位の集計は `cad.blocks`
この変更を含むリリースから、`cad.blocks` はブロックごとの `entityCount` / `typeCounts` メタデータを公開し、完全な `entities` 配列は埋め込みません。集計はこれらのフィールドまたは `count(pred)` を使ってください。スナップショットは `where` / `inBlock(id, pred)` — 空間全体の裸スナップショットは約 500 件で `too_many_matches` になります。`where` / `count` / `inBox` はモデル／ペーパー空間のみです。
:::

::: info SVG File → Open
**1.8.0** から、通常の File → Open / `openDocument` / `openUrl` で `.svg` を図面として開けます。変換は新パッケージ [`@mlightcad/cad-svg-converter`](https://github.com/mlightcad/cad-viewer/tree/main/packages/cad-svg-converter)（`@mlightcad/data-model` のみに依存）にあります。`cad-editor` の `initializeCadViewer` は自動登録します。`cad-simple-viewer` のみの場合は起動時に `registerSvgConverter()` を一度呼び出してください。エクスポートは引き続き `cad-svg-plugin` の `csvg` です。
:::

::: info HTML/PDF エクスポートは空のレイアウトを既定でスキップ
この変更を含むリリースから、HTML / PDF エクスポートに **`exportEmptyLayouts`**（既定 **`false`**）が追加されます。AutoCAD 既定の `*Paper_Space` ビューポートだけを含むペーパー空間レイアウトは、オプションを `true` にしない限り省略されます。レイアウトを書き出すときはモデル空間は常に残ります。

移行：空白のペーパー タブも出力に含める場合は `exportEmptyLayouts: true` を渡します（書き出しダイアログのトグル、`-chtml` / `-cpdf` のプロンプト、スクリプトの `cad.file.saveHtml` / `savePdf`、またはエクスポーター CLI の `--export-empty-layouts`）。
:::

::: info PDF エクスポートを共有コアに分割（ブラウザ + Node）
**1.8.0** から、PDF エクスポートは HTML エクスポートと同じ階層になります。共有ロジックは `@mlightcad/cad-pdf-core`（オプションモデルと database → PDF パイプライン。`cad-simple-viewer` / DOM に**依存しません**）にあり、次の 2 つのフロントエンドがそれを使います。

| パッケージ                    | 役割                                                                             |
| ----------------------------- | -------------------------------------------------------------------------------- |
| `@mlightcad/cad-pdf-plugin`   | ブラウザの `cpdf` / `-cpdf` / `pdfimport`（および Vue のエクスポートダイアログ） |
| `@mlightcad/cad-pdf-exporter` | Node のヘッドレス DXF/DWG → PDF — **ブラウザ不要**                               |

**ブラウザ統合側 — ほぼ変更なし。** `cpdf` / `-cpdf` / `pdfimport`、`AcApPdfConvertor`、`AcApPdfExportOptions`、`resolveAcApPdfExportOptions` をそのまま使えます。新しい peer `@mlightcad/cad-pdf-core` をプラグインと同じバージョンで追加インストールしてください。

**ユーザーに影響する API / 挙動の差分:**

- 新しいオプション `colorMode: 'color' | 'monochrome'`（既定 `'color'`）。`cpdf` ダイアログ、`-cpdf` の**最後の**プロンプト（`Color` / `Monochrome`）、および `AcApPdfExportOptions` で利用できます。既存の `-cpdf` スクリプトは、テキストモードの回答のあとにこのプロンプトへ答える（または空行で既定）必要があります。
- ブラウザなしのサーバー / CI: Playwright で `cpdf` を動かす代わりに `@mlightcad/cad-pdf-exporter`（`exportFileToPdf`、`convertDatabaseToPdf`）を使います。

```ts
// ブラウザ（名前は変わらず）
import {
  AcApPdfConvertor,
  resolveAcApPdfExportOptions
} from '@mlightcad/cad-pdf-plugin'

await new AcApPdfConvertor().convert(
  context,
  resolveAcApPdfExportOptions({ colorMode: 'monochrome' })
)

// Node、ブラウザ不要
import { exportFileToPdf } from '@mlightcad/cad-pdf-exporter'

await exportFileToPdf('drawing.dwg', 'drawing.pdf', {
  colorMode: 'monochrome'
})
```

共有パイプラインを直接呼ぶ高度な用途は `@mlightcad/cad-pdf-core` の `acexPdfExportDatabase` / `acexPdfResolveExportOptions` を参照してください。フォント・レイアウト・テキストモードの詳細は各パッケージの README にあります。
:::
