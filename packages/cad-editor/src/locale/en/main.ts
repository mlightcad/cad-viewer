export default {
  mainMenu: {
    new: 'New Drawing',
    open: 'Open Drawing',
    drawingUnits: 'Drawing Units',
    exportMenu: 'Export',
    export: 'Export to DXF',
    exportImage: 'Export to Image',
    options: 'Options',
    about: 'About'
  },
  ribbon: {
    tab: {
      ai: 'AI',
      home: 'Home',
      insert: 'Insert',
      view: 'View',
      review: 'Review',
      measurement: 'Measurement',
      hatchContext: 'Hatch',
      mtextEditorContext: 'Text Editor'
    },
    hatch: {
      group: {
        boundary: 'Boundaries',
        pattern: 'Pattern',
        properties: 'Properties',
        origin: 'Origin',
        options: 'Options',
        close: 'Close'
      },
      command: {
        pickPoints: 'Pick Points',
        select: 'Select',
        remove: 'Remove',
        recreate: 'Recreate',
        setOrigin: 'Set\nOrigin',
        storeOrigin: 'Store as Default Origin',
        close: 'Close'
      },
      field: {
        pattern: 'Pattern',
        scale: 'Scale',
        angle: 'Angle',
        style: 'Island Detection',
        associative: 'Associative',
        fillType: 'Fill Type',
        fillColor: 'Color',
        patternColor: 'Pattern Color',
        gradient1Color: 'Gradient Color 1',
        backgroundColor: 'Background Color',
        gradient2Color: 'Gradient Color 2',
        opacity: 'Transparency',
        imageScale: 'Image Scale'
      },
      style: {
        normal: 'Normal Island Detection',
        outer: 'Outer Island Detection',
        ignore: 'Ignore Island Detection'
      },
      fillType: {
        solid: 'Solid',
        pattern: 'Pattern',
        gradient: 'Gradient'
      },
      associative: {
        on: 'On',
        off: 'Off'
      },
      tooltip: {
        pickPoints: 'Pick internal points to create hatch regions.',
        select:
          'Select closed boundary objects to hatch. Interior islands are not detected automatically.',
        remove:
          'Remove previously added boundary objects or hatch patterns from the current hatch definition.',
        recreate:
          'Create a polyline around the selected hatch and optionally associate the hatch with it.',
        pattern: 'Choose the hatch pattern name.',
        scale: 'Set the hatch pattern scale.',
        angle: 'Set the hatch pattern angle in degrees.',
        style: 'Controls island detection style for hatch creation.',
        styleNormal:
          'Fill from the outer boundary inward; turn hatch off at islands and on again at nested islands.',
        styleOuter:
          'Fill from the outer boundary inward only as far as the outermost islands.',
        styleIgnore:
          'Ignore internal objects and hatch the entire area inside the outer boundary.',
        setOrigin: 'Specify a new hatch pattern origin point.',
        originBL: 'Set origin to the bottom-left of the hatch extents.',
        originBR: 'Set origin to the bottom-right of the hatch extents.',
        originTR: 'Set origin to the top-right of the hatch extents.',
        originTL: 'Set origin to the top-left of the hatch extents.',
        originCenter: 'Set origin to the center of the hatch extents.',
        originCurrent: 'Use the current hatch origin (HPORIGIN).',
        storeOrigin: 'Store the current hatch origin as the default HPORIGIN.',
        associative: 'Toggle associative hatch mode.',
        fillType: 'Select fill type: solid, pattern, or gradient.',
        fillColor: 'Choose the fill color.',
        patternColor: 'Choose the pattern line color.',
        gradient1Color: 'Choose the first gradient color.',
        backgroundColor: 'Choose the background color for pattern fill.',
        gradient2Color: 'Choose the second gradient color.',
        opacity: 'Set the hatch transparency (0-90).',
        imageScale: 'Set the fill image scale.',
        close: 'Exit Hatch creation and close this contextual tab.'
      }
    },
    mtext: {
      group: {
        textStyle: 'Text Style',
        format: 'Format',
        paragraph: 'Paragraph',
        insert: 'Insert',
        close: 'Close'
      },
      field: {
        textStyle: 'Text Style',
        font: 'Font',
        color: 'Color',
        height: 'Height',
        obliqueAngle: 'Oblique angle',
        tracking: 'Tracking',
        widthFactor: 'Width factor'
      },
      characterMap: {
        title: 'Character Map',
        font: 'Font(F):',
        charsToCopy: 'Characters to copy(A):',
        select: 'Select(S)',
        copy: 'Copy(C)',
        noGlyphs: 'No characters are available for this font.',
        copyFailed: 'Unable to copy to the clipboard.'
      },
      command: {
        bold: 'Bold',
        underline: 'Underline',
        superscript: 'Superscript',
        italic: 'Italic',
        overline: 'Overline',
        subscript: 'Subscript',
        strikethrough: 'Strikethrough',
        stack: 'Stack',
        toggleCase: 'Upper/Lower Case',
        attachment: 'Justify',
        list: 'Bullets and Numbering',
        lineSpacing: 'Line Spacing',
        paragraphAlignment: 'Paragraph Alignment',
        symbol: 'Symbol',
        close: 'Close'
      },
      tooltip: {
        textStyle: 'Choose a text style from the current drawing.',
        bold: 'Toggle bold formatting.',
        underline: 'Toggle underline formatting.',
        superscript: 'Toggle superscript formatting.',
        italic: 'Toggle italic formatting.',
        overline: 'Toggle overline formatting.',
        subscript: 'Toggle subscript formatting.',
        strikethrough: 'Toggle strikethrough formatting.',
        stack: 'Stack or unstack selected fraction text.',
        toggleCase: 'Toggle the selected text between upper and lower case.',
        font: 'Set the current text font.',
        color: 'Set the current text color.',
        height: 'Set the current text height. Custom values are allowed.',
        obliqueAngle:
          'Set the slant angle in degrees for selected characters (negative tilts the other way).',
        tracking:
          'Increase or decrease spacing between selected characters (1 is default).',
        widthFactor:
          'Stretch or compress selected characters horizontally (1 is default).',
        attachment: 'Set the multiline text attachment point.',
        list: 'Insert or configure bullets and numbering.',
        lineSpacing: 'Set line spacing.',
        paragraphAlignment: 'Set paragraph horizontal alignment.',
        symbol: 'Insert a common drafting symbol.',
        close: 'Close the text editor and this contextual tab.'
      },
      attachment: {
        TL: 'Top Left TL',
        TC: 'Top Center TC',
        TR: 'Top Right TR',
        ML: 'Middle Left ML',
        MC: 'Middle Center MC',
        MR: 'Middle Right MR',
        BL: 'Bottom Left BL',
        BC: 'Bottom Center BC',
        BR: 'Bottom Right BR'
      },
      list: {
        off: 'Off',
        number: 'Numbered',
        letter: 'Lettered',
        bullet: 'Bulleted',
        start: 'Start',
        continue: 'Continue',
        auto: 'Allow Auto Bullets and Numbering',
        allowList: 'Allow Bullets and Lists'
      },
      lineSpacing: {
        more: 'More...',
        clear: 'Clear Paragraph Spacing'
      },
      paragraphAlign: {
        default: 'Default',
        left: 'Left',
        center: 'Center',
        right: 'Right',
        justified: 'Justified',
        distributed: 'Distributed'
      },
      symbol: {
        degree: 'Degrees  %%d',
        plusMinus: 'Plus/Minus  %%p',
        diameter: 'Diameter  %%c',
        almostEqual: 'Almost Equal  \\U+2248',
        angle: 'Angle  \\U+2220',
        boundary: 'Boundary Line  \\U+E100',
        centerLine: 'Center Line  \\U+2104',
        delta: 'Delta  \\U+0394',
        electricalPhase: 'Electrical Phase  \\U+0278',
        flowLine: 'Flow Line  \\U+E101',
        identical: 'Identical To  \\U+2261',
        notEqual: 'Not Equal  \\U+2260',
        ohm: 'Ohm  \\U+2126',
        omega: 'Omega  \\U+03A9',
        propertyLine: 'Property Line  \\U+214A',
        subscriptTwo: 'Subscript 2  \\U+2082',
        squared: 'Squared  \\U+00B2',
        cubed: 'Cubed  \\U+00B3',
        nbsp: 'Nonbreaking Space Ctrl+Shift+Space',
        other: 'Other...'
      }
    },
    group: {
      smartBlocks: 'Smart Blocks',
      draw: 'Draw',
      dimension: 'Dimension',
      modify: 'Modify',
      clipboard: 'Clipboard',
      layer: 'Layer',
      properties: 'Properties',
      groups: 'Groups',
      utilities: 'Utilities',
      annotation: 'Annotation',
      navigate: 'Navigate',
      namedViews: 'Named Views',
      coordinates: 'Coordinates',
      interface: 'Interface',
      review: 'Review',
      measurement: 'Measurement',
      style: 'Style',
      lengthUnits: 'Length Units',
      angleUnits: 'Angle Units',
      reference: 'Reference',
      block: 'Block'
    },
    insertBlock: {
      empty: 'No blocks available',
      currentDrawing: 'Current Drawing',
      previewMenu: 'Block preview gallery'
    },
    property: {
      color: 'Color',
      lineType: 'Linetype',
      lineWeight: 'Lineweight'
    },
    layerTools: {
      select: 'Layer',
      off: 'Turn Off Layer',
      isolate: 'Isolate',
      freeze: 'Freeze Layer',
      lock: 'Lock Layer',
      current: 'Set Current',
      allOn: 'Layer On',
      unisolate: 'Unisolate',
      thaw: 'Thaw Layer',
      unlock: 'Unlock Layer',
      restore: 'Layer Restore'
    },
    arc: {
      threePoint: '3-Point',
      startCenterEnd: 'Start, Center, End',
      startCenterAngle: 'Start, Center, Angle',
      startCenterLength: 'Start, Center, Length',
      startEndAngle: 'Start, End, Angle',
      startEndDirection: 'Start, End, Direction',
      startEndRadius: 'Start, End, Radius',
      centerStartEnd: 'Center, Start, End',
      centerStartAngle: 'Center, Start, Angle',
      centerStartLength: 'Center, Start, Length'
    },
    array: {
      rectangular: 'Rectangular Array',
      polar: 'Polar Array',
      path: 'Path Array'
    },
    circle: {
      centerRadius: 'Center, Radius',
      centerDiameter: 'Center, Diameter',
      twoPoint: '2-Point',
      threePoint: '3-Point',
      tanTanRadius: 'Tan, Tan, Radius',
      tanTanTan: 'Tan, Tan, Tan'
    },
    ellipse: {
      ellipse: 'Ellipse',
      arc: 'Elliptical Arc'
    },
    tooltip: {
      searchConvert:
        'Find all copies of the selected objects and convert them into blocks (BSEARCH).',
      detectConvert:
        'Find repeated objects anywhere in the drawing and convert them into blocks (BDETECT).',
      line: 'Draw a single straight line segment.',
      polyline:
        'Draw a connected series of line or arc segments as one object.',
      spline: 'Draw a smooth spline curve through fit or control points.',
      sketch: 'Create a series of freehand line segments.',
      revcloud: 'Create a revision cloud to highlight drawing areas.',
      circle: 'Draw a circle with multiple construction methods.',
      arc: 'Draw an arc with multiple construction methods.',
      mline: 'Draw multiple parallel lines as a single multiline object.',
      ray: 'Draw a semi-infinite construction ray from a start point.',
      xline: 'Draw an infinite construction line.',
      ellipse: 'Draw an ellipse or elliptical arc.',
      rect: 'Draw a rectangle or regular polygon.',
      point: 'Place a point object in the drawing.',
      hatch: 'Fill a closed area with a hatch pattern.',
      text: 'Create multiline text annotations in the drawing.',
      dimension: 'Create dimensions with multiple construction methods.',
      dimlinear: 'Create a horizontal, vertical, or rotated linear dimension.',
      dimaligned: 'Create an aligned linear dimension.',
      dimradius: 'Create a radial dimension for a circle or arc.',
      dimdiameter: 'Create a diameter dimension for a circle or arc.',
      dimangular: 'Create an angular dimension.',
      dimarc: 'Create an arc length dimension.',
      dimordinate: 'Create an ordinate dimension.',
      dimcontinue: 'Create a continued dimension from the previous one.',
      dimbaseline: 'Create a baseline dimension from the previous one.',
      dimstyle: 'Open the Dimension Style Manager.',
      textStyle: 'Open the Text Style Manager.',
      mleaderStyle: 'Open the Multileader Style Manager.',
      mleader: 'Create a multileader annotation.',
      mleaderAdd: 'Add a leader line to an existing multileader.',
      mleaderRemove: 'Remove a leader line from an existing multileader.',
      move: 'Move selected objects to a new position.',
      mirror: 'Create a mirrored copy of selected objects.',
      array: 'Create copies of objects in a pattern.',
      arrayrect: 'Create a rectangular array.',
      arraypolar: 'Create a polar array.',
      arraypath: 'Create an array along a path.',
      trim: 'Trims objects to meet the edges of other objects.',
      extend: 'Extends objects to meet the edges of other objects.',
      rotate: 'Rotate selected objects around a base point.',
      scale:
        'Enlarge or reduce selected objects, keeping the proportions the same after scaling.',
      erase: 'Delete selected objects from the drawing.',
      pasteClip:
        'Paste objects from the clipboard into the current drawing (PASTECLIP).',
      pasteOrig:
        'Paste clipboard objects using the coordinates from the original drawing (PASTEORIG).',
      pasteBlock:
        'Paste clipboard objects into the current drawing as a block (PASTEBLOCK).',
      cutClip:
        'Remove the selected objects and copy them to the clipboard (CUTCLIP).',
      copyClip: 'Copy the selected objects to the clipboard (COPYCLIP).',
      copyBase:
        'Copy the selected objects to the clipboard with a specified base point (COPYBASE).',
      explode: 'Break a compound object into its component objects.',
      stretch: 'Stretch objects crossed by a selection window.',
      join: 'Join the endpoints of lines, arcs, and polylines to create a single object.',
      fillet: 'Round and fillet the edges of objects.',
      chamfer: 'Bevel the edges of objects.',
      offset: 'Create a parallel copy of an object at a specified distance.',
      undo: 'Undo the last editing operation.',
      redo: 'Redo the last undone editing operation.',
      properties: 'Open the Properties palette for the current selection.',
      group: 'Create a group from selected objects (GROUP).',
      ungroup: 'Explode a group definition (UNGROUP).',
      groupEdit: 'Add, remove, or rename group members (GROUPEDIT).',
      groupSelect: 'Toggle group selection on or off (PICKSTYLE group bit).',
      classicGroup: 'Open the Object Grouping dialog (CLASSICGROUP).',
      quickSelect:
        'Open Quick Select to filter and select entities by criteria.',
      find: 'Open the Find palette to search text in the whole drawing or the current layout.',
      countList: 'Open the Count palette to view and manage block counts.',
      missingResources:
        'Open the Missing / External Resources palette for fonts, images, and xrefs.',
      drawingUnits:
        'Open Drawing Units to set coordinate formats, precision, and insertion scale.',
      attachDwg:
        'Attach a DWG or DXF drawing as an external reference (XATTACH).',
      attachImage:
        'Attach a raster image as an external reference (IMAGEATTACH).',
      insert:
        'Open the Blocks palette to browse and insert block definitions (INSERT).',
      editAttributes:
        'Open the Enhanced Attribute Editor to edit block attribute values and display properties (ATTEDIT).',
      defineAttribute:
        'Create an attribute definition for use in a block (ATTDEF).',
      pan: 'Moves the view of the drawing without changing magnification.',
      zoom: 'Zooms the drawing display.',
      zoomExtents: 'Zooms to display the maximum extents of all entities.',
      zoomWindow: 'Zooms to display an area specified by a window.',
      zoomPrevious: 'Zooms to display the previous view.',
      zoomSaved: 'Zooms to the saved VPORT / layout view.',
      zoomSmart: 'Zooms to the dominant geometry cluster.',
      newView: 'Creates a new named view from the current display or a window.',
      viewManager:
        'Opens the View Manager to create, restore, and delete named views.',
      ucsIcon:
        'Controls the visibility, placement, appearance, and selectability of the UCS icon.',
      ucs: 'Sets the origin and orientation of the current user coordinate system.',
      namedUcs: 'Manages named UCS definitions and UCS icon settings.',
      restoreView: 'Restores a named view saved in the drawing.',
      toolbar: 'Shows or hides the toolbars.',
      commandLine: 'Shows or hides the command line.',
      statusBar: 'Shows or hides the status bar (STATUSBAR).',
      layoutTabs: 'Shows or hides the Model and layout tabs (LAYOUTTAB).',
      viewCubeCompass: 'Shows or hides the ViewCube compass.',
      propertyColor:
        'Set the color for newly created objects or selected entities.',
      propertyLineType:
        'Set the line type for newly created objects or selected entities.',
      propertyLineWeight:
        'Set the line weight for newly created objects or selected entities.',
      layerAction: {
        off: 'Turns off the selected layer so its objects are hidden without freezing the layer.',
        isolate:
          'Shows only the selected layer and hides the others so you can focus on related objects.',
        freeze:
          'Freezes the selected layer so its objects are hidden and skipped during regeneration.',
        lock: 'Locks the selected layer so its objects stay visible but cannot be edited.',
        current:
          'Makes the selected layer current so new objects are created on that layer.',
        allOn:
          'Turns on every layer that is currently off. Layers that are frozen remain frozen.',
        unisolate:
          'Restores layers hidden or locked by Layer Isolate while keeping later layer changes.',
        thaw: 'Thaws the selected layer so its objects are visible and included in regeneration again.',
        unlock:
          'Unlocks the selected layer so its objects can be selected and modified again.',
        restore:
          'Restores the previous layer state from the most recent layer action in this ribbon.'
      },
      circleOption: {
        centerRadius:
          'Create a circle by specifying a center point and a radius.',
        centerDiameter:
          'Create a circle by specifying a center point and a diameter.',
        twoPoint: 'Create a circle whose diameter is defined by two points.',
        threePoint: 'Create a circle that passes through three points.',
        tanTanRadius:
          'Create a circle tangent to two objects with a specified radius.',
        tanTanTan: 'Create a circle tangent to three objects.'
      },
      arcOption: {
        threePoint:
          'Create an arc that passes through a start point, a second point, and an end point.',
        startCenterEnd:
          'Create an arc by specifying a start point, center point, and end point.',
        startCenterAngle:
          'Create an arc using a start point, center point, and included angle.',
        startCenterLength:
          'Create an arc using a start point, center point, and arc length.',
        startEndAngle:
          'Create an arc from start and end points with an included angle.',
        startEndDirection:
          'Create an arc from start and end points with a tangent direction at the start point.',
        startEndRadius:
          'Create an arc from start and end points with a specified radius.',
        centerStartEnd:
          'Create an arc by specifying a center point, start point, and end point.',
        centerStartAngle:
          'Create an arc by specifying a center point, start point, and included angle.',
        centerStartLength:
          'Create an arc by specifying a center point, start point, and arc length.'
      },
      rectOption: {
        rectangle:
          'Create a rectangle by specifying opposite corners or dimensions.',
        polygon:
          'Create a regular polygon by specifying the number of sides and construction method.'
      },
      ellipseOption: {
        ellipse: 'Create a full ellipse by specifying major and minor axes.',
        arc: 'Create an elliptical arc by specifying ellipse axes and arc limits.'
      }
    },
    command: {
      searchConvert: 'Search and\nConvert',
      detectConvert: 'Detect and\nConvert',
      line: 'Line',
      polyline: 'Polyline',
      circle: 'Circle',
      arc: 'Arc',
      mline: 'MLine',
      ray: 'Ray',
      xline: 'XLine',
      ellipse: 'Ellipse',
      spline: 'Spline',
      sketch: 'Sketch',
      revcloud: 'Revcloud',
      rect: 'Rect',
      rectangle: 'Rectangle',
      polygon: 'Polygon',
      point: 'Point',
      divide: 'Divide',
      hatch: 'Hatch',
      text: 'Text',
      gradient: 'Gradient',
      dimension: 'Dimension',
      dimlinear: 'Linear',
      dimaligned: 'Aligned',
      dimradius: 'Radius',
      dimdiameter: 'Diameter',
      dimangular: 'Angular',
      dimarc: 'Arc\nLength',
      dimordinate: 'Ordinate',
      dimcontinue: 'Continue',
      dimbaseline: 'Baseline',
      dimstyle: 'Dim Style',
      textStyle: 'Text Style',
      mleaderStyle: 'Multileader Style',
      mleader: 'Multileader',
      mleaderAdd: 'Add Leader',
      mleaderRemove: 'Remove Leader',
      move: 'Move',
      mirror: 'Mirror',
      array: 'Array',
      trim: 'Trim',
      extend: 'Extend',
      rotate: 'Rotate',
      scale: 'Scale',
      erase: 'Erase',
      pasteClip: 'Paste',
      pasteOrig: 'Paste to Original Coordinates',
      pasteBlock: 'Paste as Block',
      cutClip: 'Cut',
      copyClip: 'Copy',
      copyBase: 'Copy with Base Point',
      explode: 'Explode',
      stretch: 'Stretch',
      join: 'Join',
      fillet: 'Fillet',
      chamfer: 'Chamfer',
      offset: 'Offset',
      undo: 'Undo',
      redo: 'Redo',
      properties: 'Properties',
      group: 'Group',
      ungroup: 'Ungroup',
      groupEdit: 'Group Edit',
      groupSelect: 'Group Selection On/Off',
      classicGroup: 'Group Manager',
      quickSelect: 'Quick\nSelect',
      find: 'Find',
      countList: 'Count',
      drawingUnits: 'Drawing\nUnits',
      attachDwg: 'Attach\nDWG',
      attachImage: 'Attach\nImage',
      insert: 'Insert',
      editAttributes: 'Edit\nAttributes',
      defineAttribute: 'Define\nAttribute',
      pan: 'Pan',
      zoom: 'Zoom',
      zoomExtents: 'Extents',
      zoomWindow: 'Window',
      zoomPrevious: 'Previous',
      zoomSaved: 'Saved',
      zoomSmart: 'Smart',
      newView: 'New\nView',
      viewManager: 'View\nManager',
      ucsIcon: 'UCS\nIcon',
      ucs: 'UCS',
      namedUcs: 'Named\nUCS',
      restoreView: 'Restore\nView',
      toolbar: 'Toolbar',
      commandLine: 'Command Line',
      statusBar: 'Status Bar',
      layoutTabs: 'Layout Tabs',
      viewCubeCompass: 'Compass'
    }
  },
  bsearch: {
    found: '{count} instances found, {included} included',
    previous: 'Previous instance',
    next: 'Next instance',
    convert: 'Convert to block…',
    cancel: 'Cancel',
    rotation: 'Rotated',
    mirror: 'Mirrored',
    scale: 'Scaled',
    sameLayer: 'Same layer',
    existingBlocks: 'Existing blocks',
    textVariations: 'Text variations',
    pickPrompt: 'Click an instance to include or exclude it, or',
    source: 'Selected objects: {count}',
    options: 'Search options',
    none: 'No other instances were found. Change the search options, or convert the selection alone.',
    includeAll: 'Include all',
    include: 'Include this instance',
    instance: 'Instance {index}',
    blockReference: 'Block reference',
    rotatedBy: 'Rotated {angle}°',
    mirrored: 'Mirrored',
    scaledBy: 'Scale {scale}',
    hint: 'Click a row to zoom to the instance. Click an instance in the drawing to include or exclude it.'
  },
  bdetect: {
    detecting: 'Searching the drawing for repeated objects…',
    foundSoFar: '{count} groups found so far',
    stop: 'Stop',
    ready: 'Adjust the options, then click Detect.',
    detect: 'Detect',
    detectAgain: 'Detect again',
    options: 'Detection options',
    explain: 'Details for {option}',
    rotation: 'Rotated',
    mirror: 'Mirrored',
    scale: 'Scaled',
    sameLayer: 'Same layer',
    textVariations: 'Text variations',
    minInstances: 'Min. instances',
    minSavings: 'Min. savings',
    maxEntities: 'Max. objects',
    help: {
      rotation:
        'Rotated copies still count as the same object, at any angle. Turn this off to group only copies that face the same way.',
      mirror:
        'Mirrored copies still count as the same object, such as a door that swings the other way. Turn this off to leave flipped copies out.',
      scale:
        'Copies that are uniformly larger or smaller still count as the same object. Turn this off to group only copies of the same size. Stretched or skewed shapes are never matched.',
      sameLayer:
        'Each shape in a copy must lie on the same layer as the matching shape. Turn this off when one symbol is split across layers, which is common after a PDF import that assigns layers by color.',
      textVariations:
        'Copies may contain different single-line text, such as room numbers. Those texts become block attributes when the group is converted. Turn this off to require the text to read exactly the same. Multiline text always has to match and does not become an attribute.',
      minInstances:
        'A group is listed only when at least this many copies are found, including the original. The smallest value is 2. Raise it to ignore pairs and keep only objects that repeat more often.',
      minSavings:
        'A group is kept only when converting it would remove at least this many objects. The saving is the number of copies times one less than the objects in a copy: one copy becomes the block, and each other copy is replaced by a single block reference. For example, 5 copies of a 3-object symbol save 10 objects. Raise this to hide small groups, or set it to 0 to list every repeat.',
      maxEntities:
        'The most objects one copy may contain. Detection stops adding pieces once a group reaches this size, so a symbol with more pieces is only partly included. Lower it to skip large, complicated repeats, and raise it when a symbol you want has more pieces. The default is 64.'
    },
    groups: '{count} groups of repeated objects',
    none: 'No repeated objects were found.',
    selectAll: 'Select all',
    instances: '{count} instances × {objects} objects',
    layers: 'Layers: {layers}',
    attributes: 'Attributes',
    attributesHint: 'Texts that differ between instances become attributes',
    blockName: 'Block name',
    review: 'Review and convert this group…',
    convertSelected: 'Convert selected ({count})',
    close: 'Close',
    pickPrompt: 'Click an object to show its group, or',
    summary: 'Converted {groups} groups into {count} block references',
    nameDuplicate: 'Block name "{name}" is used by another selected group'
  },
  verticalToolbar: {
    measure: {
      text: 'Measure',
      description: 'Measurement tools'
    },
    measureDistance: {
      text: 'Distance',
      description: 'Measures the distance between two points'
    },
    measureContinuous: {
      text: 'Continuous',
      description:
        'Measures chained distances by picking successive points until Enter or Cancel'
    },
    measureAngle: {
      text: 'Angle',
      description:
        'Measures the angle between two lines sharing a common vertex'
    },
    measureArea: {
      text: 'Area',
      description: 'Measures the area of a polygon'
    },
    measureArc: {
      text: 'Arc',
      description: 'Measures the length of an arc defined by three points'
    },
    measurePoint: {
      text: 'Point',
      description: 'Measures the X/Y coordinates of a picked point'
    },
    measurementPanel: {
      text: 'Panel',
      description: 'Open the measurement palette'
    },
    clearMeasurements: {
      text: 'Clear',
      description: 'Removes all measurements from the current layout'
    },
    measurementImport: {
      text: 'Import',
      description: 'Import measurements from a sidecar JSON file'
    },
    measurementExport: {
      text: 'Export',
      description: 'Export measurements to a sidecar JSON file'
    },
    annotation: {
      text: 'Annotation',
      description: 'Review tools'
    },
    layer: {
      text: 'Layer',
      description: 'Manages layers'
    },
    pan: {
      text: 'Pan',
      description:
        'Shifts the view without changing the viewing direction or magnification'
    },
    markupPanel: {
      text: 'Panel',
      description: 'Open the markup palette'
    },
    markupText: {
      text: 'Text',
      description: 'Place a text markup'
    },
    markupCloud: {
      text: 'Cloud',
      description: 'Create a cloud markup'
    },
    markupRect: {
      text: 'Rectangle',
      description: 'Create a rectangle markup'
    },
    markupCircle: {
      text: 'Circle',
      description: 'Create a circle markup'
    },
    markupArrow: {
      text: 'Arrow',
      description: 'Create an arrow markup'
    },
    markupLine: {
      text: 'Line',
      description: 'Create a line markup'
    },
    markupCallout: {
      text: 'Callout',
      description: 'Create a callout'
    },
    markupStamp: {
      text: 'Stamp',
      description: 'Place a stamp'
    },
    markupImport: {
      text: 'Import',
      description: 'Import markups from a sidecar JSON file'
    },
    markupExport: {
      text: 'Export',
      description: 'Export markups to a sidecar JSON file'
    },
    markupColor: {
      text: 'Color',
      description: 'Set the color for new markup drawings'
    },
    markupFontSize: {
      text: 'Text height',
      description:
        'Open text height settings for markups (Fit to screen or world height)',
      fit: 'Fit',
      wcs: 'WCS'
    },
    measurementColor: {
      text: 'Color',
      description:
        'Set the color for the selected measurement, or for measurements you add next'
    },
    measurementFontSize: {
      text: 'Text height',
      description:
        'Open text height settings for the selected measurement, or for measurements you add next',
      fit: 'Fit',
      wcs: 'WCS'
    },
    showMarkup: {
      text: 'Show',
      description: 'Shows markups'
    },
    hideMarkup: {
      text: 'Hide',
      description: 'Hides markups'
    },
    showMeasurements: {
      text: 'Show',
      description: 'Shows measurements'
    },
    hideMeasurements: {
      text: 'Hide',
      description: 'Hides measurements'
    },
    clearMarkups: {
      text: 'Clear',
      description: 'Clears all markups on the current layout'
    },
    select: {
      text: 'Select',
      description: 'Selects entities'
    },
    switchBg: {
      text: 'Switch',
      description: 'Switches the drawing background between white and black',
      disabledInReadingMode:
        'Unavailable while reading mode is on (white canvas is fixed)'
    },
    readingMode: {
      text: 'Reading',
      description:
        'Toggles reading mode: black linework on a white canvas for easier review'
    },
    zoom: {
      text: 'Zoom',
      description: 'Zoom tools: saved view, extents, smart extents, and window'
    },
    zoomSaved: {
      text: 'Saved',
      description:
        'Restores AutoCAD saved view (VPORT / layout limits), or the open-time view'
    },
    zoomToExtent: {
      text: 'Extents',
      description: 'Zooms to display the maximum extents of all entities'
    },
    zoomSmartExtents: {
      text: 'Smart',
      description:
        'Zooms to the dominant geometry cluster, ignoring far outlier entities'
    },
    zoomToBox: {
      text: 'Window',
      description: 'Zooms to display an area specified by a rectangular window'
    }
  },
  statusBar: {
    navigationQuality: {
      title: 'Pan and orbit quality',
      rightClick: 'Right-click for pan and orbit options',
      selected: '{level} (selected)',
      performance: 'Performance',
      balanced: 'Balanced',
      quality: 'Quality',
      performanceHint: 'Hide objects under 6 pixels while navigating',
      balancedHint: 'Hide objects under 3 pixels while navigating',
      qualityHint: 'Keep all details while navigating'
    },
    orbitMode: {
      on: 'Exit 3D orbit mode',
      off: 'Enter 3D orbit mode'
    },
    setting: {
      tooltip: 'Display Settings',
      mouseBindings: 'Mouse bindings',
      commandLine: 'Command Line',
      coordinate: 'Coordinate',
      entityInfo: 'Entity Info',
      languageSelector: 'Language Selector',
      ribbon: 'Ribbon',
      toolbar: 'Toolbar',
      stats: 'Statistics'
    },
    cannoscale: {
      tooltip: 'Annotation scale (CANNOSCALE)'
    },
    annoallvisible: {
      on: 'Hide annotative objects that do not support the current scale',
      off: 'Show all annotative objects (ANNOALLVISIBLE)'
    },
    osnap: {
      tooltip: 'Object Snap',
      endpoint: 'Endpoint',
      midpoint: 'Midpoint',
      center: 'Center',
      node: 'Node',
      quadrant: 'Quadrant',
      intersection: 'Intersection',
      insertion: 'Insertion',
      nearest: 'Nearest'
    },
    pointStyle: {
      tooltip: 'Modify point style'
    },
    fullScreen: {
      on: 'Turn off full screen mode',
      off: 'Turn on full screen mode'
    },
    dynamicInput: {
      on: 'Turn off dynamic input',
      off: 'Turn on dynamic input'
    },
    lineWidth: {
      on: 'Hide line widths',
      off: 'Show line widths'
    },
    orthoMode: {
      on: 'Turn off ortho mode',
      off: 'Turn on ortho mode'
    },
    polarTracking: {
      on: 'Turn off polar tracking',
      off: 'Turn on polar tracking'
    },
    theme: {
      dark: 'Switch to light theme',
      light: 'Switch to dark theme'
    },
    warning: {
      font: 'The following fonts are not found!'
    },
    notification: {
      tooltip: 'Show notifications'
    },
    export: {
      tooltip: 'Export image as PNG'
    },
    moreLayouts: 'More layouts'
  },
  toolPalette: {
    entityProperties: {
      tab: 'Properties',
      title: 'Entity Properties',
      propertyPanel: {
        noEntitySelected: 'No entity selected!',
        multipleEntitySelected: '{count} entities selected',
        propValCopied: 'Property value copied',
        failedToCopyPropVal: 'Failed to copy property value!'
      }
    },
    layerManager: {
      tab: 'Layers',
      title: 'Layer Manager',
      currentLayerLabel: 'Current layer: {name}',
      searchPlaceholder: 'Search layers',
      filters: 'Filters',
      collapseFilters: 'Collapse filters',
      expandFilters: 'Expand filters',
      filterAll: 'All',
      filterAllUsed: 'All Used Layers',
      toolbar: {
        showFilters: 'Layer Filters',
        newFilter: 'New Filter',
        newFilterGroup: 'New Group Filter',
        newLayer: 'New Layer',
        deleteLayer: 'Delete Layer',
        setCurrent: 'Set Current'
      },
      prompts: {
        newFilterTitle: 'New Filter',
        newFilterName: 'Enter filter name',
        newFilterGroupTitle: 'New Group Filter',
        newFilterGroupName: 'Enter group filter name',
        newLayerTitle: 'New Layer',
        newLayerName: 'Enter layer name',
        confirm: 'OK',
        cancel: 'Cancel'
      },
      messages: {
        filterCreated: 'Filter "{name}" created',
        filterExists: 'A filter named "{name}" already exists',
        filterCreateFailed: 'Failed to create filter',
        layerCreated: 'Layer "{name}" created',
        layerExists: 'Layer "{name}" already exists',
        layerCreateFailed: 'Failed to create layer',
        layerDeleted: 'Layer "{name}" deleted',
        layerDeleteFailed: 'Failed to delete layer "{name}"',
        cannotDeleteLayer0: 'Layer "0" cannot be deleted',
        cannotDeleteCurrent: 'The current layer cannot be deleted',
        selectLayerFirst: 'Select a layer first',
        setCurrentSuccess: 'Current layer set to "{name}"',
        setCurrentFailed: 'Failed to set current layer'
      },
      layerList: {
        name: 'Name',
        on: 'On',
        freeze: 'Freeze',
        lock: 'Lock',
        plot: 'Plot',
        color: 'Color',
        linetype: 'Linetype',
        lineweight: 'Lineweight',
        transparency: 'Transparency',
        description: 'Description',
        currentLayer: 'Current layer',
        newLayerPlaceholder: 'Layer name',
        zoomToLayer: 'Zoomed to the clicked layer "{layer}"',
        lineWeightDefault: 'Default'
      }
    },
    find: {
      tab: 'Find',
      title: 'Find',
      placeholder: 'Find text',
      input: 'Search text',
      find: 'Find',
      matchCase: 'Match case',
      currentLayoutOnly: 'Current layout only',
      hint: 'Press Enter to search text, multiline text, attributes and the text in blocks, dimensions, leaders and tables in the whole drawing (all layouts).',
      hintLayout:
        'Press Enter to search text, multiline text, attributes and the text in blocks, dimensions, leaders and tables in the current layout.',
      noResults: 'No text found',
      count: '{count} found',
      countLayouts: '{count} found in {layouts} layouts',
      countTruncated: 'First {count} results shown — refine the search',
      noDocument: 'Open a drawing to search',
      layoutUnavailable: 'Could not open layout "{layout}"',
      unnamedLayout: '(unnamed layout)',
      kind: {
        text: 'Text',
        mtext: 'MText',
        attribute: 'Attribute',
        block: 'Block text',
        dimension: 'Dimension',
        leader: 'Leader',
        table: 'Table'
      }
    },
    bdetect: {
      tab: 'Detection',
      title: 'Detect and Convert'
    },
    bsearch: {
      tab: 'Search',
      title: 'Search and Convert'
    },
    countList: {
      tab: 'Count',
      title: 'Count',
      searchPlaceholder: 'Search block name',
      countInArea: 'Count in Area',
      areaSet: 'Count area updated',
      areaCleared: 'Counting entire model space',
      blockName: 'Block',
      count: 'Count',
      empty: 'No visible blocks found',
      prompt: {
        firstCorner: 'Specify first corner of count area or [Entire]: ',
        secondCorner: 'Specify opposite corner: '
      }
    },
    designReview: {
      tab: 'Review',
      title: 'Review',
      searchPlaceholder: 'Search markups',
      empty: 'No markups yet',
      type: 'Type',
      status: 'Status',
      author: 'Author',
      summary: 'Summary',
      details: 'Details',
      closeDetails: 'Close details',
      label: 'Label',
      comment: 'Comment',
      zoomTo: 'Zoom to',
      delete: 'Delete',
      clear: 'Clear all',
      statusValues: {
        open: 'Open',
        question: 'Question',
        answered: 'Answered',
        closed: 'Closed'
      }
    },
    measurements: {
      tab: 'Measure',
      title: 'Measurements',
      empty: 'No measurements yet',
      type: 'Type',
      value: 'Value',
      filterAll: 'All',
      delete: 'Delete',
      clear: 'Clear all',
      typeValues: {
        distance: 'Distance',
        angle: 'Angle',
        area: 'Area',
        arc: 'Arc',
        point: 'XY'
      }
    },
    missingResources: {
      tab: 'Resources',
      title: 'Missing / External Resources',
      fontTab: 'Font',
      imageTab: 'Image',
      xrefTab: 'External References',
      attach: 'Attach',
      attachDwg: 'Attach DWG/DXF...',
      attachImage: 'Attach Image...',
      attachImageFailed: 'Failed to attach image "{name}"',
      fileReferences: 'File References',
      details: 'Details',
      foundAt: 'Found at',
      selectReference: 'Select a reference to view details',
      expandDetails: 'Expand details',
      collapseDetails: 'Collapse details',
      apply: 'Apply',
      applyDone: 'Replacements applied',
      emptyFonts: 'No missing fonts',
      emptyImages: 'No missing images',
      matchFontType: 'Match font type (SHX / mesh)',
      missedFont: 'Missed Font',
      replacedFont: 'Replaced Font',
      selectFont: 'Select font to replace',
      selectLocalFont: 'Select local font file',
      file: 'File',
      replace: 'Replace',
      name: 'Name',
      path: 'Saved path',
      type: 'Type',
      typeAttach: 'Attach',
      typeOverlay: 'Overlay',
      typeImage: 'Image',
      status: 'Status',
      statusMissing: 'Missing',
      statusLoaded: 'Loaded',
      actions: 'Actions',
      visible: 'Visible',
      browse: 'Browse…',
      fromUrl: 'URL…',
      unload: 'Unload',
      load: 'Load',
      empty: 'No external references or images in this drawing',
      urlPrompt: 'Enter a URL to a DWG or DXF file',
      urlRequired: 'Please enter a URL',
      loadFailed: 'Failed to load reference "{name}"'
    },
    memoryProfile: {
      tab: 'Memory',
      title: 'Memory Profile',
      refresh: 'Refresh',
      collecting: 'Analyzing memory ...',
      showPie: 'Show summary chart',
      hidePie: 'Hide summary chart',
      collectedAt: 'Collected at {time}',
      heapUsed: 'JS heap {used} / {total}',
      estimateNote:
        'Geometry sizes come from buffer byteLength. Other categories are estimated.',
      estimated: 'est.',
      pieTotal: 'Accounted',
      pieAriaLabel: 'Memory breakdown by category',
      empty: 'No data',
      missedFonts: 'Missed fonts',
      fontMemory: 'Font / mtext memory',
      fontMemorySummary: 'Memory {live} (main {main} · workers {workers})',
      fontStorage: 'IndexedDB storage (not memory)',
      fontStorageSummary: '{count} cached fonts · {size}',
      materialPoint: 'Point',
      materialLine: 'Line',
      materialFill: 'Fill',
      materialTotal: 'Total',
      dataModelCounts: '{entities} entities · {objects} objects · {total}',
      dataModelCategories: 'By category',
      dataModelEntityTypes: 'By entity type',
      categories: {
        heap: 'JS Heap',
        geometry: 'Geometry',
        mapping: 'Mapping',
        spatial: 'Spatial Index',
        dataModel: 'Data Model',
        materials: 'Materials',
        fonts: 'Fonts'
      },
      tabs: {
        geometry: 'Geometry',
        spatial: 'Spatial',
        dataModel: 'Data Model',
        materials: 'Materials',
        fonts: 'Fonts'
      },
      columns: {
        layout: 'Layout',
        layer: 'Layer',
        geometry: 'Geometry',
        mapping: 'Mapping',
        entities: 'Entities',
        rootItems: 'Root',
        childItems: 'Children',
        estimated: 'Est. size',
        type: 'Type',
        count: 'Count',
        category: 'Category',
        font: 'Font'
      }
    },
    openFileProfile: {
      tab: 'Open Perf',
      title: 'Open Performance',
      refresh: 'Refresh',
      copy: 'Copy',
      copied: 'Performance data copied',
      copyFailed: 'Failed to copy performance data',
      collectedAt: 'Collected at {time}',
      hint: 'Captured automatically on the last drawing open. Set OPENPROF=1 to also log to the console.',
      noData: 'No open profile yet. Open a drawing first, then run OPENPERF.',
      empty: 'No data',
      timing: 'Wall-clock timing',
      progressive: 'Progressive open',
      progressiveMode: 'Mode',
      progressiveOn: 'On',
      progressiveOff: 'Off',
      midOpenPaints: 'Mid-open paints',
      yields: 'Yields',
      cache: 'INSERT rendering cache (top-level)',
      slowBlocks: 'Slowest block template misses',
      total: 'Total open',
      read: 'db.read',
      parse: 'PARSE',
      entity: 'ENTITY flush',
      convert: 'Scene convert',
      cacheHits: 'Cache hits',
      cacheMisses: 'Cache misses',
      cacheBuild: 'Miss build',
      cacheCompact: 'Miss compact',
      cacheHitPath: 'Hit path',
      columns: {
        stage: 'Stage',
        duration: 'Duration',
        share: 'Share',
        metric: 'Metric',
        value: 'Value',
        block: 'Block',
        build: 'Build',
        compact: 'Compact'
      }
    },
    blocks: {
      tab: 'Blocks',
      title: 'Blocks',
      tabCurrentDrawing: 'Current Drawing',
      tabRecent: 'Recent',
      tabFavorites: 'Favorites',
      tabLibraries: 'Libraries',
      sectionCurrentDrawing: 'Current Drawing Blocks',
      sectionRecent: 'Recent Blocks',
      sectionFavorites: 'Favorite Blocks',
      sectionLibraries: 'Block Libraries',
      filterPlaceholder: 'Filter...',
      empty: 'No blocks available',
      emptyRecent: 'No recently inserted blocks',
      emptyFavorites: 'No favorite blocks',
      emptyLibraries: 'No libraries configured',
      toggleFavorite: 'Toggle favorite',
      options: 'Options',
      insertionPoint: 'Insertion Point',
      scale: 'Scale',
      rotation: 'Rotation',
      angle: 'Angle',
      autoPlacement: 'Auto-Placement',
      repeatPlacement: 'Repeat Placement',
      explode: 'Explode'
    }
  },
  colorDropdown: {
    custom: 'Custom'
  },
  lineTypeSelect: {
    placeholder: 'Linetype'
  },
  colorIndexPicker: {
    color: 'Color: ',
    colorIndex: 'Color Index: ',
    inputPlaceholder: '0-256, BYLAYER, BYBLOCK',
    rgb: 'RGB: '
  },
  entityInfo: {
    color: 'Color',
    layer: 'Layer',
    lineType: 'Linetype'
  },
  ribbonProperty: {
    color: 'Color',
    lineType: 'Linetype',
    lineWeight: 'Lineweight',
    layer: 'Layer'
  },
  layerSelect: {
    searchPlaceholder: 'Search layer name',
    noLayerAvailable: 'No layers available',
    noMatchedLayer: 'No matched layers',
    tooltip: {
      layer: 'Layer',
      visibility: 'Visibility',
      freeze: 'Freeze',
      lock: 'Lock',
      lineType: 'Linetype',
      color: 'Color',
      visible: 'Visible',
      hidden: 'Hidden',
      frozen: 'Frozen',
      thawed: 'Thawed',
      locked: 'Locked',
      unlocked: 'Unlocked'
    }
  },
  message: {
    loadingFonts: 'Loading fonts ...',
    loadingDwgConverter: 'Loading DWG converter...',
    fontsNotFound: 'Fonts {fonts} can not be found in font repository!',
    fontsNotLoaded: 'Fonts {fonts} can not be loaded!',
    fontMissedInDrawing:
      'Font "{font}" is required by {count} text object(s) but is not available. Displaying with "{replacementFont}".',
    fontMissedReplacement: '"{font}" (displaying with "{replacement}")',
    fontCached: 'Font "{font}" cached successfully.',
    fontCacheFailed: 'Failed to cache font "{fileName}".',
    failedToGetAvaiableFonts: 'Failed to get avaiable fonts from "{url}"!',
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
    fetchingDrawingFile: 'Fetching file ...',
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
    time: {
      justNow: 'Just now',
      minutesAgo: '{count} minute ago | {count} minutes ago',
      hoursAgo: '{count} hour ago | {count} hours ago',
      daysAgo: '{count} day ago | {count} days ago'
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
  }
}
