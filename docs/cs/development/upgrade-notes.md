---
title: 'Poznámky k upgradu podle verzí'
---

# Poznámky k upgradu podle verzí

Tato stránka zaznamenává změny veřejného API a modulů pro `@mlightcad/cad-simple-viewer`, `@mlightcad/cad-editor` a související balíčky, uspořádané podle vydání. Postup, jak upgradovat celou sadu balíčků na cílovou verzi, najdete v [průvodci synchronizovaným upgradem](./upgrade-guide).

## Nejnovější verze: Možnosti, PICKBOX a výchozí kvalita navigace

::: info Volitelný hostitelský most HTML prohlížeče
Exportované offline HTML prohlížeče mohou zapnout `postMessage` most ověřený podle originu pro vložení do nadřazené aplikace. Předáte `hostBridge: { parentOrigin }` do `AcApHtmlExportOptions` / HTML exporteru (pouze přesný `http:` / `https:` origin). Samostatný export volbu vynechá a chová se jako dřív. Hostitel může přidat `?toolbar=host`, aby se po úspěšném připojení skryl vestavěný offline panel nástrojů. Viz [Hostitelský most HTML prohlížeče](./html-viewer-host-bridge).
:::

::: info PDF Layout plot ve výkresovém prostoru a Smart rám v modelu
Stránky PDF ve výkresovém prostoru použijí **velikost papíru** z nastavení stránky, pokud je k dispozici (AutoCAD Plot Area = Layout: MediaBox z `plotPaperSize`, 1:1 papírové jednotky, počátek v layoutu `(0,0)`). Vyžaduje `@mlightcad/libredwg-web` / `@mlightcad/libredwg-converter`, které importují `LAYOUT.plotsettings`. Bez velikosti papíru se použije shlukovaný rozsah kresby (starý filtr 1.5× INSERT viewportů, který ořezával popisová pole, byl odstraněn).

`AcExPdfExportOptions.modelSpaceFit` je nyní `'display' | 'extents' | 'smart'`. **`'extents'`** je skutečné geometrické sjednocení (AutoCAD Extents). **`'smart'`** je dřívější chování se shlukováním odlehlých hodnot a je **výchozí** (nahrazuje starý výchozí, chybně pojmenovaný `'extents'`). Pokud jste spoléhali na shlukování pod starým názvem `'extents'`, zadejte výslovně `'smart'`.
:::

