---
title: Nastavení modelu AI
---

# Nastavení modelu AI

Funkce AI v MLightCAD sdílejí jednu konfiguraci modelu: CAD agent ji používá k porozumění vašim požadavkům, ke generování a kontrole výkresů; rozpoznávání textu v PDF (`pdftext`) ji použije, když místní slovní zásoba glyfů nedokáže text rozpoznat. Před použitím těchto funkcí je třeba přidat alespoň jednoho poskytovatele modelů a zadat platný API klíč.

Konfigurace se ukládá do místního úložiště aktuálního prohlížeče, nezapisuje se do výkresu ani se neodesílá na servery MLightCAD. API klíč se ukládá šifrovaně; po změně prohlížeče nebo vymazání dat prohlížeče je třeba konfiguraci provést znovu.

## Otevření nastavení modelu

- Na pásu karet na kartě **AI** ve skupině **Model AI** klikněte na **Nastavení modelu**.
- Do příkazového řádku zadejte `llmsettings`.
- V panelu [CAD agent](./agent) klikněte v pravém horním rohu na tlačítko s ozubeným kolem.

## Používaný model

Rozbalovací seznam **Používaný model** v horní části dialogu uvádí všechny nakonfigurované modely:

- Chat **CAD agenta** používá tento model.
- **Rozpoznávání textu v PDF (OCR)** jej použije, když aktuální model podporuje vstup obrázků; jinak použije první vámi nakonfigurovaný model s podporou obrázků. Pokud žádný model s podporou obrázků není, OCR nelze použít a dialog na to upozorní.

Přepnutí modelu se uloží okamžitě, není třeba znovu klikat na **Uložit**.

## Poskytovatelé

Část **Poskytovatelé** vlevo má dvě karty. Před přidáním poskytovatele nejprve zjistěte jeho adresu API, protokol a ID modelů; tyto informace poskytuje poskytovatel.

### Poskytovatelé třetích stran

Jsou vestavěni obvyklí poskytovatelé modelů, stačí zadat API klíč:

| Poskytovatel           | Popis                                                         |
| ---------------------- | ------------------------------------------------------------- |
| DeepSeek               | Oficiální rozhraní DeepSeek                                   |
| DeepSeek VL (vizuální) | Vizuální rozhraní kompatibilní s OpenAI, výchozně SiliconFlow |
| OpenAI                 | Oficiální rozhraní OpenAI                                     |
| Anthropic              | Oficiální rozhraní Anthropic                                  |

Postup:

1. V **Poskytovatelé** vyberte poskytovatele.
2. Do **API klíč** zadejte klíč. Klíč se ukládá pouze v místním prohlížeči.
3. V **Vlastní nastavení** můžete upravit **Základní URL**; pokud pole necháte prázdné, použije se výchozí adresa daného poskytovatele.
4. Vpravo v **Katalog modelů** zkontrolujte modely, nebo kliknutím na **Načíst dostupné modely** načtěte seznam modelů z rozhraní.
5. Klikněte na **Uložit**.

Při vlastním nasazení DeepSeek VL změňte **Základní URL** na adresu místní služby, například `http://127.0.0.1:8000/v1`.

### Vlastní API modelu

Slouží k připojení relay, vlastně nasazených služeb nebo jiných rozhraní kompatibilních s OpenAI / Anthropic:

1. Přepněte na kartu **Vlastní API modelu**.
2. V **Vlastní poskytovatel** vyberte existujícího vlastního poskytovatele, nebo klikněte na **+ Nové vlastní API**.
3. Vyplňte informace o poskytovateli:
   - **ID poskytovatele**: identifikátor začínající malým písmenem, který může obsahovat pouze malá písmena, číslice a pomlčky. Slouží k jednoznačné identifikaci poskytovatele v požadavcích a po vytvoření jej nelze změnit.
   - **Zobrazovaný název**: název zobrazený v dialogu.
   - **Základní URL**: adresa rozhraní. Většina bran vyžaduje `/v1`, například `https://ai-api.example.com/v1`; pokud zadáte pouze hostitele, doplní se automaticky.
   - **Protokol API**: vyberte podle protokolu, který rozhraní skutečně podporuje, viz tabulka níže.
   - **API klíč**: klíč potřebný pro přístup k tomuto rozhraní.
