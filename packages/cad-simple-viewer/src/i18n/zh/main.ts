export const acapMouseBindingLabels = {
  title: '鼠标绑定',
  close: '关闭',
  mode2d: '二维视图',
  mode3d: '三维动态观察模式',
  select: '选择 / 指定点',
  pan: '平移',
  orbit: '三维动态观察',
  confirm: '确认命令',
  button: '鼠标按钮',
  left: '鼠标左键',
  middle: '鼠标中键',
  right: '鼠标右键',
  hint: '鼠标滚轮始终用于缩放。单击用于确认，拖动用于平移或三维动态观察。',
  conflict: '这些操作不能使用同一个鼠标按钮：',
  reset: '恢复内置默认值',
  cancel: '取消',
  save: '保存'
}

export const acapViewCubeLabels = {
  top: '上',
  bottom: '下',
  front: '前',
  back: '后',
  left: '左',
  right: '右',
  compassAria: 'ViewCube 指南针',
  home: '主视图',
  setHome: '将当前视图设为主视图',
  rollCw: '顺时针滚动视图',
  rollCcw: '逆时针滚动视图',
  ucsMenu: 'UCS 菜单',
  ucsWorld: '世界',
  ucsPrevious: '上一个',
  ucsUnnamed: '未命名'
}

export default {
  document: {
    untitled: '未命名'
  },
  commandLine: {
    noLast: '(无上一次命令)',
    unknownCommand: '未知命令',
    executed: '已执行命令',
    showHistory: '显示命令历史',
    placeholder: '输入命令',
    showMessages: '显示消息历史',
    canceled: '*已取消*',
    noHistory: '(无历史记录)',
    invalidInput: '输入无效。',
    close: '关闭命令行'
  },
  mobileCommand: {
    length: '长度',
    angle: '角度',
    dx: 'ΔX',
    dy: 'ΔY',
    x: 'X',
    y: 'Y',
    confirm: '确定',
    cancel: '取消',
    help: '帮助',
    back: '返回',
    collapse: '收起',
    expand: '展开'
  },
  inputManager: {
    firstCorner: '指定第一个角点或',
    secondCorner: '指定第二个角点或'
  },
  message: {
    onLockedLayer: '个对象位于锁定的图层上。',
    fetchingDrawingFile: '正在加载图纸文件...',
    exportingDxf: '正在导出 DXF ...',
    exportingPdf: '正在导出 PDF ...',
    exportingSvg: '正在导出 SVG ...',
    calculatingSmartExtents: '正在计算智能范围 ...',
    copyingToClipboard: '正在复制到剪贴板 ...',
    cuttingToClipboard: '正在剪切 ...',
    pastingFromClipboard: '正在粘贴 ...',
    importingPdf: '正在导入 PDF ...',
    exportingEntityPreview: '正在导出图片 ...',
    collectingMemoryProfile: '正在分析内存 ...',
    fontCached: '字体已成功缓存',
    fontCacheFailed: '缓存字体失败',
    fontsNotFound: '在字体库中找不到字体：{fonts}。',
    fontsNotLoaded: '无法加载字体：{fonts}。',
    fontMissedInDrawing:
      '字体 "{font}" 被 {count} 个文字对象使用，但不可用，已使用 "{replacementFont}" 显示。',
    fontMissedReplacement: '"{font}"（已用 "{replacement}" 显示）',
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
  },
  progress: {
    start: '开始解析文件...',
    parse: '正在解析文件 ...',
    font: '正在下载图纸所需字体...',
    ltype: '正在解析线形...',
    style: '正在解析文字样式...',
    dimstyle: '正在解析标注样式...',
    layer: '正在解析图层...',
    vport: '正在解析视口...',
    blockrecord: '正在解析BTRs...',
    header: '正在解析文件头...',
    block: '正在解析块..',
    entity: '正在解析图元...',
    object: '正在解析NODs...',
    rendering: '正在渲染图纸 ...',
    end: '完成！'
  },
  about: {
    title: '关于',
    close: '关闭',
    tagline: '面向 DWG 与 DXF 的 Web CAD 基础设施',
    website: '官网',
    docs: '文档',
    repository: 'GitHub',
    copyright: '© {year} mlightcad。保留所有权利。',
    ok: '确定'
  },
  mouseBindings: acapMouseBindingLabels,
  optionsDlg: {
    title: '选项',
    close: '关闭',
    ok: '确定',
    cancel: '取消',
    apply: '应用',
    tabDisplay: '显示',
    tabSelection: '选择',
    windowElements: '窗口元素',
    colorTheme: '颜色主题',
    themeDark: '深色',
    themeLight: '浅色',
    layoutElements: '布局元素',
    displayLayoutTabs: '显示布局和模型选项卡',
    crosshairSize: '十字光标大小',
    navigationPerformance: '导航性能',
    navigationQuality: '平移和环视质量',
    navigationQualityPerformance: '性能优先',
    navigationQualityBalanced: '均衡',
    navigationQualityQuality: '质量优先',
    pickboxSize: '拾取框大小',
    gripSize: '夹点大小',
    selectionModes: '选择模式',
    selectionEffectColor: '选择效果颜色',
    colorDefault: '默认',
    grips: '夹点',
    gripObjLimit: '显示夹点的对象选择限制',
    on: '开',
    off: '关'
  },
  ucsIconDlg: {
    title: 'UCS 图标',
    close: '关闭',
    ok: '确定',
    cancel: '取消',
    lineWidth: '线宽',
    size: 'UCS 图标大小',
    sizeHint: '视口百分比（5–95）',
    modelColor: '模型空间图标颜色',
    layoutColor: '布局选项卡图标颜色',
    applySingleColor: '应用单一颜色',
    on: '开',
    off: '关',
    colorTitle: '选择颜色',
    colorIndex: '颜色索引：',
    colorRgb: 'RGB：',
    colorInput: '颜色',
    colorInputPlaceholder: '1–255'
  },
  drawStyle: {
    color: '颜色',
    fontSize: '字高'
  },
  shortCutToolbar: {
    more: '更多',
    undo: '撤销',
    redo: '重做',
    erase: '删除',
    copy: '复制',
    cut: '剪切',
    paste: '粘贴',
    collapse: '收起工具栏',
    expand: '展开工具栏'
  },
  textHeight: {
    title: '字高设置',
    close: '关闭',
    ok: '确定',
    cancel: '取消',
    adaptive: '自适应屏幕',
    custom: '自定义字高',
    customPlaceholder: '世界坐标字高',
    fromScreen: '按屏幕字号换算',
    fromScreenHint:
      '按当前视图缩放，输入希望看到的屏幕字号（像素），换算为固定的世界坐标字高；之后缩放时字的世界高度不变。',
    screenPxPlaceholder: '屏幕字号',
    screenUnit: 'px',
    convert: '换算'
  },
  entityPick: {
    cancel: '取消选择'
  },
  colorPicker: {
    title: '选择颜色',
    close: '关闭',
    ok: '确定',
    cancel: '取消',
    index: '颜色索引：',
    rgb: 'RGB：',
    input: '颜色',
    inputPlaceholder: '1-255 或 #RRGGBB'
  },
  touchPointTutorial: {
    title: '怎样可以精确取点？',
    description:
      '手指在屏幕上长按0.5s左右，上方出现十字，手指移动时十字跟随移动并自动捕捉。取点更精准。',
    snoozeToday: '今日不再提醒',
    hideForever: '不再提醒',
    ok: '我知道了'
  },
  dataSource: {
    open: '打开',
    local: '本地文件',
    url: '从 URL 打开',
    openFrom: '从 {name} 打开',
    signInTo: '登录 {name}',
    signOutOf: '退出 {name}',
    signOutOfAccount: '退出 {name}（{account}）',
    urlDialogTitle: '从 URL 打开',
    urlDialogHint: '请输入 .dwg 或 .dxf 文件的网址。',
    urlPlaceholder: 'https://example.com/drawing.dwg',
    cancel: '取消',
    onedrive: 'OneDrive',
    googledrive: 'Google Drive',
    or: '或',
    dropFile: '将文件拖放到此处，或',
    browse: '浏览',
    dropOrBrowse: '将 DWG 或 DXF 文件拖放到此处，或浏览选择',
    newDrawing: '新建图纸',
    source: '数据源',
    unavailable: '该数据源暂不可用。',
    selectFile: '选择文件',
    signInRequired: '请先登录后再选择文件。',
    downloading: '正在下载文件 ...'
  },
  dockPanel: {
    close: '关闭面板',
    dockSide: '停靠位置',
    dockTop: '停靠在顶部',
    dockBottom: '停靠在底部',
    dockLeft: '停靠在左侧',
    dockRight: '停靠在右侧',
    moreTabs: '更多标签页',
    resize: '调整面板大小',
    tab: {
      layers: '图层',
      review: '批注',
      find: '查找',
      measurements: '测量'
    }
  },
  viewCube: acapViewCubeLabels
}
