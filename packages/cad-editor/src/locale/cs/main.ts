export default {
  bsearch: {
    found: 'Nalezeno {count} instancí, zahrnuto {included}',
    previous: 'Předchozí instance',
    next: 'Další instance',
    convert: 'Převést na blok…',
    cancel: 'Zrušit',
    rotation: 'Otočené',
    mirror: 'Zrcadlené',
    array: 'Pole',
    scale: 'V měřítku',
    sameLayer: 'Stejná hladina',
    existingBlocks: 'Existující bloky',
    textVariations: 'Rozdílný text',
    pickPrompt: 'Klepnutím na instanci ji zahrňte nebo vylučte, nebo',
    source: 'Vybrané objekty: {count}',
    options: 'Možnosti hledání',
    none: 'Žádné další instance nebyly nalezeny. Změňte možnosti hledání, nebo převeďte pouze výběr.',
    includeAll: 'Zahrnout vše',
    include: 'Zahrnout tuto instanci',
    instance: 'Instance č. {index}',
    blockReference: 'Reference bloku',
    rotatedBy: 'Otočeno o {angle}°',
    mirrored: 'Zrcadleno',
    scaledBy: 'Měřítko {scale}',
    hint: 'Klepnutím na řádek přiblížíte instanci. Klepnutím na instanci ve výkresu ji zahrnete nebo vyloučíte.'
  },
  bdetect: {
    detecting: 'Vyhledávání opakujících se objektů ve výkresu…',
    foundSoFar: 'Zatím nalezeno skupin: {count}',
    stop: 'Zastavit',
    ready: 'Upravte možnosti a klepněte na Detekovat.',
    detect: 'Detekovat',
    detectAgain: 'Detekovat znovu',
    options: 'Možnosti detekce',
    explain: 'Vysvětlení: {option}',
    rotation: 'Otočené',
    mirror: 'Zrcadlené',
    scale: 'Měřítko',
    sameLayer: 'Stejná hladina',
    textVariations: 'Odlišné texty',
    minInstances: 'Min. počet instancí',
    minSavings: 'Min. úspora',
    maxEntities: 'Max. počet objektů',
    help: {
      rotation:
        'Kopie otočené o libovolný úhel se stále počítají jako stejný objekt. Vypnutím se seskupí jen kopie se stejnou orientací.',
      mirror:
        'Zrcadlené kopie se stále počítají jako stejný objekt, například dveře otevírané na druhou stranu. Vypnutím se zrcadlené kopie do skupiny nezařadí.',
      scale:
        'Kopie rovnoměrně zvětšené nebo zmenšené se stále počítají jako stejný objekt. Vypnutím se seskupí jen kopie stejné velikosti. Natažené nebo zploštělé tvary se neshodují.',
      sameLayer:
        'Každý tvar v kopii musí ležet na stejné hladině jako odpovídající tvar. Po importu z PDF se hladiny často dělí podle barvy a jeden symbol je rozprostřen na několik hladin. V tom případě volbu vypněte.',
      textVariations:
        'Kopie mohou obsahovat různý jednořádkový text, například čísla místností. Při převodu se z těchto textů stanou atributy bloku. Vypnutím musí text znít úplně stejně. Víceřádkový text se musí vždy shodovat doslova a atributem se nestane.',
      minInstances:
        'Skupina se zobrazí, jen když se najde alespoň tolik kopií včetně původního objektu. Nejmenší hodnota je 2. Zvýšením se ignorují pouhé dvojice a zůstanou objekty, které se opakují častěji.',
      minSavings:
        'Skupina zůstane, jen když by její převod odebral alespoň tolik objektů. Úspora je počet kopií krát (objekty v jedné kopii minus 1): jedna kopie se stane blokem a každá další se nahradí jedním odkazem na blok. Například 5 kopií symbolu ze 3 objektů ušetří 10 objektů. Zvýšením se skryjí malé skupiny; hodnota 0 vypíše každé opakování.',
      maxEntities:
        'Nejvyšší počet objektů v jedné kopii. Detekce přestane přidávat díly na této velikosti, takže symbol z více dílů se zahrne jen zčásti. Snížením se přeskočí velké a složité opakování; zvyšte hodnotu, má-li hledaný symbol více dílů. Výchozí hodnota je 64.'
    },
    groups: 'Skupiny opakujících se objektů: {count}',
    none: 'Nebyly nalezeny žádné opakující se objekty.',
    selectAll: 'Vybrat vše',
    instances: '{count} instancí × {objects} objektů',
    layers: 'Hladiny: {layers}',
    attributes: 'Atributy',
    attributesHint: 'Texty, které se mezi instancemi liší, se stanou atributy',
    blockName: 'Název bloku',
    review: 'Zkontrolovat a převést tuto skupinu…',
    convertSelected: 'Převést vybrané ({count})',
    close: 'Zavřít',
    pickPrompt: 'Klepněte na objekt pro zobrazení jeho skupiny, nebo',
    summary: 'Převedené skupiny: {groups}, vytvořené reference bloků: {count}',
    nameDuplicate: 'Název bloku „{name}“ používá jiná vybraná skupina'
  },
  mainMenu: {
    new: 'Nový výkres',
    open: 'Otevřít výkres',
    drawingUnits: 'Jednotky výkresu',
    exportMenu: 'Exportovat',
    export: 'Exportovat do DXF',
    exportImage: 'Exportovat do obrázku',
    options: 'Možnosti',
    about: 'O aplikaci'
  },
  ribbon: {
    tab: {
      ai: 'AI',
      home: 'Domů',
      insert: 'Vložit',
      view: 'Pohled',
      review: 'Kontrola',
      measurement: 'Měření',
      hatchContext: 'Šrafování',
      mtextEditorContext: 'Editor textu'
    },
    hatch: {
      group: {
        boundary: 'Hranice',
        pattern: 'Vzor',
        properties: 'Vlastnosti',
        origin: 'Počátek',
        options: 'Možnosti',
        close: 'Zavřít'
      },
      command: {
        pickPoints: 'Určit body',
        select: 'Vybrat',
        remove: 'Odstranit',
        recreate: 'Znovu vytvořit',
        setOrigin: 'Nastavit\npočátek',
        storeOrigin: 'Uložit jako výchozí počátek',
        close: 'Zavřít'
      },
      field: {
        pattern: 'Vzor',
        scale: 'Měřítko',
        angle: 'Úhel',
        style: 'Detekce ostrovů',
        associative: 'Asociativní',
        fillType: 'Typ výplně',
        fillColor: 'Barva',
        patternColor: 'Barva vzoru',
        gradient1Color: 'Barva přechodu 1',
        backgroundColor: 'Barva pozadí',
        gradient2Color: 'Barva přechodu 2',
        opacity: 'Průhlednost',
        imageScale: 'Měřítko obrázku'
      },
      style: {
        normal: 'Normální detekce ostrovů',
        outer: 'Vnější detekce ostrovů',
        ignore: 'Ignorovat detekci ostrovů'
      },
      fillType: {
        solid: 'Plná',
        pattern: 'Vzor',
        gradient: 'Přechod'
      },
      associative: {
        on: 'Zapnuto',
        off: 'Vypnuto'
      },
      tooltip: {
        pickPoints: 'Určete vnitřní body pro vytvoření šrafovaných oblastí.',
        select:
          'Vyberte uzavřené hraniční objekty ke šrafování. Vnitřní ostrovy se nerozpoznají automaticky.',
        remove:
          'Odstraní dříve přidané hraniční objekty nebo šrafování z aktuální definice hranice.',
        recreate:
          'Vytvoří kolem vybraného šrafování křivku a volitelně šrafování s novou hranicí asociuje.',
        pattern: 'Zvolte název vzoru šrafování.',
        scale: 'Nastavte měřítko vzoru šrafování.',
        angle: 'Nastavte úhel vzoru šrafování ve stupních.',
        style: 'Určuje styl detekce ostrovů při vytváření šrafování.',
        styleNormal:
          'Vyplňuje od vnější hranice dovnitř; u ostrova výplň vypne a u ostrova v ostrově znovu zapne.',
        styleOuter:
          'Vyplňuje od vnější hranice dovnitř jen po nejvnější ostrovy.',
        styleIgnore:
          'Ignoruje vnitřní objekty a vyplní celou oblast uvnitř vnější hranice.',
        setOrigin: 'Zadejte nový počátek vzoru šrafování.',
        originBL: 'Nastaví počátek do levého dolního rohu rozsahu šrafování.',
        originBR: 'Nastaví počátek do pravého dolního rohu rozsahu šrafování.',
        originTR: 'Nastaví počátek do pravého horního rohu rozsahu šrafování.',
        originTL: 'Nastaví počátek do levého horního rohu rozsahu šrafování.',
        originCenter: 'Nastaví počátek do středu rozsahu šrafování.',
        originCurrent: 'Použije aktuální počátek šrafování (HPORIGIN).',
        storeOrigin: 'Uloží aktuální počátek šrafování jako výchozí HPORIGIN.',
        associative: 'Přepne asociativní režim šrafování.',
        fillType: 'Zvolte typ výplně: plná, vzor nebo přechod.',
        fillColor: 'Zvolte barvu výplně.',
        patternColor: 'Zvolte barvu čar vzoru.',
        gradient1Color: 'Zvolte první barvu přechodu.',
        backgroundColor: 'Zvolte barvu pozadí výplně vzorem.',
        gradient2Color: 'Zvolte druhou barvu přechodu.',
        opacity: 'Nastavte průhlednost šrafování (0–90).',
        imageScale: 'Nastavte měřítko obrázkové výplně.',
        close: 'Ukončí šrafování a zavře tuto kontextovou kartu.'
      }
    },
    mtext: {
      group: {
        textStyle: 'Textový styl',
        format: 'Formát',
        paragraph: 'Odstavec',
        insert: 'Vložit',
        close: 'Zavřít'
      },
      field: {
        textStyle: 'Textový styl',
        font: 'Písmo',
        color: 'Barva',
        height: 'Výška',
        obliqueAngle: 'Úhel sklonu',
        tracking: 'Prostrkání',
        widthFactor: 'Faktor šířky'
      },
      characterMap: {
        title: 'Mapa znaků',
        font: 'Písmo(F):',
        charsToCopy: 'Znaky ke zkopírování(A):',
        select: 'Vybrat(S)',
        copy: 'Kopírovat(C)',
        noGlyphs: 'Pro tento font nejsou k dispozici žádné znaky.',
        copyFailed: 'Nelze zkopírovat do schránky.'
      },
      command: {
        bold: 'Tučné',
        underline: 'Podtržené',
        superscript: 'Horní index',
        italic: 'Kurzíva',
        overline: 'Nadtržené',
        subscript: 'Dolní index',
        strikethrough: 'Přeškrtnuté',
        stack: 'Zlomek',
        toggleCase: 'Velká/malá písmena',
        attachment: 'Zarovnání',
        list: 'Odrážky a číslování',
        lineSpacing: 'Řádkování',
        paragraphAlignment: 'Zarovnání odstavce',
        symbol: 'Symboly',
        close: 'Zavřít'
      },
      tooltip: {
        textStyle: 'Zvolte textový styl z aktuálního výkresu.',
        bold: 'Přepne tučné písmo.',
        underline: 'Přepne podtržení.',
        superscript: 'Přepne horní index.',
        italic: 'Přepne kurzívu.',
        overline: 'Přepne nadtržení.',
        subscript: 'Přepne dolní index.',
        strikethrough: 'Přepne přeškrtnutí.',
        stack: 'Vytvoří nebo zruší zlomek z vybraného textu.',
        toggleCase: 'Přepne vybraný text mezi velkými a malými písmeny.',
        font: 'Nastaví aktuální font textu.',
        color: 'Nastaví aktuální barvu textu.',
        height: 'Nastaví aktuální výšku textu. Lze zadat vlastní hodnotu.',
        obliqueAngle:
          'Nastaví úhel sklonu vybraných znaků ve stupních (záporná hodnota naklání na druhou stranu).',
        tracking:
          'Zvětší nebo zmenší mezery mezi vybranými znaky (výchozí je 1).',
        widthFactor:
          'Vodorovně roztáhne nebo stlačí vybrané znaky (výchozí je 1).',
        attachment: 'Nastaví bod ukotvení víceřádkového textu.',
        list: 'Vloží nebo nastaví odrážky a číslování.',
        lineSpacing: 'Nastaví řádkování.',
        paragraphAlignment: 'Nastaví vodorovné zarovnání odstavce.',
        symbol: 'Vloží běžný technický symbol.',
        close: 'Zavře editor textu a tuto kontextovou kartu.'
      },
      attachment: {
        TL: 'Vlevo nahoře TL',
        TC: 'Uprostřed nahoře TC',
        TR: 'Vpravo nahoře TR',
        ML: 'Vlevo uprostřed ML',
        MC: 'Uprostřed MC',
        MR: 'Vpravo uprostřed MR',
        BL: 'Vlevo dole BL',
        BC: 'Uprostřed dole BC',
        BR: 'Vpravo dole BR'
      },
      list: {
        off: 'Vypnuto',
        number: 'Číslované',
        letter: 'Písmena',
        bullet: 'Odrážky',
        start: 'Začít',
        continue: 'Pokračovat',
        auto: 'Povolit automatické odrážky a číslování',
        allowList: 'Povolit odrážky a seznamy'
      },
      lineSpacing: {
        more: 'Více…',
        clear: 'Zrušit mezery odstavce'
      },
      paragraphAlign: {
        default: 'Výchozí',
        left: 'Vlevo',
        center: 'Na střed',
        right: 'Vpravo',
        justified: 'Do bloku',
        distributed: 'Rovnoměrně'
      },
      symbol: {
        degree: 'Stupně  %%d',
        plusMinus: 'Plus/minus  %%p',
        diameter: 'Průměr  %%c',
        almostEqual: 'Přibližně rovno  \\U+2248',
        angle: 'Úhel  \\U+2220',
        boundary: 'Hraniční čára  \\U+E100',
        centerLine: 'Osa  \\U+2104',
        delta: 'Delta (řecké písmeno)  \\U+0394',
        electricalPhase: 'Elektrická fáze  \\U+0278',
        flowLine: 'Čára toku  \\U+E101',
        identical: 'Identické s  \\U+2261',
        notEqual: 'Nerovná se  \\U+2260',
        ohm: 'Ohm (jednotka)  \\U+2126',
        omega: 'Omega (řecké písmeno)  \\U+03A9',
        propertyLine: 'Hranice pozemku  \\U+214A',
        subscriptTwo: 'Dolní index 2  \\U+2082',
        squared: 'Na druhou  \\U+00B2',
        cubed: 'Na třetí  \\U+00B3',
        nbsp: 'Nezlomitelná mezera Ctrl+Shift+Mezerník',
        other: 'Další…'
      }
    },
    group: {
      smartBlocks: 'Chytré bloky',
      draw: 'Kreslení',
      dimension: 'Kóty',
      modify: 'Úpravy',
      clipboard: 'Schránka',
      layer: 'Hladiny',
      properties: 'Vlastnosti',
      groups: 'Skupiny',
      utilities: 'Nástroje',
      annotation: 'Poznámky',
      navigate: 'Navigace',
      namedViews: 'Pojmenované pohledy',
      coordinates: 'Souřadnice',
      interface: 'Rozhraní',
      review: 'Kontrola',
      measurement: 'Měření',
      style: 'Styl',
      lengthUnits: 'Jednotky délky',
      angleUnits: 'Jednotky úhlu',
      reference: 'Reference',
      block: 'Blok'
    },
    insertBlock: {
      empty: 'Žádné bloky nejsou k dispozici',
      currentDrawing: 'Aktuální výkres',
      previewMenu: 'Galerie náhledů bloků'
    },
    property: {
      color: 'Barva',
      lineType: 'Typ čáry',
      lineWeight: 'Tloušťka čáry'
    },
    layerTools: {
      select: 'Hladina',
      off: 'Vypnout hladinu',
      isolate: 'Izolovat',
      freeze: 'Zmrazit hladinu',
      lock: 'Uzamknout hladinu',
      current: 'Nastavit aktuální',
      allOn: 'Zapnout hladiny',
      unisolate: 'Zrušit izolaci',
      thaw: 'Rozmrazit hladinu',
      unlock: 'Odemknout hladinu',
      restore: 'Obnovit hladiny'
    },
    arc: {
      threePoint: '3 body',
      startCenterEnd: 'Počátek, střed, konec',
      startCenterAngle: 'Počátek, střed, úhel',
      startCenterLength: 'Počátek, střed, délka',
      startEndAngle: 'Počátek, konec, úhel',
      startEndDirection: 'Počátek, konec, směr',
      startEndRadius: 'Počátek, konec, poloměr',
      centerStartEnd: 'Střed, počátek, konec',
      centerStartAngle: 'Střed, počátek, úhel',
      centerStartLength: 'Střed, počátek, délka'
    },
    array: {
      rectangular: 'Pravoúhlé pole',
      polar: 'Polární pole',
      path: 'Pole na trajektorii'
    },
    circle: {
      centerRadius: 'Střed, poloměr',
      centerDiameter: 'Střed, průměr',
      twoPoint: '2 body',
      threePoint: '3 body',
      tanTanRadius: 'Tečna, tečna, poloměr',
      tanTanTan: 'Tečna, tečna, tečna'
    },
    ellipse: {
      ellipse: 'Elipsa',
      arc: 'Eliptický oblouk'
    },
    tooltip: {
      searchConvert:
        'Vyhledá všechny kopie vybraných objektů a převede je na bloky (BSEARCH).',
      detectConvert:
        'Vyhledá opakující se objekty v celém výkresu a převede je na bloky (BDETECT).',
      line: 'Nakreslí jednu úsečku.',
      polyline: 'Nakreslí spojenou řadu úseček nebo oblouků jako jeden objekt.',
      spline: 'Nakreslí hladkou křivku splajn proložením nebo řídicími body.',
      sketch: 'Vytvoří řadu úseček kreslených od ruky.',
      revcloud: 'Vytvoří revizní obláček pro zvýraznění oblastí výkresu.',
      circle: 'Nakreslí kružnici několika způsoby konstrukce.',
      arc: 'Nakreslí oblouk několika způsoby konstrukce.',
      mline: 'Nakreslí několik rovnoběžných čar jako jeden objekt.',
      ray: 'Nakreslí polopřímku z počátečního bodu.',
      xline: 'Nakreslí nekonečnou konstrukční přímku.',
      ellipse: 'Nakreslí elipsu nebo eliptický oblouk.',
      rect: 'Nakreslí obdélník nebo pravidelný mnohoúhelník.',
      point: 'Umístí do výkresu bod.',
      hatch: 'Vyplní uzavřenou oblast vzorem šrafování.',
      text: 'Vytvoří ve výkresu víceřádkový text.',
      dimension: 'Vytvoří kóty pomocí několika konstručních metod.',
      dimlinear: 'Vytvoří vodorovnou, svislou nebo otočenou lineární kótu.',
      dimaligned: 'Vytvoří zarovnanou lineární kótu.',
      dimradius: 'Vytvoří poloměrovou kótu kružnice nebo oblouku.',
      dimdiameter: 'Vytvoří průměrovou kótu kružnice nebo oblouku.',
      dimangular: 'Vytvoří úhlovou kótu.',
      dimarc: 'Vytvoří kótu délky oblouku.',
      dimordinate: 'Vytvoří souřadnicovou kótu.',
      dimcontinue: 'Vytvoří řetězovou kótu z předchozí.',
      dimbaseline: 'Vytvoří základnovou kótu z předchozí.',
      dimstyle: 'Otevře správce stylů kót.',
      textStyle: 'Otevře správce textových stylů.',
      mleaderStyle: 'Otevře správce stylů vícenásobných odkazových čar.',
      mleader: 'Vytvoří vícenásobnou odkazovou čáru.',
      mleaderAdd:
        'Přidá odkazovou čáru k existující vícenásobné odkazové čáře.',
      mleaderRemove:
        'Odebere odkazovou čáru z existující vícenásobné odkazové čáry.',
      move: 'Posune vybrané objekty na novou pozici.',
      mirror: 'Vytvoří zrcadlenou kopii vybraných objektů.',
      array: 'Vytvoří kopie objektů v určitém vzoru.',
      arrayrect: 'Vytvoří pravoúhlé pole.',
      arraypolar: 'Vytvoří polární pole.',
      arraypath: 'Vytvoří pole podél trajektorie.',
      trim: 'Ořízne objekty tak, aby se setkaly s hranami jiných objektů.',
      extend: 'Prodlouží objekty tak, aby se setkaly s hranami jiných objektů.',
      rotate: 'Otočí vybrané objekty kolem základního bodu.',
      scale:
        'Zvětší nebo zmenší vybrané objekty se zachováním jejich proporcí.',
      erase: 'Odstraní vybrané objekty z výkresu.',
      pasteClip: 'Vloží objekty ze schránky do aktuálního výkresu (PASTECLIP).',
      pasteOrig:
        'Vloží objekty ze schránky se souřadnicemi z původního výkresu (PASTEORIG).',
      pasteBlock:
        'Vloží objekty ze schránky do aktuálního výkresu jako blok (PASTEBLOCK).',
      cutClip: 'Odstraní vybrané objekty a zkopíruje je do schránky (CUTCLIP).',
      copyClip: 'Zkopíruje vybrané objekty do schránky (COPYCLIP).',
      copyBase:
        'Zkopíruje vybrané objekty do schránky se zadaným základním bodem (COPYBASE).',
      explode: 'Rozloží složený objekt na jednotlivé objekty.',
      stretch: 'Roztáhne objekty protnuté výběrovým oknem.',
      join: 'Spojí koncové body úseček, oblouků a křivek do jednoho objektu.',
      fillet: 'Zaoblí hrany objektů.',
      chamfer: 'Zkosí hrany objektů.',
      offset: 'Vytvoří rovnoběžnou kopii objektu v zadané vzdálenosti.',
      undo: 'Vrátí zpět poslední úpravu.',
      redo: 'Zopakuje poslední vrácenou úpravu.',
      properties: 'Otevře paletu Vlastnosti pro aktuální výběr.',
      group: 'Vytvoří skupinu z vybraných objektů (GROUP).',
      ungroup: 'Rozloží definici skupiny (UNGROUP).',
      groupEdit: 'Přidá, odebere nebo přejmenuje členy skupiny (GROUPEDIT).',
      groupSelect: 'Zapne nebo vypne výběr skupin (PICKSTYLE).',
      classicGroup: 'Otevře dialog Seskupování objektů (CLASSICGROUP).',
      quickSelect:
        'Otevře Rychlý výběr pro filtrování a výběr objektů podle kritérií.',
      find: 'Otevře paletu Hledat pro hledání textu v celém výkresu nebo v aktuálním layoutu.',
      countList: 'Otevře paletu Počet pro zobrazení a správu počtu bloků.',
      missingResources:
        'Otevře paletu Chybějící / externí zdroje pro fonty, obrázky a externí reference.',
      drawingUnits:
        'Otevře Jednotky výkresu pro nastavení formátu souřadnic, přesnosti a měřítka vkládání.',
      attachDwg:
        'Připojí výkres DWG nebo DXF jako externí referenci (XATTACH).',
      attachImage:
        'Připojí rastrový obrázek jako externí referenci (IMAGEATTACH).',
      insert:
        'Otevře paletu Bloky pro procházení a vkládání definic bloků (INSERT).',
      editAttributes:
        'Otevře Rozšířený editor atributů pro úpravu hodnot a zobrazovacích vlastností atributů bloku (ATTEDIT).',
      defineAttribute:
        'Vytvoří definici atributu pro použití v bloku (ATTDEF).',
      pan: 'Posune pohled na výkres beze změny zvětšení.',
      zoom: 'Zvětší nebo zmenší zobrazení výkresu.',
      zoomExtents: 'Zobrazí maximální rozsah všech objektů.',
      zoomWindow: 'Zobrazí oblast zadanou oknem.',
      zoomPrevious: 'Zobrazí předchozí pohled.',
      zoomSaved: 'Zobrazí uložený pohled VPORT / rozvržení.',
      zoomSmart: 'Zobrazí převládající shluk geometrie.',
      newView:
        'Vytvoří nový pojmenovaný pohled z aktuálního zobrazení nebo okna.',
      viewManager:
        'Otevře Správce pohledů pro vytváření, obnovení a odstraňování pojmenovaných pohledů.',
      ucsIcon:
        'Ovládá viditelnost, umístění, vzhled a vybíratelnost ikony USS.',
      ucs: 'Nastaví počátek a orientaci aktuálního uživatelského souřadnicového systému.',
      namedUcs: 'Spravuje pojmenované definice USS a nastavení ikony USS.',
      restoreView: 'Obnoví pojmenovaný pohled uložený ve výkresu.',
      toolbar: 'Zobrazí nebo skryje panely nástrojů.',
      commandLine: 'Zobrazí nebo skryje příkazový řádek.',
      statusBar: 'Zobrazí nebo skryje stavový řádek (STATUSBAR).',
      layoutTabs: 'Zobrazí nebo skryje karty Model a rozvržení (LAYOUTTAB).',
      viewCubeCompass: 'Zobrazí nebo skryje kompas ViewCube.',
      propertyColor: 'Nastaví barvu nových nebo vybraných objektů.',
      propertyLineType: 'Nastaví typ čáry nových nebo vybraných objektů.',
      propertyLineWeight:
        'Nastaví tloušťku čáry nových nebo vybraných objektů.',
      layerAction: {
        off: 'Vypne vybranou hladinu, takže se její objekty skryjí bez zmrazení hladiny.',
        isolate:
          'Zobrazí pouze vybranou hladinu a ostatní skryje, abyste se mohli soustředit na související objekty.',
        freeze:
          'Zmrazí vybranou hladinu, takže se její objekty skryjí a přeskočí při regeneraci.',
        lock: 'Uzamkne vybranou hladinu, její objekty zůstanou viditelné, ale nelze je upravovat.',
        current:
          'Nastaví vybranou hladinu jako aktuální, nové objekty vzniknou na ní.',
        allOn:
          'Zapne všechny vypnuté hladiny. Zmrazené hladiny zůstanou zmrazené.',
        unisolate:
          'Obnoví hladiny skryté nebo uzamčené funkcí Izolovat a zachová pozdější změny hladin.',
        thaw: 'Rozmrazí vybranou hladinu, její objekty budou opět viditelné a zahrnuté v regeneraci.',
        unlock:
          'Odemkne vybranou hladinu, její objekty lze opět vybírat a upravovat.',
        restore:
          'Obnoví předchozí stav hladin z poslední akce s hladinami na tomto pásu karet.'
      },
      circleOption: {
        centerRadius: 'Vytvoří kružnici zadáním středu a poloměru.',
        centerDiameter: 'Vytvoří kružnici zadáním středu a průměru.',
        twoPoint: 'Vytvoří kružnici, jejíž průměr je určen dvěma body.',
        threePoint: 'Vytvoří kružnici procházející třemi body.',
        tanTanRadius:
          'Vytvoří kružnici tečnou ke dvěma objektům se zadaným poloměrem.',
        tanTanTan: 'Vytvoří kružnici tečnou ke třem objektům.'
      },
      arcOption: {
        threePoint:
          'Vytvoří oblouk procházející počátečním, druhým a koncovým bodem.',
        startCenterEnd:
          'Vytvoří oblouk zadáním počátečního bodu, středu a koncového bodu.',
        startCenterAngle:
          'Vytvoří oblouk z počátečního bodu, středu a sevřeného úhlu.',
        startCenterLength:
          'Vytvoří oblouk z počátečního bodu, středu a délky oblouku.',
        startEndAngle:
          'Vytvoří oblouk z počátečního a koncového bodu se sevřeným úhlem.',
        startEndDirection:
          'Vytvoří oblouk z počátečního a koncového bodu se směrem tečny v počátečním bodě.',
        startEndRadius:
          'Vytvoří oblouk z počátečního a koncového bodu se zadaným poloměrem.',
        centerStartEnd:
          'Vytvoří oblouk zadáním středu, počátečního a koncového bodu.',
        centerStartAngle:
          'Vytvoří oblouk zadáním středu, počátečního bodu a sevřeného úhlu.',
        centerStartLength:
          'Vytvoří oblouk zadáním středu, počátečního bodu a délky oblouku.'
      },
      rectOption: {
        rectangle: 'Vytvoří obdélník zadáním protilehlých rohů nebo rozměrů.',
        polygon:
          'Vytvoří pravidelný mnohoúhelník zadáním počtu stran a způsobu konstrukce.'
      },
      ellipseOption: {
        ellipse: 'Vytvoří celou elipsu zadáním hlavní a vedlejší osy.',
        arc: 'Vytvoří eliptický oblouk zadáním os elipsy a mezí oblouku.'
      }
    },
    command: {
      searchConvert: 'Vyhledat a\npřevést',
      detectConvert: 'Detekovat a\npřevést',
      line: 'Úsečka',
      polyline: 'Křivka',
      circle: 'Kružnice',
      arc: 'Oblouk',
      mline: 'Multičára',
      ray: 'Polopřímka',
      xline: 'Přímka',
      ellipse: 'Elipsa',
      spline: 'Splajn',
      sketch: 'Skica',
      revcloud: 'Revizní obláček',
      rect: 'Obdélník',
      rectangle: 'Obdélník',
      polygon: 'Mnohoúhelník',
      point: 'Bod',
      divide: 'Rozdělit',
      hatch: 'Šrafování',
      text: 'Text',
      gradient: 'Přechod',
      dimension: 'Kóty',
      dimlinear: 'Lineární',
      dimaligned: 'Zarovnaná',
      dimradius: 'Poloměr',
      dimdiameter: 'Průměr',
      dimangular: 'Úhel',
      dimarc: 'Oblouk',
      dimordinate: 'Souřadnice',
      dimcontinue: 'Řetězová',
      dimbaseline: 'Základna',
      dimstyle: 'Styl kót',
      textStyle: 'Textový styl',
      mleaderStyle: 'Styl vícenásobné odkazové čáry',
      mleader: 'Vícenásobná odkazová čára',
      mleaderAdd: 'Přidat odkaz',
      mleaderRemove: 'Odebrat odkaz',
      move: 'Posunout',
      mirror: 'Zrcadlit',
      array: 'Pole',
      trim: 'Oříznout',
      extend: 'Prodloužit',
      rotate: 'Otočit',
      scale: 'Měřítko',
      erase: 'Vymazat',
      pasteClip: 'Vložit',
      pasteOrig: 'Vložit do původních souřadnic',
      pasteBlock: 'Vložit jako blok',
      cutClip: 'Vyjmout',
      copyClip: 'Kopírovat',
      copyBase: 'Kopírovat se základním bodem',
      explode: 'Rozložit',
      stretch: 'Roztáhnout',
      join: 'Spojit',
      fillet: 'Zaoblení',
      chamfer: 'Zkosení',
      offset: 'Ekvidistanta',
      undo: 'Zpět',
      redo: 'Znovu',
      properties: 'Vlastnosti',
      group: 'Skupina',
      ungroup: 'Zrušit skupinu',
      groupEdit: 'Upravit skupinu',
      groupSelect: 'Výběr skupin Zap/Vyp',
      classicGroup: 'Správce skupin',
      quickSelect: 'Rychlý\nvýběr',
      find: 'Hledat',
      countList: 'Počet',
      drawingUnits: 'Jednotky\nvýkresu',
      attachDwg: 'Připojit\nDWG',
      attachImage: 'Připojit\nobrázek',
      insert: 'Vložit',
      editAttributes: 'Upravit\natributy',
      defineAttribute: 'Definovat\natribut',
      pan: 'Posun',
      zoom: 'Zoom',
      zoomExtents: 'Rozsah',
      zoomWindow: 'Okno',
      zoomPrevious: 'Předchozí',
      zoomSaved: 'Uložený',
      zoomSmart: 'Chytrý',
      newView: 'Nový\npohled',
      viewManager: 'Správce\npohledů',
      ucsIcon: 'Ikona\nUSS',
      ucs: 'USS',
      namedUcs: 'Pojmenované\nUSS',
      restoreView: 'Obnovit\npohled',
      toolbar: 'Panel nástrojů',
      commandLine: 'Příkazový řádek',
      statusBar: 'Stavový řádek',
      layoutTabs: 'Karty rozvržení',
      viewCubeCompass: 'Kompas'
    }
  },
  verticalToolbar: {
    measure: {
      text: 'Měření',
      description: 'Nástroje pro měření'
    },
    measureDistance: {
      text: 'Vzdálenost',
      description: 'Změří vzdálenost mezi dvěma body'
    },
    measureContinuous: {
      text: 'Spojité',
      description:
        'Měří řetězené vzdálenosti postupným zadáváním bodů, dokud nestisknete Enter nebo Zrušit'
    },
    measureAngle: {
      text: 'Úhel',
      description: 'Změří úhel mezi dvěma čarami se společným vrcholem'
    },
    measureArea: {
      text: 'Plocha',
      description: 'Změří plochu mnohoúhelníku'
    },
    measureArc: {
      text: 'Oblouk',
      description: 'Změří délku oblouku určeného třemi body'
    },
    measurePoint: {
      text: 'Bod',
      description: 'Změří souřadnice X/Y vybraného bodu'
    },
    measurementPanel: {
      text: 'Panel měření',
      description: 'Otevře paletu měření'
    },
    clearMeasurements: {
      text: 'Vymazat',
      description: 'Odstraní všechna měření z aktuálního rozvržení'
    },
    measurementImport: {
      text: 'Importovat',
      description: 'Importuje měření ze sidecar JSON souboru'
    },
    measurementExport: {
      text: 'Exportovat',
      description: 'Exportuje měření do sidecar JSON souboru'
    },
    annotation: {
      text: 'Poznámky',
      description: 'Nástroje kontroly'
    },
    layer: {
      text: 'Hladiny',
      description: 'Spravuje hladiny'
    },
    pan: {
      text: 'Posun',
      description: 'Posune pohled beze změny směru pohledu a zvětšení'
    },
    markupPanel: {
      text: 'Panel poznámek',
      description: 'Otevře paletu poznámek'
    },
    markupText: {
      text: 'Text',
      description: 'Umístí textovou poznámku'
    },
    markupCloud: {
      text: 'Obláček',
      description: 'Vytvoří obláčkovou poznámku'
    },
    markupRect: {
      text: 'Obdélník',
      description: 'Vytvoří obdélníkovou poznámku'
    },
    markupCircle: {
      text: 'Kružnice',
      description: 'Vytvoří kruhovou poznámku'
    },
    markupArrow: {
      text: 'Šipka',
      description: 'Vytvoří šipkovou poznámku'
    },
    markupLine: {
      text: 'Úsečka',
      description: 'Vytvoří liniovou poznámku'
    },
    markupCallout: {
      text: 'Odkaz',
      description: 'Vytvoří odkazovou poznámku'
    },
    markupStamp: {
      text: 'Razítko',
      description: 'Umístí razítko'
    },
    markupImport: {
      text: 'Importovat',
      description: 'Importuje poznámky ze sidecar JSON souboru'
    },
    markupExport: {
      text: 'Exportovat',
      description: 'Exportuje poznámky do sidecar JSON souboru'
    },
    markupColor: {
      text: 'Barva',
      description: 'Nastaví barvu nových poznámek'
    },
    markupFontSize: {
      text: 'Výška textu',
      description:
        'Otevře nastavení výšky textu poznámek (přizpůsobit obrazovce nebo světová výška)',
      fit: 'Přizpůsobit',
      wcs: 'WCS'
    },
    measurementColor: {
      text: 'Barva',
      description:
        'Nastaví barvu vybraného měření, nebo měření, která přidáte příště'
    },
    measurementFontSize: {
      text: 'Výška textu',
      description:
        'Otevře nastavení výšky textu vybraného měření, nebo měření, která přidáte příště',
      fit: 'Přizpůsobit',
      wcs: 'WCS'
    },
    showMarkup: {
      text: 'Zobrazit',
      description: 'Zobrazí poznámky'
    },
    hideMarkup: {
      text: 'Skrýt',
      description: 'Skryje poznámky'
    },
    showMeasurements: {
      text: 'Zobrazit',
      description: 'Zobrazí měření'
    },
    hideMeasurements: {
      text: 'Skrýt',
      description: 'Skryje měření'
    },
    clearMarkups: {
      text: 'Vymazat',
      description: 'Vymaže všechny poznámky na aktuálním rozvržení'
    },
    select: {
      text: 'Vybrat',
      description: 'Vybírá objekty'
    },
    switchBg: {
      text: 'Pozadí',
      description: 'Přepne pozadí výkresu mezi bílým a černým',
      disabledInReadingMode: 'Nedostupné v režimu čtení (bílé plátno je pevné)'
    },
    readingMode: {
      text: 'Čtení',
      description:
        'Přepíná režim čtení: černé čáry na bílém plátně pro snazší kontrolu'
    },
    zoom: {
      text: 'Zoom',
      description:
        'Nástroje zoomu: uložený pohled, rozsah, chytrý rozsah a okno'
    },
    zoomSaved: {
      text: 'Uložený',
      description:
        'Obnoví uložený pohled AutoCAD (VPORT / limity rozvržení) nebo pohled při otevření'
    },
    zoomToExtent: {
      text: 'Rozsah',
      description: 'Zvětší na maximální rozsah všech objektů'
    },
    zoomSmartExtents: {
      text: 'Chytrý',
      description:
        'Zvětší na dominantní geometrický shluk a ignoruje vzdálené odlehlé objekty'
    },
    zoomToBox: {
      text: 'Okno',
      description: 'Zvětší na oblast určenou obdélníkovým oknem'
    }
  },
  statusBar: {
    navigationQuality: {
      title: 'Kvalita posunu a orbitu',
      rightClick: 'Pravým tlačítkem zobrazíte volby posunu a orbitu',
      selected: '{level} (vybráno)',
      performance: 'Výkon',
      balanced: 'Vyvážené',
      quality: 'Kvalita',
      performanceHint: 'Při navigaci skryje objekty menší než 6 pixelů',
      balancedHint: 'Při navigaci skryje objekty menší než 3 pixely',
      qualityHint: 'Při navigaci zachová všechny detaily'
    },
    orbitMode: {
      on: 'Ukončit 3D orbitální režim',
      off: 'Zapnout 3D orbitální režim'
    },
    setting: {
      tooltip: 'Nastavení zobrazení',
      mouseBindings: 'Přiřazení myši',
      commandLine: 'Příkazový řádek',
      coordinate: 'Souřadnice',
      entityInfo: 'Informace o objektu',
      languageSelector: 'Volba jazyka',
      ribbon: 'Pás karet',
      toolbar: 'Panel nástrojů',
      stats: 'Statistiky'
    },
    cannoscale: {
      tooltip: 'Měřítko anotací (CANNOSCALE)'
    },
    annoallvisible: {
      on: 'Skrýt anotační objekty nepodporující aktuální měřítko',
      off: 'Zobrazit všechny anotační objekty (ANNOALLVISIBLE)'
    },
    osnap: {
      tooltip: 'Uchopení objektů',
      endpoint: 'Koncový bod',
      midpoint: 'Střed úsečky',
      center: 'Střed',
      node: 'Uzel',
      quadrant: 'Kvadrant',
      intersection: 'Průsečík',
      insertion: 'Bod vložení',
      nearest: 'Nejbližší'
    },
    pointStyle: {
      tooltip: 'Změnit styl bodu'
    },
    fullScreen: {
      on: 'Vypnout režim celé obrazovky',
      off: 'Zapnout režim celé obrazovky'
    },
    dynamicInput: {
      on: 'Vypnout dynamické zadávání',
      off: 'Zapnout dynamické zadávání'
    },
    lineWidth: {
      on: 'Skrýt tloušťky čar',
      off: 'Zobrazit tloušťky čar'
    },
    orthoMode: {
      on: 'Vypnout režim ortho',
      off: 'Zapnout režim ortho'
    },
    polarTracking: {
      on: 'Vypnout polární trasování',
      off: 'Zapnout polární trasování'
    },
    theme: {
      dark: 'Přepnout na světlý motiv',
      light: 'Přepnout na tmavý motiv'
    },
    warning: {
      font: 'Následující fonty nebyly nalezeny!'
    },
    notification: {
      tooltip: 'Zobrazit oznámení'
    },
    export: {
      tooltip: 'Exportovat obrázek jako PNG'
    },
    moreLayouts: 'Další rozvržení'
  },
  toolPalette: {
    entityProperties: {
      tab: 'Vlastnosti',
      title: 'Vlastnosti objektu',
      propertyPanel: {
        noEntitySelected: 'Není vybrán žádný objekt!',
        multipleEntitySelected: 'Vybráno objektů: {count}',
        propValCopied: 'Hodnota vlastnosti zkopírována',
        failedToCopyPropVal: 'Nepodařilo se zkopírovat hodnotu vlastnosti!'
      }
    },
    layerManager: {
      tab: 'Hladiny',
      title: 'Správce hladin',
      currentLayerLabel: 'Aktuální hladina: {name}',
      searchPlaceholder: 'Hledat hladiny',
      filters: 'Filtry',
      collapseFilters: 'Sbalit filtry',
      expandFilters: 'Rozbalit filtry',
      filterAll: 'Vše',
      filterAllUsed: 'Všechny použité hladiny',
      toolbar: {
        showFilters: 'Filtry hladin',
        newFilter: 'Nový filtr',
        newFilterGroup: 'Nový skupinový filtr',
        newLayer: 'Nová hladina',
        deleteLayer: 'Smazat hladinu',
        setCurrent: 'Nastavit aktuální'
      },
      prompts: {
        newFilterTitle: 'Nový filtr',
        newFilterName: 'Zadejte název filtru',
        newFilterGroupTitle: 'Nový skupinový filtr',
        newFilterGroupName: 'Zadejte název skupinového filtru',
        newLayerTitle: 'Nová hladina',
        newLayerName: 'Zadejte název hladiny',
        confirm: 'OK',
        cancel: 'Zrušit'
      },
      messages: {
        filterCreated: 'Filtr „{name}“ byl vytvořen',
        filterExists: 'Filtr s názvem „{name}“ už existuje',
        filterCreateFailed: 'Nepodařilo se vytvořit filtr',
        layerCreated: 'Hladina „{name}“ byla vytvořena',
        layerExists: 'Hladina „{name}“ už existuje',
        layerCreateFailed: 'Nepodařilo se vytvořit hladinu',
        layerDeleted: 'Hladina „{name}“ byla smazána',
        layerDeleteFailed: 'Nepodařilo se smazat hladinu „{name}“',
        cannotDeleteLayer0: 'Hladinu „0“ nelze smazat',
        cannotDeleteCurrent: 'Aktuální hladinu nelze smazat',
        selectLayerFirst: 'Nejprve vyberte hladinu',
        setCurrentSuccess: 'Aktuální hladina nastavena na „{name}“',
        setCurrentFailed: 'Nepodařilo se nastavit aktuální hladinu'
      },
      layerList: {
        name: 'Název',
        on: 'Zapnuto',
        freeze: 'Zmrazit',
        lock: 'Zamknout',
        plot: 'Tisk',
        color: 'Barva',
        linetype: 'Typ čáry',
        lineweight: 'Tloušťka čáry',
        transparency: 'Průhlednost',
        description: 'Popis',
        currentLayer: 'Aktuální hladina',
        newLayerPlaceholder: 'Název hladiny',
        zoomToLayer: 'Přiblíženo na zvolenou hladinu „{layer}“',
        lineWeightDefault: 'Výchozí'
      }
    },
    find: {
      tab: 'Hledat',
      title: 'Hledat',
      placeholder: 'Hledat text',
      input: 'Hledaný text',
      find: 'Hledat',
      matchCase: 'Rozlišovat velikost písmen',
      currentLayoutOnly: 'Pouze aktuální layout',
      hint: 'Stiskněte Enter pro hledání textu, víceřádkového textu, atributů a textu v blocích, kótách, odkazech a tabulkách v celém výkresu (všechny layouty).',
      hintLayout:
        'Stiskněte Enter pro hledání textu, víceřádkového textu, atributů a textu v blocích, kótách, odkazech a tabulkách v aktuálním layoutu.',
      noResults: 'Nebyl nalezen žádný text',
      count: 'Nalezeno: {count}',
      countLayouts: 'Nalezeno: {count} (layouty: {layouts})',
      countTruncated: 'Zobrazeno prvních {count} výsledků – upřesněte hledání',
      noDocument: 'Pro hledání otevřete výkres',
      layoutUnavailable: 'Layout „{layout}“ se nepodařilo otevřít',
      unnamedLayout: '(nepojmenovaný layout)',
      kind: {
        text: 'Text',
        mtext: 'Mtext',
        attribute: 'Atribut',
        block: 'Text bloku',
        dimension: 'Kóta',
        leader: 'Odkaz',
        table: 'Tabulka'
      }
    },
    bdetect: {
      tab: 'Detekce',
      title: 'Detekovat a převést'
    },
    bsearch: {
      tab: 'Hledání',
      title: 'Vyhledat a převést'
    },
    countList: {
      tab: 'Počet',
      title: 'Počet',
      searchPlaceholder: 'Hledat název bloku',
      countInArea: 'Počet v oblasti',
      areaSet: 'Oblast počítání aktualizována',
      areaCleared: 'Počítám celý modelový prostor',
      blockName: 'Blok',
      count: 'Počet',
      empty: 'Nenalezeny žádné viditelné bloky',
      prompt: {
        firstCorner: 'Zadejte první roh oblasti počítání nebo [Celý]: ',
        secondCorner: 'Zadejte protilehlý roh: '
      }
    },
    designReview: {
      tab: 'Kontrola',
      title: 'Kontrola',
      searchPlaceholder: 'Hledat poznámky',
      empty: 'Zatím žádné poznámky',
      type: 'Typ',
      status: 'Stav',
      author: 'Autor',
      summary: 'Souhrn',
      details: 'Podrobnosti',
      closeDetails: 'Zavřít podrobnosti',
      label: 'Popisek',
      comment: 'Komentář',
      zoomTo: 'Přiblížit na',
      delete: 'Odstranit',
      clear: 'Vymazat vše',
      statusValues: {
        open: 'Otevřeno',
        question: 'Otázka',
        answered: 'Zodpovězeno',
        closed: 'Uzavřeno'
      }
    },
    measurements: {
      tab: 'Měření',
      title: 'Měření',
      empty: 'Zatím žádná měření',
      type: 'Typ',
      value: 'Hodnota',
      filterAll: 'Vše',
      delete: 'Odstranit',
      clear: 'Vymazat vše',
      typeValues: {
        distance: 'Vzdálenost',
        angle: 'Úhel',
        area: 'Plocha',
        arc: 'Oblouk',
        point: 'XY'
      }
    },
    missingResources: {
      tab: 'Zdroje',
      title: 'Chybějící / externí zdroje',
      fontTab: 'Fonty',
      imageTab: 'Obrázek',
      xrefTab: 'Externí reference',
      attach: 'Připojit',
      attachDwg: 'Připojit DWG/DXF…',
      attachImage: 'Připojit obrázek…',
      attachImageFailed: 'Nepodařilo se připojit obrázek „{name}“',
      fileReferences: 'Odkazy na soubory',
      details: 'Podrobnosti',
      foundAt: 'Nalezeno v',
      selectReference: 'Vyberte referenci pro zobrazení podrobností',
      expandDetails: 'Rozbalit podrobnosti',
      collapseDetails: 'Sbalit podrobnosti',
      apply: 'Použít',
      applyDone: 'Náhrady použity',
      emptyFonts: 'Žádné chybějící fonty',
      emptyImages: 'Žádné chybějící obrázky',
      matchFontType: 'Shodný typ fontu (SHX / mesh)',
      missedFont: 'Chybějící font',
      replacedFont: 'Náhradní font',
      selectFont: 'Vyberte font pro nahrazení',
      selectLocalFont: 'Vyberte místní soubor fontu',
      file: 'Soubor',
      replace: 'Nahradit',
      name: 'Název',
      path: 'Uložená cesta',
      type: 'Typ',
      typeAttach: 'Připojení',
      typeOverlay: 'Překrytí',
      typeImage: 'Obrázek',
      status: 'Stav',
      statusMissing: 'Chybí',
      statusLoaded: 'Načteno',
      actions: 'Akce',
      visible: 'Viditelné',
      browse: 'Procházet…',
      fromUrl: 'URL…',
      unload: 'Uvolnit',
      load: 'Načíst',
      empty: 'V tomto výkresu nejsou žádné externí reference ani obrázky',
      urlPrompt: 'Zadejte URL souboru DWG nebo DXF',
      urlRequired: 'Zadejte prosím URL',
      loadFailed: 'Nepodařilo se načíst referenci „{name}“'
    },
    memoryProfile: {
      tab: 'Paměť',
      title: 'Profil paměti',
      refresh: 'Obnovit',
      collecting: 'Analyzuji paměť…',
      showPie: 'Zobrazit souhrnný graf',
      hidePie: 'Skrýt souhrnný graf',
      collectedAt: 'Získáno v {time}',
      heapUsed: 'JS halda {used} / {total}',
      estimateNote:
        'Velikosti geometrie vycházejí z byteLength bufferu. Ostatní kategorie jsou odhadnuté.',
      estimated: 'odh.',
      pieTotal: 'Započteno',
      pieAriaLabel: 'Rozdělení paměti podle kategorií',
      empty: 'Žádná data',
      missedFonts: 'Chybějící fonty',
      fontMemory: 'Paměť fontů / mtextu',
      fontMemorySummary: 'Paměť {live} (hlavní {main} · workery {workers})',
      fontStorage: 'Úložiště IndexedDB (nikoli paměť)',
      fontStorageSummary: '{count} fontů v mezipaměti · {size}',
      materialPoint: 'Bod',
      materialLine: 'Čára',
      materialFill: 'Výplň',
      materialTotal: 'Celkem',
      dataModelCounts: '{entities} entit · {objects} objektů · {total}',
      dataModelCategories: 'Podle kategorie',
      dataModelEntityTypes: 'Podle typu objektu',
      categories: {
        heap: 'JS halda',
        geometry: 'Geometrie',
        mapping: 'Mapování',
        spatial: 'Prostorový index',
        dataModel: 'Datový model',
        materials: 'Materiály',
        fonts: 'Fonty'
      },
      tabs: {
        geometry: 'Geometrie',
        spatial: 'Prostorové',
        dataModel: 'Datový model',
        materials: 'Materiály',
        fonts: 'Fonty'
      },
      columns: {
        layout: 'Rozvržení',
        layer: 'Hladina',
        geometry: 'Geometrie',
        mapping: 'Mapování',
        entities: 'Objekty',
        rootItems: 'Kořen',
        childItems: 'Potomci',
        estimated: 'Odh. velikost',
        type: 'Typ',
        count: 'Počet',
        category: 'Kategorie',
        font: 'Písmo'
      }
    },
    openFileProfile: {
      tab: 'Otevření',
      title: 'Výkon otevření',
      refresh: 'Obnovit',
      copy: 'Kopírovat',
      copied: 'Data o výkonu zkopírována',
      copyFailed: 'Kopírování dat o výkonu selhalo',
      collectedAt: 'Shromážděno v {time}',
      hint: 'Automaticky po posledním otevření výkresu. OPENPROF=1 také zapíše do konzole.',
      noData: 'Zatím žádný profil. Nejprve otevřete výkres a spusťte OPENPERF.',
      empty: 'Žádná data',
      timing: 'Časování',
      progressive: 'Progresivní otevření',
      progressiveMode: 'Režim',
      progressiveOn: 'Zapnuto',
      progressiveOff: 'Vypnuto',
      midOpenPaints: 'Vykreslení během otevření',
      yields: 'Výnosy (yields)',
      cache: 'Cache renderování INSERT (top-level)',
      slowBlocks: 'Nejpomalejší miss šablon bloků',
      total: 'Celkem',
      read: 'db.read',
      parse: 'PARSE',
      entity: 'Vyprázdnění ENTITY',
      convert: 'Převod scény',
      cacheHits: 'Zásahy cache',
      cacheMisses: 'Miss cache',
      cacheBuild: 'Miss – sestavení',
      cacheCompact: 'Miss – zhuštění',
      cacheHitPath: 'Cesta zásahu',
      columns: {
        stage: 'Fáze',
        duration: 'Trvání',
        share: 'Podíl',
        metric: 'Metrika',
        value: 'Hodnota',
        block: 'Blok',
        build: 'Sestavení',
        compact: 'Zhuštění'
      }
    },
    blocks: {
      tab: 'Bloky',
      title: 'Bloky',
      tabCurrentDrawing: 'Aktuální výkres',
      tabRecent: 'Nedávné',
      tabFavorites: 'Oblíbené',
      tabLibraries: 'Knihovny',
      sectionCurrentDrawing: 'Bloky aktuálního výkresu',
      sectionRecent: 'Nedávno vložené bloky',
      sectionFavorites: 'Oblíbené bloky',
      sectionLibraries: 'Knihovny bloků',
      filterPlaceholder: 'Filtrovat…',
      empty: 'Nejsou k dispozici žádné bloky',
      emptyRecent: 'Žádné nedávno vložené bloky',
      emptyFavorites: 'Žádné oblíbené bloky',
      emptyLibraries: 'Nejsou nakonfigurovány žádné knihovny',
      toggleFavorite: 'Přepnout oblíbené',
      options: 'Možnosti',
      insertionPoint: 'Vložení',
      scale: 'Měřítko',
      rotation: 'Otočení',
      angle: 'Úhel',
      autoPlacement: 'Automatické umístění',
      repeatPlacement: 'Opakovat umístění',
      explode: 'Rozložit'
    }
  },
  colorDropdown: {
    custom: 'Vlastní'
  },
  lineTypeSelect: {
    placeholder: 'Typ čáry'
  },
  colorIndexPicker: {
    color: 'Barva: ',
    colorIndex: 'Index barvy: ',
    inputPlaceholder: '0-256, BYLAYER, BYBLOCK',
    rgb: 'RGB: '
  },
  entityInfo: {
    color: 'Barva',
    layer: 'Hladina',
    lineType: 'Typ čáry'
  },
  ribbonProperty: {
    color: 'Barva',
    lineType: 'Typ čáry',
    lineWeight: 'Tloušťka čáry',
    layer: 'Hladina'
  },
  layerSelect: {
    searchPlaceholder: 'Hledat název hladiny',
    noLayerAvailable: 'Žádné hladiny nejsou k dispozici',
    noMatchedLayer: 'Žádné odpovídající hladiny',
    tooltip: {
      layer: 'Hladina',
      visibility: 'Viditelnost',
      freeze: 'Zmrazit',
      lock: 'Uzamknout',
      lineType: 'Typ čáry',
      color: 'Barva',
      visible: 'Viditelná',
      hidden: 'Skrytá',
      frozen: 'Zmrazená',
      thawed: 'Rozmrazená',
      locked: 'Uzamčená',
      unlocked: 'Odemčená'
    }
  },
  message: {
    loadingFonts: 'Načítám fonty…',
    loadingDwgConverter: 'Načítám převodník DWG…',
    fontsNotFound: 'Fonty {fonts} nebyly nalezeny v úložišti fontů!',
    fontsNotLoaded: 'Fonty {fonts} se nepodařilo načíst!',
    fontMissedInDrawing:
      'Font „{font}“ je potřeba pro {count} textových objektů, ale není k dispozici. Zobrazeno fontem „{replacementFont}“.',
    fontMissedReplacement: '„{font}“ (zobrazeno fontem „{replacement}“)',
    fontCached: 'Font „{font}“ byl úspěšně uložen do mezipaměti.',
    fontCacheFailed: 'Nepodařilo se uložit font „{fileName}“ do mezipaměti.',
    failedToGetAvaiableFonts: 'Nepodařilo se získat dostupné fonty z „{url}“!',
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
    fetchingDrawingFile: 'Načítám soubor…',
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
    time: {
      justNow: 'Právě teď',
      minutesAgo: 'před {count} minutou | před {count} minutami',
      hoursAgo: 'před {count} hodinou | před {count} hodinami',
      daysAgo: 'před {count} dnem | před {count} dny'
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
  }
}