4. Vpravo v **Katalog modelů** přidejte modely a poté klikněte na **Vytvořit poskytovatele** nebo **Uložit**.

| Protokol API            | Kdy je vhodný                                            |
| ----------------------- | -------------------------------------------------------- |
| OpenAI Chat Completions | Většina služeb kompatibilních s OpenAI, výchozí volba    |
| OpenAI Responses        | OpenAI nebo kompatibilní brána poskytující Responses API |
| Anthropic Messages      | Anthropic a jeho kompatibilní rozhraní                   |

Uloženého vlastního poskytovatele můžete smazat kliknutím na **Smazat poskytovatele** v levém dolním rohu. Smazáním se odstraní i jeho API klíč a katalog modelů, poskytovatele bude třeba vytvořit znovu.

## Katalog modelů

**Katalog modelů** vpravo určuje, které modely může aktuální poskytovatel používat:

- Zaškrtávací pole **Obrázky** označuje, že model podporuje vstup obrázků. Pro kreslení z obrázků, použití režimu vysoké inference nebo rozpoznávání textu v PDF musí být k dispozici alespoň jeden model s podporou obrázků.
- Kliknutím na **Přidat model** můžete ručně zadat **ID modelu** a nastavit, zda model podporuje obrázky.
- Kliknutím na tlačítko smazání vpravo od modelu model odeberete. Každý poskytovatel musí mít alespoň jeden model, aby bylo možné uložit.
- Kliknutím na **Načíst dostupné modely** načtete seznam modelů z rozhraní; můžete hledat, vybrat vše a poté kliknout na **Použít**. Pokud načtení selže, můžete modely přidat ručně.
- Pokud byl katalog modelů vestavěného poskytovatele upraven, můžete kliknutím na **Obnovit výchozí** obnovit vestavěný seznam.

ID modelu musí přesně odpovídat názvu v dokumentaci poskytovatele, jinak požadavek selže.

## Uložení a použití

- Změny poskytovatelů, API klíčů a katalogu modelů se projeví po kliknutí na **Uložit** (při vytváření vlastního poskytovatele na **Vytvořit poskytovatele**).
- Pokud kliknete na **Zavřít** s neuloženými změnami, budete nejprve dotázáni, zda je chcete zahodit.
- Po uložení použijí agent a rozpoznávání textu v PDF novou konfiguraci při dalším požadavku.

## Časté dotazy

| Jev                                                                                | Příčina a řešení                                                                                                          |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Zprávy nelze odeslat, zobrazí se výzva k nastavení API klíče                       | Aktuální poskytovatel nemá vyplněný API klíč; vyplňte jej a klikněte na **Uložit**.                                       |
| Načtení dostupných modelů selhalo: nelze se připojit                               | Problém se sítí nebo rozhraní nepovoluje přístup z prohlížeče (CORS). Zkontrolujte adresu, nebo přidejte ID modelů ručně. |
| Načtení dostupných modelů selhalo: HTTP 401 / 403                                  | API klíč nebo adresa jsou nesprávné; zkontrolujte je a zkuste to znovu.                                                   |
| Zobrazí se upozornění, že není k dispozici model s podporou obrázků                | Přidejte a povolte model s podporou obrázků (zaškrtněte **Obrázky**), jinak OCR a režim vysoké inference nejsou dostupné. |
| Zobrazí se upozornění, že ID poskytovatele se již používá nebo má nesprávný formát | Zvolte jiné ID začínající malým písmenem, které obsahuje pouze malá písmena, číslice a pomlčky.                           |
| Po uložení stále nelze použít režim vysoké inference                               | Aktuálně používaný model nepodporuje vstup obrázků; přepněte na model s podporou obrázků.                                 |

::: tip
Požadavky na model odesílá prohlížeč přímo na rozhraní, které jste nakonfigurovali, a neprocházejí přes servery MLightCAD. Pokud používáte relay nebo vlastně nasazenou službu, ověřte, že rozhraní povoluje přístup z prohlížeče (CORS), a sami zvažte riziko odeslání dat výkresu tomuto poskytovateli.
:::
