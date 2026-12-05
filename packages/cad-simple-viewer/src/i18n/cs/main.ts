export const acapMouseBindingLabels = {
  title: 'Přiřazení myši',
  close: 'Zavřít',
  mode2d: '2D pohled',
  mode3d: 'Režim 3D oběžné dráhy',
  select: 'Vybrat / určit bod',
  pan: 'Posunout',
  orbit: 'Otáčet pohled',
  confirm: 'Potvrdit příkaz',
  button: 'Tlačítko myši',
  left: 'Levé tlačítko',
  middle: 'Prostřední tlačítko',
  right: 'Pravé tlačítko',
  hint: 'Kolečko myši vždy mění přiblížení. Kliknutí potvrzuje; tažení posouvá nebo otáčí pohled.',
  conflict: 'Tyto akce nemohou používat stejné tlačítko myši:',
  reset: 'Obnovit vestavěné výchozí hodnoty',
  cancel: 'Zrušit',
  save: 'Uložit'
}

export const acapViewCubeLabels = {
  top: 'HORNÍ',
  bottom: 'DOLNÍ',
  front: 'PŘEDNÍ',
  back: 'ZADNÍ',
  left: 'LEVÁ',
  right: 'PRAVÁ',
  compassAria: 'Kompas ViewCube',
  home: 'Domovské zobrazení',
  setHome: 'Nastavit aktuální zobrazení jako domovské',
  rollCw: 'Otočit zobrazení po směru hodinových ručiček',
  rollCcw: 'Otočit zobrazení proti směru hodinových ručiček',
  ucsMenu: 'Nabídka UCS',
  ucsWorld: 'Svět',
  ucsPrevious: 'Předchozí',
  ucsUnnamed: 'Bez názvu'
}

