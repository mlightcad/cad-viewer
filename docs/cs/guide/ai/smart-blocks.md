---
title: Chytré bloky
---

# Chytré bloky

Dveře, sloupy, kruhová označení os a symboly vybavení se ve výkresech často opakují, ale bývají nakreslené jako volné úsečky, oblouky a texty, nikoli jako bloky. Chytré bloky nabízejí dva způsoby, jak takovou opakující se geometrii vrátit zpět do bloků:

- **Vyhledat a převést**: vyberte jeden vzorek, najděte všechny stejné kopie ve výkresu a převeďte je společně.
- **Detekovat a převést**: nevybírejte nic, prohledejte celý výkres na skupiny opakující se geometrie a převeďte je skupinu po skupině.

Po převodu má jeden symbol jedinou definici bloku a otočené, zrcadlené nebo škálované kopie jsou reference bloku. Pozdější změny vyžadují úpravu pouze definice bloku a počítání, výběr i kopírování jsou snazší; jednořádkové texty, které se mezi kopiemi liší (čísla místností, značky), se stanou atributy bloku.

**U výkresů obnovených z PDF jsou chytré bloky obzvlášť užitečné.** PDF nemá koncept bloků, takže když se výkres z PDF obnoví jako DWG/DXF, každý původní blok přijde jako sada volných úseček, oblouků a textů: výběrem dveří vyberete jen jednu z jejich čar a kopírování, přesouvání či úpravy znamenají práci s každým objektem zvlášť, což také výrazně zvyšuje počet objektů. Použijte jedny dveře, sloup nebo symbol vybavení jako vzorek a **Vyhledat a převést** najde všechny kopie rozdělené ze stejného bloku a obnoví je; pokud nevíte, které symboly výkres obsahuje, **Detekovat a převést** prohledá celý výkres a vypíše každou skupinu opakující se geometrie. Reference bloků a atributy se vrátí a počet objektů znatelně klesne.

Chytré bloky počítají zcela v prohlížeči, nevyužívají LLM ani cloudovou rozpoznávací službu a výkres nikam neodesílají; fungují i bez nakonfigurovaného modelu AI.

## Otevření příkazů

- Na pásu karet na kartě **AI** ve skupině **Chytré bloky** klikněte na **Vyhledat a převést** nebo **Detekovat a převést**.
- Skupina **Blok** na kartě **Vložit** obsahuje stejná dvě tlačítka.
- Do příkazového řádku zadejte `bsearch` nebo `bdetect`.

Oba příkazy otevřou kartu v paletě nástrojů (**Hledání** nebo **Detekce**), kterou lze zobrazit vedle panelů, jako jsou Hladiny a Vlastnosti. Pás karet a příkazový řádek jsou dostupné pouze v režimu zápisu.

## Vyhledat a převést

Použijte, když víte, jak symbol vypadá, a chcete všechny jeho kopie nahradit blokem.

### 1. Vyberte vzorek

Vyberte **veškerou geometrii a texty** jedné kopie — u dveří rám, křídlo a číslo. Nejbezpečnější je vybrat celý symbol oknem, aby žádná část nechyběla.

- Pokud jsou objekty vybrané už před spuštěním příkazu, použije se tento výběr.
- Pokud není nic vybráno, příkazový řádek vyzve k výběru objektů.
- Objekty na uzamčených hladinách se nevybírají.
- Objekty, které nelze porovnat (kóty, obrázky, tabulky, odkazové čáry), se ignorují a příkazový řádek oznámí, kolik jich bylo přeskočeno.

### 2. Zkontrolujte výsledky

Příkaz automaticky hledá a otevře kartu **Hledání**:

| Oblast           | Popis                                                                                                            |
| ---------------- | ---------------------------------------------------------------------------------------------------------------- |
| Náhled nahoře    | Miniatura vzorku, počet vybraných objektů a počet nalezených instancí, např. „Nalezeno 47 instancí, zahrnuto 47“ |
| Možnosti hledání | Sbalitelné filtry, viz tabulka níže                                                                              |
| Seznam instancí  | Jeden řádek na kopii s číslem instance, stavem otočení/zrcadlení/měřítka a textem dané kopie                     |
| Dole             | **Převést na blok…** a **Zrušit**                                                                                |

Instance jsou seřazeny zleva doprava a poté zdola nahoru. Pokud se zobrazí „Žádné další instance nebyly nalezeny“, uvolněte možnosti hledání nebo převeďte pouze výběr.

