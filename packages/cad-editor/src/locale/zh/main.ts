export default {
  mainMenu: {
    new: '新建图纸',
    open: '打开图纸',
    drawingUnits: '图形单位',
    exportMenu: '导出',
    export: '导出为DXF',
    exportImage: '导出图片',
    options: '选项',
    about: '关于'
  },
  ribbon: {
    tab: {
      ai: 'AI',
      home: '常用',
      insert: '插入',
      view: '视图',
      review: '审阅',
      measurement: '测量',
      hatchContext: '填充',
      mtextEditorContext: '文字编辑器'
    },
    hatch: {
      group: {
        boundary: '边界',
        pattern: '图案',
        properties: '特性',
        origin: '原点',
        options: '选项',
        close: '关闭'
      },
      command: {
        pickPoints: '拾取点',
        select: '选择',
        remove: '删除',
        recreate: '重建',
        setOrigin: '设置\n原点',
        storeOrigin: '存储为默认原点',
        close: '关闭'
      },
      field: {
        pattern: '图案',
        scale: '比例',
        angle: '角度',
        style: '孤岛检测',
        associative: '关联',
        fillType: '填充类型',
        fillColor: '颜色',
        patternColor: '图案颜色',
        gradient1Color: '渐变色1',
        backgroundColor: '背景颜色',
        gradient2Color: '渐变色2',
        opacity: '透明度',
        imageScale: '图片比例'
      },
      style: {
        normal: '普通孤岛检测',
        outer: '外部孤岛检测',
        ignore: '忽略孤岛检测'
      },
      fillType: {
        solid: '实体',
        pattern: '图案',
        gradient: '渐变色'
      },
      associative: {
        on: '开',
        off: '关'
      },
      tooltip: {
        pickPoints: '拾取内部点来创建填充区域。',
        select: '选择闭合边界对象进行填充。不会自动检测内部孤岛。',
        remove: '从当前填充边界定义中删除先前添加的边界对象或填充图案。',
        recreate: '围绕选定填充创建多段线，并可选择将填充与新边界关联。',
        pattern: '设置填充图案名称。',
        scale: '设置填充图案比例。',
        angle: '设置填充图案角度（度）。',
        style: '控制填充时的孤岛检测样式。',
        styleNormal:
          '从外部边界向内填充，遇到内部孤岛时关闭填充，直到遇到孤岛中的另一个孤岛。',
        styleOuter:
          '从外部边界向内填充，但只填充到最外层孤岛为止，忽略更内部的区域。',
        styleIgnore: '忽略所有内部对象，对整个外部边界内的区域进行填充。',
        setOrigin: '指定新的填充图案原点。',
        originBL: '将原点设置为填充范围的左下角。',
        originBR: '将原点设置为填充范围的右下角。',
        originTR: '将原点设置为填充范围的右上角。',
        originTL: '将原点设置为填充范围的左上角。',
        originCenter: '将原点设置为填充范围的中心。',
        originCurrent: '使用当前填充原点（HPORIGIN）。',
        storeOrigin: '将当前填充原点存储为默认 HPORIGIN。',
        associative: '切换关联填充模式。',
        fillType: '选择填充类型：实体、图案或渐变色。',
        fillColor: '选择填充颜色。',
        patternColor: '选择图案线条颜色。',
        gradient1Color: '选择第一个渐变颜色。',
        backgroundColor: '为图案填充选择背景颜色。',
        gradient2Color: '选择第二个渐变颜色。',
        opacity: '设置填充透明度（0-90）。',
        imageScale: '设置填充图片比例。',
        close: '退出填充创建并关闭该上下文标签。'
      }
    },
    mtext: {
      group: {
        textStyle: '文字样式',
        format: '格式',
        paragraph: '段落',
        insert: '插入',
        close: '关闭'
      },
      field: {
        textStyle: '文字样式',
        font: '字体',
        color: '颜色',
        height: '高度',
        obliqueAngle: '倾斜角度',
        tracking: '追踪',
        widthFactor: '宽度因子'
      },
      characterMap: {
        title: '字符映射表',
        font: '字体(F):',
        charsToCopy: '复制字符(A):',
        select: '选择(S)',
        copy: '复制(C)',
        noGlyphs: '该字体没有可显示的字符。',
        copyFailed: '无法复制到剪贴板。'
      },
      command: {
        bold: '粗体',
        underline: '下划线',
        superscript: '上标',
        italic: '斜体',
        overline: '上划线',
        subscript: '下标',
        strikethrough: '删除线',
        stack: '堆叠',
        toggleCase: '大小写',
        attachment: '对正',
        list: '项目符号和编号',
        lineSpacing: '行距',
        paragraphAlignment: '段落对齐',
        symbol: '符号',
        close: '关闭'
      },
      tooltip: {
        textStyle: '选择当前图纸中的文字样式。',
        bold: '切换粗体格式。',
        underline: '切换下划线格式。',
        superscript: '切换上标格式。',
        italic: '切换斜体格式。',
        overline: '切换上划线格式。',
        subscript: '切换下标格式。',
        strikethrough: '切换删除线格式。',
        stack: '将选中的分数字符堆叠或还原。',
        toggleCase: '切换选中文字的大小写。',
        font: '设置当前文字字体。',
        color: '设置当前文字颜色。',
        height: '设置当前文字高度，可输入自定义值。',
        obliqueAngle: '设置选中字符的倾斜角度（度；负值为另一方向倾斜）。',
        tracking: '增大或减小选中字符之间的间距（1 为默认间距）。',
        widthFactor: '加宽或压缩选中字符的水平宽度（1 为默认比例）。',
        attachment: '设置多行文字的附着点。',
        list: '插入或设置项目符号和编号。',
        lineSpacing: '设置行距。',
        paragraphAlignment: '设置段落水平对齐方式。',
        symbol: '插入常用工程符号。',
        close: '关闭文字编辑器并关闭该上下文标签。'
      },
      attachment: {
        TL: '左上 TL',
        TC: '中上 TC',
        TR: '右上 TR',
        ML: '左中 ML',
        MC: '正中 MC',
        MR: '右中 MR',
        BL: '左下 BL',
        BC: '中下 BC',
        BR: '右下 BR'
      },
      list: {
        off: '关闭',
        number: '以数字标记',
        letter: '以字母标记',
        bullet: '以项目符号标记',
        start: '起点',
        continue: '连续',
        auto: '允许自动项目符号和编号',
        allowList: '允许项目符号和列表'
      },
      lineSpacing: {
        more: '更多...',
        clear: '清除行间距'
      },
      paragraphAlign: {
        default: '默认',
        left: '左对齐',
        center: '居中',
        right: '右对齐',
        justified: '对正',
        distributed: '分散对齐'
      },
      symbol: {
        degree: '度数  %%d',
        plusMinus: '正/负  %%p',
        diameter: '直径  %%c',
        almostEqual: '几乎相等  \\U+2248',
        angle: '角度  \\U+2220',
        boundary: '边界线  \\U+E100',
        centerLine: '中心线  \\U+2104',
        delta: '差值  \\U+0394',
        electricalPhase: '电相角  \\U+0278',
        flowLine: '流线  \\U+E101',
        identical: '恒等于  \\U+2261',
        notEqual: '不相等  \\U+2260',
        ohm: '欧姆  \\U+2126',
        omega: '欧米加  \\U+03A9',
        propertyLine: '地界线  \\U+214A',
        subscriptTwo: '下标 2  \\U+2082',
        squared: '平方  \\U+00B2',
        cubed: '立方  \\U+00B3',
        nbsp: '不断空格 Ctrl+Shift+Space',
        other: '其他...'
      }
    },
    group: {
      smartBlocks: '智能块',
      draw: '绘制',
      dimension: '标注',
      modify: '修改',
      clipboard: '剪贴板',
      layer: '图层',
      properties: '属性',
      groups: '编组',
      utilities: '实用工具',
      annotation: '注释',
      navigate: '导航',
      namedViews: '命名视图',
      coordinates: '坐标',
      interface: '界面',
      review: '审阅',
      measurement: '测量',
      style: '样式',
      lengthUnits: '长度单位',
      angleUnits: '角度单位',
      reference: '参照',
      block: '块'
    },
    insertBlock: {
      empty: '没有可用的块',
      currentDrawing: '当前图形',
      previewMenu: '块预览画廊'
    },
    property: {
      color: '颜色',
      lineType: '线型',
      lineWeight: '线宽'
    },
    layerTools: {
      select: '图层',
      off: '关闭图层',
      isolate: '隔离',
      freeze: '冻结图层',
      lock: '锁定图层',
      current: '置为当前',
      allOn: '图层全开',
      unisolate: '取消隔离',
      thaw: '解冻图层',
      unlock: '解锁图层',
      restore: '图层恢复'
    },
    arc: {
      threePoint: '三点',
      startCenterEnd: '起点、圆心、终点',
      startCenterAngle: '起点、圆心、角度',
      startCenterLength: '起点、圆心、长度',
      startEndAngle: '起点、终点、角度',
      startEndDirection: '起点、终点、方向',
      startEndRadius: '起点、终点、半径',
      centerStartEnd: '圆心、起点、终点',
      centerStartAngle: '圆心、起点、角度',
      centerStartLength: '圆心、起点、长度'
    },
    array: {
      rectangular: '矩形阵列',
      polar: '环形阵列',
      path: '路径阵列'
    },
    circle: {
      centerRadius: '圆心、半径',
      centerDiameter: '圆心、直径',
      twoPoint: '两点',
      threePoint: '三点',
      tanTanRadius: '相切、相切、半径',
      tanTanTan: '相切、相切、相切'
    },
    ellipse: {
      ellipse: '椭圆',
      arc: '椭圆弧'
    },
    tooltip: {
      searchConvert: '查找所选对象的所有副本并将其转换为块（BSEARCH）。',
      detectConvert: '在整个图形中查找重复对象并将其转换为块（BDETECT）。',
      line: '绘制单段直线。',
      polyline: '以一个对象绘制由直线或圆弧组成的连续线段。',
      spline: '通过拟合点或控制点绘制平滑样条曲线。',
      sketch: '创建一系列徒手线段。',
      revcloud: '创建修订云线以突出显示图纸区域。',
      circle: '使用多种构造方式绘制圆。',
      arc: '使用多种构造方式绘制圆弧。',
      mline: '将多条平行线作为一个多线对象进行绘制。',
      ray: '从起点绘制沿单向无限延伸的构造射线。',
      xline: '绘制无限长的构造线。',
      ellipse: '绘制椭圆或椭圆弧。',
      rect: '绘制矩形或正多边形。',
      point: '在图纸中放置点对象。',
      hatch: '用填充图案填充闭合区域。',
      text: '在图纸中创建多行文字标注。',
      dimension: '使用多种构造方式创建尺寸标注。',
      dimlinear: '创建水平、垂直或旋转的线性尺寸标注。',
      dimaligned: '创建对齐线性尺寸标注。',
      dimradius: '为圆或圆弧创建半径尺寸标注。',
      dimdiameter: '为圆或圆弧创建直径尺寸标注。',
      dimangular: '创建角度尺寸标注。',
      dimarc: '创建弧长标注。',
      dimordinate: '创建坐标标注。',
      dimcontinue: '从上一个标注创建连续标注。',
      dimbaseline: '从上一个标注创建基线标注。',
      dimstyle: '打开标注样式管理器。',
      textStyle: '打开文字样式管理器。',
      mleaderStyle: '打开多重引线样式管理器。',
      mleader: '创建多重引线注释。',
      mleaderAdd: '向现有多重引线添加引线。',
      mleaderRemove: '从现有多重引线移除引线。',
      move: '将选中的对象移动到新位置。',
      mirror: '创建选定对象的镜像副本。',
      array: '按图案创建对象的副本。',
      arrayrect: '创建矩形阵列。',
      arraypolar: '创建环形阵列。',
      arraypath: '沿路径创建阵列。',
      trim: '修剪对象以与其他对象的边相接。',
      extend: '延伸对象以与其他对象的边相接。',
      rotate: '围绕基点旋转选中的对象。',
      scale: '放大或缩小选中的对象，缩放后对象的比例保持不变。',
      erase: '从图纸中删除选中的对象。',
      pasteClip: '将剪贴板中的对象粘贴到当前图形中（PASTECLIP）。',
      pasteOrig: '使用原图形中的坐标粘贴剪贴板中的对象（PASTEORIG）。',
      pasteBlock: '将剪贴板中的对象作为块粘贴到当前图形中（PASTEBLOCK）。',
      cutClip: '删除选定对象并将其复制到剪贴板（CUTCLIP）。',
      copyClip: '将选定对象复制到剪贴板（COPYCLIP）。',
      copyBase: '使用指定的基点将选定对象复制到剪贴板（COPYBASE）。',
      explode: '将复合对象分解为其部件对象。',
      stretch: '拉伸与选择窗口相交的对象。',
      join: '将直线、圆弧和多段线的端点合并为单个对象。',
      fillet: '给对象的边倒圆角。',
      chamfer: '给对象的边倒角。',
      offset: '按指定距离创建对象的平行副本。',
      undo: '撤销上一次编辑操作。',
      redo: '重做上一次撤销的操作。',
      properties: '打开当前所选对象的属性面板。',
      group: '从选定对象创建编组（GROUP）。',
      ungroup: '分解编组定义（UNGROUP）。',
      groupEdit: '添加、删除或重命名编组成员（GROUPEDIT）。',
      groupSelect: '打开或关闭编组选择（PICKSTYLE 编组位）。',
      classicGroup: '打开对象编组对话框（CLASSICGROUP）。',
      quickSelect: '打开快速选择对话框，按条件筛选并选择图元。',
      find: '打开查找面板，在整个图纸或当前布局中搜索文字。',
      countList: '打开计数面板以查看并管理块计数。',
      missingResources: '打开缺失/外部资源面板以处理字体、图片和外部参照。',
      drawingUnits: '打开图形单位对话框，设置坐标格式、精度与插入缩放单位。',
      attachDwg: '将 DWG 或 DXF 图纸作为外部参照附着（XATTACH）。',
      attachImage: '将光栅图像作为外部参照附着（IMAGEATTACH）。',
      insert: '打开块工具选项板以浏览并插入块定义（INSERT）。',
      editAttributes: '打开增强属性编辑器，编辑块属性值与显示特性（ATTEDIT）。',
      defineAttribute: '创建用于块的属性定义（ATTDEF）。',
      pan: '在不改变缩放比例的情况下平移图形显示。',
      zoom: '缩放图形显示。',
      zoomExtents: '缩放到显示所有对象的最大范围。',
      zoomWindow: '缩放到由窗口指定的区域。',
      zoomPrevious: '缩放到上一个视图。',
      zoomSaved: '缩放到已保存的 VPORT / 布局视图。',
      zoomSmart: '缩放到主要几何聚类区域。',
      newView: '根据当前显示或窗口创建命名视图。',
      viewManager: '打开视图管理器以创建、恢复和删除命名视图。',
      ucsIcon: '控制 UCS 图标的可见性、位置、外观和可选择性。',
      ucs: '设置当前用户坐标系的原点和方向。',
      namedUcs: '管理命名 UCS 定义和 UCS 图标设置。',
      restoreView: '恢复图形中保存的命名视图。',
      toolbar: '显示或隐藏工具栏。',
      commandLine: '显示或隐藏命令行。',
      statusBar: '显示或隐藏状态栏（STATUSBAR）。',
      layoutTabs: '显示或隐藏模型和布局选项卡（LAYOUTTAB）。',
      viewCubeCompass: '显示或隐藏 ViewCube 指南针。',
      propertyColor: '设置新建对象或当前选中对象使用的颜色。',
      propertyLineType: '设置新建对象或当前选中对象使用的线型。',
      propertyLineWeight: '设置新建对象或当前选中对象使用的线宽。',
      layerAction: {
        off: '关闭当前选中的图层，使该图层上的对象隐藏，但不会冻结该图层。',
        isolate: '仅显示当前选中的图层，并隐藏其他图层，方便专注处理相关对象。',
        freeze: '冻结当前选中的图层，使其对象隐藏，并在重生成时跳过该图层。',
        lock: '锁定当前选中的图层，使其对象保持可见，但不能被编辑。',
        current:
          '将当前选中的图层设为当前图层，之后新建对象会默认放在该图层上。',
        allOn: '打开所有已关闭的图层；已冻结的图层会继续保持冻结状态。',
        unisolate:
          '恢复被图层隔离隐藏或锁定的图层，同时保留隔离之后的其他图层更改。',
        thaw: '解冻当前选中的图层，使其对象重新显示并重新参与重生成。',
        unlock: '解锁当前选中的图层，使其对象可以再次被选择和编辑。',
        restore: '恢复此 Ribbon 中最近一次图层操作之前的图层状态。'
      },
      circleOption: {
        centerRadius: '通过指定圆心和半径创建圆。',
        centerDiameter: '通过指定圆心和直径创建圆。',
        twoPoint: '通过两个点定义直径来创建圆。',
        threePoint: '创建经过三个点的圆。',
        tanTanRadius: '创建与两个对象相切并指定半径的圆。',
        tanTanTan: '创建与三个对象相切的圆。'
      },
      arcOption: {
        threePoint: '通过起点、中间点和终点创建圆弧。',
        startCenterEnd: '通过起点、圆心和终点创建圆弧。',
        startCenterAngle: '通过起点、圆心和夹角创建圆弧。',
        startCenterLength: '通过起点、圆心和弧长创建圆弧。',
        startEndAngle: '通过起点、终点和夹角创建圆弧。',
        startEndDirection: '通过起点、终点和起点切线方向创建圆弧。',
        startEndRadius: '通过起点、终点和指定半径创建圆弧。',
        centerStartEnd: '通过圆心、起点和终点创建圆弧。',
        centerStartAngle: '通过圆心、起点和夹角创建圆弧。',
        centerStartLength: '通过圆心、起点和弧长创建圆弧。'
      },
      rectOption: {
        rectangle: '通过指定对角点或尺寸创建矩形。',
        polygon: '通过指定边数和构造方式创建正多边形。'
      },
      ellipseOption: {
        ellipse: '通过指定主轴和次轴创建完整椭圆。',
        arc: '通过指定椭圆轴和弧段范围创建椭圆弧。'
      }
    },
    command: {
      searchConvert: '搜索并\n转换',
      detectConvert: '检测并\n转换',
      line: '直线',
      polyline: '多段线',
      circle: '圆',
      arc: '圆弧',
      mline: '多线',
      ray: '射线',
      xline: '构造线',
      ellipse: '椭圆',
      spline: '样条曲线',
      sketch: '草图',
      revcloud: '修订云线',
      rect: '矩形',
      rectangle: '矩形',
      polygon: '多边形',
      point: '点',
      divide: '定数等分',
      hatch: '填充',
      text: '文字',
      gradient: '渐变',
      dimension: '标注',
      dimlinear: '线性',
      dimaligned: '对齐',
      dimradius: '半径',
      dimdiameter: '直径',
      dimangular: '角度',
      dimarc: '弧长',
      dimordinate: '坐标',
      dimcontinue: '连续',
      dimbaseline: '基线',
      dimstyle: '标注样式',
      textStyle: '文字样式',
      mleaderStyle: '多重引线样式',
      mleader: '引线',
      mleaderAdd: '添加引线',
      mleaderRemove: '移除引线',
      move: '移动',
      mirror: '镜像',
      array: '阵列',
      trim: '修剪',
      extend: '延伸',
      rotate: '旋转',
      scale: '缩放',
      erase: '删除',
      pasteClip: '粘贴',
      pasteOrig: '粘贴到原坐标',
      pasteBlock: '粘贴为块',
      cutClip: '剪切',
      copyClip: '复制',
      copyBase: '带基点复制',
      explode: '分解',
      stretch: '拉伸',
      join: '合并',
      fillet: '圆角',
      chamfer: '倒角',
      offset: '偏移',
      undo: '撤销',
      redo: '重做',
      properties: '属性',
      group: '编组',
      ungroup: '取消编组',
      groupEdit: '编组编辑',
      groupSelect: '编组选择开/关',
      classicGroup: '编组管理器',
      quickSelect: '快速选择',
      find: '查找',
      countList: '计数',
      drawingUnits: '图形单位',
      attachDwg: '附着\nDWG',
      attachImage: '附着\n图像',
      insert: '插入',
      editAttributes: '编辑属性',
      defineAttribute: '定义属性',
      pan: '平移',
      zoom: '缩放',
      zoomExtents: '范围',
      zoomWindow: '窗口',
      zoomPrevious: '上一个',
      zoomSaved: '已保存',
      zoomSmart: '智能',
      newView: '新建\n视图',
      viewManager: '视图\n管理器',
      ucsIcon: 'UCS\n图标',
      ucs: 'UCS',
      namedUcs: '命名\nUCS',
      restoreView: '恢复\n视图',
      toolbar: '工具栏',
      commandLine: '命令行',
      statusBar: '状态栏',
      layoutTabs: '布局选项卡',
      viewCubeCompass: '指南针'
    }
  },
  bsearch: {
    found: '找到 {count} 个实例，已包含 {included} 个',
    previous: '上一个实例',
    next: '下一个实例',
    convert: '转换为块…',
    cancel: '取消',
    rotation: '旋转',
    mirror: '镜像',
    scale: '缩放',
    sameLayer: '相同图层',
    existingBlocks: '现有块',
    textVariations: '文字变化',
    pickPrompt: '单击实例以包含或排除，或',
    source: '已选择对象：{count} 个',
    options: '搜索选项',
    none: '未找到其他实例。请更改搜索选项，或仅转换所选对象。',
    includeAll: '全部包含',
    include: '包含此实例',
    instance: '实例 {index}',
    blockReference: '块参照',
    rotatedBy: '旋转 {angle}°',
    mirrored: '已镜像',
    scaledBy: '比例 {scale}',
    hint: '单击列表行可缩放到该实例；在图形中单击实例可包含或排除它。'
  },
  bdetect: {
    detecting: '正在搜索图形中的重复对象…',
    foundSoFar: '已找到 {count} 组',
    stop: '停止',
    ready: '调整选项，然后单击“检测”。',
    detect: '检测',
    detectAgain: '重新检测',
    options: '检测选项',
    explain: '“{option}”的说明',
    rotation: '旋转',
    mirror: '镜像',
    scale: '缩放',
    sameLayer: '同一图层',
    textVariations: '文字变化',
    minInstances: '最少实例数',
    minSavings: '最少节省数',
    maxEntities: '最大对象数',
    help: {
      rotation:
        '任意角度旋转后的副本仍算同一个对象。关闭后，只把朝向相同的副本归为一组。',
      mirror:
        '镜像后的副本仍算同一个对象，例如朝另一侧开启的门。关闭后，翻转过的副本不会被归入同一组。',
      scale:
        '等比放大或缩小的副本仍算同一个对象。关闭后，只把尺寸相同的副本归为一组。被拉长或压扁的形状不会被认作相同。',
      sameLayer:
        '副本中的每个图形必须与对应图形位于同一图层。从 PDF 导入的图常常按颜色分层，同一个符号会散在多个图层上，这时请关闭此项。',
      textVariations:
        '副本中的单行文字可以不同，例如房间号。转换时，这些不同的文字会变成块的属性。关闭后，文字必须完全相同才会被归为一组。多行文字始终必须逐字相同，也不会变成属性。',
      minInstances:
        '只有找到至少这么多个副本（含原来的那一个）时，才会列出这一组。最小值为 2。调高后，成对出现的对象会被忽略，只保留重复更多次的对象。',
      minSavings:
        '只有转换成块后至少能少掉这么多个对象时，才会保留这一组。节省数等于副本个数乘以（每个副本的对象数减 1）：一份留作块，其余每一份都换成一个块参照。例如 5 个由 3 个对象组成的副本，可节省 10 个对象。调高可隐藏收益很小的组，设为 0 则列出所有重复。',
      maxEntities:
        '一个副本最多可以包含的对象数。检测长大到这个数量就停止，因此零件更多的符号只会纳入一部分。调低可跳过又大又复杂的重复；要找的符号零件更多时再调高。默认值为 64。'
    },
    groups: '{count} 组重复对象',
    none: '未找到重复对象。',
    selectAll: '全选',
    instances: '{count} 个实例 × {objects} 个对象',
    layers: '图层：{layers}',
    attributes: '属性',
    attributesHint: '各实例中不同的文字将转换为属性',
    blockName: '块名',
    review: '查看并转换此组…',
    convertSelected: '转换所选 ({count})',
    close: '关闭',
    pickPrompt: '单击对象以显示其所在组，或',
    summary: '已将 {groups} 组转换为 {count} 个块参照',
    nameDuplicate: '块名“{name}”已被另一个选定组使用'
  },
  verticalToolbar: {
    measure: {
      text: '测量',
      description: '测量工具'
    },
    measureDistance: {
      text: '距离',
      description: '测量两点之间的距离'
    },
    measureContinuous: {
      text: '连续测',
      description: '连续拾取多个点测量各段距离，直到按 Enter 或取消'
    },
    measureAngle: {
      text: '角度',
      description: '测量共享一个顶点的两条线之间的角度'
    },
    measureArea: {
      text: '面积',
      description: '测量多边形的面积'
    },
    measureArc: {
      text: '弧长',
      description: '测量由三点定义的弧长'
    },
    measurePoint: {
      text: '坐标',
      description: '测量拾取点的 X/Y 坐标'
    },
    measurementPanel: {
      text: '测量面板',
      description: '打开测量面板'
    },
    clearMeasurements: {
      text: '清除',
      description: '清除当前布局上的所有测量标注'
    },
    measurementImport: {
      text: '导入',
      description: '从 sidecar JSON 文件导入测量标注'
    },
    measurementExport: {
      text: '导出',
      description: '将测量标注导出为 sidecar JSON 文件'
    },
    annotation: {
      text: '批注',
      description: '审阅工具'
    },
    layer: {
      text: '图层',
      description: '管理图层'
    },
    pan: {
      text: '移动',
      description: '平移视图'
    },
    markupPanel: {
      text: '批注面板',
      description: '打开批注面板'
    },
    markupText: {
      text: '文字',
      description: '放置文字批注'
    },
    markupCloud: {
      text: '云线',
      description: '创建云线批注'
    },
    markupRect: {
      text: '矩形',
      description: '创建矩形批注'
    },
    markupCircle: {
      text: '圆',
      description: '创建圆形批注'
    },
    markupArrow: {
      text: '箭头',
      description: '创建箭头批注'
    },
    markupLine: {
      text: '直线',
      description: '创建直线批注'
    },
    markupCallout: {
      text: '标注',
      description: '创建引线标注'
    },
    markupStamp: {
      text: '图章',
      description: '放置图章'
    },
    markupImport: {
      text: '导入',
      description: '从 sidecar JSON 文件导入批注'
    },
    markupExport: {
      text: '导出',
      description: '将批注导出为 sidecar JSON 文件'
    },
    markupColor: {
      text: '颜色',
      description: '设置新建批注的颜色'
    },
    markupFontSize: {
      text: '字高',
      description: '打开字高设置（适应屏幕或世界坐标高度）',
      fit: '适应',
      wcs: 'WCS'
    },
    measurementColor: {
      text: '颜色',
      description: '有选中测量标注时修改其颜色；未选中时用于后续添加的测量标注'
    },
    measurementFontSize: {
      text: '字高',
      description: '有选中测量标注时修改其字高；未选中时用于后续添加的测量标注',
      fit: '适应',
      wcs: 'WCS'
    },
    showMarkup: {
      text: '显示批注',
      description: '显示批注'
    },
    hideMarkup: {
      text: '隐藏批注',
      description: '隐藏批注'
    },
    showMeasurements: {
      text: '显示测量',
      description: '显示测量标注'
    },
    hideMeasurements: {
      text: '隐藏测量',
      description: '隐藏测量标注'
    },
    clearMarkups: {
      text: '清除',
      description: '清除当前布局上的所有批注'
    },
    select: {
      text: '选择',
      description: '选择图元'
    },
    switchBg: {
      text: '切换背景色',
      description: '在白色与黑色之间切换绘图背景色',
      disabledInReadingMode: '阅读模式下不可用（白底固定）'
    },
    readingMode: {
      text: '阅读模式',
      description: '切换阅读模式（白底黑线，便于审阅）'
    },
    zoom: {
      text: '缩放',
      description: '缩放工具：保存的视图、范围、智能范围、窗口'
    },
    zoomSaved: {
      text: '保存的视图',
      description:
        '恢复 AutoCAD 保存的视图（VPORT / 布局界限），或打开时的初始视口'
    },
    zoomToExtent: {
      text: '范围',
      description: '缩放以显示所有对象'
    },
    zoomSmartExtents: {
      text: '智能',
      description: '缩放到主要几何簇，忽略远处异常图元'
    },
    zoomToBox: {
      text: '窗口',
      description: '缩放以显示矩形窗口内的对象'
    }
  },
  statusBar: {
    navigationQuality: {
      title: '平移和三维动态观察质量',
      rightClick: '右键单击可设置平移和三维动态观察质量',
      selected: '{level}（已选）',
      performance: '性能优先',
      balanced: '均衡',
      quality: '质量优先',
      performanceHint: '导航时隐藏小于 6 像素的对象',
      balancedHint: '导航时隐藏小于 3 像素的对象',
      qualityHint: '导航时保留所有细节'
    },
    orbitMode: {
      on: '退出三维环绕模式',
      off: '进入三维环绕模式'
    },
    setting: {
      tooltip: '显示设置',
      mouseBindings: '鼠标绑定',
      commandLine: '命令行',
      coordinate: '坐标',
      entityInfo: '图元信息',
      languageSelector: '语言菜单',
      ribbon: '功能区',
      toolbar: '工具栏',
      stats: '性能面板'
    },
    cannoscale: {
      tooltip: '注释比例 (CANNOSCALE)'
    },
    annoallvisible: {
      on: '隐藏不支持当前比例的注释性对象',
      off: '显示全部注释性对象 (ANNOALLVISIBLE)'
    },
    osnap: {
      tooltip: '对象捕捉',
      endpoint: '端点',
      midpoint: '中点',
      center: '圆心',
      node: '节点',
      quadrant: '象限点',
      intersection: '交点',
      insertion: '插入',
      nearest: '最近点'
    },
    pointStyle: {
      tooltip: '修改点样式'
    },
    fullScreen: {
      on: '切换到全屏模式',
      off: '退出全屏模式'
    },
    dynamicInput: {
      on: '打开动态输入',
      off: '关闭动态输入'
    },
    lineWidth: {
      on: '隐藏线宽',
      off: '显示线宽'
    },
    orthoMode: {
      on: '关闭正交模式',
      off: '打开正交模式'
    },
    polarTracking: {
      on: '关闭极轴追踪',
      off: '打开极轴追踪'
    },
    theme: {
      dark: '切换到暗黑主题',
      light: '切换到明亮主题'
    },
    warning: {
      font: '没有找到如下字体：'
    },
    notification: {
      tooltip: '显示通知'
    },
    export: {
      tooltip: '导出图片为 PNG'
    },
    moreLayouts: '更多布局'
  },
  toolPalette: {
    entityProperties: {
      tab: '属性',
      title: '图元属性',
      propertyPanel: {
        noEntitySelected: '未选择任何图元！',
        multipleEntitySelected: '{count}个图元',
        propValCopied: '属性值已复制',
        failedToCopyPropVal: '复制属性值失败！'
      }
    },
    layerManager: {
      tab: '图层',
      title: '图层管理器',
      currentLayerLabel: '当前图层: {name}',
      searchPlaceholder: '搜索图层',
      filters: '过滤器',
      collapseFilters: '收起过滤器',
      expandFilters: '展开过滤器',
      filterAll: '全部',
      filterAllUsed: '所有使用的图层',
      toolbar: {
        showFilters: '图层过滤器',
        newFilter: '新建过滤器',
        newFilterGroup: '新建过滤器组',
        newLayer: '新建图层',
        deleteLayer: '删除图层',
        setCurrent: '置为当前'
      },
      prompts: {
        newFilterTitle: '新建过滤器',
        newFilterName: '请输入过滤器名称',
        newFilterGroupTitle: '新建过滤器组',
        newFilterGroupName: '请输入过滤器组名称',
        newLayerTitle: '新建图层',
        newLayerName: '请输入图层名称',
        confirm: '确定',
        cancel: '取消'
      },
      messages: {
        filterCreated: '已创建过滤器 "{name}"',
        filterExists: '过滤器 "{name}" 已存在',
        filterCreateFailed: '创建过滤器失败',
        layerCreated: '已创建图层 "{name}"',
        layerExists: '图层 "{name}" 已存在',
        layerCreateFailed: '创建图层失败',
        layerDeleted: '已删除图层 "{name}"',
        layerDeleteFailed: '删除图层 "{name}" 失败',
        cannotDeleteLayer0: '无法删除图层 "0"',
        cannotDeleteCurrent: '无法删除当前图层',
        selectLayerFirst: '请先选择一个图层',
        setCurrentSuccess: '当前图层已设为 "{name}"',
        setCurrentFailed: '设置当前图层失败'
      },
      layerList: {
        name: '名称',
        on: '开',
        freeze: '冻结',
        lock: '锁定',
        plot: '打印',
        color: '颜色',
        linetype: '线型',
        lineweight: '线宽',
        transparency: '透明度',
        description: '说明',
        currentLayer: '当前图层',
        newLayerPlaceholder: '图层名称',
        zoomToLayer: '已缩放到所点击的图层"{layer}"',
        lineWeightDefault: '默认'
      }
    },
    find: {
      tab: '查找',
      title: '查找',
      placeholder: '查找文字',
      input: '搜索文字',
      find: '查找',
      matchCase: '区分大小写',
      currentLayoutOnly: '仅当前布局',
      hint: '按回车键在整个图纸（所有布局）中搜索文字、多行文字、属性，以及块、标注、引线和表格中的文字。',
      hintLayout:
        '按回车键在当前布局中搜索文字、多行文字、属性，以及块、标注、引线和表格中的文字。',
      noResults: '未找到文字',
      count: '找到 {count} 项',
      countLayouts: '在 {layouts} 个布局中找到 {count} 项',
      countTruncated: '仅显示前 {count} 项结果，请缩小搜索范围',
      noDocument: '请先打开图纸再搜索',
      layoutUnavailable: '无法打开布局“{layout}”',
      unnamedLayout: '（未命名布局）',
      kind: {
        text: '文字',
        mtext: '多行文字',
        attribute: '属性',
        block: '块文字',
        dimension: '标注',
        leader: '引线',
        table: '表格'
      }
    },
    bdetect: {
      tab: '检测',
      title: '检测并转换'
    },
    bsearch: {
      tab: '搜索',
      title: '搜索并转换'
    },
    countList: {
      tab: '计数',
      title: '计数',
      searchPlaceholder: '搜索块名称',
      countInArea: '指定区域计数',
      areaSet: '计数区域已更新',
      areaCleared: '正在对整个模型空间计数',
      blockName: '块',
      count: '数量',
      empty: '未找到可见块',
      prompt: {
        firstCorner: '指定计数区域的第一个角点或 [Entire(整个)]: ',
        secondCorner: '指定对角点: '
      }
    },
    designReview: {
      tab: '批注',
      title: '批注',
      searchPlaceholder: '搜索批注',
      empty: '暂无批注',
      type: '类型',
      status: '状态',
      author: '作者',
      summary: '摘要',
      details: '详情',
      closeDetails: '关闭详情',
      label: '标签',
      comment: '评论',
      zoomTo: '缩放到',
      delete: '删除',
      clear: '全部清除',
      statusValues: {
        open: '打开',
        question: '疑问',
        answered: '已答复',
        closed: '已关闭'
      }
    },
    measurements: {
      tab: '测量',
      title: '测量',
      empty: '暂无测量',
      type: '类型',
      value: '数值',
      filterAll: '全部',
      delete: '删除',
      clear: '全部清除',
      typeValues: {
        distance: '距离',
        angle: '角度',
        area: '面积',
        arc: '弧长',
        point: '坐标'
      }
    },
    missingResources: {
      tab: '资源',
      title: '缺失 / 外部资源',
      fontTab: '字体',
      imageTab: '图片',
      xrefTab: '外部参照',
      attach: '附着',
      attachDwg: '附着 DWG/DXF ...',
      attachImage: '附着图像 ...',
      attachImageFailed: '附着图像 "{name}" 失败',
      fileReferences: '文件参照',
      details: '详细信息',
      foundAt: '找到位置',
      selectReference: '选择参照以查看详细信息',
      expandDetails: '展开详细信息',
      collapseDetails: '收起详细信息',
      apply: '应用',
      applyDone: '已应用替换',
      emptyFonts: '没有缺失字体',
      emptyImages: '没有缺失图片',
      matchFontType: '匹配字体类型（SHX / 网格）',
      missedFont: '缺失字体',
      replacedFont: '替换字体',
      selectFont: '选择替换字体',
      selectLocalFont: '选择本地字体文件',
      file: '文件',
      replace: '替换',
      name: '名称',
      path: '保存路径',
      type: '类型',
      typeAttach: '附着',
      typeOverlay: '覆盖',
      typeImage: '图像',
      status: '状态',
      statusMissing: '缺失',
      statusLoaded: '已加载',
      actions: '操作',
      visible: '可见',
      browse: '浏览…',
      fromUrl: 'URL…',
      unload: '卸载',
      load: '加载',
      empty: '当前图纸没有外部参照或图像',
      urlPrompt: '输入 DWG 或 DXF 文件的 URL',
      urlRequired: '请输入 URL',
      loadFailed: '加载参照 "{name}" 失败'
    },
    memoryProfile: {
      tab: '内存',
      title: '内存分析',
      refresh: '刷新',
      collecting: '正在分析内存 ...',
      showPie: '显示汇总图表',
      hidePie: '隐藏汇总图表',
      collectedAt: '采集时间 {time}',
      heapUsed: 'JS 堆 {used} / {total}',
      estimateNote: '几何体大小来自缓冲区 byteLength，其余类别为估算值。',
      estimated: '估',
      pieTotal: '已统计',
      pieAriaLabel: '按类别划分的内存占用',
      empty: '暂无数据',
      missedFonts: '缺失字体',
      fontMemory: '字体 / 文字渲染内存',
      fontMemorySummary: '内存 {live}（主线程 {main} · Worker {workers}）',
      fontStorage: 'IndexedDB 存储（不计入内存）',
      fontStorageSummary: '{count} 个缓存字体 · {size}',
      materialPoint: '点',
      materialLine: '线',
      materialFill: '填充',
      materialTotal: '合计',
      dataModelCounts: '{entities} 个图元 · {objects} 个对象 · {total}',
      dataModelCategories: '按类别',
      dataModelEntityTypes: '按图元类型',
      categories: {
        heap: 'JS 堆',
        geometry: '几何体',
        mapping: '映射元数据',
        spatial: '空间索引',
        dataModel: '数据模型',
        materials: '材质缓存',
        fonts: '字体'
      },
      tabs: {
        geometry: '几何体',
        spatial: '空间索引',
        dataModel: '数据模型',
        materials: '材质',
        fonts: '字体'
      },
      columns: {
        layout: '布局',
        layer: '图层',
        geometry: '几何体',
        mapping: '映射',
        entities: '图元',
        rootItems: '根项',
        childItems: '子项',
        estimated: '估计大小',
        type: '类型',
        count: '数量',
        category: '类别',
        font: '字体'
      }
    },
    openFileProfile: {
      tab: '打开性能',
      title: '打开性能',
      refresh: '刷新',
      copy: '复制',
      copied: '性能数据已复制',
      copyFailed: '复制性能数据失败',
      collectedAt: '采集时间 {time}',
      hint: '每次打开图纸后自动采集。设置 OPENPROF=1 可同时输出到控制台。',
      noData: '暂无打开性能数据。请先打开图纸，再运行 OPENPERF。',
      empty: '暂无数据',
      timing: '墙钟耗时',
      progressive: '渐进打开',
      progressiveMode: '模式',
      progressiveOn: '开启',
      progressiveOff: '关闭',
      midOpenPaints: '打开中绘制次数',
      yields: '让出次数',
      cache: 'INSERT 渲染缓存（顶层）',
      slowBlocks: '最慢块模板 miss',
      total: '打开总计',
      read: 'db.read',
      parse: 'PARSE',
      entity: 'ENTITY 刷入',
      convert: '场景转换',
      cacheHits: '缓存命中',
      cacheMisses: '缓存未命中',
      cacheBuild: 'Miss 构建',
      cacheCompact: 'Miss 压缩',
      cacheHitPath: '命中路径',
      columns: {
        stage: '阶段',
        duration: '耗时',
        share: '占比',
        metric: '指标',
        value: '值',
        block: '块',
        build: '构建',
        compact: '压缩'
      }
    },
    blocks: {
      tab: '块',
      title: '块',
      tabCurrentDrawing: '当前图形',
      tabRecent: '最近使用',
      tabFavorites: '收藏夹',
      tabLibraries: '库',
      sectionCurrentDrawing: '当前图形中的块',
      sectionRecent: '最近使用的块',
      sectionFavorites: '收藏的块',
      sectionLibraries: '块库',
      filterPlaceholder: '过滤器...',
      empty: '没有可用的块',
      emptyRecent: '没有最近插入的块',
      emptyFavorites: '没有收藏的块',
      emptyLibraries: '尚未配置块库',
      toggleFavorite: '切换收藏',
      options: '选项',
      insertionPoint: '插入点',
      scale: '比例',
      rotation: '旋转',
      angle: '角度',
      autoPlacement: '自动放置',
      repeatPlacement: '重复放置',
      explode: '分解'
    }
  },
  colorDropdown: {
    custom: '自定义'
  },
  lineTypeSelect: {
    placeholder: '线型'
  },
  colorIndexPicker: {
    color: '颜色：',
    colorIndex: '颜色索引：',
    inputPlaceholder: '0-256, BYLAYER, BYBLOCK',
    rgb: 'RGB: '
  },
  entityInfo: {
    color: '颜色',
    layer: '图层',
    lineType: '线型'
  },
  ribbonProperty: {
    color: '颜色',
    lineType: '线型',
    lineWeight: '线宽',
    layer: '图层'
  },
  layerSelect: {
    searchPlaceholder: '请输入图层名字进行搜索',
    noLayerAvailable: '无可用图层',
    noMatchedLayer: '未找到匹配图层',
    tooltip: {
      layer: '图层',
      visibility: '可见性',
      freeze: '冻结',
      lock: '锁定',
      lineType: '线型',
      color: '颜色',
      visible: '显示',
      hidden: '隐藏',
      frozen: '已冻结',
      thawed: '未冻结',
      locked: '已锁定',
      unlocked: '未锁定'
    }
  },
  message: {
    loadingFonts: '正在加载字体...',
    loadingDwgConverter: '正在加载DWG转换器...',
    fontsNotFound: '在字体库中找不到字体：{fonts}。',
    fontsNotLoaded: '无法加载字体：{fonts}。',
    fontMissedInDrawing:
      '字体 "{font}" 被 {count} 个文字对象使用，但不可用，已使用 "{replacementFont}" 显示。',
    fontMissedReplacement: '"{font}"（已用 "{replacement}" 显示）',
    fontCached: '字体 "{font}" 已成功缓存。',
    fontCacheFailed: '缓存字体 "{fileName}" 失败。',
    failedToGetAvaiableFonts: '无法从"{url}"获取可用的字体信息！',
    failedToOpenFile: '无法打开文件"{fileName}"！',
    failedToOpenFileToast: '无法打开"{fileName}"。详情请查看通知中心。',
    failedToOpenFileWorkerOom:
      '无法打开"{fileName}"。使用 LibreDWG 解析器时内存不足，导致打开失败。可点击{dwgParserLink}购买商用 DWG Parser，以支持更大图纸并避免此问题。',
    failedToOpenFileWorkerOomLink: '此页面',
    failedToOpenFileWorkerTimeout: '无法打开"{fileName}"。解析图纸时操作超时。',
    failedToOpenFileFontLoadFailed:
      '无法打开"{fileName}"。无法加载图纸所需的字体。',
    failedToOpenFileLicenseExpired:
      '无法打开"{fileName}"。DWG 转换器许可证已过期。',
    failedToOpenFileLicenseInvalid:
      '无法打开"{fileName}"。DWG 转换器许可证缺失或无效。',
    fetchingDrawingFile: '正在加载图纸文件...',
    unknownEntities:
      '这张图纸中包含了{count}个未知或不支持的实体，这些实体将无法显示！',
    tianzhengEntities:
      '检测到天正（或同类第三方）自定义图元（约 {count} 个）。当前环境无法完整解析这些图元，部分内容可能无法显示。',
    emptyProxyEntities:
      '这张图纸中包含了{count}个缺少代理图形的自定义实体，这些实体将无法显示！'
  },
  notification: {
    center: {
      title: '通知',
      clearAll: '清除全部',
      noNotifications: '暂无通知'
    },
    group: {
      fontMissed: '字体缺失',
      fontMissedSummary: '共 {count} 条字体相关消息，点击展开查看详情',
      unsupportedEntities: '不支持的图元',
      unsupportedEntitiesSummary: '共 {count} 条解析相关消息，点击展开查看详情',
      genericSummary: '共 {count} 条消息，点击展开查看详情'
    },
    time: {
      justNow: '刚刚',
      minutesAgo: '{count} 分钟前',
      hoursAgo: '{count} 小时前',
      daysAgo: '{count} 天前'
    },
    title: {
      failedToOpenFile: '无法打开文件',
      failedToOpenFileWorkerOom: '内存不足',
      failedToOpenFileWorkerTimeout: '打开超时',
      failedToOpenFileFontLoadFailed: '字体加载失败',
      failedToOpenFileLicenseExpired: '许可证已过期',
      failedToOpenFileLicenseInvalid: '许可证无效',
      fontNotFound: '找不到字体',
      fontNotLoaded: '无法加载字体',
      parsingWarning: '解析图纸问题',
      systemMessage: '系统消息',
      systemWarning: '系统警告',
      systemError: '系统错误',
      systemInfo: '系统信息'
    }
  }
}
