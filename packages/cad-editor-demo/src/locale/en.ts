export default {
  command: {
    ACAD: {
      quit: {
        description: 'Exits the application and closes all open drawings'
      },
      exit: {
        description: 'Exits the application and closes all open drawings'
      }
    }
  },

  example: {
    fileUpload: {
      productMark: 'M',
      productName: 'MLightCAD',
      productAccent: 'Editor',
      versionTag: 'v{version}',
      title: 'Open DWG and DXF drawings in the browser',
      subtitle: 'Local parsing — no CAD server required',
      fontCdnNotice:
        'If you are in a country or region with network access restrictions, please turn on a VPN. Default font files are hosted on GitHub; when access is limited they load very slowly, which can make opening drawings slow or cause text not to display correctly.',
      newDrawing: 'New Drawing',
      or: 'or',
      dropFile: 'Drop file or',
      browse: 'browse',

      language: 'Language',
      website: 'Official Website',
      docs: 'Documentation',
      github: 'GitHub',
      copyright: '© MLightCAD',

      openOptions: 'Open options',

      initialView: 'Initial view',
      auto: 'Auto',
      autoHint: 'Based on access mode',
      extents: 'Extents',
      extentsHint: 'Fit drawing',
      saved: 'Saved',
      savedHint: 'AutoCAD saved view',

      accessMode: 'Access mode',
      read: 'Read',
      readHint: 'View only',
      review: 'Review',
      reviewHint: 'View & review',
      write: 'Write',
      writeHint: 'Full access',

      textRendering: 'Text rendering',
      worker: 'Worker',
      workerHint: 'Faster, more memory',
      mainThread: 'Main thread',
      mainThreadHint: 'Slower, less memory',

      progressive: 'Progressive',
      progressiveRendering: 'Progressive rendering',
      on: 'On',
      progressiveOnHint:
        'Lock UI until parse/convert finish; then pan/zoom while scene loads',
      off: 'Off',
      progressiveOffHint: 'Wait until entities and text are fully converted',

      nonPlottable: 'Non-plottable',
      nonPlottableLayers: 'Non-plottable layers',
      hide: 'Hide',
      hideHint: 'Web viewer default',
      show: 'Show',
      showHint: 'AutoCAD editor semantics',

      curveQuality: 'Curve quality',
      navigationQuality: 'Pan and orbit',
      navigationPerformance: 'Performance',
      navigationBalanced: 'Balanced',
      navigationFullDetail: 'Quality',
      navigationPerformanceHint:
        'Hide small details during navigation; restore them when it stops',
      navigationBalancedHint: 'Hide only very small details during navigation',
      navigationFullDetailHint: 'Keep full detail while panning and orbiting',
      curveDraft: 'Memory',
      curveDraftHint: 'Fewer vertices, smaller files',
      curveStandard: 'Standard',
      curveStandardHint: 'Balanced (100 sides per circle)',
      curveHigh: 'Quality',
      curveHighHint: 'Smoother curves, more memory',

      paperSpaceBackground: 'Paper background',
      paperSpaceWhite: 'White',
      paperSpaceWhiteHint: 'Desktop CAD / print preview',
      paperSpaceBlack: 'Black',
      paperSpaceBlackHint: 'Web viewer preference',

      export: 'Export',
      exportEnable: 'Enable',
      exportEnableHint: 'Allow DXF/HTML/PDF/SVG/PNG export',
      exportDisable: 'Disable',
      exportDisableHint: 'Hide export commands and File menu items',

      invalidFileType: 'Invalid file type. Please upload DWG or DXF files.'
    }
  }
}