### 3. Upravte možnosti hledání

| Možnost          | Výchozí | Popis                                                                                             |
| ---------------- | ------- | ------------------------------------------------------------------------------------------------- |
| Otočené          | Zapnuto | Kopie otočené o libovolný úhel se stále počítají jako stejný objekt                               |
| Zrcadlené        | Zapnuto | Převrácené kopie se stále počítají, například dveře otevírané na druhou stranu                    |
| V měřítku        | Vypnuto | Rovnoměrně zvětšené nebo zmenšené kopie se stále počítají                                         |
| Stejná hladina   | Zapnuto | Každý tvar v kopii musí ležet na stejné hladině jako odpovídající tvar ve vzorku                  |
| Existující bloky | Vypnuto | Jako instance se vypíší také reference shodných existujících bloků                                |
| Rozdílný text    | Zapnuto | Jednořádkový text se mezi kopiemi může lišit a stane se atributy; po vypnutí musí být text stejný |

**Rozdílný text** se zobrazí jen tehdy, když výběr obsahuje jednořádkový text.

Každá změna možností spustí hledání znovu a obnoví všechny instance do stavu „zahrnuto“.

### 4. Vyberte instance k převodu

- Zaškrtnutím nebo zrušením zaškrtnutí řádku instanci zahrnete nebo vyloučíte.
- Klepnutím na řádek přiblížíte danou instanci; šipkami nad seznamem procházíte instance.
- Klepnutím na kopii ve výkresu ji také můžete zahrnout nebo vyloučit.
- **Zahrnout vše** vybere všechny instance najednou.

Vyloučené kopie zůstanou beze změny a nepřevedou se.

### 5. Převeďte na blok

Klikněte na **Převést na blok…**:

| Oblast              | Popis                                                                                                                                                                                                                                                                                         |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cíl                 | **Nový blok** nebo **Existující blok**                                                                                                                                                                                                                                                        |
| Nový blok           | Zadejte název bloku                                                                                                                                                                                                                                                                           |
| Existující blok     | Vyberte existující blok. Bloky se stejnou geometrií jako vzorek jsou označeny „(stejná geometrie)“; otočení a měřítko se nastaví automaticky. U ostatních bloků je nutné zadat úhel otočení a měřítko                                                                                         |
| Bod vložení         | Počátek bloku, ve výchozím nastavení střed vybrané geometrie. Zadejte X/Y, klikněte na **Vybrat** a určete bod ve výkresu, nebo klikněte na **Střed** pro obnovení výchozí hodnoty. U existujícího bloku se stejnou geometrií se oblast nezobrazí, protože umístění se přizpůsobí automaticky |
| Atributy            | Zobrazí se, když se text kopií liší. U každého odlišného textu nastavte **Značku** a **Výzvu** atributu; vlevo je zobrazena ukázka daného textu                                                                                                                                               |
| Objekty k převedení | **Vybrané objekty a N nalezených instancí**, nebo **Pouze vybrané objekty**                                                                                                                                                                                                                   |

Po potvrzení se vybrané objekty a všechny zahrnuté instance nahradí referencemi nového bloku (nebo existujícího bloku). Každý atribut použije vlastní textový obsah a polohu dané kopie, takže čísla zůstanou na původních místech. Text, který je ve všech kopiích stejný, zůstane v definici bloku jako běžný text a nestane se atributem.

## Detekovat a převést

Použijte, když nevíte, které opakující se prvky výkres obsahuje, a chcete nejprve prohledat celý výkres. Detekce nevyžaduje výběr objektů.

### 1. Nastavte možnosti detekce

Otevřete kartu **Detekce**, upravte možnosti a klikněte na **Detekovat**.

| Možnost             | Výchozí | Popis                                                                                                                                   |
| ------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Otočené             | Zapnuto | Kopie otočené o libovolný úhel se stále počítají jako stejný objekt                                                                     |
| Zrcadlené           | Zapnuto | Převrácené kopie se stále počítají jako stejný objekt                                                                                   |
| Měřítko             | Vypnuto | Rovnoměrně zvětšené nebo zmenšené kopie se stále počítají jako stejný objekt                                                            |
| Stejná hladina      | Zapnuto | Každý tvar v kopii musí ležet na stejné hladině jako odpovídající tvar                                                                  |
| Odlišné texty       | Zapnuto | Jednořádkový text se mezi kopiemi může lišit a při převodu se stane atributy                                                            |
| Min. počet instancí | 2       | Skupina se zobrazí, jen když se najde alespoň tento počet kopií včetně původní. Zvýšením zůstanou jen objekty, které se opakují častěji |
| Min. úspora         | 10      | Skupina zůstane, jen když převod odebere alespoň tento počet objektů. Úspora = počet instancí × (objekty na instanci − 1)               |
| Max. počet objektů  | 64      | Nejvyšší počet objektů v jedné kopii; detekce přestane skupinu zvětšovat při dosažení této velikosti                                    |

