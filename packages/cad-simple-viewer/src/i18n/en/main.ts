export const acapMouseBindingLabels = {
  title: 'Mouse bindings',
  close: 'Close',
  mode2d: '2D view',
  mode3d: '3D orbit mode',
  select: 'Select / pick',
  pan: 'Pan',
  orbit: 'Orbit',
  confirm: 'Confirm command',
  button: 'Mouse button',
  left: 'Left button',
  middle: 'Middle button',
  right: 'Right button',
  hint: 'The mouse wheel always zooms. Click confirms; drag pans or orbits.',
  conflict: 'These actions cannot use the same mouse button:',
  reset: 'Restore built-in defaults',
  cancel: 'Cancel',
  save: 'Save'
}

export const acapViewCubeLabels = {
  top: 'TOP',
  bottom: 'BOTTOM',
  front: 'FRONT',
  back: 'BACK',
  left: 'LEFT',
  right: 'RIGHT',
  compassAria: 'ViewCube compass',
  home: 'Home view',
  setHome: 'Set Current View as Home',
  rollCw: 'Roll view clockwise',
  rollCcw: 'Roll view counterclockwise',
  ucsMenu: 'UCS menu',
  ucsWorld: 'World',
  ucsPrevious: 'Previous',
  ucsUnnamed: 'Unnamed'
}