::: info Režim Write s Auto ustoupí od uložených modelových pohledů mimo obrazovku
Když je `openViewMode` **vynecháno** a režim Write se vyhodnotí jako Saved (volba **Auto** v demu), modelový VPORT `*ACTIVE`, který leží **zcela mimo** převedené rozsahy výkresu, se po připravení geometrie přerámuje na tyto rozsahy. Explicitní `openViewMode: AcApOpenViewMode.Saved` stále obnoví uložený pohled i mimo obrazovku. Výchozí hodnoty Read/Review (Extents) se nemění. Viz [Integrace Simple CAD Viewer](./integrate-simple-cad-viewer.md#viewer-options).
:::

::: info `PICKBOX` odpovídá významu výšky v AutoCADu
Od vydání s touto změnou (a odpovídajícího `@mlightcad/data-model`) je `PICKBOX` **plná** výška cíle výběru objektů v pixelech — stejný význam jako v AutoCADu, nikoli poloviční velikost. Výchozí hodnota se mění z **10** na AutoCADovských **3** (rozsah **0–50**). Náhled v dialogu Možnosti, pickbox křížového kurzoru i poloměr zásahu výběru (`selectionBoxSize` = `PICKBOX / 2`) se řídí touto hodnotou. Pokud jste dříve uložili velké `PICKBOX` podle starého významu poloviční velikosti, po upgradu jej znovu nastavte.
:::

::: info Výchozí kvalita posunu/orbitu je plný detail
Od vydání s touto změnou je výchozí hodnota **`AcApSettings.navigationQuality`** **`quality`** (dříve `performance`), aby posun prostředním tlačítkem zachoval všechny detaily. Výkon / Vyvážené stále skryjí objekty menší než 6 / 3 pixely během gesta. Možnosti → Zobrazení a nabídka Orbit ve stavovém řádku sdílejí stejné tříúrovňové ovládání.

Hostitelé závislí na dřívějším výchozím vždy zapnutém zjednodušení:

- Před prvním přístupem k `AcApSettingManager.instance` volejte `configure({ defaults: { navigationQuality: 'performance' } })`.
- Pokud jste používali krátkodobé `isNavigationLodEnabled`, odstraňte je; uložené hodnoty se při načtení smažou.
  :::

::: info Konfigurovatelná přiřazení myši
Vydání přidává také `AcApSettings.mouseBindings`. Vestavěná gesta zachovávají dosavadní ovládání. Kód vytvářející úplný objekt `AcApSettings` musí přidat `mouseBindings`, například `mouseBindings: acapDefaultMouseBindings()`; při použití `Partial<AcApSettings>` není změna nutná. Hostitel může částečné výchozí hodnoty před předáním do `configure` ověřit pomocí `acapResolveMouseBindings`. Uložené nastavení myši má přednost před hodnotami hostitele; obnovením vestavěných hodnot a uložením dialogu se tyto hodnoty stanou uživatelskou předvolbou.
:::

## 1.8.2: Předvolby navigace a UCS

Toto vydání přidává předvolbu `AcApSettings.navigationQuality` a možnost zadat výchozí hodnoty hostitele pomocí `AcApSettingManager.configure({ defaults })`. Stávající hostitelé nemusí nic migrovat: automaticky se použijí vestavěné výchozí hodnoty, uživatelské předvolby mají přednost před výchozími hodnotami hostitele a nové metody volného orbitu v `AcTrView2d` jsou pouze doplňkové. Výchozí hodnoty hostitele nastavte před prvním přístupem k `AcApSettingManager.instance`. Viz také poznámku **Výchozí kvalita posunu/orbitu je plný detail** výše k pozdější změně výchozí hodnoty.

::: info Migrace nastavení
Staré logické nastavení `navigationPerformance` se automaticky migruje na `navigationQuality` (`true` → `'performance'`, `false` → `'quality'`) a zastaralé klíče `ucsIconVisible` / `ucsIconOpacity` se odstraní. Uživatelé nemusí ručně mazat `localStorage`.
:::

::: info Navigace ViewCube, zobrazení UCS a příkazy rozhraní
Toto vydání přidává navigaci ViewCube 3D ve stylu AutoCADu (26 klikatelných ploch / hran / rohů, otáčení tažením, návrat do SW izometrie), přidává do `AcTrView2d` přírůstková API jako `canOrbit`, `isFreeOrbit` a `setFreeOrbitEnabled` a při nakloněném pohledu zobrazuje v ikoně UCS osu Z.

`@mlightcad/cad-simple-viewer` také registruje `COMMANDLINE` / `COMMANDLINEHIDE`, `RIBBON` / `RIBBONCLOSE` a `SHORTCUTTOOLBAR` / `SHORTCUTTOOLBARHIDE` a přidává systémovou proměnnou pouze pro čtení `RIBBONSTATE` (vždy synchronizovanou s `isShowRibbon`).

`isShowShortCutToolbar` se nyní uplatňuje pouze na přenosných zařízeních a `isShowViewCubeCompass` pouze v prohlížečích na stolních počítačích; oba se řídí typem zařízení, nikoli šířkou viewportu. Stávající hostitelé nepotřebují migraci.
:::

## 1.8.1: Vizuální styly a stínování

::: info `SHADEMODE` / `VSCURRENT`
Toto vydání registruje `SHADEMODE` (alias `SHADE`) a `VSCURRENT` (alias `VS`), které přepínají kreslení dílčích sítí mezi `2Dwireframe` / `3Dwireframe` / `Gouraud`, a přidává `AcApVisualStyleService` a `ACAP_MESH_VISUAL_STYLE_PRESETS` v `@mlightcad/cad-simple-viewer`. Vizuální styl se zapisuje do slovníku `ACAD_VISUALSTYLE` výkresu a do `renderMode` aktivního viewportu a prochází obousměrně přes DXF.

Barva pozadí šrafy `HPBACKGROUNDCOLOR` se nyní přenáší do prohlížeče, PDF i exportu HTML. V tomto vydání nejsou žádné zlomové změny hostitelského API; `data-model` / `libredwg-converter` / `libredwg-web` se společně posouvají na `1.16.9` / `3.16.9` / `0.9.6`.
:::

## 1.8.0: UI pluginů, import/export PDF, skupiny a pole

::: info UI pluginů přichází z `AcApUiRegistry`
Od vydání s touto změnou skupiny pásu karet, řádky Soubor → Export, tlačítka panelu jednoduchého UI a karty palety, které patří pluginu, deklaruje modul `/register` toho pluginu přes **`AcApUiRegistry`**. Hostitel kreslí jen to, co je zaregistrováno. Nenainstalovaný balíček nepřidá žádné UI.

Migrace:

- `@mlightcad/cad-editor` už neobsahuje vlastní tlačítka agenta, nastavení modelu, skriptu, PDF, HTML ani SVG. Načítá `@mlightcad/cad-pdf-plugin/register`, `@mlightcad/cad-html-plugin/register` a `@mlightcad/cad-svg-plugin/register` dynamickým `import()`, stejně jako agenta, LLM, skript a PaddleOCR. Při balení editoru nechte tyto specifikátory jako external.
- Příznaky `store.features` (`agentPlugin`, `llmPlugin`, `paddleOcrPlugin`, `scriptPlugin`) jsou odstraněny.
- Plugin volá `AcApUiRegistry.register` z `/register` se skupinami pásu, řádky nabídky `file.export`, funkcí `mount` palety a texty locales. Tlačítko existuje hned po běhu `/register`. Těžký modul se načte až při příkazu.
- Jednoduché UI skládá nabídku exportu a další tlačítka panelu ze stejného registru. Ručně přidaná tlačítka agenta a skriptu odeberte.
- `setAgentPaletteOpener` a `setCadScriptPaletteOpener` zůstávají pro hostitele, kteří neotevírají id palet z registru. `cad-editor` a jednoduché UI tato id otevírají samy.
- `chtml` a `cpdf` otevírají dialogy bez UI frameworku v `cad-html-plugin` a `cad-pdf-plugin`. V prohlížeči je registruje modul `/register` a po potvrzení načte plugin přes `-chtml` / `-cpdf`. Bezobslužní hostitelé předají `dialog: false`, takže `chtml` a `cpdf` zůstanou výzvami na příkazovém řádku. Vue dialogy `MlExportHtmlDlg` / `MlExportPdfDlg` a třídy příkazů v editoru jsou odstraněny.
  :::

::: info Jednoduché UI je součástí `cad-simple-viewer`
Od vydání s touto změnou je **`@mlightcad/cad-simple-ui-plugin` odstraněn**. Panel nástrojů, dokovací karty a výchozí `AcApPaletteHost` jsou v **`@mlightcad/cad-simple-viewer`**. Zapněte přes `simpleUi` (výchozí zapnuto); pro `cad-editor` / CLI použijte `simpleUi: false`. Subcesta `@mlightcad/cad-simple-viewer/find` je odstraněna — API hledání importujte z `@mlightcad/cad-simple-viewer`. Subcesty `/simple-ui` a `/find` jsou odstraněny.
:::

::: info Chrome dokovacího panelu se přesouvá do `cad-simple-viewer`
Plain-DOM **chrome dokovacího panelu** (`AcUiDockPanel`) je v **`@mlightcad/cad-simple-viewer`**. Vestavěné simple UI na tento dock montuje obsah karet (vrstvy / hledání / review / měření) a registruje `AcApPaletteHost`; `cad-editor` registruje svůj Vue hostitel palety.

Migrace:

- Importujte `AcUiDockPanel` / `AcUiDockPanelTab` / `AcUiDockPanelSide` z `@mlightcad/cad-simple-viewer`.
- i18n klíče jsou pod **`main.dockPanel.*`**.
- Bez hostitele `AcApPaletteService.open` používá `AcUiDockPanel` (pravý dock / telefonní sheet).
- Pojmenované karty: `AcApPaletteService.openNamedTab` / `ACAP_PALETTE_NAMED_TAB` — **vyžadují registrovaného hostitele** (bez dock fallbacku). Hostované `HTMLElement` panely dál používají `AcApPaletteService.open`.
  :::

::: info Místní PaddleOCR (`@mlightcad/cad-paddleocr-plugin`)
Od vydání, které obsahuje tuto změnu, mohou hostitelé nainstalovat **`@mlightcad/cad-paddleocr-plugin`** pro OCR rozloženého PDF textu v prohlížeči (`pdftext` / OCR při importu PDF). Registruje rozpoznávač `paddleocr` v `AcApTextRecognitionService`; Wasm a ONNX modely se načtou až při prvním OCR. Seznam „Rozpoznat rozložený text“ při importu PDF ukazuje každou _dostupnou_ OCR volbu: místní PaddleOCR a každý nakonfigurovaný vision LLM **model** (např. `kkidc — model-id`), ne jeden řádek na poskytovatele.

Migrace:

- Nainstalujte `@mlightcad/cad-paddleocr-plugin` a volejte `registerLazyPaddleOcrPlugin` **před** `registerLazyLlmPlugin`, aby nepřečtené řádky spadly na vision LLM. Při nainstalovaném balíčku to `@mlightcad/cad-editor` udělá sám.
- Servírujte wasm soubory ONNX Runtime Web ze stejného původu (dema používají `./vendor/onnxruntime/`) a předejte `wasmPaths`.
- `AcApTextRecognitionService.has(id)` zjistí, zda je daný rozpoznávač registrován (např. přeskočit nápovědu LLM „OCR není nastaveno“, když je přítomen `paddleocr`).

```ts
import { registerLazyPaddleOcrPlugin } from '@mlightcad/cad-paddleocr-plugin/register'
import { registerLazyLlmPlugin } from '@mlightcad/cad-llm-plugin/register'

registerLazyPaddleOcrPlugin(pluginManager, {
  wasmPaths: './vendor/onnxruntime/'
})
registerLazyLlmPlugin(pluginManager)
```

:::

::: info Sdílené nastavení modelu AI (`@mlightcad/cad-llm-plugin`)
Od vydání, které obsahuje tuto změnu, se nastavení poskytovatelů LLM přesouvá z `@mlightcad/cad-agent-plugin` do nového balíčku **`@mlightcad/cad-llm-plugin`**, takže CAD agent i rozpoznávání textu `pdftext` (OCR) sdílejí jednu konfiguraci. Nový balíček přidává příkaz **LLMSETTINGS** a dialog nastavení nezávislý na UI frameworku (dostupný i na kartě AI pásu karet v `@mlightcad/cad-editor`) a `@mlightcad/cad-simple-viewer` přidává `AcApLlmSettingsService`, přes který může jakákoli funkce dialog otevřít nebo zjistit, zda je nakonfigurován model s podporou obrázků.

Migrace hostitelských aplikací:

- Nainstalujte `@mlightcad/cad-llm-plugin` (nyní peer závislost `@mlightcad/cad-agent-plugin`) a vedle `registerLazyAgentPlugin` volejte `registerLazyLlmPlugin`. `@mlightcad/cad-editor` to při nainstalovaném balíčku udělá sám.
- `registerLazyAgentPlugin` už neregistruje rozpoznávač textu. Rozpoznávač má nyní id `cad-llm` (dříve `cad-agent`) a registruje ho `registerLazyLlmPlugin`. Z `acapAgentRecognizeText` / `cleanRecognizedText` jsou nyní `acapLlmRecognizeText` / `acapLlmCleanRecognizedText` v `@mlightcad/cad-llm-plugin`.
- Vloženou kartu nastavení v panelu agenta nahrazuje dialog; tlačítko s ozubeným kolem otevře LLMSETTINGS.
- Uložená nastavení zůstávají: klíč `localStorage` `cad-agent-plugin.llm-config` se nemění.
- Pokud používaný model podporuje jen text, OCR použije první nakonfigurovaný model s podporou obrázků.

```ts
import { registerLazyAgentPlugin } from '@mlightcad/cad-agent-plugin/register'
import { registerLazyLlmPlugin } from '@mlightcad/cad-llm-plugin/register'

registerLazyLlmPlugin(pluginManager)
registerLazyAgentPlugin(pluginManager)
```

:::

::: info Import PDF: z `ipdf` je `PDFIMPORT` / `-PDFIMPORT`
Od vydání, které obsahuje tuto změnu (1.8.0), používá příkaz pro import PDF v `@mlightcad/cad-pdf-plugin` názvy z AutoCADu:

- **PDFIMPORT** po výběru souboru otevře dialog **Importovat PDF** (`AcUiPdfImportDialog`): stránka s náhledem, bod vložení (X/Y nebo na obrazovce), měřítko a režim (Obnovit výkres / Zachovat vzhled PDF).
- **-PDFIMPORT** zachovává výzvy na příkazovém řádku, které mělo `ipdf` (stránka, bod vložení s možnostmi **Měřítko** a **Režim**). Jeho třída je `AcApImportPdfPromptCmd`.

Migrace: `ipdf` již neexistuje. Skripty, které spouštěly `executeCommand('ipdf')` a odpovídaly na výzvy, mají použít `-pdfimport`; hostitelé s vlastním pásem karet mají použít `pdfimport` (ID položky pásu karet v cad-editor je nyní `cmd-pdfimport`). Popisy příkazů se přesouvají z `command.ACAD.ipdf` do `command.ACAD.pdfimport` / `command.ACAD.-pdfimport` a texty výzev z `jig.ipdf` do `jig.pdfimport` (texty dialogu v `jig.pdfimport.dialog`). `AcApPdfImportConvertor.importFromFilePicker` nyní zobrazí dialog; `importFromCommandLine` je postup s výzvami.
:::

::: info Chytré bloky: Vyhledat a převést (`BSEARCH`)
Od vydání, které obsahuje tuto změnu, registruje `@mlightcad/cad-simple-viewer` příkaz **-BSEARCH** a `@mlightcad/cad-editor` přidává **BSEARCH** (alias `BCONVERT`) s kartou Vyhledat a převést v paletě nástrojů (seznam nalezených instancí) a dialogem Převést na blok (karty Vložit a AI na pásu karet).

Porovnávání tvarů se přesunulo z `@mlightcad/cad-pdf-plugin` do `@mlightcad/cad-simple-viewer`. Upravte importy:

| `@mlightcad/cad-pdf-plugin` (zastaralé)                                    | `@mlightcad/cad-simple-viewer`                                                   |
| -------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `findPdfShapeMatches`                                                      | `acedFindShapeMatches`                                                           |
| `applyPdfAffine`                                                           | `acedApplyAffine2d`                                                              |
| `pdfEntityToFeature`                                                       | `acedEntityToShapeFeature(entity, id, { matchLayer: false })`                    |
| `PdfMatchFeature` / `PdfAffine` / `PdfShapeMatch` / `PdfShapeMatchOptions` | `AcEdShapeFeature` / `AcEdAffine2d` / `AcEdShapeMatch` / `AcEdShapeMatchOptions` |

Staré názvy fungují dál jako zastaralé aliasy. Text se přesunul z `kind` do `label`. Příkaz `pdfblock` z `@mlightcad/cad-pdf-plugin` byl odstraněn; použijte `BSEARCH` / `-BSEARCH` (po importu PDF vypněte shodu hladin — hladiny PDF jsou podle barvy).
:::

::: info AutoCAD skupiny (`GROUP` / `PICKSTYLE` / `GROUPDISPLAYMODE`)
Od vydání, které obsahuje tuto změnu, `@mlightcad/cad-simple-viewer` registruje **GROUP**, **-GROUP**, **UNGROUP** a **GROUPEDIT**, rozšiřuje výběr při `PICKSTYLE` `1` nebo `3` a uplatňuje úchyty `GROUPDISPLAYMODE` u volitelných skupin. `@mlightcad/cad-editor` přidává **CLASSICGROUP** (dialog Seskupování objektů) a panel Domů → Skupiny na pásu karet.

Vyžaduje `@mlightcad/data-model` se systémovými proměnnými `PICKSTYLE` (0–3, výchozí `1`) a `GROUPDISPLAYMODE` (0–2, výchozí `2`). Sdílený výběr asociativní šrafy (`PICKSTYLE` 2/3) rozšiřuje soft-pointery šrafa ↔ hranice (DXF 97/330) uložené na `AcDbHatch`.
:::

::: info Soft-pointery asociativní šrafy (DXF 71 / 97 / 330)
Od vydání s touto změnou `@mlightcad/data-model` ukládá na `AcDbHatch` id zdrojových hranic podle cest (`pathSourceIds` / `setPathSourceIds`), prochází je DXF skupinami **71** / **97** / **330** a při úpravě propojené hranice přestaví smyčky přes `AcDbDatabase.hatchAssociationIndex` (po smazání posledního zdroje zruší asociaci). `AcApHatchCmd` při vytváření asociativní šrafy z vybraných hranic připojí zdrojová id; režim výběru bodů bez obnovitelných zdrojů zůstává neasociativní.
:::

::: info Asociativní pole (`ARRAY` / `ARRAYRECT` / `ARRAYPOLAR` / `ARRAYPATH` / `ARRAYEDIT` / `ARRAYCLOSE`)
Od vydání, které obsahuje tuto změnu, `@mlightcad/data-model` přidává pod `object/assoc/` asociativní rámec ve stylu ObjectARX (`AcDbAssocNetwork`, `AcDbAssocAction`, `AcDbAssocDependency`, `AcDbAssocArrayActionBody`, pravoúhlé / polární / trajektoriové parametry). Asociativní pole se stále kreslí jako `AcDbBlockReference` anonymního bloku `*U`; tělo akce vlastní parametry a při vyhodnocení znovu sestaví transformace položek.

`@mlightcad/cad-simple-viewer` registruje **ARRAY**, **-ARRAY**, **ARRAYRECT**, **ARRAYPOLAR**, **ARRAYPATH**, **ARRAYEDIT** a **ARRAYCLOSE** (alias `AR` → `ARRAY`). Výchozí: **`ARRAYASSOCIATIVITY`** (`0` / `1`, výchozí `1`), **`ARRAYTYPE`** (`0` pravoúhlé / `1` trajektorie / `2` polární, výchozí `0`), jen pro čtení **`ARRAYEDITSTATE`** (`0` / `1`, výchozí `0`; hostitelé použijí `setArrayEditState`). Dokud není ARRAYEDIT Source, ARRAYCLOSE ohlásí, že výkres není ve stavu úprav pole. EXPLODE asociativního pole vytvoří nezávislé listové entity a odstraní graf akcí; úchyty pole mění počet sloupců / řádků / položek. `@mlightcad/cad-editor` přidává na Domů → Upravit rozbalovací nabídku **Pole** (pravoúhlé / polární / trajektorie).

Migrace hostitelů:

- Aktualizujte `@mlightcad/data-model` (a při načítání DWG i `libredwg-converter`) společně s `@mlightcad/cad-simple-viewer` / `@mlightcad/cad-editor` — prohlížeč na konci zápisových příkazů volá `AcDbAssocManager.evaluateTopLevelNetwork`.
- Nová veřejná API zahrnují `AcDbAssocArray.createArray` / `AcDbAssocArrayActionBody.createInstance`, `acdbAllocateAnonymousUserBlockName` a na `AcDbCurve` metody `getPointAtDist` / `getFirstDeriv`.
- **Poznámka k DWG:** LibreDWG zatím nemusí asociativní objekty round-tripovat; pole otevřené z DWG se může jevit jako běžný INSERT bez těla akce. Do rozšíření importu DWG preferujte pro persistenci asociativních polí DXF.
  :::

::: info Náhled výběru v `cad.view.capturePreview`
Od vydání, které obsahuje tuto změnu, `CadSession.capturePreview` přijímá objekt voleb místo holého čísla `longSide`:

```ts
capturePreview?(options?: {
  longSide?: number
  selection?: boolean
}): Promise<CaptureDrawingPreviewResult>
```

Ve skriptu použijte `cad.view.capturePreview({ longSide?, selection? })`. Po `cad.selection.replace(ids)` předáte `selection: true` pro vykreslení vybraných entit stejnou batch-preview cestou jako ENTPREVIEW (rámování podle scénových bounds, ne databázových `geometricExtents`) a připojení PNG k výsledku nástroje. Prázdný výběr vrací `reason: 'no-selection'`. Bezhlavový `createDatabaseSession` stále přeskočí náhledy (bez rendereru).
:::

::: info Náhled hladin v `cad.view.capturePreview`
Od vydání, které obsahuje tuto změnu, přidává `CadCapturePreviewOptions` volbu `layers?: string | string[]` a `CaptureDrawingPreviewFailure` hodnotu `'no-layers'`:

```ts
cad.view.capturePreview({ layers: ['WALL', 'DOOR'], longSide: 1024 })
```

Vykreslí se jen geometrie modelového prostoru na těchto hladinách (INSERT přispěje jen svými částmi na těchto hladinách) a snímek se ořízne na společný rozsah hladin místo celého výkresu. Názvy hladin nerozlišují velikost písmen; neznámé názvy vyhodí chybu během běhu skriptu; `layers` nelze kombinovat se `selection: true`. `normalizeCadCapturePreviewOptions` nyní vrací `NormalizedCadCapturePreviewOptions` (`layers` jako `string[]` bez duplicit). Vlastní implementace `CadSession.capturePreview` by měly zpracovat `options.layers`, nebo vrátit `reason: 'no-layers'`. Implementace prohlížeče používá novou `AcApEntityPreviewConvertor.captureLayers(layerNames, longSide)`.
:::

::: info Lehký vstup pro úvodní stránku otevření souboru
Od **1.8.0** nabízí `@mlightcad/cad-simple-viewer` podcestu bez DocManageru pro úvodní stránky. Upřednostněte **`acuiCreateFileOpenSession`** (lazy `createDocManager` + automatické otevření / `attachSourcesTo`). Použijte `AcUiFileOpenLanding`, když otevíráte výkresy sami (např. Vue `MlCadViewer`):

```ts
import { acuiCreateFileOpenSession } from '@mlightcad/cad-simple-viewer/file-open-panel'
```

Použijte ji na domovské / výběrové obrazovce, aby plný prohlížeč zůstal lazy až do otevření výkresu. Pro Vue editor je protějškem `@mlightcad/cad-editor/locale` pro i18n bez montáže `MlCadViewer`.

Úplný postup: [Panel otevření souboru](./file-open-panel). Smlouvy cloudových zdrojů: [Plugin datového zdroje](./data-source-plugin).
:::

::: warning Balíček byl přejmenován: `@mlightcad/cad-viewer` → `@mlightcad/cad-editor`
Od verze **1.8.0** se balíček dříve publikovaný jako `@mlightcad/cad-viewer` jmenuje `@mlightcad/cad-editor`, aby jeho název odpovídal tomu, co skutečně dělá.

- **Starý balíček se už nevyvíjí.** `@mlightcad/cad-viewer` končí na 1.7.x a žádné další vydání se v registry neobjeví, takže `pnpm add @mlightcad/cad-viewer@1.8.0` skončí chybou 404. Projekt je stále udržovaný — jen pod novým názvem.
- **Nic jiného se nezměnilo.** Změnil se pouze název balíčku a názvy generovaných souborů; exporty (`MlCadViewer`, `i18n`, …) i jejich použití jsou stejné.
- **Přejmenujte v rámci stejného upgradu**, aby prohlížeč zůstal na stejné verzi jako zbytek sady:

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

Pokud soubory z CDN (jsDelivr, unpkg, …) připínáte na konkrétní verzi, upravte i názvy souborů:

```diff
- https://cdn.jsdelivr.net/npm/@mlightcad/cad-viewer@1.7.8/dist/cad-viewer.js
- https://cdn.jsdelivr.net/npm/@mlightcad/cad-viewer@1.7.8/dist/cad-viewer.css
+ https://cdn.jsdelivr.net/npm/@mlightcad/cad-editor@1.8.0/dist/cad-editor.js
+ https://cdn.jsdelivr.net/npm/@mlightcad/cad-editor@1.8.0/dist/cad-editor.css
```

::: tip Název repozitáře se nezměnil
GitHub repozitář je stále [`mlightcad/cad-viewer`](https://github.com/mlightcad/cad-viewer) a dokumentační web i živá dema si zachovávají stávající cesty. Změnil se pouze **název balíčku na npm**, takže všechny odkazy na repozitář a issue v této příručce fungují dál.
:::
:::

::: warning Veřejné API exportu HTML bylo přejmenováno (`AcExHtml` / `acexHtml`)
Od verze **1.8.0** používají veřejné typy a funkce `@mlightcad/cad-html-core` (znovu exportované přes `@mlightcad/cad-html-plugin`) vrstvové předpony `AcExHtml*` (typy) a `acexHtml*` (funkce), stejně jako ostatní vrstvy v monorepu.

Chování se nemění; mění se jen názvy symbolů. Při upgradu z 1.7.x aktualizujte importy:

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

Stejné přejmenování platí i pro další pomocné funkce HTML-core (například `captureAcExSavedViewExtents` → `acexHtmlCaptureSavedViewExtents`, `buildOsnapCatalog` → `acexHtmlBuildOsnapCatalog`). API na úrovni příkazů jako `AcApHtmlConvertor` a `chtml` / `-chtml` nejsou ovlivněna. Vývojové příručky s novými názvy cílí na **1.8.0+**; na 1.7.x používejte i nadále staré symboly.
:::

::: tip Skriptový hostitel: vytváření skutečných kót (`drawDim*`)
Od vydání po **1.8.0-preview.2** umí `cad.edit.transaction` v `@mlightcad/cad-script-core` vytvářet kótovací entity — nejen je číst ze snapshotů:

- `drawDimAligned`, `drawDimLinear`, `drawDimDiameter`, `drawDimRadius`
- `drawDimAngular`, `drawDimArc`, `drawDimOrdinate`

Agenti a skripty by měli volat tato API místo napodobování kót čarami, šipkami a textem. Průměr/poloměr přijímají `center` + `radius`, takže snapshot kružnice lze předat přímo. Viz [API skriptů](../guide/script/api.md).
:::

::: tip Skriptový hostitel: statistiky po blocích na `cad.blocks`
Od vydání s touto změnou `cad.blocks` poskytuje u každého bloku `entityCount` / `typeCounts` bez plného pole `entities`. Pro součty preferujte tato pole nebo `count(pred)`. Snímky přes `where` / `inBlock(id, pred)` — snímek celého prostoru se zastaví kolem 500 s `too_many_matches`. `where` / `count` / `inBox` procházejí jen modelový a výkresový prostor.
:::

::: info SVG File → Open
Od verze **1.8.0** lze `.svg` otevřít jako výkres přes File → Open / `openDocument` / `openUrl`. Konverze je v novém balíčku [`@mlightcad/cad-svg-converter`](https://github.com/mlightcad/cad-viewer/tree/main/packages/cad-svg-converter). `initializeCadViewer` v `cad-editor` jej registruje automaticky; při samotném `cad-simple-viewer` zavolejte jednou `registerSvgConverter()`. Export zůstává `csvg` v `cad-svg-plugin`.
:::

::: info Export HTML/PDF ve výchozím nastavení přeskakuje prázdná rozvržení
Od vydání, které obsahuje tuto změnu, mají export HTML a PDF novou volbu **`exportEmptyLayouts`** (výchozí **`false`**). Rozvržení výkresového prostoru, která obsahují jen výchozí AutoCAD viewport `*Paper_Space`, se vynechají, dokud volbu nenastavíte na `true`. Modelový prostor se při exportu rozvržení vždy zachová.

Migrace: pokud v výstupu potřebujete prázdné karty papíru, předejte `exportEmptyLayouts: true` (přepínač v dialogu exportu, výzva `-chtml` / `-cpdf`, skript `cad.file.saveHtml` / `savePdf` nebo CLI příznak exporteru `--export-empty-layouts`).
:::

::: info Export PDF rozdělen do sdíleného jádra (prohlížeč + Node)
Od verze **1.8.0** používá export PDF stejné vrstvení jako export HTML. Sdílená logika je v `@mlightcad/cad-pdf-core` (model voleb a pipeline database → PDF, **bez** závislosti na `cad-simple-viewer` / DOM). Spotřebovávají ji dvě frontendy:

| Balíček                       | Role                                                               |
| ----------------------------- | ------------------------------------------------------------------ |
| `@mlightcad/cad-pdf-plugin`   | Prohlížečové `cpdf` / `-cpdf` / `pdfimport` (a Vue dialog exportu) |
| `@mlightcad/cad-pdf-exporter` | Headless Node DXF/DWG → PDF — **bez prohlížeče**                   |

**Integrátoři v prohlížeči — většinou beze změny.** Nadále používejte `cpdf` / `-cpdf` / `pdfimport`, `AcApPdfConvertor`, `AcApPdfExportOptions` a `resolveAcApPdfExportOptions`. Nainstalujte nový peer `@mlightcad/cad-pdf-core` vedle pluginu (stejná verze jako `cad-simple-viewer`).

**API / chování, které se uživatelů týkají:**

- Nová volba `colorMode: 'color' | 'monochrome'` (výchozí `'color'`). Dostupná v dialogu `cpdf`, jako **poslední** výzva `-cpdf` (`Color` / `Monochrome`) a na `AcApPdfExportOptions`. Stávající skripty `-cpdf` musí po odpovědi na režim textu tuto výzvu zodpovědět (nebo poslat prázdný řádek pro výchozí hodnotu).
- Server / CI bez prohlížeče: místo ovládání `cpdf` přes Playwright použijte `@mlightcad/cad-pdf-exporter` (`exportFileToPdf`, `convertDatabaseToPdf`).

```ts
// Prohlížeč (názvy beze změny)
import {
  AcApPdfConvertor,
  resolveAcApPdfExportOptions
} from '@mlightcad/cad-pdf-plugin'

await new AcApPdfConvertor().convert(
  context,
  resolveAcApPdfExportOptions({ colorMode: 'monochrome' })
)

// Node, bez prohlížeče
import { exportFileToPdf } from '@mlightcad/cad-pdf-exporter'

await exportFileToPdf('drawing.dwg', 'drawing.pdf', {
  colorMode: 'monochrome'
})
```

Pokročilé volání sdílené pipeline přímo používá `acexPdfExportDatabase` / `acexPdfResolveExportOptions` z `@mlightcad/cad-pdf-core`. Fonty, rozvržení a režim textu popisují README jednotlivých balíčků.
:::
