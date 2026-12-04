export default {
  ACAD: {
    '-hatch': {
      description:
        'リボン UI を使わずにコマンド ライン オプションでハッチングを作成します'
    },
    '-layer': {
      description: 'コマンド ライン オプションで画層を管理します'
    },
    about: {
      description: 'mlightcad に関する情報を表示します'
    },
    options: {
      description: 'プログラムの設定をカスタマイズします'
    },
    acadver: {
      description:
        '図面データベースのバージョン識別子を保存します (読み込み専用)'
    },
    annoallvisible: {
      description:
        '現在の注釈尺度をサポートしない異尺度対応オブジェクトを表示するかどうかをコントロールします'
    },
    angbase: {
      description: '現在の UCS を基準にして基準角度 0 の方向を設定します'
    },
    angdir: {
      description:
        '正の角度を時計回りに測定するか反時計回りに測定するかを設定します'
    },
    array: {
      description:
        'オブジェクトのコピーを矩形、極座標、またはパスのパターンで作成します',
      prompt: 'オブジェクトを選択'
    },
    '-array': {
      description:
        'コマンドラインで配列を作成します（矩形、極座標、またはパス）',
      prompt: 'オブジェクトを選択'
    },
    arrayrect: {
      description: '選択したオブジェクトの矩形配列を作成します',
      prompt: 'オブジェクトを選択'
    },
    arraypolar: {
      description: '中心点の周りに選択したオブジェクトの極座標配列を作成します',
      prompt: 'オブジェクトを選択'
    },
    arraypath: {
      description: 'パスに沿って選択したオブジェクトの配列を作成します',
      prompt: 'オブジェクトを選択'
    },
    arrayedit: {
      description: '関連付け配列オブジェクトとそのソース項目を編集します',
      prompt: '配列を選択'
    },
    arrayclose: {
      description:
        '配列のソースオブジェクトへの変更を保存または破棄し、配列編集状態を終了します'
    },
    arrayassociativity: {
      description:
        '新規配列を既定で関連付けにするかどうかを制御します（0 = しない、1 = する）'
    },
    arrayeditstate: {
      description: '図面が配列ソース編集状態かどうかを示します（読み取り専用）'
    },
    arraytype: {
      description:
        'ARRAY の既定タイプを設定します（0 = 矩形、1 = パス、2 = 極座標）'
    },
    arc: {
      description: '円弧を作成します'
    },
    aunits: {
      description: '角度の表示形式を設定します'
    },
    auprec: {
      description: '角度の表示精度を設定します (AUNITS と組み合わせて使用)'
    },
    bmpout: {
      description: 'BMP に書き出します'
    },
    cannoscale: {
      description: '現在の注釈尺度の名前を設定します'
    },
    cdxf: {
      description: '現在の図面を DXF に書き出します'
    },
    cpdf: {
      description: '現在の図面を PDF に書き出します'
    },
    '-cpdf': {
      description: 'コマンド ライン オプションで現在の図面を PDF に書き出します'
    },
    cecolor: {
      description: '新しく作成するオブジェクトの既定の色を設定します'
    },
    celtscale: {
      description: '新しく作成するオブジェクトの線種尺度をコントロールします'
    },
    celtype: {
      description: '新しく作成するオブジェクトの線種を設定します'
    },
    celweight: {
      description: '新しく作成するオブジェクトの既定の線の太さを設定します'
    },
    cetransparency: {
      description: '新しく作成するオブジェクトの透過性を設定します'
    },
    cachefont: {
      description:
        '文字のレンダリング用にローカル フォント ファイルを IndexedDB にキャッシュします'
    },
    circle: {
      description: '中心と半径を指定して円を作成します'
    },
    clayer: {
      description:
        '新しいオブジェクトと編集操作で使用する現在の画層を設定します'
    },
    cmleaderstyle: {
      description: '現在のマルチ引出線スタイルの名前を設定します'
    },
    cmlscale: {
      description: 'マルチラインの全体の幅をコントロールします'
    },
    cmlstyle: {
      description: '現在のマルチライン スタイルの名前を設定します'
    },
    colortheme: {
      description:
        'ユーザ インタフェースのカラー テーマ (ダークまたはライト) をコントロールします'
    },
    commandpreview: {
      description:
        '特定のコマンドの実行結果プレビューを表示するかどうかをコントロールします'
    },
    commandline: {
      description: 'コマンド ライン ウィンドウを表示します'
    },
    commandlinehide: {
      description: 'コマンド ライン ウィンドウを非表示にします'
    },
    comparehatch: {
      description:
        '図面比較にハッチング オブジェクトを含めるかどうかをコントロールします'
    },
    compareprops: {
      description:
        '図面間の差分として認識する非ジオメトリ プロパティの変更をコントロールします'
    },
    comparercmargin: {
      description:
        '比較図面で変更セット境界とリビジョン雲の間のオフセットを設定します'
    },
    comparetext: {
      description:
        '図面比較に文字オブジェクトを含めるかどうかをコントロールします'
    },
    comparetolerance: {
      description: '2 つの図面を比較するときの小数点以下の許容差を設定します'
    },
    copy: {
      description: '選択したオブジェクトを新しい位置に複写します',
      prompt: 'オブジェクトを選択'
    },
    copybase: {
      description:
        '指定した基点とともに選択したオブジェクトをクリップボードにコピー',
      prompt: 'オブジェクトを選択'
    },
    copyclip: {
      description: '選択したオブジェクトをクリップボードにコピー',
      prompt: 'オブジェクトを選択'
    },
    cursorsize: {
      description: '画面サイズに対する十字カーソルのサイズ（パーセント）を設定します'
    },
    cutclip: {
      description:
        '選択したオブジェクトをクリップボードにコピーし、図面から削除',
      prompt: 'オブジェクトを選択'
    },
    pasteblock: {
      description: 'クリップボードのオブジェクトをブロックとして貼り付け'
    },
    pasteclip: {
      description: 'クリップボードのオブジェクトを現在の図面に貼り付け'
    },
    pasteorig: {
      description:
        '元の図面の座標を使用してクリップボードのオブジェクトを貼り付け'
    },
    csvg: {
      description: '現在の図面を SVG に変換します'
    },
    chtml: {
      description:
        '現在の図面をオフラインで使用できる単独の HTML ファイルに書き出します'
    },
    '-chtml': {
      description:
        'コマンド ライン オプションで現在の図面を HTML に書き出します'
    },
    dimlinear: {
      description: '長さ寸法を作成します'
    },
    dimaligned: {
      description: '平行寸法を作成します'
    },
    dimradius: {
      description: '円または円弧の半径寸法を作成します'
    },
    dimdiameter: {
      description: '円または円弧の直径寸法を作成します'
    },
    dimangular: {
      description: '角度寸法を作成します'
    },
    dimarc: {
      description: '弧長寸法を作成します'
    },
    dimordinate: {
      description: '座標寸法を作成します'
    },
    dimcontinue: {
      description: '直列寸法を作成します'
    },
    dimbaseline: {
      description: '並列寸法を作成します'
    },
    dimstyle: {
      description: '現在の寸法スタイルの名前を設定します'
    },
    dwgname: {
      description: '現在の図面ファイルの名前を保存します (読み込み専用)'
    },
    find: {
      description: '文字検索のドッキング パネルを開きます'
    },
    layer: {
      description: '画層マネージャのドッキング パネルを開くか閉じます'
    },
    layouttab: {
      description: 'モデル タブとレイアウト タブの表示をコントロールします'
    },
    loginname: {
      description: 'ユーザのログイン名を表示します (読み込み専用)'
    },
    dynmode: {
      description: 'カーソル位置のダイナミック入力の設定をコントロールします'
    },
    dynprompt: {
      description:
        'ダイナミック入力のツールチップでのプロンプトの表示をコントロールします'
    },
    ellipse: {
      description: '軸の端点または中心を指定して楕円または楕円弧を作成します'
    },
    erase: {
      description: '選択したオブジェクトを図面から削除します',
      prompt: 'オブジェクトを選択'
    },
    explode: {
      description: '複合オブジェクトを構成要素のオブジェクトに分解します',
      prompt: '分解するオブジェクトを選択'
    },
    join: {
      description:
        '線分、円弧、ポリラインの端点を結合して 1 つのオブジェクトにします',
      prompt: '結合するオブジェクトを選択'
    },
    extend: {
      description: '他のオブジェクトのエッジまでオブジェクトを延長します'
    },
    trim: {
      description:
        '他のオブジェクトのエッジに合わせてオブジェクトをトリムします'
    },
    group: {
      description:
        'グループと呼ばれるオブジェクトの保存セットを作成および管理します'
    },
    groupdisplaymode: {
      description:
        'グループ選択がオンでグループ メンバが選択されているときのグリップ表示をコントロールします'
    },
    '-bsearch': {
      description:
        '同一のジオメトリを検索してブロックに変換します（コマンドライン）',
      prompt: '検索するオブジェクトを選択'
    },
    '-group': {
      description: 'コマンドラインオプションでグループを作成および管理します'
    },
    groupedit: {
      description:
        'グループにオブジェクトを追加・削除するか、グループ名を変更します'
    },
    ungroup: {
      description: 'オブジェクトとグループの関連付けを解除します'
    },
    extmax: {
      description:
        'モデル空間の図面範囲の右上コーナーを保存します (読み込み専用)'
    },
    extmin: {
      description:
        'モデル空間の図面範囲の左下コーナーを保存します (読み込み専用)'
    },
    entout: {
      description:
        '選択したオブジェクトの結合プレビュー イメージを書き出します',
      prompt: 'オブジェクトを選択'
    },
    hideobjects: {
      description: '選択したオブジェクトの表示を一時的に非表示にします',
      prompt: 'オブジェクトを選択'
    },
    imageattach: {
      description: 'ラスター イメージを外部参照として現在の図面にアタッチします'
    },
    '-insert': {
      description: 'ブロック定義を現在の図面に挿入します (コマンド ライン)'
    },
    xattach: {
      description:
        'DWG または DXF 図面を外部参照として現在の図面にアタッチします'
    },
    gripcolor: {
      description:
        '選択したオブジェクトに表示される非選択グリップの色を設定します'
    },
    griphot: {
      description: '選択された (ホット) グリップの色を設定します'
    },
    gripobjlimit: {
      description:
        '選択セットが指定した数のオブジェクトを超えるとグリップを表示しません (0 = 制限なし)'
    },
    grips: {
      description:
        '選択したオブジェクトにグリップを表示するかどうかをコントロールします'
    },
    gripsize: {
      description: 'グリップ ボックスのサイズをピクセル単位で設定します'
    },
    hatch: {
      description:
        '閉じた領域または選択したオブジェクトをハッチング パターンで塗り潰します'
    },
    pdfdim: {
      description: 'PDF で分解された寸法を寸法オブジェクトに戻します',
      prompt: '寸法を含む範囲を選択'
    },
    pdfhatch: {
      description:
        'PDF で線分に分解されたハッチングをハッチング オブジェクトに戻します',
      prompt: 'ハッチング領域とその周囲の境界線を選択'
    },
    pdftext: {
      description:
        'PDF で分解された文字のストロークを文字オブジェクトに戻します',
      prompt: '変換する文字ストロークを選択'
    },
    pdfscale: {
      description: '既知の距離から読み込んだ PDF 図形の尺度を校正します',
      prompt: '尺度変更するオブジェクトを選択'
    },
    pdfimport: {
      description:
        '［PDF 読み込み］ダイアログで PDF ファイルからベクトル ジオメトリを読み込みます'
    },
    '-pdfimport': {
      description:
        'コマンド ライン オプションで PDF ファイルからベクトル ジオメトリを読み込みます'
    },
    hpang: {
      description:
        '新しく作成するハッチング パターンの既定の角度をラジアン単位で設定します'
    },
    hpassoc: {
      description:
        '新しく作成するハッチングを自動調整にするかどうかをコントロールします'
    },
    hpbackgroundcolor: {
      description: '新しく作成するハッチング パターンの既定の背景色を設定します'
    },
    hpcolor: {
      description: '新しく作成するハッチングの既定の色を設定します'
    },
    hpdouble: {
      description:
        'ユーザ定義ハッチング パターンをクロスにするかどうかをコントロールします'
    },
    hpislanddetection: {
      description:
        '新しく作成するハッチング境界内の島の処理方法をコントロールします'
    },
    hplayer: {
      description: '新しく作成するハッチングと塗り潰しの既定の画層を設定します'
    },
    hpname: {
      description:
        'このセッションで新しく作成するハッチングの既定のパターン名を設定します'
    },
    hpscale: {
      description: '新しく作成するハッチング パターンの既定の尺度を設定します'
    },
    hpseparate: {
      description:
        '複数の境界に対して 1 つのハッチング オブジェクトを作成するか、個別のハッチング オブジェクトを作成するかをコントロールします'
    },
    hpquickpreview: {
      description:
        'ハッチング領域を指定するときにプレビューを表示するかどうかをコントロールします'
    },
    hpquickprevtimeout: {
      description:
        'ハッチング プレビューの生成を自動キャンセルするまでの最大時間（秒）を設定します'
    },
    hptransparency: {
      description:
        '新しく作成するハッチングと塗り潰しの既定の透過性を設定します'
    },
    insunits: {
      description:
        '挿入するブロック、イメージ、外部参照を自動的に尺度変更するための図面単位を指定します'
    },
    jpgout: {
      description: 'JPEG に書き出します'
    },
    laycur: {
      description:
        '選択したオブジェクトの画層プロパティを現在の画層に変更します',
      prompt: '現在の画層に変更するオブジェクトを選択'
    },
    laydel: {
      description: '画層とその画層上のすべてのオブジェクトを削除します'
    },
    layerclose: {
      description: '画層プロパティ管理を閉じます'
    },
    layerp: {
      description: '画層設定に対する直前の変更または一連の変更を元に戻します'
    },
    layfrz: {
      description: '選択したオブジェクトの画層をフリーズします',
      prompt: 'フリーズする画層上のオブジェクトを選択'
    },
    layiso: {
      description: '選択したオブジェクトの画層を選択表示します',
      prompt: '選択表示する画層上のオブジェクトを選択'
    },
    laylck: {
      description: '選択したオブジェクトの画層をロックします',
      prompt: 'ロックする画層上のオブジェクトを選択'
    },
    layoff: {
      description: '選択したオブジェクトの画層を非表示にします',
      prompt: '非表示にする画層上のオブジェクトを選択'
    },
    layon: {
      description: '図面内のすべての画層を表示します'
    },
    laythw: {
      description: '図面内のフリーズされたすべての画層をフリーズ解除します'
    },
    layulk: {
      description: '選択したオブジェクトの画層をロック解除します',
      prompt: 'ロック解除する画層上のオブジェクトを選択'
    },
    layuniso: {
      description: 'LAYISO で非表示またはロックされた画層を元に戻します'
    },
    line: {
      description: '点と点の間に直線セグメントを作成します'
    },
    log: {
      description: 'デバッグ情報をコンソールに出力します'
    },
    ltscale: {
      description: '図面のグローバル線種尺度を設定します'
    },
    lunits: {
      description: '座標と距離の表示形式を設定します'
    },
    luprec: {
      description:
        '長さの単位の表示精度を設定します (LUNITS と組み合わせて使用)'
    },
    lwdisplay: {
      description: '図面に線の太さを表示するかどうかをコントロールします'
    },
    clearmeasurements: {
      description: '現在のレイアウトからすべての計測を削除します'
    },
    measurementvis: {
      description: '現在のレイアウトの計測を表示または非表示にします'
    },
    measurementpanel: {
      description: '計測パレットを開きます'
    },
    measurementexport: {
      description: '計測をサイドカー JSON ファイルに書き出します'
    },
    measurementimport: {
      description: 'サイドカー JSON ファイルから計測を読み込みます'
    },
    measurearea: {
      description: '選択したオブジェクトまたは点の面積と周長を計算します'
    },
    measureangle: {
      description: '2 本の線分または 3 点間の角度を計測します'
    },
    measurearc: {
      description: '円弧セグメントの長さを計測します'
    },
    measuredistance: {
      description: '2 点間の距離と差分値を計測します'
    },
    measurecontinuous: {
      description:
        'Enter キーを押すかキャンセルするまで連続して点を指定し、連続した距離を計測します'
    },
    measurepoint: {
      description: '指定した点の X/Y 座標を計測します'
    },
    measurement: {
      description:
        '図面でヤード・ポンド法とメートル法のどちらの単位を使用するかを設定します'
    },
    measurementcolor: {
      description: '計測オーバーレイに使用する色を設定します'
    },
    mirrtext: {
      description:
        'MIRROR で文字を本当に鏡像化するかどうかを制御します。0 は読みやすさを維持、1 は文字を鏡像化します'
    },
    mirror: {
      description: '選択したオブジェクトのミラーコピーを作成します',
      prompt: 'オブジェクトを選択'
    },
    modelbkcolor: {
      description: 'モデル空間の作図領域の背景色を設定します'
    },
    leader: {
      description: '注釈とフィーチャを結ぶ引出線を作成します'
    },
    mleader: {
      description: 'マルチ引出線オブジェクトを作成します'
    },
    mleaderedit: {
      description: 'マルチ引出線に引出線を追加または削除します'
    },
    mleadereditremove: {
      description: 'マルチ引出線から引出線を削除します'
    },
    mline: {
      description:
        '複数の平行線を 1 つのマルチライン オブジェクトとして作成します'
    },
    stretch: {
      description: '交差ウィンドウで選択したオブジェクトをストレッチします',
      prompt: '交差ウィンドウでストレッチするオブジェクトを選択'
    },
    move: {
      description: '選択したオブジェクトを変位ベクトルだけ移動します',
      prompt: 'オブジェクトを選択'
    },
    objectscale: {
      description:
        '選択した異尺度対応オブジェクトのサポートする注釈尺度を追加または削除します',
      prompt: '異尺度対応オブジェクトを選択'
    },
    fillet: {
      description: 'オブジェクトのエッジをフィレットします'
    },
    filletpolyarc: {
      description:
        'FILLET のポリライン オプションで円弧セグメントをフィレットするかどうかをコントロールします'
    },
    filletrad: {
      description: '2D オブジェクトの現在のフィレット半径を格納します'
    },
    chamfer: {
      description: 'オブジェクトのエッジを面取りします'
    },
    chamfera: {
      description: 'CHAMMODE が 0 のときの 1 番目の面取り距離を設定します'
    },
    chamferb: {
      description: 'CHAMMODE が 0 のときの 2 番目の面取り距離を設定します'
    },
    chamferc: {
      description: 'CHAMMODE が 1 のときの面取りの長さを設定します'
    },
    chamferd: {
      description: 'CHAMMODE が 1 のときの面取りの角度を設定します'
    },
    chammode: {
      description:
        'CHAMFER の入力方法を設定します: 0 = 2 つの距離、1 = 長さと角度'
    },
    offset: {
      description: '指定した距離に平行な曲線、ポリライン、円を作成します'
    },
    mtext: {
      description: 'マルチ テキスト オブジェクトを作成します'
    },
    txt2mtxt: {
      description:
        '選択した文字およびマルチ テキストを 1 つのマルチ テキストに結合します',
      prompt: '文字またはマルチ テキストを選択'
    },
    open: {
      description: '既存の図面ファイルを開きます'
    },
    openprof: {
      description:
        'ファイルを開く各段階のタイミング プロファイルをコンソールに出力するかどうかをコントロールします'
    },
    openperf: {
      description:
        '直前に図面を開いたときのタイミングを示す[開くパフォーマンス]パレットを開きます'
    },
    orthomode: {
      description: 'カーソルの動きを水平または垂直方向に拘束します'
    },
    osmode: {
      description:
        'ビットコード値を使用して定常オブジェクト スナップ モードを設定します'
    },
    pan: {
      description: '表示方向や倍率を変更せずにビューを画面移動します'
    },
    paperbkcolor: {
      description: 'ペーパー空間 (レイアウト) の作図領域の背景色を設定します'
    },
    pdmode: {
      description: '点オブジェクトの表示方法をコントロールします'
    },
    pdsize: {
      description: '点オブジェクトの表示サイズを設定します'
    },
    pickbox: {
      description:
        'オブジェクトを選択するときに使用する選択ボックスのサイズ (ピクセル単位) を設定します'
    },
    pickstyle: {
      description: 'グループ選択と関連付けハッチング選択をコントロールします'
    },
    pline: {
      description: '複数の点を指定してポリラインを作成します'
    },
    pngout: {
      description: 'PNG に書き出します'
    },
    point: {
      description: '点を作成します'
    },
    polaraddang: {
      description:
        '追加の極トラッキング角度をセミコロン区切りのリストとして保存します'
    },
    polarang: {
      description: '極トラッキングの極角度の増分を設定します'
    },
    polarmode: {
      description:
        '極トラッキングとオブジェクト スナップ トラッキングの設定をコントロールします'
    },
    projmode: {
      description: 'トリムまたは延長の現在の投影モードを設定します'
    },
    edgemode: {
      description:
        'トリムまたは延長時に切り取りエッジと境界エッジを自然なジオメトリまで延長するかどうかを制御します'
    },
    trimedges: {
      description:
        'TRIM と EXTEND のクイック モードでハッチング パターンの線を切り取りエッジとして使用するかどうかを制御します'
    },
    trimextendmode: {
      description:
        'TRIM と EXTEND でクイック モードと標準モードのどちらを使用するかを制御します'
    },
    polygon: {
      description:
        '中心と半径、または 1 本のエッジを指定して正多角形を作成します'
    },
    qnew: {
      description: '新しい図面を開始します'
    },
    close: {
      description: '現在の図面を閉じます'
    },
    ray: {
      description: '点から始まり無限に延びる放射線を作成します'
    },
    rectang: {
      description: '対角の 2 つのコーナーを指定して長方形を作成します'
    },
    regen: {
      description: '現在の図面を再描画します'
    },
    revcloud: {
      description: '雲マークを作成または修正します'
    },
    ribbon: {
      description: 'リボン ウィンドウを開きます'
    },
    ribbonclose: {
      description: 'リボン ウィンドウを閉じます'
    },
    ribbonstate: {
      description:
        'リボン パレットが開いているか閉じているかを示します（読み取り専用）'
    },
    markuptext: {
      description: '文字マークアップ ラベルを配置します'
    },
    markupline: {
      description: '線分マークアップを作成します'
    },
    markuparrow: {
      description: '矢印マークアップを作成します'
    },
    markupcloud: {
      description: '雲マークのマークアップを作成します'
    },
    markuprect: {
      description: '長方形マークアップを作成します'
    },
    markupcircle: {
      description: '円マークアップを作成します'
    },
    markuphighlight: {
      description: 'ハイライト長方形マークアップを作成します'
    },
    markupcallout: {
      description:
        '吹き出しを作成します: 引出線の先端を指定し、テキスト ボックスを配置してから文字を入力します'
    },
    markupstamp: {
      description: 'スタンプまたはカスタム記号を配置します'
    },
    markupvis: {
      description: 'マークアップを表示または非表示にします'
    },
    clearmarkups: {
      description: '現在のレイアウトのすべてのマークアップをクリアします'
    },
    markupexport: {
      description: 'マークアップをサイドカー JSON ファイルに書き出します'
    },
    markupimport: {
      description: 'サイドカー JSON ファイルからマークアップを読み込みます'
    },
    markuppanel: {
      description: 'マークアップ パレットを開きます'
    },
    rotate: {
      description: '選択したオブジェクトを基点を中心に回転します',
      prompt: 'オブジェクトを選択'
    },
    scale: {
      description:
        '選択したオブジェクトを縦横比を保ったまま拡大または縮小します',
      prompt: 'オブジェクトを選択'
    },
    select: {
      description: 'オブジェクトを選択します'
    },
    shortcutmenu: {
      description:
        '作図領域でショートカット メニューを使用できるかどうかをコントロールします'
    },
    shortcuttoolbar: {
      description: 'フローティング ショートカット ツールバーを表示します'
    },
    shortcuttoolbarhide: {
      description: 'フローティング ショートカット ツールバーを非表示にします'
    },
    statusbar: {
      description: 'アプリケーション ステータス バーの表示をコントロールします'
    },
    sketch: {
      description: '一連のフリーハンドの線分を作成します'
    },
    spline: {
      description: '制御点を指定して滑らかなスプライン曲線を作成します'
    },
    textstyle: {
      description: '現在の文字スタイルの名前を設定します'
    },
    tilemode: {
      description:
        'モデル タブとペーパー空間レイアウトのどちらをアクティブにするかをコントロールします'
    },
    trimmode: {
      description:
        '面取りおよびフィレットで選択したエッジをトリムするかどうかをコントロールします'
    },
    unitmode: {
      description:
        'LUNITS が建築単位または分数単位のときの座標の分数表示をコントロールします'
    },
    switchbg: {
      description: '作図領域の背景を白と黒で切り替えます'
    },
    readingmode: {
      description:
        '閲覧モードを切り替えます: 確認しやすいように白いキャンバスに黒い線で表示します'
    },
    unisolateobjects: {
      description:
        'HIDEOBJECTS で非表示にしたすべてのオブジェクトを再表示します'
    },
    undo: {
      description: '直前のデータベース編集操作を元に戻します',
      nothingToUndo: '元に戻す操作はありません。'
    },
    redo: {
      description: '元に戻した直前のデータベース編集操作をやり直します',
      nothingToRedo: 'やり直す操作はありません。'
    },
    xline: {
      description: '両方向に無限に延びる構築線を作成します'
    },
    zoom: {
      description: 'すべてのオブジェクトの最大範囲を表示するようにズームします'
    },
    view: {
      description:
        'ビュー管理を開いて、名前の付いたビューを作成、復元、削除します'
    },
    newview: {
      description:
        '現在の表示またはウィンドウから新しい名前の付いたビューを作成します'
    },
    viewrestore: {
      description: '名前を指定して名前の付いたビューを復元します'
    },
    ucsaxisang: {
      description:
        'UCS コマンドの X、Y、Z オプションで UCS を軸回りに回転するときの既定の角度を格納します'
    },
    ucsbase: {
      description:
        '直交 UCS 設定の原点と方向を定義する UCS の名前を格納します'
    },
    ucsfollow: {
      description:
        'ある UCS から別の UCS に変更するときに平面図を生成するかどうかをコントロールします'
    },
    ucsname: {
      description:
        '現在のビューポートの現在の座標系の名前を格納します (読み込み専用)'
    },
    ucsorg: {
      description:
        '現在のビューポートの現在の UCS の原点を格納します (読み込み専用)'
    },
    ucsselectmode: {
      description:
        'UCS アイコンを選択してグリップで操作できるかどうかをコントロールします'
    },
    ucsview: {
      description:
        '現在の UCS を名前の付いたビューとともに保存するかどうかを決定します'
    },
    ucsvp: {
      description:
        'アクティブなビューポートの UCS を固定するか、現在アクティブなビューポートの UCS に従うかを決定します'
    },
    ucsxdir: {
      description:
        '現在のビューポートの現在の UCS の X 方向を格納します (読み込み専用)'
    },
    ucsydir: {
      description:
        '現在のビューポートの現在の UCS の Y 方向を格納します (読み込み専用)'
    },
    worlducs: {
      description:
        '現在の UCS が WCS と同じかどうかを示します (読み込み専用)'
    },
    ucs: {
      description: '現在のユーザ座標系の原点と方向を設定します'
    },
    ucsman: {
      description: '名前の付いた UCS 定義と UCS アイコンの設定を管理します'
    },
    ucsicon: {
      description: 'UCS アイコンの表示、配置、外観、選択可否をコントロールします'
    },
    shademode: {
      description:
        '現在のビューポートの 3D メッシュのシェーディングをコントロールします（2D/3D ワイヤフレームまたはグーロー）'
    },
    vscurrent: {
      description:
        '現在のビューポートのビジュアル スタイルを設定します（2D ワイヤフレーム、ワイヤフレーム、またはリアリスティック）'
    }
  },
  USER: {}
}