Ikona **(i)** u každé možnosti obsahuje podrobnější vysvětlení. Když nastavíte **Min. úsporu** na 0, vypíší se všechna opakování; snížením **Max. počtu objektů** přeskočíte velká a složitá opakování.

### 2. Spusťte detekci

Po kliknutí na **Detekovat** panel zobrazí „Vyhledávání opakujících se objektů ve výkresu…“ a počet dosud nalezených skupin. Doba závisí na velikosti výkresu a u velkých výkresů může chvíli trvat. Kdykoli můžete kliknout na **Zastavit**; zastavení zahodí výsledky tohoto běhu, proto možnosti upravte a detekujte znovu.

Po dokončení detekce jsou skupiny seřazeny podle úspory, od největší.

### 3. Zkontrolujte skupiny

Každá skupina zobrazuje:

- Miniaturu a upravitelný **Název bloku** (výchozí `Block1`, `Block2`…).
- Počet instancí a objektů na instanci, např. „49 instancí × 24 objektů“.
- Hladiny, které skupina používá.
- Značku **Atributy**, pokud se jednořádkový text mezi instancemi liší a stane se atributy.

Klepnutím na řádek zvýrazníte všechny instance skupiny a přiblížíte reprezentativní instanci; klepnutím na objekt ve výkresu také vyberete jeho skupinu. **Vybrat vše** zaškrtne všechny skupiny.

### 4. Zkontrolujte jednu skupinu

Klikněte na tlačítko oka vpravo na řádku (**Zkontrolovat a převést tuto skupinu…**) a otevře se karta **Hledání**, kde skupinu prozkoumáte celým postupem hledání a převodu:

- Objekty patřící jiným skupinám jsou zpočátku vyloučené, takže převod této skupiny ostatní nepoškodí.
- Můžete měnit možnosti hledání, jednotlivé instance zahrnovat nebo vylučovat a prohlížet text každé instance.
- Kliknutím na **Zrušit** se vrátíte do seznamu detekce bez převodu.
- Kliknutím na **Převést na blok…** skupinu převedete; poté se odebere ze seznamu.

### 5. Převeďte dávkově

Potvrzené skupiny můžete převést přímo v seznamu:

1. V případě potřeby upravte název bloku v každém řádku. Název nesmí být prázdný, duplicitní v tomto běhu ani shodný s existujícím blokem. Neplatný název zobrazí v řádku chybu.
2. Zaškrtněte skupiny k převodu.
3. Klikněte na **Převést vybrané (N)**.

Každá skupina se stane vlastním novým blokem a příkazový řádek oznámí, kolik skupin bylo převedeno na kolik referencí bloků. Převáděné skupiny ze seznamu zmizí a seznam se automaticky aktualizuje, pokud další skupiny už neplatí.

## Výsledky převodu

- Každý převedený symbol se stane novou definicí bloku a jeho volná geometrie se nahradí jednou nebo více referencemi bloku.
- Jednořádkové texty, které se mezi instancemi liší, se stanou atributy bloku a zachovají hodnotu i polohu původního textu.
- Text, který je ve všech instancích stejný, zůstane v bloku jako běžný text.
- Vyhledat a převést může výsledek převést také do existující definice bloku.
- Celý převod — včetně všech skupin jednoho dávkového běhu — je jediný krok zpět; stisknutím `Ctrl+Z` jednou vše obnovíte.

## Rozdíly mezi příkazy

|                       | Vyhledat a převést                                                     | Detekovat a převést                                           |
| --------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------- |
| Výchozí bod           | Nejprve vyberte jeden vzorek                                           | Výběr objektů není potřeba                                    |
| Rozsah                | Kopie shodné se vzorkem, volitelně včetně referencí existujících bloků | Libovolná skupina opakující se geometrie v celém výkresu      |
| Porovnávání           | Přesné geometrické porovnání                                           | Automaticky najde opakující se skupiny a každou přesně ověří  |
| Vhodné pro            | Známý symbol, který chcete hromadně nahradit                           | Nevíte, co se opakuje, a chcete nejprve prohledat celý výkres |
| Výsledek              | Jeden blok                                                             | Více skupin, každá s jedním blokem                            |
| Nastavitelné podmínky | Možnosti hledání                                                       | Možnosti hledání a tři prahové hodnoty                        |
| Kontrola po skupinách | Hledání už cílí na aktuální skupinu                                    | Tlačítkem oka vstoupíte do postupu hledání a převodu          |

