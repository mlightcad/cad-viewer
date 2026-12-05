---
title: CAD agent
---

# CAD agent

CAD agent je AI agent zabudovaný do prohlížeče. Potřeby popíšete přirozeným jazykem a on přímo dotazuje, upravuje nebo kreslí aktuálně otevřený výkres; z náčrtu, snímku obrazovky, fotografie nebo půdorysu dokáže také rekonstruovat 2D CAD geometrii. Na rozdíl od [skriptů](../script/overview), u kterých musíte psát kód sami, agent si CAD nástroje vybírá a volá sám a vy jen kontrolujete výsledky.

## Otevření panelu

- Na pásu karet na kartě **AI** ve skupině **Agent** klikněte na **Agent**.
- Do příkazového řádku zadejte `agent`.
- Panel se otevře jako karta v paletě nástrojů a lze jej zobrazit vedle panelů Hladiny, Vlastnosti a dalších; opětovné spuštění příkazu přepne na tuto kartu.

## První použití

1. Otevřete [nastavení modelu AI](./model-settings), přidejte alespoň jeden model a vyplňte API klíč.
2. V dolní části panelu vyberte model. Seznam je seskupen podle poskytovatelů a zobrazuje pouze nakonfigurované modely.
3. Dotazovací požadavky lze zadávat i v režimu čtení; úpravy a kreslení vyžadují **režim zápisu**.
4. Do vstupního pole popište požadavek a odešlete jej klávesou Enter.

## Popis panelu

| Oblast          | Popis                                                                                                                                                      |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Záhlaví         | Otevře navrhované úlohy, nastavení modelu, zahájí nový chat nebo zavře panel                                                                               |
| Oblast zpráv    | Zobrazuje konverzaci, souhrny volání nástrojů, výsledky ověření výkresu a chybové zprávy                                                                   |
| Vstupní pole    | Zadejte požadavek. Enter odešle, Shift+Enter vloží nový řádek; text zadaný během zpracování se zařadí do fronty a odešle se po dokončení aktuální odpovědi |
| Levý dolní roh  | Výběr režimu agenta, přepnutí modelu, zobrazení využití kontextu                                                                                           |
| Pravý dolní roh | Přidání referenčního obrázku, odeslání zprávy nebo zastavení aktuálního požadavku                                                                          |

## Co umí

Níže jsou uvedeny běžné úlohy podle účelu spolu s příklady promptů, které můžete přímo odeslat. Většina z nich pochází z vestavěných navrhovaných úloh v panelu; kliknutím na tlačítko kopírování v pravém horním rohu karty je zkopírujete, případně je můžete před odesláním upravit podle výkresu.

### Extrakce informací

Dotazuje obsah výkresu a shrnuje jej do textu, geometrii nemění.

<AiPromptCard
  title="Přehled výkresu"
  prompt="Shrň otevřený výkres: extents, rozpoznatelný systém jednotek, seznam hladin a krátký popis obsahu. Dotazuj výkres — nekresli znovu."
/>

<AiPromptCard
  title="Extrahovat text a razítko"
  prompt="Extrahuj veškerý čitelný text z otevřeného výkresu včetně polí razítka, pokud existují. Podle potřeby seskup podle hladiny nebo oblasti a hodnoty přehledně vypiš."
/>

<AiPromptCard
  title="Vypsat kóty"
  prompt="Najdi kótovací entity v otevřeném výkresu a vypiš naměřené hodnoty, související text a přibližné umístění. Shrň zjevně chybějící nebo nekonzistentní kóty."
/>

### Statistiky

Pomocí souhrnných dotazů získáte přehled o obsahu výkresu; hodí se k tomu, abyste nejprve poznali rozsah výkresu a teprve potom rozhodli o dalších krocích.

<AiPromptCard
  title="Počty entit"
  prompt="Spočítej entity v otevřeném výkresu podle typu a hladiny. Preferuj souhrnné dotazy před výpisem všech entit. Ukaž kompaktní tabulku nebo odrážky."
/>

<AiPromptCard
  title="Přehled hladin"
  prompt="Proveď report hladin otevřeného výkresu: název, zapnutí/vypnutí, zmrazení, barva, typ čáry a přibližný počet entit. Označ prázdné, nepoužívané nebo podivně pojmenované hladiny."
/>

### Úpravy existujícího výkresu

Entity můžete na váš pokyn přesouvat, mazat a uspořádávat. Úpravy se provádějí v transakci CAD skriptu a lze je vrátit stejně jako běžné editace.

<AiPromptCard
  title="Uspořádat do hladin"
  prompt="Navrhni a aplikuj smysluplné uspořádání hladin otevřeného výkresu (např. stěny, dveře, text, kóty, nábytek). Přesuň entity ze špatných hladin a případně vytvoř chybějící. Vysvětli změny."
/>

<AiPromptCard
  title="Vyčistit výkres"
  prompt="Zkontroluj otevřený výkres kvůli běžným problémům (nulová délka, detekovatelné duplicity, prázdný text, nepoužívané hladiny) a bezpečné věci oprav. Shrň provedené kroky a co vyžaduje ruční kontrolu."
