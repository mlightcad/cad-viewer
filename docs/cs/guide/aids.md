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

V modelovém prostoru zapněte tlačítko **Orbit** ve stavovém řádku pro volnou 3D navigaci. ViewCube zůstává dostupný pro výběr standardních pohledů i při vypnutém Orbitu; tažení ViewCube, otočení pohledu a volné otáčení kamery tažením pravým tlačítkem na plátně však vyžadují zapnutý Orbit. Prostřední tlačítko posouvá pohled a kolečko přibližuje. Vypnutí **Orbit** vrátí pohled do roviny XY a zachová aktuální střed XY i přiblížení. V prostoru papíru orbit není dostupný.

Domovský pohled ViewCube je ve výchozím stavu pohled shora; v nabídce lze jako domovský nastavit aktuální pohled.

Kliknutím pravým tlačítkem na **Orbit** nebo sousední šipkou zvolíte úroveň detailů navigace. **Výkon** a **Vyvážené** zapnou navigační LOD a dočasně skryjí objekty menší než 6 / 3 pixely; **Kvalita** LOD vypne a zachová všechny detaily. LOD lze také přepnout v Možnosti → Zobrazení bez změny předvolby kvality. Text TrueType mesh glyph se nezjednodušuje. Skryté objekty se po skončení navigace obnoví.

Ikona USS je ve výchozím stavu viditelná a připnutá do rohu. Přepnete ji na pásu karet v části **Pohled → Souřadnice → Ikona USS**; správce USS a příkaz `UCSICON` řídí její umístění a další vlastnosti.

Připnutí do rohu udržuje všechny osy a popisky uvnitř výřezu i při orbitu. Při zobrazení v počátku USS se ikona přesune do levého dolního rohu, pokud by její část přesahovala okraj výřezu.

Demo může nastavit výchozí kvalitu navigace pomocí `VITE_NAVIGATION_QUALITY=performance|balanced|quality` (Výkon/Vyvážené zároveň ve výchozím stavu zapnou LOD). Uložené uživatelské volby mají přednost.
