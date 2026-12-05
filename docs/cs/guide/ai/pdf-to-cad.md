---
title: PDF to CAD
---

# PDF to CAD

## Přehled

Výkresy PDF uchovávají pouze to, co bylo vytištěno: křivky jsou Bézierovy cesty, text je často složen z tahů a kóty i bloky jsou volnými čarami. Panel **PDF** na kartě **AI** pásu karet převede takový výkres zpět na upravitelné objekty CAD. Jednoznačné případy se převedou automaticky při importu; u zbývajících vyberete vzorek nebo potvrdíte nalezené prvky.

| Tlačítko           | Příkaz                     | Co dělá                                                                   |
| ------------------ | -------------------------- | ------------------------------------------------------------------------- |
| Importovat PDF     | `pdfimport` / `-pdfimport` | Importuje stránku PDF a obnoví křivky, bloky, tloušťky čar a typy čar     |
| Kalibrovat měřítko | `pdfscale`                 | Změní měřítko importu na skutečnou velikost podle jedné známé vzdálenosti |
| Obnovit text       | `pdftext`                  | Převede rozložené tahy textu zpět na text                                 |
| Obnovit kóty       | `pdfdim`                   | Převede rozložené kóty zpět na kótovací objekty                           |
| Obnovit šrafy      | `pdfhatch`                 | Převede volné tahy šrafy zpět na šrafu s jejím vzorem                     |

Tyto příkazy vyžadují režim **Zápis**. Import dokáže obnovit pouze informace, které ve skutečnosti existují v PDF, proto po převodu porovnejte texty, kóty, šrafy a opakující se symboly s původním PDF.

## Doporučený postup

Pracujte od celého výkresu k jednotlivým oblastem, nastavte styly před vytvářením objektů a obnovujte jednoduché prvky před složitými. Měřítko ovlivňuje skutečné velikosti následně obnovených textů, šraf a kót. Přednostní nastavení stylů zajistí náhledům rozpoznávání i výsledným objektům správný vzhled. Obnovení bloků jako posledního kroku zabrání tomu, aby nerozpoznané tahy textu a čáry šraf byly mylně považovány za součásti symbolu.

```mermaid
flowchart LR
  A["1. Importovat PDF<br/>pdfimport"] --> B["2. Kalibrace měřítka<br/>pdfscale"]
  B --> C["3. Obnovení jednoduchých prvků<br/>Styl textu → pdftext<br/>pdfhatch"]
  C --> D["4. Obnovení složitých prvků<br/>Styl kót → pdfdim"]
  D --> E["5. Obnovení bloků<br/>BSEARCH / BDETECT"]
  E --> F["6. Kontrola a uložení<br/>DWG / DXF"]
```

1. **Importujte PDF**: spusťte `pdfimport`, nejlépe v režimu **Obnovit výkres**. Po importu zkontrolujte křivky, typy čar, obrázky a všechny šrafy a bloky formulářů PDF, které byly obnoveny automaticky.
2. **Kalibrujte měřítko**: spusťte `pdfscale`, vyberte objekty importované ze stránky a nastavte jejich skutečnou velikost podle známé vzdálenosti. Použijte poměrně dlouhou, jednoznačně okótovanou vzdálenost, aby se snížila chyba měření; měřítko neodhadujte pouze z názvu výkresu nebo poznámky o měřítku.
3. **Obnovte jednoduché prvky**: nejprve obnovte text a potom vzorové šrafy. Po spuštění `pdftext` **nejprve vyberte nebo vytvořte textové styly** v panelu rozpoznávání. Zkontrolujte písma, velká písma, měřítko výšky a faktor šířky, opravte text a použijte výsledek. Potom pomocí `pdfhatch` obnovte vzorové šrafy, které jsou stále volnými krátkými čarami. Úsečky, křivky, plné šrafy a obrázky se obvykle zpracují během importu a není třeba je obnovovat znovu.
4. **Obnovte složité prvky**: spusťte `pdfdim` a obnovte lineární kóty, kóty poloměru a průměru a úhlové kóty. **Nejprve vyberte nebo vytvořte styl kót** v panelu rozpoznávání, zkontrolujte šipky, kótovací čáry, výšku textu a měřítko měření, poté ověřte hodnoty a použijte výsledek. Přestože `pdfdim` dokáže rozpoznat některé číselné tahy, které ještě nebyly převedeny, předchozí obnova textu obvykle zajistí konzistentnější kontrolu a úpravy.
5. **Obnovte bloky**: pro opakující se symboly, které jsou stále volnou geometrií, použijte Chytré bloky. Pokud máte úplný vzorek, použijte **Vyhledat a převést** (`BSEARCH`); pokud nevíte, které symboly se opakují, použijte **Detekovat a převést** (`BDETECT`). Import PDF obvykle přiřazuje hladiny podle barvy, proto při hledání vypněte **Stejná hladina**.
6. **Zkontrolujte a uložte**: porovnejte celkový vzhled a klíčové oblasti s původním PDF, bodově zkontrolujte známé vzdálenosti, obsah textů, hodnoty kót, hranice šraf, reference bloků a atributy a potom uložte jako DWG nebo DXF.