/>

### Tvorba geometrie

Podle textového popisu kreslí čáry, kružnice, oblouky, polylinie, spline křivky, šrafování, text a různé druhy kót. Čím konkrétněji uvedete rozměry, jednotky, polohu a hladinu, tím přesnější bude výsledek.

<AiPromptCard
  title="Nakreslit kótovaný obdélník"
  prompt="Nakresli uzavřený obdélník 1000 × 600 (jednotky výkresu) s levým dolním rohem v (0, 0). Přidej vodorovnou a svislou kótu šířky a výšky. Použij přehledné hladiny pro geometrii a kóty."
/>

<AiPromptCard
  title="Vytvořit razítko"
  prompt="Vytvoř jednoduché razítko ve stylu A3 v modelovém prostoru (nebo ve výkresovém prostoru, pokud je připraven): vnější rám, název, číslo výkresu, měřítko, datum a pole autor s placeholdery. Geometrii dej na samostatnou hladinu."
/>

### Kreslení podle referenčního obrázku

Kliknutím na tlačítko se sponkou vpravo od vstupního pole přidejte jeden nebo více obrázků (skicu, snímek obrazovky, sken, fotografii, půdorys) a poté popište požadavek. Obrázek můžete také přímo vložit do vstupního pole.

<AiPromptCard
  title="Kreslit podle reference"
  prompt="Připojím referenční obrázek (skicu, snímek nebo plán). Pečlivě ho analyzuj a zrekonstruuj zamýšlenou 2D CAD geometrii se správnými proporcemi, hladinami a viditelnými kótami. Ptej se jen když je kritický rozměr nejasný."
/>

<AiPromptCard
  title="Překreslit obrázek do upravitelného výkresu"
  prompt="Připojím obrázek výkresu (sken, fotografii nebo snímek obrazovky). Překresli ho do upravitelného CAD výkresu, kalibruj každý pohled podle čitelných kót, nakresli geometrii, kóty a texty na standardní hladiny a po dokončení uveď rozměry a předpoklady, které stále nelze potvrdit."
/>

Vestavěná úloha „Překreslit obrázek do upravitelného výkresu“ připojuje ještě úplnější požadavky, včetně konfigurace překreslení, kalibrace pixelů na CAD souřadnice, označení důkazů known / scaled / inferred / unreadable a postupu validate → draw → inspect → compare. Můžete tuto úlohu přímo vybrat a upravit ji podle obrázku.

Když požádáte o kreslení podle obrázku, proběhne specializovaný postup překreslení:

- Agent nejprve analyzuje typ výkresu, počet pohledů, čitelné kóty a jednotky a teprve poté začne kreslit.
- Pokud obrázek obsahuje zřetelný rám výkresu nebo razítko, nejprve se zeptá, zda je má také nakreslit, a teprve potom zavolá nástroje pro kreslení.
- Čitelné kóty slouží jako známá omezení; ostatní části se odvozují z kalibrace, symetrie a kreslířských zvyklostí. Po dokončení se provede pixelové porovnání s referenčním obrázkem a uvede se míra pokrytí, odchylky a nevyřešené předpoklady.
- Nerozpoznané kóty se nehádají, ale uvedou se ve výsledku.

Pro lepší výsledky používejte pokud možno ostré, kolmé snímky s dostatečným rozlišením a uveďte jednotky (například milimetry) a klíčové rozměry. Bez referenčního měřítka lze výsledek nakreslit pouze v měřítku obrázku a skutečné rozměry nelze zaručit.

### Kontrola výkresu

Zkontroluje kvalitu kreslení a dodržování hladinových norem a seřadí problémy podle závažnosti; pokud o to nepožádáte, opraví pouze jasné a bezpečné problémy.

<AiPromptCard
  title="Kontrola kvality kreslení"
  prompt="Zkontroluj otevřený výkres z hlediska kvality: nekonzistentní výšky textu, kóty které nemusí sedět s geometrií, překrývající se poznámky, entity na hladině 0, neúplné pohledy. Seřaď nálezy podle závažnosti; oprav jen jasné a bezpečné problémy, pokud nepožádám jinak."
/>

<AiPromptCard
  title="Kontrola názvů hladin"
  prompt="Zkontroluj názvy hladin, barvy a použití podle běžných CAD konvencí. Navrhni srozumitelnější pojmenování a po shrnutí navrhovaných změn případně přejmenuj/přebarvi hladiny."
/>

### Navrhované úlohy

Kliknutím na tlačítko navrhovaných úloh v záhlaví otevřete seznam běžných úloh seskupených podle extrakce informací, statistik, úprav, tvorby a kontroly; výše uvedené příklady pocházejí z těchto vestavěných úloh. Kliknutím na úlohu se do vstupního pole vloží celý prompt, který můžete před odesláním upravit. Úlohy týkající se obrázků jsou ve skupině „Tvorba“. Tyto úlohy vám pomohou rychle zjistit, co agent umí.

## Režim agenta

