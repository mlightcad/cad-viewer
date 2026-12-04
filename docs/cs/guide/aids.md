---
title: Pomocné zobrazení
---

# Pomocné zobrazení

Pomocné zobrazení vám pomůže přesněji určovat body, směry a objekty.

## Object snap (OSNAP)

Object snap automaticky přichytí kurzor k dostupným bodům, když se k nim přiblíží, a zobrazí značku přichycení.

Podporované režimy přichycení:

| Režim | Značka | Popis |
|---|---|---|
| EndPoint | obdélník | koncový bod úsečky |
| MidPoint | trojúhelník | střed úsečky |
| Center | kruh | střed kruhu/kruhového oblouku/elipsy |
| Quadrant | kosočtverec | čtyři kvadrantové body kruhu |
| Nearest | kříž | bod nejbližší ke kurzoru |
| Intersection | × | průsečík dvou úseček |

OSNAP lze rychle zapnout/vypnout na stavovém řádku, klepnutím otevřete podrobný konfigurační panel pro výběr aktivních režimů přichycení.

## Ortogonální režim (ORTHO)

Po zapnutí omezí následující úsečku pouze na vodorovný nebo svislý směr. Vhodné pro kreslení osově zarovnaných obdélníků, rovnostranných trojúhelníků atd.

- Klávesová zkratka: `F8` (pokud je podporována)
- Přepínač na stavovém řádku

## Polar tracking (POLAR)

Po zapnutí se kurzor automaticky zarovná podél nastaveného úhlového přírůstku. Výchozí úhlový přírůstek je 90°, lze vybrat 5°, 10°, 15°, 18°, 22,5°, 30°, 45° nebo 90°.

Polar a ortogonální režim se vzájemně vylučují: zapnutí ortogonálního režimu automaticky vypne polar a naopak.

## Dynamický vstup (DYN)

Zobrazí plovoucí vstupní pole poblíž kurzoru. Během provádění příkazu lze hodnoty (vzdálenost, úhel atd.) zadávat přímo do vstupního pole, aniž byste museli obsluhovat příkazový řádek.

## Náhled pryžového vlákna

Téměř všechny kresební příkazy při pohybu kurzoru zobrazují dočasné náhledové úsečce (pryžové vlákno) od „předchozího bodu" k „aktuálnímu kurzoru", což pomáhá odhadnout směr a délku.

## 3D pohled a orbit

V modelovém prostoru zapněte tlačítko **Orbit** ve stavovém řádku pro volnou 3D navigaci. ViewCube zůstává dostupný pro výběr standardních pohledů i při vypnutém Orbitu; tažení ViewCube, otočení pohledu a volné otáčení kamery však vyžadují zapnutý Orbit. Ve výchozím nastavení tažení pravým tlačítkem otáčí, prostředním posouvá a kolečko přibližuje. Vypnutí **Orbit** vrátí pohled do roviny XY a zachová aktuální střed XY i přiblížení. V prostoru papíru orbit není dostupný.

Domovský pohled ViewCube je ve výchozím stavu pohled shora; v nabídce lze jako domovský nastavit aktuální pohled.

Kliknutím pravým tlačítkem na **Orbit**, sousední šipkou nebo v Možnosti → Zobrazení zvolíte úroveň detailů navigace. **Výkon** při navigaci dočasně skryje objekty menší než 6 pixelů, **Vyvážené** objekty menší než 3 pixely a **Kvalita** (výchozí) zachová všechny detaily. Skryté objekty se po skončení navigace obnoví.

Ikona USS je ve výchozím stavu viditelná a připnutá do rohu. Přepnete ji na pásu karet v části **Pohled → Souřadnice → Ikona USS**; správce USS a příkaz `UCSICON` řídí její umístění a další vlastnosti.

Připnutí do rohu udržuje všechny osy a popisky uvnitř výřezu i při orbitu. Při zobrazení v počátku USS se ikona přesune do levého dolního rohu, pokud by její část přesahovala okraj výřezu.

Demo může nastavit výchozí kvalitu navigace pomocí `VITE_NAVIGATION_QUALITY=performance|balanced|quality`. Uložené uživatelské volby mají přednost.

## Přiřazení myši

Ve stavovém řádku editoru, na panelu jednoduchého UI nebo na kartě **Přiřazení myši** v dialogu **Možnosti** otevřete **Nastavení → Přiřazení myši**. Pro výběr a zadávání bodů, posun, potvrzení příkazu a orbit přiřaďte tlačítka myši samostatně pro 2D a režim 3D orbitu.

Výběr a jiná akce ani posun a orbit nemohou používat stejné tlačítko. Potvrzení může sdílet tlačítko s posunem nebo orbitem: kliknutí potvrdí, tažení naviguje. Potvrzení pravým tlačítkem se nadále řídí systémovou proměnnou `SHORTCUTMENU`. Stávající klávesové zkratky a dotykové ovládání se nemění; kolečko nadále přibližuje.

Uložené předvolby zůstávají v místním úložišti a mají přednost před výchozími hodnotami hostitele. **Obnovit vestavěné výchozí hodnoty** vrátí původní ovládání; pro zachování změnu uložte.