## Importovat (`pdfimport`)

1. Vyberte soubor PDF. Otevře se dialog **Importovat PDF**.
2. V části **Stránka k importu** zvolte stránku (jen u vícestránkových souborů). Náhled zobrazí stránku; tlačítko miniatur vedle něj vypíše všechny stránky. **Procházet...** vybere jiný soubor.
3. V části **Umístění** zadejte souřadnice X/Y bodu vložení (výchozí je počátek), nebo zaškrtněte **Zadat bod vložení na obrazovce** a po stisknutí OK jej vyberte ve výkresu. **Měřítko** je jednotný faktor použitý při importu.
4. V části **Režim importu** zvolte způsob importu stránky:
   - **Obnovit výkres** (výchozí): pokusí se obnovit původní výkres, jak je popsáno níže.
   - **Zachovat vzhled PDF**: zachová PDF přesně tak, jak vypadá. Každá cesta se stane úsečkou nebo křivkou (křivky se rozloží) a každý textový úsek samostatným textem; nic se neslučuje, neodstraňují se duplicity ani se nic nepřevádí na bloky. Použijte tento režim, když obnova změní vzhled stránky.
5. Klikněte na **OK**. Dialog si zapamatuje umístění, měřítko a režim pro příští `pdfimport`.

`-pdfimport` importuje bez dialogu: po výběru souboru se zeptá na stránku (jen u vícestránkových souborů) a poté na bod vložení, přičemž na příkazovém řádku nabídne možnosti **Měřítko**, **Režim** a (v režimu Obnovit) **Text**. Stisknutí Enter přijme počátek.

V režimu **Obnovit výkres** se automaticky obnoví následující:

- **Křivky**: Bézierovy kružnice, oblouky a elipsy se stanou kružnicemi, oblouky a elipsami. Obrysy kombinující úsečky a oblouky se stanou křivkami s obloukovými segmenty. Oblouky, které tvůrce už rozdělil na krátké úsečky, se znovu proloží. Volné křivky se stanou spliny.
- **Bloky**: obsah nakreslený několikrát ze stejného formuláře PDF se stane jedním blokem (`PDF_FORM_n`) s referencí pro každou kopii, včetně otočených a zrcadlených. Symboly nakreslené přímo na stránce (ne jako formuláře) zůstanou volnou geometrií; později je převeďte na bloky pomocí Chytrých bloků **Vyhledat a převést** (`BSEARCH`) — vypněte **Stejná hladina**, protože import PDF přiřazuje hladiny podle barvy.
- **Styly**: šířky tahů se stanou tloušťkami čar, přerušované čáry dostanou typ čáry `PDF_DASH_*` a text dostane textový styl `PDF_<font>`. Fragmentované textové úseky jednoho řádku se spojí.
- **Rozložený text**: text SHX / obrysový tahový text, který dokáže přečíst slovník znaků (a volitelně hostitelská služba OCR registrovaná v `AcApTextRecognitionService`), se převede na textové objekty. V dialogu importu zvolte **Vypnuto**, **Místní slovník znaků** nebo **Služba OCR**; nepřečtené tahy zůstanou pro `pdftext`. Rozpoznávání vždy seskupí tahy a u OCR každý řádek znovu rastruje při pevné výšce textu — celá stránka se nikdy neodesílá jako jeden obrázek.
- **Úklid**: přesně duplicitní obrysy se odstraní.

Vyplněné oblasti (barevné plochy, vyplněná loga a obrysy textu) se importují jako plné šrafy v barvě výplně, ve stejném pořadí vykreslení jako na stránce. Integrace mohou nastavit volbu `fillHatches` na `false` a importovat je jen jako obrysy.