## Podporované objekty

Chytré bloky dokážou porovnat úsečky, oblouky, kružnice, 2D křivky, 3D křivky, elipsy, splajny, šrafování, tělesa/stopy, body, jednořádkové texty, víceřádkové texty a reference bloků.

Kóty, obrázky, tabulky, odkazové čáry a podobné objekty porovnat nelze:

- Vyhledat a převést je ve výběru ignoruje a oznámí to na příkazovém řádku.
- Detekovat a převést je nikdy nezahrne do opakující se skupiny.

Víceřádkový text se musí s ostatními kopiemi shodovat doslova a nikdy se nestane atributem. Atributem se může stát pouze jednořádkový text.

## Tipy

- **Začněte jednoduchým a často se opakujícím symbolem**; před hromadným zpracováním ověřte výsledek jedné skupiny.
- **Vybírejte nebo detekujte kompletní symboly** včetně textů a malých částí, jinak mohou být shody neúplné.
- **U výkresů importovaných z PDF vypněte „Stejná hladina“**: import obvykle přiřazuje hladiny podle barev, takže se jeden symbol rozprostře na několik hladin.
- **Když se kopie liší velikostí, zapněte „V měřítku“**; pokud žádná kopie není převrácená ani otočená, vypněte „Zrcadlené“ nebo „Otočené“ a zúžte hledání.
- **Pomocí „Rozdílný text“ zachovejte rozdíly v číslech**: čísla místností, označení os a podobné texty se stanou atributy; po vypnutí se za stejný symbol považují jen kopie s naprosto stejným textem.
- **U velkých výkresů upravte prahové hodnoty**: pokud detekce nic nenajde, snižte **Min. počet instancí** a **Min. úsporu** nebo zvyšte **Max. počet objektů**.
- Před převodem důležité výkresy uložte nebo zálohujte a po převodu zkontrolujte názvy bloků, hodnoty atributů a zahrnuté/vyloučené instance.

## Řešení problémů

| Projev                                                          | Příčina a řešení                                                                                                                                                    |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vyhledat a převést hlásí „Žádné další instance nebyly nalezeny“ | Kopie se liší nebo jsou možnosti příliš přísné. Zapněte **V měřítku**, vypněte **Stejná hladina** nebo zkontrolujte, zda se text neliší                             |
| Vybrané objekty se ignorují                                     | Výběr obsahuje nepodporované objekty, jako jsou kóty, obrázky nebo tabulky; ponechte pouze porovnatelnou geometrii                                                  |
| Text se nestal atributem                                        | Text je ve všech instancích stejný, možnost **Rozdílný text** je vypnutá nebo jde o víceřádkový text                                                                |
| Některé kopie nebyly nalezeny                                   | Geometrie se liší, kopie jsou na různých hladinách a je zapnutá **Stejná hladina**, velikosti se liší a je vypnuté **V měřítku**, nebo je počet instancí pod prahem |
| Detekce nenašla žádné opakující se skupiny                      | Snižte **Min. počet instancí** a **Min. úsporu**, zvyšte **Max. počet objektů** nebo zkontrolujte možnosti otočení/zrcadlení/měřítka/hladiny                        |
| Detekce našla příliš mnoho skupin nebo malý přínos              | Zvyšte **Min. úsporu** nebo **Min. počet instancí** a odfiltrujte skupiny s málo opakováními                                                                        |
| Výkres po převodu vypadá špatně                                 | Zkontrolujte zahrnuté instance, názvy bloků a atributy; stisknutím `Ctrl+Z` převod vraťte a zkuste to znovu                                                         |
| U názvu bloku se zobrazuje chyba                                | Název nesmí být prázdný, duplicitní, shodný s existujícím blokem ani obsahovat znaky, které AutoCAD odmítá                                                          |
| Chcete převést jen jednu kopii                                  | Vyhledat a převést: v části **Objekty k převedení** zvolte **Pouze vybrané objekty**; v obou příkazech můžete ostatní instance v seznamu vyloučit                   |