export default {
  document: {
    untitled: 'Untitled'
  },
  commandLine: {
    noLast: '(no last command)',
    unknownCommand: 'Unknown command',
    executed: 'Executed command',
    showHistory: 'Show command history',
    placeholder: 'Type command',
    showMessages: 'Show message history',
    canceled: '*Canceled*',
    noHistory: '(no history)',
    invalidInput: 'Invalid input.',
    close: 'Close command line'
  },
  mobileCommand: {
    length: 'Length',
    angle: 'Angle',
    dx: 'ΔX',
    dy: 'ΔY',
    x: 'X',
    y: 'Y',
    confirm: 'Confirm',
    cancel: 'Cancel',
    help: 'Help',
    back: 'Back',
    collapse: 'Collapse',
    expand: 'Expand'
  },
  inputManager: {
    firstCorner: 'Specify the first corner or',
    secondCorner: 'Specify the second corner or'
  },
  message: {
    onLockedLayer: 'on a locked layer.',
    fetchingDrawingFile: 'Fetching file ...',
    exportingDxf: 'Exporting DXF ...',
    exportingPdf: 'Exporting PDF ...',
    exportingSvg: 'Exporting SVG ...',
    calculatingSmartExtents: 'Calculating smart extents ...',
    copyingToClipboard: 'Copying to clipboard ...',
    cuttingToClipboard: 'Cutting ...',
    pastingFromClipboard: 'Pasting ...',
    importingPdf: 'Importing PDF ...',
    exportingEntityPreview: 'Exporting image ...',
    collectingMemoryProfile: 'Analyzing memory ...',
    fontCached: 'Font cached successfully',
    fontCacheFailed: 'Failed to cache font',
    fontsNotFound:
      'Fonts not found in the font repository: {fonts}.',
    fontsNotLoaded: 'Failed to load fonts: {fonts}.',
    fontMissedInDrawing:
      'Font "{font}" is required by {count} text object(s) but is not available. Displaying with "{replacementFont}".',
    fontMissedReplacement: '"{font}" (displaying with "{replacement}")',
    failedToGetAvaiableFonts: 'Failed to get available fonts from "{url}"!',
    failedToOpenFile: 'Failed to open file "{fileName}"!',
    failedToOpenFileToast:
      'Failed to open "{fileName}". Check the notification center for details.',
    failedToOpenFileWorkerOom:
      'Failed to open "{fileName}". Parsing failed because available memory was insufficient (LibreDWG parser). You can click {dwgParserLink} to purchase the commercial DWG parser and open large drawings without this crash.',
    failedToOpenFileWorkerOomLink: 'this page',
    failedToOpenFileWorkerTimeout:
      'Failed to open "{fileName}". The operation timed out while parsing the drawing.',
    failedToOpenFileFontLoadFailed:
      'Failed to open "{fileName}". Required fonts could not be loaded.',
    failedToOpenFileLicenseExpired:
      'Failed to open "{fileName}". The DWG converter license has expired.',
    failedToOpenFileLicenseInvalid:
      'Failed to open "{fileName}". The DWG converter license is missing or invalid.',
    unknownEntities:
      'This drawing contains {count} unknown or unsupported entities! Those entities will not be shown.',
    tianzhengEntities:
      'This drawing contains TArch / Tianzheng (or similar third-party) custom entities (about {count}). They cannot be fully parsed in this environment, so some content may not display.',
    emptyProxyEntities:
      'This drawing contains {count} custom entities without proxy graphics! Those entities will not be shown.'
  },
  notification: {
    center: {
      title: 'Notifications',
      clearAll: 'Clear All',
      noNotifications: 'No notifications'
    },
    group: {
      fontMissed: 'Missing Fonts',
      fontMissedSummary:
        '{count} font-related messages. Click to expand details.',
      unsupportedEntities: 'Unsupported Entities',
      unsupportedEntitiesSummary:
        '{count} parsing-related messages. Click to expand details.',
      genericSummary: '{count} messages. Click to expand details.'
    },
    title: {
      failedToOpenFile: 'Failed to Open File',
      failedToOpenFileWorkerOom: 'Insufficient Memory',
      failedToOpenFileWorkerTimeout: 'Open Timed Out',
      failedToOpenFileFontLoadFailed: 'Font Load Failed',
      failedToOpenFileLicenseExpired: 'License Expired',
      failedToOpenFileLicenseInvalid: 'Invalid License',
      fontNotFound: 'Font Not Found',
      fontNotLoaded: 'Font Not Loaded',
      parsingWarning: 'Issues on Parsing Drawing',
      systemMessage: 'System Message',
      systemWarning: 'System Warning',
      systemError: 'System Error',
      systemInfo: 'System Info'
    }
  },
  progress: {
    start: 'Start parsing file ...',
    parse: 'Parsing file ...',
    font: 'Downloading fonts needed by this drawing ...',
    ltype: 'Parsing line types ...',
    style: 'Parsing text syltes ...',
    dimstyle: 'Parsing dimension styles ...',
    layer: 'Parsing layers ...',
    vport: 'Parsing viewports ...',
    blockrecord: 'Parsing block record ...',
    header: 'Parsing header ...',
    block: 'Parsing blocks ...',
    entity: 'Parsing entities ...',
    object: 'Parsing named dictionaries ...',
    rendering: 'Rendering drawing ...',
    end: 'Finished!'
  },
  about: {
    title: 'About',
    close: 'Close',
    tagline: 'Web CAD infrastructure for DWG and DXF.',
    website: 'Website',
    docs: 'Documentation',
    repository: 'GitHub',
    copyright: '© {year} mlightcad. All rights reserved.',
    ok: 'OK'
  },
  mouseBindings: acapMouseBindingLabels,
  optionsDlg: {
    title: 'Options',
    close: 'Close',
    ok: 'OK',
    cancel: 'Cancel',
    apply: 'Apply',
    tabDisplay: 'Display',
    tabSelection: 'Selection',
    windowElements: 'Window Elements',
    colorTheme: 'Color theme',
    themeDark: 'Dark',
    themeLight: 'Light',
    layoutElements: 'Layout Elements',
    displayLayoutTabs: 'Display Layout and Model tabs',
    crosshairSize: 'Crosshair size',
    navigationPerformance: 'Navigation Performance',
    navigationQuality: 'Pan and orbit quality',
    navigationQualityPerformance: 'Performance',
    navigationQualityBalanced: 'Balanced',
    navigationQualityQuality: 'Quality',
    pickboxSize: 'Pickbox size',
    gripSize: 'Grip size',
    selectionModes: 'Selection modes',
    selectionEffectColor: 'Selection effect color',
    colorDefault: 'Default',
    grips: 'Grips',
    gripObjLimit: 'Object selection limit for display of grips',
    on: 'On',
    off: 'Off'
  },
  ucsIconDlg: {
    title: 'UCS Icon',
    close: 'Close',
    ok: 'OK',
    cancel: 'Cancel',
    lineWidth: 'Line width',
    size: 'UCS icon size',
    sizeHint: 'Size control (5–95); default 50 ≈ 5% of the shorter viewport edge',
    modelColor: 'Model space icon color',
    layoutColor: 'Layout tab icon color',
    applySingleColor: 'Apply single color',
    on: 'On',
    off: 'Off',
    colorTitle: 'Select Color',
    colorIndex: 'Color Index: ',
    colorRgb: 'RGB: ',
    colorInput: 'Color',
    colorInputPlaceholder: '1–255'
  },
  drawStyle: {
    color: 'Color',
    fontSize: 'Text height'
  },
  shortCutToolbar: {
    more: 'More',
    undo: 'Undo',
    redo: 'Redo',
    erase: 'Delete',
    copy: 'Copy',
    cut: 'Cut',
    paste: 'Paste',
    collapse: 'Collapse toolbar',
    expand: 'Expand toolbar'
  },
  textHeight: {
    title: 'Text Height',
    close: 'Close',
    ok: 'OK',
    cancel: 'Cancel',
    adaptive: 'Fit to screen',
    custom: 'Custom text height',
    customPlaceholder: 'World height',
    fromScreen: 'From screen size',
    fromScreenHint:
      'Enter how large the text should look on screen at the current zoom. It is converted to a fixed world-space height that stays constant when you zoom later.',
    screenPxPlaceholder: 'Font size',
    screenUnit: 'px',
    convert: 'Convert'
  },
  entityPick: {
    cancel: 'Cancel selection'
  },
  colorPicker: {
    title: 'Select Color',
    close: 'Close',
    ok: 'OK',
    cancel: 'Cancel',
    index: 'Color Index: ',
    rgb: 'RGB: ',
    input: 'Color',
    inputPlaceholder: '1-255 or #RRGGBB'
  },
  touchPointTutorial: {
    title: 'How to pick points precisely?',
    description:
      'Long-press on the screen for about 0.5 seconds. A cross appears above your finger and follows as you move, snapping to geometry for more accurate picks.',
    snoozeToday: 'Don\'t remind me today',
    hideForever: 'Don\'t remind me again',
    ok: 'Got it'
  },
  dataSource: {
    open: 'Open',
    local: 'Local file',
    url: 'From URL',
    openFrom: 'Open from {name}',
    signInTo: 'Sign in to {name}',
    signOutOf: 'Sign out of {name}',
    signOutOfAccount: 'Sign out of {name} ({account})',
    urlDialogTitle: 'Open from URL',
    urlDialogHint: 'Enter a URL to a .dwg or .dxf file.',
    urlPlaceholder: 'https://example.com/drawing.dwg',
    cancel: 'Cancel',
    onedrive: 'OneDrive',
    googledrive: 'Google Drive',
    or: 'or',
    dropFile: 'Drop a file here or',
    browse: 'browse',
    dropOrBrowse: 'Drop a DWG or DXF file here, or browse',
    newDrawing: 'New Drawing',
    source: 'Source',
    unavailable: 'This source is not available yet.',
    selectFile: 'Select file',
    signInRequired: 'Sign in first to select a file.',
    downloading: 'Downloading file ...'
  },
  dockPanel: {
    close: 'Close panel',
    dockSide: 'Dock side',
    dockTop: 'Dock to top',
    dockBottom: 'Dock to bottom',
    dockLeft: 'Dock to left',
    dockRight: 'Dock to right',
    moreTabs: 'More tabs',
    resize: 'Resize panel',
    tab: {
      layers: 'Layers',
      review: 'Review',
      find: 'Find',
      measurements: 'Measurements'
    }
  },
  viewCube: acapViewCubeLabels
}