Vzorové šrafy (ANSI31, cihly, křížové šrafování apod.) jsou v PDF uloženy jako tisíce krátkých úseček. V režimu **Obnovit výkres** se znovu sestaví jako objekty šraf: úsečky se porovnají se standardními vzory `acadiso.pat`, případně s uživatelským jednoduchým nebo křížovým vzorem, včetně měřítka, úhlu a počátku, se kterými byly nakresleny. Hranice se vezme z nakresleného uzavřeného obrysu, z ořezové cesty PDF nebo z konců úseček. Šrafa se ponechá jen tehdy, když její vykreslení odpovídá úsečkám na stránce; vše ostatní zůstane jako úsečky. Integrace mohou nastavit `recognizeHatches` na `false` a ponechat všechny úsečky.

V obou režimech se text roztáhne nebo zúží na šířku, kterou měl v PDF, protože prohlížeč ho obvykle kreslí jiným písmem. Obrázky (fotografie, loga, QR kódy) se importují jako rastrové obrázky s názvem `PDF_IMAGE_n.png`; jejich pixely zůstávají jen v otevřeném výkresu, protože DWG a DXF odkazují na obrázky jako na samostatné soubory. Černé obrázky na průhledném pozadí, například QR kódy, se umístí na bílý podklad jako na stránce PDF.

## Kalibrace měřítka (`pdfscale`)

Výkresy PDF jsou obvykle vytištěny v měřítku, například 1:50 nebo 1:100.

1. Vyberte objekty, kterým chcete změnit měřítko.
2. Určete oba konce známé vzdálenosti, například okótované hrany.
3. Zadejte skutečnou délku.

Pokud výběr obsahuje rozložené kóty, předvyplní se měřítko vyplývající z jejich textů; potvrďte jej klávesou Enter.

Po kalibraci změřte několik dalších známých vzdáleností a ověřte výsledek. Pokud různá místa poskytnou znatelně odlišná měřítka, mohl být zdrojový PDF škálován nerovnoměrně, zkreslen skenováním nebo sestaven z několika stránek. Před pokračováním ověřte vztažnou vzdálenost, místo abyste použili jedno měřítko na celou stránku.

## Obnovení textu (`pdftext`)

1. Vyberte oblast s textem. Rámečky a další velké čáry se ignorují.
2. Tahy se seskupí do řádků a u každého řádku se rozpozná, zda jde o text **SHX** (otevřené čárové tahy), nebo text **TrueType** (uzavřené obrysy). Řádky složené jen z tvarů znaků, které jste dříve zadali, se přečtou hned.
3. Pokud je nastaven model AI s podporou obrázků (`LLMSETTINGS`), všechny ostatní řádky se mu odešlou najednou v několika požadavcích. Pokud rozpoznání selže, zpráva uvede důvod (například neplatný klíč API).
4. V paletě se otevře panel **Obnovit text** a výsledek se zobrazí jako náhled ve výkresu. Během otevřeného panelu můžete posouvat a zvětšovat.
   - **Nejprve nastavte textové styly**: pro text SHX a text TrueType zvlášť vyberte existující **styl textu** nebo vytvořte nový a zkontrolujte **písmo** a **velké písmo**, které používá. Nahraďte je, pokud neodpovídají originálu; varování vás upozorní, když písmo chybí a co se kreslí místo něj, nebo když změna písem existujícího stylu změní také texty, které jej již používají. Ve výchozím nastavení text SHX používá styl `PDF_SHX` (`txt` + `gbcbig`), takže si zachová vzhled i velikost textu SHX.
   - Upravte **měřítko výšky** a **faktor šířky** přizpůsobte původní šířce, nebo jej nastavte sami. Vzhled ověřte na několika reprezentativních textových řádcích, než nastavení použijete hromadně, aby veškerý obnovený text neměl nakonec nesprávnou výšku nebo písmo.
   - Seznam zobrazuje každý řádek s textem a jeho původem (naučeno, OCR, upraveno, nerozpoznáno); nerozpoznané řádky jsou první. Kliknutím na řádek jej zobrazíte orámovaný ve výkresu, opravíte nebo zadáte jeho text a stisknutím Enter přejdete na další nerozpoznaný řádek; zadání jednoho řádku vyplní i další řádky se stejnými znaky. Zrušením zaškrtnutí řádku jej přeskočíte; chybně rozpoznaný řádek můžete přepnout mezi SHX a TrueType.
   - Znaky, které mají tvořit jeden text, ale byly rozpoznány jako samostatné řádky, lze sloučit do jednoho víceřádkového textu (MTEXT): vyberte řádky kliknutím s klávesou Ctrl nebo Shift a klikněte na **Sloučit do víceřádkového textu**, nebo klikněte na **Sloučit sousední** a sloučí se vše, co stojí vedle sebe na jednom účaří. Řádky na různých účařích se stanou samostatnými řádky víceřádkového textu s původním řádkováním. **Rozdělit** vrátí sloučený text zpět na řádky.
   - **Skrýt původní čáry** zobrazí jen náhled.
