export default {
  command: {
    ACAD: {
      quit: {
        description: 'Ukončí aplikaci a zavře všechny otevřené výkresy'
      },
      exit: {
        description: 'Ukončí aplikaci a zavře všechny otevřené výkresy'
      }
    }
  },

  example: {
    fileUpload: {
      productMark: 'M',
      productName: 'MLightCAD',
      productAccent: 'Editor výkresů',
      versionTag: 'v{version}',
      title: 'Otevřete výkresy DWG a DXF v prohlížeči',
      subtitle: 'Místní zpracování — není potřeba CAD server',
      fontCdnNotice:
        'Pokud se nacházíte v zemi nebo oblasti s omezeným přístupem k síti, zapněte prosím VPN. Výchozí soubory písem jsou hostovány na GitHubu; při omezeném přístupu se načítají velmi pomalu, což může zpomalit otevírání výkresů nebo způsobit nesprávné zobrazení textu.',
      newDrawing: 'Nový výkres',
      or: 'nebo',
      dropFile: 'Přetáhněte soubor nebo',
      browse: 'procházet',

      language: 'Jazyk',
      website: 'Oficiální web',
      docs: 'Dokumentace',
      github: 'GitHub',
      copyright: '© MLightCAD',

      openOptions: 'Možnosti otevření',

      initialView: 'Počáteční pohled',
      auto: 'Automaticky',
      autoHint: 'Podle režimu přístupu',
      extents: 'Rozsah',
      extentsHint: 'Přizpůsobit výkres',
      saved: 'Uložený',
      savedHint: 'Uložený pohled AutoCADu',

      accessMode: 'Režim přístupu',
      read: 'Čtení',
      readHint: 'Pouze zobrazení',
      review: 'Kontrola',
      reviewHint: 'Zobrazení a kontrola',
      write: 'Zápis',
      writeHint: 'Plný přístup',

      textRendering: 'Vykreslování textu',
      worker: 'Pracovní vlákno',
      workerHint: 'Rychlejší, více paměti',
      mainThread: 'Hlavní vlákno',
      mainThreadHint: 'Pomalejší, méně paměti',

      progressive: 'Průběžné',
      progressiveRendering: 'Průběžné vykreslování',
      on: 'Zapnuto',
      progressiveOnHint:
        'Zamknout UI do dokončení parse/převodu; poté pan/zoom při načítání scény',
      off: 'Vypnuto',
      progressiveOffHint: 'Čekat na dokončení převodu entit i textu',

      nonPlottable: 'Netisknutelné',
      nonPlottableLayers: 'Netisknutelné hladiny',
      hide: 'Skrýt',
      hideHint: 'Výchozí pro webový prohlížeč',
      show: 'Zobrazit',
      showHint: 'Chování editoru AutoCAD',

      curveQuality: 'Kvalita křivek',
      navigationQuality: 'Posun a orbit',
      navigationPerformance: 'Výkon',
      navigationBalanced: 'Vyvážené',
      navigationFullDetail: 'Kvalita',
      navigationPerformanceHint:
        'Během navigace skryje drobné detaily a po zastavení je obnoví',
      navigationBalancedHint: 'Během navigace skryje jen velmi malé detaily',
      navigationFullDetailHint: 'Při posunu a orbitu zachová všechny detaily',
      curveDraft: 'Paměť',
      curveDraftHint: 'Méně vrcholů, menší soubory',
      curveStandard: 'Standardní',
      curveStandardHint: 'Vyvážené (100 stran na kružnici)',
      curveHigh: 'Kvalita',
      curveHighHint: 'Hladší křivky, více paměti',

      paperSpaceBackground: 'Pozadí papíru',
      paperSpaceWhite: 'Bílé',
      paperSpaceWhiteHint: 'Desktop CAD / náhled tisku',
      paperSpaceBlack: 'Černé',
      paperSpaceBlackHint: 'Preferované pro webový prohlížeč',

      export: 'Export',
      exportEnable: 'Povolit',
      exportEnableHint: 'Povolit export DXF/HTML/PDF/SVG/PNG',
      exportDisable: 'Zakázat',
      exportDisableHint: 'Skrýt příkazy exportu a položky nabídky File',

      invalidFileType: 'Neplatný typ souboru. Nahrajte soubory DWG nebo DXF.'
    }
  }
}