V levém dolním rohu vstupního pole lze přepínat mezi dvěma režimy. Režim se ukládá v aktuálním prohlížeči.

| Režim            | Vlastnosti                                                                                                                                                                                                                   |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Jednoduchý       | Výchozí. Rychlejší, upřednostňuje sebekontrolu pomocí měřicího API, volitelně kontrolu snímkem; neprovádí automatické vizuální ověření.                                                                                      |
| Vysoká inference | Vhodný pro složité úlohy. Po každém kole kreslení porovná výkres snímkem a vizuálním modelem s požadavkem nebo referenčním obrázkem; pokud neprojde, pokračuje v úpravách, nejvýše 5 kol. Vyžaduje model s podporou obrázků. |

Režim vysoké inference zobrazuje zprávy o ověření výkresu, včetně ověření prošlo, nalezené problémy, přeskočené ověření nebo chybu ověření. Je pomalejší a spotřebovává více tokenů; pro jednoduché a jasné úlohy stačí jednoduchý režim.

## Referenční obrázky a vizuální model

- Tlačítko se sponkou je dostupné pouze tehdy, když aktuální model podporuje vstup obrázků. Pokud model obrázky nepodporuje, přidané obrázky se vymažou.
- Najednou lze přidat více obrázků; před odesláním je můžete jednotlivě odebrat.
- Pokud odešlete pouze obrázek bez textu, automaticky se použije výchozí prompt, který agenta požádá o nakreslení výkresu podle obrázku.
- Obrázky a snímky výkresu zabírají kontext; složité obrázky kontext vyčerpají rychleji.

## Využití kontextu

Kruhový indikátor pod vstupním polem zobrazuje odhad využití kontextu aktuální konverzace. Kliknutím na něj zobrazíte procento využití, počet tokenů a podíl systémového promptu, definic nástrojů, obrázků a konverzace.

Tato hodnota se odhaduje lokálně podle kontextového okna modelu, nejde o tvrdý limit poskytovatele. Když se využití blíží limitu, doporučujeme kliknout na **Nový chat** a začít znovu, jinak mohou být starší zprávy zkráceny.

## Zprávy a volání nástrojů

- Agent může v každém kole zavolat jeden nebo více CAD nástrojů. Zpráva zobrazuje souhrn volání nástrojů a počet selhání; vstup a výstup volání nástrojů lze zkopírovat pro snazší řešení problémů.
- Můžete zkopírovat odpověď agenta nebo upravit vlastní dříve odeslanou zprávu a znovu ji odeslat.
- Během zpracování můžete kliknutím na tlačítko zastavení přerušit aktuální požadavek.
- **Nový chat** vymaže aktuální konverzaci a kontext, ale nevrátí již provedené úpravy výkresu. Pro vrácení použijte `Ctrl+Z`.

## Doporučení pro používání

- Jasně uvádějte jednotky, rozměry, počty a cílové hladiny; pokud rozměry chybí, uveďte, že je lze odvodit podle proporcí.
- Složité výkresy zpracovávejte po krocích: nejprve nakreslete hlavní část, poté doplňte detaily, nebo použijte režim vysoké inference.
- Obsah generovaný agentem může být nepřesný; před použitím zkontrolujte klíčové rozměry a hladiny.
- Před úpravou důležitého výkresu jej uložte nebo zálohujte.

## Časté dotazy

| Jev                                                                 | Příčina a řešení                                                                                                                                   |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Zobrazí se výzva k nastavení API klíče                              | Aktuální model nemá dostupný klíč; otevřete [nastavení modelu AI](./model-settings), vyplňte jej a uložte.                                         |
| Tlačítko se sponkou není dostupné                                   | Aktuální model nepodporuje vstup obrázků; přepněte na model s podporou obrázků.                                                                    |
| Režim vysoké inference nelze použít                                 | Aktuální model nepodporuje vstup obrázků nebo není nakonfigurován vizuální model.                                                                  |
| Zobrazí se upozornění, že výkres je v režimu čtení                  | Úpravy a kreslení vyžadují režim zápisu; dotazovací požadavky to neovlivní.                                                                        |
| Požadavek selhal                                                    | Karta chyby zobrazí příčinu. Zkontrolujte adresu API, klíč, síť a stav poskytovatele a poté požadavek odešlete znovu.                              |
| Výsledek je nepřesný                                                | Doplňte rozměry, jednotky a požadavky na hladiny, nebo použijte výkonnější model a režim vysoké inference a zkontrolujte výsledky volání nástrojů. |
| Konverzace je stále pomalejší nebo se zobrazuje nedostatek kontextu | Klikněte na **Nový chat** a začněte novou relaci.                                                                                                  |

## Data a soukromí

Požadavky agenta odesílá prohlížeč přímo poskytovateli, kterého jste nakonfigurovali v nastavení modelu. Obsah konverzace, informace o výkresu a přiložené obrázky se odesílají tomuto poskytovateli jako součást požadavku; API klíč se ukládá v místním prohlížeči a neprochází přes servery MLightCAD. Poskytovatele vybírejte s ohledem na požadavky na důvěrnost výkresu.