5. Kliknutím na **Použít** text převedete. **Zrušit** nebo zavření palety nic nezmění.

Každý napsaný tvar znaku se zapamatuje v prohlížeči, takže pomůže i u dalších výkresů se stejným písmem. Text přečtený modelem AI se nezapamatuje. Celý příkaz lze vrátit jedním krokem a převedené texty lze upravovat jako jakýkoli jiný text.

## Obnovení šraf (`pdfhatch`)

PDF uchovává vzorovou šrafu jen jako mnoho krátkých čar, již oříznutých hranicí.

1. Vyberte šrafovanou oblast i s čarami kolem ní. Stačí křížové okno přes oblast.
2. Pravidelné čáry se nejprve porovnají se vzory `acadiso.pat` (ANSI31, ANSI36, AR-B816, ...), potom s uživatelskými jednoduchými nebo křížovými čarami. Když nic nesedí, změří se rozteč, posun a čárkování a šrafa dostane vlastní vzor `PDF_HATCH`.
3. Hranice se vezme z uzavřených obrysů ve výběru nebo z oblasti, kterou uzavírají vybrané úsečky, oblouky a křivky, i když se kříží nebo přesahují. Ostrovy zůstanou otvory.
4. V paletě se otevře panel **Obnovit šrafy** a šrafy se zobrazí v náhledu místo svých čar. Během otevřeného panelu můžete posouvat a zvětšovat.
   - Seznam ukazuje u každé šrafy vzor, měřítko a úhel, míru shody a počet objektů, které nahradí. Šrafy, které své čáry dobře nepřekreslí, jsou označeny. Kliknutím na šrafu ji zobrazíte orámovanou ve výkresu; zrušením zaškrtnutí ji vynecháte.
   - Zvolíte-li jiný **vzor** (z `acadiso.pat` nebo uživatelské jednoduché či dvojité čáry), jeho měřítko a úhel se znovu změří z čar. **Měřítko** (nebo **rozteč**) a **úhel** můžete zadat i sami; **Automaticky přizpůsobit** je změří znovu.
   - **Přidat oblast** určí bod uvnitř oblasti, kterou rozpoznání vynechalo: na čáry v uzavřené oblasti kolem bodu se použije nejlépe odpovídající vzor.
   - **Skrýt původní čáry** (ve výchozím stavu zapnuto) ukáže výsledek bez čar, které nahradí.
5. Klikněte na **Použít** pro převod. **Zrušit** nebo zavření palety nic nezmění.

Šrafa se najde jen tehdy, když její nové vykreslení zopakuje původní čáry, a i po změně vzoru se smažou jen objekty, které šrafa vykreslí celé. Měřítko a úhel vzoru jsou v jednotkách výkresu, takže šrafa importovaná v měřítku 1 má malé měřítko; pro skutečné hodnoty nejprve spusťte `pdfscale`.

## Obnovení kót (`pdfdim`)

1. Vyberte oblast s kótami. Text hodnoty může být TEXT, nebo stále rozložené tahy (před `pdftext`): číslice a symboly CAD se čtou vestavěným porovnáváním se šablonami — bez LLM. Pokud tahy stále nelze přečíst, lineární kóty jako záložní řešení použijí naměřenou délku.
2. Rozpoznají se:
   - **Lineární kóty**: v libovolném úhlu, se šipkami uvnitř i vně, s architektonickými značkami i řetězové kóty. Obnoví se i kóta označená místo hodnoty symbolem (`a`, `e mini`): textový popisek se stane textem kóty, popisek stále nakreslený tahy zůstane tak, jak je.
   - **Kóty poloměru a průměru**: šipka dotýkající se kružnice s textem `R…` nebo `Ø…`.
   - **Úhlové kóty**: oblouk se šipkou na každém konci.