export default {
  document: {
    untitled: 'Bez názvu'
  },
  commandLine: {
    noLast: '(žádný předchozí příkaz)',
    unknownCommand: 'Neznámý příkaz',
    executed: 'Provedený příkaz',
    showHistory: 'Zobrazit historii příkazů',
    placeholder: 'Zadejte příkaz',
    showMessages: 'Zobrazit historii zpráv',
    canceled: '*Zrušeno*',
    noHistory: '(žádná historie)',
    invalidInput: 'Neplatný vstup.',
    close: 'Zavřít příkazový řádek'
  },
  mobileCommand: {
    length: 'Délka',
    angle: 'Úhel',
    dx: 'ΔX',
    dy: 'ΔY',
    x: 'X',
    y: 'Y',
    confirm: 'Potvrdit',
    cancel: 'Zrušit',
    help: 'Nápověda',
    back: 'Zpět',
    collapse: 'Sbalit',
    expand: 'Rozbalit'
  },
  inputManager: {
    firstCorner: 'Zadejte první roh nebo',
    secondCorner: 'Zadejte druhý roh nebo'
  },
  message: {
    onLockedLayer: 'na uzamčené hladině.',
    fetchingDrawingFile: 'Načítám soubor…',
    exportingDxf: 'Exportuji DXF…',
    exportingPdf: 'Exportuji PDF…',
    exportingSvg: 'Exportuji SVG…',
    calculatingSmartExtents: 'Počítám chytrý rozsah…',
    copyingToClipboard: 'Kopíruji do schránky…',
    cuttingToClipboard: 'Vystřihuji…',
    pastingFromClipboard: 'Vkládám…',
    importingPdf: 'Importuji PDF…',
    exportingEntityPreview: 'Exportuji obrázek…',
    collectingMemoryProfile: 'Analyzuji paměť…',
    fontCached: 'Font úspěšně uložen do mezipaměti',
    fontCacheFailed: 'Uložení fontu do mezipaměti selhalo',
    fontsNotFound: 'Fonty nenalezené v úložišti: {fonts}.',
    fontsNotLoaded: 'Nepodařilo se načíst fonty: {fonts}.',
    fontMissedInDrawing:
      'Font „{font}“ vyžaduje {count} textových objektů, ale není k dispozici. Zobrazuje se jako „{replacementFont}“.',
    fontMissedReplacement: '„{font}“ (zobrazeno fontem „{replacement}“)',
    failedToGetAvaiableFonts: 'Nepodařilo se získat fonty z „{url}“!',
    failedToOpenFile: 'Nepodařilo se otevřít soubor „{fileName}“!',
    failedToOpenFileToast:
      'Nepodařilo se otevřít „{fileName}“. Podrobnosti najdete v centru oznámení.',
    failedToOpenFileWorkerOom:
      'Nepodařilo se otevřít „{fileName}“. Analýza selhala kvůli nedostatku dostupné paměti (LibreDWG parser). Kliknutím na {dwgParserLink} můžete zakoupit komerční DWG parser a otevírat velké výkresy bez tohoto pádu.',
    failedToOpenFileWorkerOomLink: 'tuto stránku',
    failedToOpenFileWorkerTimeout:
      'Nepodařilo se otevřít „{fileName}“. Při načítání výkresu vypršel časový limit.',
    failedToOpenFileFontLoadFailed:
      'Nepodařilo se otevřít „{fileName}“. Potřebné fonty se nepodařilo načíst.',
    failedToOpenFileLicenseExpired:
      'Nepodařilo se otevřít „{fileName}“. Licence převodníku DWG vypršela.',
    failedToOpenFileLicenseInvalid:
      'Nepodařilo se otevřít „{fileName}“. Licence převodníku DWG chybí nebo je neplatná.',
    unknownEntities:
      'Tento výkres obsahuje {count} neznámých nebo nepodporovaných objektů! Tyto objekty nebudou zobrazeny.',
    tianzhengEntities:
      'Tento výkres obsahuje vlastní objekty TArch / Tianzheng (nebo podobné třetí strany) (asi {count}). V tomto prostředí je nelze plně zpracovat, takže se část obsahu nemusí zobrazit.',
    emptyProxyEntities:
      'Tento výkres obsahuje {count} vlastních objektů bez proxy grafiky! Tyto objekty nebudou zobrazeny.'
  },
  notification: {
    center: {
      title: 'Oznámení',
      clearAll: 'Vymazat vše',
      noNotifications: 'Žádná oznámení'
    },
    group: {
      fontMissed: 'Chybějící fonty',
      fontMissedSummary:
        '{count} zpráv o fontech. Kliknutím zobrazíte podrobnosti.',
      unsupportedEntities: 'Nepodporované objekty',
      unsupportedEntitiesSummary:
        '{count} zpráv o načítání. Kliknutím zobrazíte podrobnosti.',
      genericSummary: '{count} zpráv. Kliknutím zobrazíte podrobnosti.'
    },
    title: {
      failedToOpenFile: 'Nepodařilo se otevřít soubor',
      failedToOpenFileWorkerOom: 'Nedostatek paměti',
      failedToOpenFileWorkerTimeout: 'Vypršel časový limit otevření',
      failedToOpenFileFontLoadFailed: 'Načtení fontu selhalo',
      failedToOpenFileLicenseExpired: 'Licence vypršela',
      failedToOpenFileLicenseInvalid: 'Neplatná licence',
      fontNotFound: 'Font nenalezen',
      fontNotLoaded: 'Font nenačten',
      parsingWarning: 'Problémy při načítání výkresu',
      systemMessage: 'Systémová zpráva',
      systemWarning: 'Systémové varování',
      systemError: 'Systémová chyba',
      systemInfo: 'Systémové informace'
    }
  },
  progress: {
    start: 'Zahajuji načítání souboru…',
    parse: 'Načítám soubor…',
    font: 'Stahuji fonty potřebné pro tento výkres…',
    ltype: 'Načítám typy čar…',
    style: 'Načítám textové styly…',
    dimstyle: 'Načítám kótovací styly…',
    layer: 'Načítám hladiny…',
    vport: 'Načítám výřezy…',
    blockrecord: 'Načítám záznamy bloků…',
    header: 'Načítám hlavičku…',
    block: 'Načítám bloky…',
    entity: 'Načítám objekty…',
    object: 'Načítám pojmenované slovníky…',
    rendering: 'Vykreslování výkresu ...',
    end: 'Hotovo!'
  },
  about: {
    title: 'O aplikaci',
    close: 'Zavřít',
    tagline: 'Webová CAD infrastruktura pro DWG a DXF.',
    website: 'Web',
    docs: 'Dokumentace',
    repository: 'GitHub',
    copyright: '© {year} mlightcad. Všechna práva vyhrazena.',
    ok: 'OK'
  },
  mouseBindings: acapMouseBindingLabels,
  optionsDlg: {
    title: 'Možnosti',
    close: 'Zavřít',
    ok: 'OK',
    cancel: 'Storno',
    apply: 'Použít',
    tabDisplay: 'Zobrazení',
    tabSelection: 'Výběr',
    windowElements: 'Prvky okna',
    colorTheme: 'Barevné téma',
    themeDark: 'Tmavé',
    themeLight: 'Světlé',
    layoutElements: 'Prvky rozvržení',
    displayLayoutTabs: 'Zobrazit karty rozvržení a modelu',
    crosshairSize: 'Velikost křížového kurzoru',
    navigationPerformance: 'Výkon navigace',
    navigationQuality: 'Kvalita posunu a orbitu',
    navigationQualityPerformance: 'Výkon',
    navigationQualityBalanced: 'Vyvážené',
    navigationQualityQuality: 'Kvalita',
    pickboxSize: 'Velikost výběrového rámečku',
    gripSize: 'Velikost úchopů',
    selectionModes: 'Režimy výběru',
    selectionEffectColor: 'Barva efektu výběru',
    colorDefault: 'Výchozí',
    grips: 'Úchopy',
    gripObjLimit: 'Limit výběru objektů pro zobrazení úchopů',
    on: 'Zapnuto',
    off: 'Vypnuto'
  },
  ucsIconDlg: {
    title: 'Ikona USS',
    close: 'Zavřít',
    ok: 'OK',
    cancel: 'Storno',
    lineWidth: 'Šířka čáry',
    size: 'Velikost ikony USS',
    sizeHint: 'Procento výřezu (5–95)',
    modelColor: 'Barva ikony v modelovém prostoru',
    layoutColor: 'Barva ikony na kartě rozvržení',
    applySingleColor: 'Použít jednu barvu',
    on: 'Zapnuto',
    off: 'Vypnuto',
    colorTitle: 'Vybrat barvu',
    colorIndex: 'Index barvy: ',
    colorRgb: 'RGB: ',
    colorInput: 'Barva',
    colorInputPlaceholder: '1–255'
  },
  drawStyle: {
    color: 'Barva',
    fontSize: 'Výška textu'
  },
  shortCutToolbar: {
    more: 'Více',
    undo: 'Zpět',
    redo: 'Znovu',
    erase: 'Smazat',
    copy: 'Kopírovat',
    cut: 'Vyjmout',
    paste: 'Vložit',
    collapse: 'Sbalit panel nástrojů',
    expand: 'Rozbalit panel nástrojů'
  },
  textHeight: {
    title: 'Výška textu',
    close: 'Zavřít',
    ok: 'OK',
    cancel: 'Zrušit',
    adaptive: 'Přizpůsobit obrazovce',
    custom: 'Vlastní výška textu',
    customPlaceholder: 'Světová výška',
    fromScreen: 'Ze velikosti na obrazovce',
    fromScreenHint:
      'Zadejte, jak velký má text vypadat na obrazovce při aktuálním zoomu. Přepočítá se na pevnou světovou výšku, která se při pozdějším zoomování nemění.',
    screenPxPlaceholder: 'Velikost písma',
    screenUnit: 'px',
    convert: 'Přepočítat'
  },
  entityPick: {
    cancel: 'Zrušit výběr'
  },
  colorPicker: {
    title: 'Vybrat barvu',
    close: 'Zavřít',
    ok: 'OK',
    cancel: 'Zrušit',
    index: 'Index barvy: ',
    rgb: 'RGB: ',
    input: 'Barva',
    inputPlaceholder: '1-255 nebo #RRGGBB'
  },
  touchPointTutorial: {
    title: 'Jak přesně vybrat bod?',
    description:
      'Podržte prst na obrazovce asi 0,5 sekundy. Nad prstem se objeví kříž, který při pohybu sleduje prst a přichytává se k geometrii pro přesnější výběr.',
    snoozeToday: 'Dnes už nepřipomínat',
    hideForever: 'Už nepřipomínat',
    ok: 'Rozumím'
  },
  dataSource: {
    open: 'Otevřít',
    local: 'Místní soubor',
    url: 'Z URL',
    openFrom: 'Otevřít z {name}',
    signInTo: 'Přihlásit se k {name}',
    signOutOf: 'Odhlásit se z {name}',
    signOutOfAccount: 'Odhlásit se z {name} ({account})',
    urlDialogTitle: 'Otevřít z URL',
    urlDialogHint: 'Zadejte URL souboru .dwg nebo .dxf.',
    urlPlaceholder: 'https://example.com/drawing.dwg',
    cancel: 'Zrušit',
    onedrive: 'OneDrive',
    googledrive: 'Google Drive',
    or: 'nebo',
    dropFile: 'Přetáhněte soubor sem nebo',
    browse: 'procházet',
    dropOrBrowse: 'Přetáhněte soubor DWG nebo DXF sem, nebo procházejte',
    newDrawing: 'Nový výkres',
    source: 'Zdroj',
    unavailable: 'Tento zdroj zatím není k dispozici.',
    selectFile: 'Vybrat soubor',
    signInRequired: 'Nejprve se přihlaste a pak vyberte soubor.',
    downloading: 'Stahuji soubor ...'
  },
  dockPanel: {
    close: 'Zavřít panel',
    dockSide: 'Strana ukotvení',
    dockTop: 'Ukotvit nahoře',
    dockBottom: 'Ukotvit dole',
    dockLeft: 'Ukotvit vlevo',
    dockRight: 'Ukotvit vpravo',
    moreTabs: 'Další karty',
    resize: 'Změnit velikost panelu',
    tab: {
      layers: 'Hladiny',
      review: 'Kontrola',
      find: 'Hledat',
      measurements: 'Měření'
    }
  },
  viewCube: acapViewCubeLabels
}