3. V paletě se otevře panel **Obnovit kóty** a kóty se zobrazí v náhledu místo svých tahů. Během otevřeného panelu můžete posouvat a zvětšovat.
   - **Nejprve nastavte styl kót**: vyberte nebo vytvořte styl kót; náhled ukáže obnovené kóty s vzhledem tohoto stylu. Zkontrolujte výšku textu, šipky nebo architektonické značky, kótovací čáry, vynášecí čáry a měřítko měření, abyste nemuseli objekty po obnovení předělávat.
   - Upravte jednotlivé hodnoty a zrušením zaškrtnutí kótu přeskočte. Obnovené hodnoty porovnejte s texty kót v původním PDF, nespoléhejte pouze na hodnoty vypočtené z geometrických délek.
   - **Skrýt původní tahy** (ve výchozím stavu zapnuto) zobrazí výsledek bez tahů, které nahradí.
4. Kliknutím na **Použít** provedete převod. **Zrušit** nebo zavření palety nic nezmění.

Kóty používají styl `PDF_DIM` (nebo vámi vytvořený název) s papírovými velikostmi podle PDF; přepsání na entitě tato velikost uchová i při velkém DIMSCALE jiného stylu. Lineární měřítko se rovná měřítku výkresu přečtenému z textů, takže výkres 1:100 stále ukazuje skutečné hodnoty. Texty, které se od měření liší nebo obsahují další symboly, zůstanou tak, jak byly napsány.

::: tip
Chcete-li geometrii ve skutečné velikosti, spusťte nejprve `pdfscale`. `pdfdim` pak zjistí měřítko 1:1.
:::

## Obnovení bloků (`BSEARCH` / `BDETECT`)

PDF neuchovává původní definice bloků CAD. Během importu lze automaticky obnovit jako blok `PDF_FORM_n` pouze obsah opakovaně kreslený ze stejného formuláře PDF. Dveře, okna, sloupy, kruhová označení os, symboly vybavení a podobný obsah nakreslený přímo na stránce zůstávají volnou geometrií a k další obnově vyžadují Chytré bloky.

1. Nejprve obnovte text a šrafy uvnitř symbolu a potom jako vzorek vyberte veškerou geometrii jeho součástí. Nevybírejte pouze obrys, jinak můžete vynechat popisky, podrobnosti nebo šrafy.
2. Pokud máte vzorek, použijte **Vyhledat a převést** (`BSEARCH`) a najděte každou odpovídající kopii. Pokud nevíte, které symboly se opakují, použijte **Detekovat a převést** (`BDETECT`) a prohledejte celý výkres.
3. Import PDF obvykle přiřazuje hladiny podle barvy, takže jeden symbol může zasahovat do několika hladin; vypněte **Stejná hladina**. Pokud mají kopie různé velikosti, zapněte **V měřítku** a pro různá čísla místností, označení os a podobné texty ponechte zapnutou možnost **Rozdílný text**, aby se staly atributy bloku.
4. Zkontrolujte instance v náhledu, vyloučte symboly, které vypadají podobně, ale ve skutečnosti nejsou stejné, a poté je převeďte. Následně zkontrolujte název bloku, bod vložení, otočení, zrcadlení a hodnoty atributů.

Podrobnosti o možnostech hledání, prahových hodnotách detekce a dávkovém převodu najdete v části [Chytré bloky](smart-blocks). Chytré bloky pracují zcela v prohlížeči a nepotřebují LLM ani cloudovou rozpoznávací službu.

## Kontrola a uložení

- Porovnejte celkový vzhled s původním PDF a věnujte zvláštní pozornost hustému textu, složitým kótám, hranicím šraf a opakujícím se symbolům.
- Znovu změřte několik známých vzdáleností a potvrďte konzistentní měřítko. Bodově zkontrolujte hodnoty kót, aby naměřená hodnota nebyla mylně použita místo původního textu kóty.
- Zkontrolujte písma, výšky, faktory šířky a měřítka měření textových a kótovacích stylů a v případě potřeby je jednotně upravte.
- Zkontrolujte polohy referencí bloků, otočení, zrcadlení a atributy a ujistěte se, že podobné, ale odlišné symboly nebyly nesprávně sloučeny.
- Uložte jako DWG nebo DXF. Pokud výkres obsahuje importované rastrové obrázky, ponechte s ním odpovídající soubory obrázků, jak vyžadují externí reference obrázků.
