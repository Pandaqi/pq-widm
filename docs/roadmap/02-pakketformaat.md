# M02 · Pakketformaat en parser

[← Architectuur](./01-architectuur.md) · [Roadmap](../../ROADMAP.md) · [Volgende: thema's →](./03-themas.md)

> **Status:** Te doen · **Fase:** A — Fundament · **Release:** v0.1
> **Afhankelijk van:** [M01](./01-architectuur.md) · **Kan starten:** na M01

## Doel

Het `.widm`-formaat is het hart van het systeem. Eén leesbaar tekstbestand beschrijft een hele avond: spelers, de mol, de opdrachten, de tools, de schermen en de test. De organisator opent het in de app, of bewerkt het in Notepad. De parser maakt er een gevalideerd pakket van en vertelt in gewone Nederlandse zinnen wat er ontbreekt of waarschijnlijk een typfout is.

Daarnaast is er het `.widmpakket`: een zip die naast het tekstbestand ook een thema, beelden en **eigen code** mag bevatten. Die code mag alles aanpassen: een eigen tool, een eigen scherm, een eigen stijl, een eigen geluid of een volledig eigen flow. De app waarschuwt één keer bij het laden en voert de code daarna met volledige toegang uit.

Deze milestone levert de grammar, de parser, de diagnostiek, het schema, de editor, import/export, de bestandsvorm voor pakketcode en de tests. De code-API zelf staat in [M01](./01-architectuur.md#pakketcode); M02 levert de twee-fasenload en de vertrouwensvraag.

## Ontwerpuitgangspunten

1. **Leesbaar zonder uitleg.** Een `.widm`-regel is `Sleutel => Waarde`, meer niet. Geen JSON, geen YAML-indentatie.
2. **Nederlands, tenzij het niet kan.** Sleutels zijn Nederlands (`Vraag`, `Mol`, `Pogingen`). De parser is case-insensitive en negeert spaties in sleutels.
3. **Eén bestand voor één avond.** Alles wat niet in het tekstbestand staat, is een ingebouwde standaard of een los thema.
4. **Nooit stil falen.** Elke fout heeft een regelnummer, een uitleg en een voorstel. Een onbekende tool of sleutel mag nooit de hele avond breken.
5. **Geen verleden.** Dit systeem bestaat nog niet. `docs.md` is de bronvisie, geen ouder bestandsformaat. Er zijn dus geen aliassen, migraties of verkochte pakketten om te ondersteunen. We bouwen versie 1 schoon.
6. **Pakketten mogen code uitvoeren.** Een `.widm` is data. Een `.widmpakket` mag `code/main.js` bevatten en daarmee de app volledig aanpassen. De enige grens is de vraag: *"Dit pakket laadt code. Vertrouw je het?"*

## Woordenlijst

| Term | Betekenis |
|------|-----------|
| **Pakket** | Eén `.widm`-bestand met de volledige avond |
| **Opdracht** | Een blok van de avond: intro, pot, tools en schermen |
| **Tool** | Een onderdeel zoals Timer, Test, Schermen of Code |
| **Record** | Een herhalend blok binnen een tool, bijvoorbeeld één `Vraag` of één `Scherm` |
| **Sessie** | De live toestand van één avond op één apparaat (`.widmsessie`) |
| **Thema** | Styling en assets, meestal apart (`.widmthema`), optioneel als bijlage in een `.widmpakket` |
| **Pakketcode** | Optionele JavaScript in `code/main.js` binnen een `.widmpakket` |
| **Spelleider** | De persoon die de avond runt |
| **Speler** | Een deelnemer; één van hen is de mol |

## De grammar

### Basisregels

- Het bestand is UTF-8. Een BOM en Windows-regelafbrekingen (`CRLF`) zijn toegestaan.
- Een regel met alleen witruimte wordt overgeslagen.
- **Commentaar** is een regel die begint met `//`. Er is geen inline commentaar, zodat `https://…` en `#1f5c40` veilig blijven.
- **Een blok** is een regel die begint met `#` en de vorm `# Soort => Waarde` heeft. De bekende soorten staan hieronder.
- **Een sleutel** is een regel `Sleutel => Waarde`. De waarde begint na de eerste `=>`; latere `=>`-tekens horen bij de waarde.
- **Sleutels** zijn case-insensitive en negeren spaties: `AantalSpelers`, `aantal spelers` en `AANTALSPELERS` zijn hetzelfde.
- **Lijsten** scheiden waarden met `|`. Witruimte rond de items wordt verwijderd. Een letterlijke `|` schrijf je als `\|`.
- **Meerregige tekst** schrijf je als `Sleutel => >`, gevolgd door ingesprongen regels. De gemeenschappelijke inspringing wordt verwijderd; lege regels blijven bewaard.
- **Getallen** mogen een Nederlandse komma hebben (`2,5`); intern wordt het `2.5`.
- **Duur** schrijf je als `500ms`, `90s`, `20m`, `1u30m` of `2:30` (minuten:seconden). Een kaal getal betekent **minuten**, behalve bij `MaximaleTijd`, waar het ook minuten is.
- **Ja/nee** accepteert `Ja`, `Nee`, `Waar`, `Onwaar`, `Aan`, `Uit`, `true`, `false`, `1` en `0`.
- **Kleuren** zijn hex (`#1f5c40`) of een naam (`rood`, `groen`, `blauw`, `geel`, `wit`, `zwart`, `grijs`, `oranje`, `paars`, `turquoise`). Een thema bepaalt hoe namen worden ingevuld.
- **Records** beginnen met een vaste startersleutel uit het schema van die tool: `Vraag`, `Scherm`, `Slot`, `Hint`, `Geheim`. Die lijst is de vereniging, niet een globale regel: elke tool bepaalt zelf welke starter hij gebruikt en of een gelijknamige sleutel een gewoon veld is.
- **Dubbele sleutels** in hetzelfde blok: de laatste wint, met een waarschuwing.
- **Dubbele records** met dezelfde naam: de eerste blijft, met een waarschuwing.
- **Onbekende sleutels** geven een waarschuwing en worden genegeerd. De parser probeert een "bedoelde je …?"-hint te geven.
- **Onbekende tools** geven een waarschuwing; de sessie toont een "niet beschikbaar"-kaart en de rest blijft werken.
- **Ontbrekende verplichte velden** geven een fout, maar de knop "Toch starten met standaardwaarden" blijft altijd beschikbaar.

### Blokken

| Blok | Betekenis |
|------|-----------|
| `# Pakket => naam` | Verplicht, één keer; opent de metadata |
| `# Speler => naam` | Eén speler; optioneel gevolgd door `Kleur`, `Team`, `Code` |
| `# Mol => naam` | De mol; moet een bestaande speler zijn |
| `# Opdracht => naam` | Opent een opdracht; de volgorde in het bestand is de volgorde van de avond |
| `# Tool => naam` | Opent een tool binnen de huidige opdracht |

Staat er vóór de eerste `# Opdracht` al een `# Tool`, dan hoort die bij een impliciete opdracht "Hele avond". Zo blijven korte bestanden mogelijk.

Binnen het pakketblok zijn `Versie`, `Thema`, `Spelleider`, `Beschrijving`, `AantalSpelers`, `Duur` en optioneel `Bijgewerkt` geldig. `Bijgewerkt` is een ISO-datum (`YYYY-MM-DD`) en alleen informatief; een ongeldige datum geeft een waarschuwing, geen fout.

### Toolnamen

Er is één canonieke naam per tool. Geen aliassen, geen alternatieve spellingen en geen oude namen.

| Canoniek | Betekenis |
|----------|-----------|
| `Timer` | Klok, fasen en aftellen |
| `Test` | Vragen, antwoorden en scores |
| `Schermen` | Projecties en scènes |
| `Code` | Sloten en invoervelden |
| `Portofoon` | Chat binnen de sessie |
| `Hoofdkwartier` | Camera's en audio (v1.1) |
| `Mol` | Geheimen en molopdrachten |
| `Spelleider` | Draaiboek en bediening |

Pakkettools staan niet in deze tabel: zij gebruiken de `id` die `code/main.js` registreert. Een geregistreerde tool zonder schema is geldig als `# Tool => <id>` en heeft dan geen eigen sleutels; met een schema doet hij hetzelfde als een ingebouwde tool. De parser kent pakkettools pas na de twee-fasenload uit [M01](./01-architectuur.md#pakketcode).

Een onbekende toolnaam is een waarschuwing, geen crash. De pakket-editor stelt de dichtstbijzijnde canonieke naam voor.

## Volledig voorbeeld

```text
// Proefpakket voor de demo-avond.
// Regels die met // beginnen zijn commentaar.

# Pakket => De Verdwenen Burgemeester
Versie => 1
Bijgewerkt => 2026-12-06
Thema => widm
Spelleider => Tiamo
Beschrijving => Een korte demo-avond voor vier spelers.
AantalSpelers => 4
Duur => 75m

# Speler => Tiamo
# Speler => Noor
# Speler => Bram
# Speler => Jada

# Mol => Noor

# Opdracht => Het gemeentehuis
Intro => >
  De burgemeester is verdwenen. Jullie hebben twintig minuten
  om zijn laatste code te vinden.
Pot => 500

# Tool => Timer
Naam => hoofdklok
Duur => 20m
Aftellen => Ja
Interactief => Stop
Alarm => Ja
Waarschuwing => 2m

# Tool => Code
Volgorde => hek | kluis

Slot => hek
Tekst => Voer de code van het hek in.
Code => 4711
Pogingen => 3
Hint => Tel de jaartallen op de poster bij elkaar op.

Slot => kluis
Tekst => De kluis vraagt om vier cijfers.
Code => 1932
Pogingen => 2

# Tool => Schermen
Volgorde => goed | fout
Automatisch => Nee

Scherm => goed
Kleur => #1f5c40
Boodschap => Het hek zwaait open.
TijdZichtbaar => 4s

Scherm => fout
Kleur => #8c2f1f
Boodschap => De code is niet juist. Probeer opnieuw.

# Opdracht => De Test
# Tool => Test
Naam => De test van aflevering 1
Modus => Live
Punten => 1
Winst => MeesteGoed
Troeven => Joker | AntwoordWeg

Vraag => Wie verliet als eerste de kamer?
Antwoorden => Tiamo | Noor | Bram | Jada
Correct => Noor

Vraag => Hoeveel sleutels hingen er aan het bord?
Type => Getal
Correct => 3

Vraag => Wat deed de mol tijdens de opdracht?
Antwoorden => Niets | Saboteerde de klok | Hielp mee
Uitleg => De mol draaide de klok terug.
```

Dit bestand is het compacte referentievoorbeeld (drie vragen). Het wordt in `tests/golden/demo.widm` opgenomen en bij elke wijziging aan de parser opnieuw geparseerd en geserialiseerd; het volledige demo-pakket met acht vragen staat in [M15](./15-pakketten.md).

## Schema

Elke tool levert één schema dat de waarheid is voor:

- de instellingen-UI;
- de validatie en coercie;
- de documentatie (M16 genereert de referentie);
- de serialisatie en "opslaan als pakket";
- de tests.

```ts
export type VeldType =
  | 'tekst' | 'tekstblok' | 'getal' | 'duur' | 'jaNee'
  | 'keuze' | 'lijst' | 'kleur' | 'verwijzing';

export interface Veld {
  type: VeldType;
  label: string;
  verplicht?: boolean;
  default?: unknown;
  waarden?: string[];        // bij keuze
  min?: number;
  max?: number;
  uitleg?: string;
}

export interface ToolSchema {
  sleutels: Record<string, Veld>;
  records?: Record<string, {
    starter: string;           // 'Vraag', 'Scherm', 'Slot'
    label: string;
    velden: Record<string, Veld>;
  }>;
}
```

### Coercie

| Type | Invoer | Intern |
|------|--------|--------|
| `tekst` | één regel | string |
| `tekstblok` | `>`-blok | string met regeleinden |
| `getal` | `3`, `2,5`, `-1` | number |
| `duur` | `20m`, `90s`, `1:30` | milliseconden |
| `jaNee` | `Ja`, `Nee`, … | boolean |
| `keuze` | een van de waarden | canonieke string |
| `lijst` | `A`, `B`, `C` (pipe-gescheiden) | string[] |
| `kleur` | hex of naam | genormaliseerde hex/naam |
| `verwijzing` | naam van speler/tool/scherm | id, later gevalideerd |

Een waarde die niet past, is een **fout** met regelnummer. Een lege waarde bij een optioneel veld betekent "default". Een verplicht veld zonder waarde is een fout, maar blokkeert "toch starten" niet.

## Diagnostiek

```ts
export interface Diagnose {
  ernst: 'fout' | 'waarschuwing' | 'tip';
  regel: number;              // 1-based
  code: string;               // 'ONBEKENDE_SLEUTEL'
  bericht: string;            // Nederlandse zin
  hint?: string;              // 'Bedoelde je "Pogingen"?'
  voorbeeld?: string;         // 'Pogingen => 3'
}
```

Voorbeelden van meldingen:

```text
Regel 14: onbekende sleutel "Duurr" bij Timer.
Bedoelde je "Duur"? Bijvoorbeeld: Duur => 20m

Regel 22: "Mol" verwijst naar "Noor", maar die speler staat niet in de lijst.
Voeg "# Speler => Noor" toe of verbeter de naam.

Regel 31: "Pogingen" verwacht een getal, maar kreeg een lijst.
Gebruik één getal, bijvoorbeeld: Pogingen => 3
```

De editor toont diagnoses naast de regel, met een klikbare regel en een "los dit op"-knop waar dat veilig kan. De importflow toont eerst een samenvatting: aantal spelers, opdrachten, tools en de eerste fout. Nooit een muur van fouten.

## Parserpijplijn

```text
.widm
  → lexer (regels, blokken, commentaar, inspringing)
  → parser (blokken, sleutels, records, waarden)
  → schema-resolutie (ingebouwde tools + pakkettools)
  → validatie (types, verwijzingen, grenzen)
  → Pakket + Diagnose[]

.widmpakket met code
  → zip lokaal lezen
  → vertrouwensvraag
  → code/main.js in registratiemodus (addTool, addScreen, override, css)
  → schema's van pakkettools toevoegen
  → daarna dezelfde parserpijplijn
```

Eigenschappen:

- **Twee fasen bij code.** Eerst registreert `code/main.js` zijn tools en schema's, daarna parseert en valideert de app het tekstbestand. Zo kan een pakket een eigen `# Tool => mijn-tool` gebruiken zonder dat de parser hem als onbekend afwijst.
- **Lineair.** Geen backtracking, geen reguliere expressies met catastrofale worst cases. Een bestand van 2 MB moet in minder dan 100 ms parsen.
- **Geen crash.** Elke onverwachte regel levert een diagnose, geen exception.
- **Behoud van waarden.** Onbekende sleutels worden bewaard in `extra` (voor diagnose en round-trip), maar niet gebruikt.
- **Limieten:** max. 2 MB, 2.000 regels, 500 records, 200 opdrachten. Boven de limiet: één duidelijke fout, geen halve import. Deze limieten zijn er voor snelheid en opslag, niet als beveiligingsgrens.

## Serialisatie

`serialiseer(pakket)` schrijft een canoniek bestand:

- vaste volgorde: pakket, spelers, mol, opdrachten, tools, records;
- één lege regel tussen blokken;
- `//`-commentaar wordt niet bewaard: export schrijft canoniek. De editor waarschuwt daarvoor voordat hij opslaat;
- de round-trip-eis is **instellingen-gelijk**, niet byte-gelijk:

```text
parse(serialiseer(parse(tekst))) === parse(tekst)
```

Commentaar, lege regels en de volgorde van sleutels mogen normaliseren; waarden, records en verwijzingen niet.

## Editor

De editor heeft drie standen:

1. **Vorm** — formulieren per opdracht en tool, gegenereerd uit het schema. Geschikt voor de eerste-keer-organisator.
2. **Tekst** — een monospace tekstvak met regelnummers, diagnoses en een knop "voorbeeld bijwerken".
3. **Code** — alleen bij een `.widmpakket`: bestanden onder `code/`, een editor en een voorbeeldknop. De voorbeeldknop voert code alleen uit na dezelfde vertrouwensvraag als een gewoon pakket; de keuze geldt voor die preview en wordt niet stil hergebruikt voor een andere versie.

Functies:

- Bestand openen, plakken, exporteren en "opslaan als".
- Nieuwe opdracht of tool toevoegen via een korte wizard.
- Voorbeeldmodus: de app opent een tijdelijke sessie zonder iets permanent op te slaan.
- "Deel als link": de tekst gaat base64url in de URL-fragment. Maximaal 12 KB; daarboven zegt de editor: "Te groot voor een link, deel het bestand."
- **Geen upload.** Delen is een bestand of een link waarin de tekst zelf zit; er gaat niets naar een server.
- **Geen stille conversie.** De editor toont elke normalisatie in de wijzigingslijst.

## Import en export

| Situatie | Gedrag |
|----------|--------|
| Eén `.widm` bestand | Openen, valideren, starten of bewerken |
| `.widm` + `.widmthema` in één keer | Pakket openen, thema aanbieden, nog niet automatisch activeren |
| `.widmsessie` | Sessie hervatten; pakket hoeft niet opnieuw |
| Meerdere pakketten | In "recent geïmporteerd" zetten; één actief |
| Onbekende extensie | Toch proberen als tekst; waarschuwen |
| Toekomstige versie | Waarschuwen, toch proberen, onbekende blokken bewaren |

De importflow is altijd hetzelfde: kiezen → lezen → samenvatten → diagnostiek → starten/bewerken. Sleep-en-drop, bestandskiezer en plakken komen op hetzelfde punt uit.

### Bestandsformaten

Deze tabel is de enige plek waar de extensies en hun importgedrag zijn vastgelegd. De inhoud van `.widm`, `.widmthema` en `.widmpakket` staat in dit document; de hostsessie in [M01](./01-architectuur.md) en [M04](./04-app-en-sessies.md); `.widmresult` en `.widmrol` hieronder.

| Extensie | Inhoud | Import | Export |
|----------|--------|--------|--------|
| `.widm` | Eén tekstpakket | Openen, valideren, starten of bewerken | Canoniek tekstbestand |
| `.widmthema` | Zip met tokens, optioneel `thema.css`, fonts, beelden en een licentiebestand | Preview, daarna pas activeren | Zip uit de thema-editor |
| `.widmpakket` | Zip met `pakket.widm`, optioneel `code/`, thema en assets | Pakket openen; bij code eerst de vertrouwensvraag; thema aanbieden | Zip uit de pakket-editor |
| `.widmsessie` | Host-sessie (JSON) met pakkettekst, installatie-id en codeHash | Sessie hervatten; de tekst zit erin, maar een codepakket moet op dat apparaat opnieuw geïmporteerd zijn | Ja, met alles behalve thema-assets en de code zelf |
| `.widmresult` | Resultaat van één speler voor één tool (JSON) | Op de host: samenvoegen op sessie + speler + tool; nooit de sessie overschrijven | Ja, vanuit de spelerstool |
| `.widmrol` | Persoonlijke rol van één speler (JSON) | Alleen op het spelersapparaat: eigen rol tonen | Ja, door de host gegenereerd |

## Code in een pakket

Een `.widmpakket` mag een `code/`-map bevatten. `code/main.js` is de entry. De code is een gewoon script, geen ES-module, en wordt uitgevoerd met een `app`-object:

```text
mijn-avond.widmpakket
├─ pakket.widm
├─ LEESMIJ.txt
├─ code/
│  ├─ main.js
│  └─ tools/mijn-tool.js
├─ thema/
│  ├─ thema.txt
│  ├─ thema.css
│  ├─ fonts/
│  └─ beelden/
└─ beelden/
   └─ poster.webp
```

### De vertrouwensvraag

Zodra een pakket `code/main.js` bevat, toont de app vóór uitvoering:

> **Dit pakket laadt code. Vertrouw je het?**
> Deze code kan alles doen wat de app kan: de pagina aanpassen, gegevens op dit apparaat lezen en wijzigen, en het internet op gaan. Laad alleen pakketten van makers die je vertrouwt.

Knoppen: **Laad pakket** en **Annuleer**. Zonder bevestiging wordt er niets uitgevoerd. De app onthoudt de keuze voor deze sessie; bij een nieuwe app-start of een ander pakket vraagt hij opnieuw.

Er is **geen sandbox, geen scanner en geen ondertekening**. De vraag is de grens. Dat is bewust: een pakket mag echt alles kunnen, en de gebruiker beslist.

### Wat de code kan

`code/main.js` krijgt één argument, `app`. De volledige types en levensduur staan in [M01](./01-architectuur.md#pakketcode); een praktisch voorbeeld staat in [M15](./15-pakketten.md#code-in-een-pakket). In het kort:

- `app.addTool` en `app.addScreen` registreren nieuwe onderdelen; ze verschijnen in de hub en het draaiboek.
- `app.override` vervangt de weergave/het gedrag van een ingebouwde tool; de state blijft van de core.
- `app.css` voegt eigen CSS toe; een thema mag ook `thema.css` bevatten.
- `app.load` voert een ander bestand uit dezelfde `code/`-map uit.
- `app.sessie` is tijdens de registratie `null`; `start(ctx)` krijgt de sessie. `app.opslag` en `app.ui` zijn altijd beschikbaar.
- De code heeft daarnaast gewoon `document`, `window`, `fetch`, `localStorage` en `navigator`. De app doet geen poging dat te beperken.

### Fouten in pakketcode

- Een fout in `main.js` stopt alleen dat pakket; de hub en de sessie blijven werken.
- De foutkaart toont de pakketnaam, de foutmelding en "Opnieuw proberen" en "Pakket verwijderen".
- Een pakket zonder `code/main.js` is een gewoon datapakket en vraagt niet om vertrouwen.
- Pakketcode mag netwerk gebruiken. De offlinebelofte geldt voor de core en voor pakketten die geen netwerk gebruiken; een pakket dat `fetch` doet, werkt uiteraard niet offline.

### Thema's en code

Een `.widmthema` mag `thema.css` bevatten. Dat is ruwe CSS die na de tokens wordt geladen, zonder sanitatie. Een thema bevat geen JavaScript; gedrag hoort in de pakketcode. Zo blijft een thema uitwisselbaar en kan een pakket met code alsnog alles overschrijven.

## Code en gegevens in de oefenbestanden

`.widmresult` bevat **alleen** de eigen antwoorden, tijdstippen en het resultaat van die speler. Er staan geen mol, geen andere spelers en geen volledige pakketkopie in:

```json
{
  "versie": 1,
  "soort": "resultaat",
  "pakket": "De Verdwenen Burgemeester",
  "sessie": "sessie-id",
  "speler": "Noor",
  "tool": "test",
  "resultaten": [{ "vraag": 1, "antwoord": "Noor", "goed": true }],
  "afgerond": "2026-12-06T20:15:00+01:00"
}
```

Verplicht in `.widmresult`: `versie`, `soort` (`resultaat`), `pakket`, `sessie`, `speler`, `tool`, `resultaten` en `afgerond` (ISO-tijd). Elk resultaat heeft minimaal `vraag`, `antwoord` en `goed`; tijd en score zijn optioneel. Maximum: 512 KB en 2.000 resultaten. De import weigert een bestand met `mol`, `spelers`, `rollen` of een andere spelerslijst, en weigert een pakket- of sessie-id dat niet bij de open sessie hoort. Bij import toont de host een samenvatting en vraagt bevestiging als dezelfde speler al een resultaat voor die tool heeft.

Een `.widmrol` is eveneens JSON, met precies één rol:

```json
{
  "versie": 1,
  "soort": "rol",
  "pakket": "De Verdwenen Burgemeester",
  "sessie": "sessie-id",
  "speler": "Noor",
  "rol": "mol",
  "code": "MOL-4F7K"
}
```

Verplicht: `versie`, `soort` (`rol`), `pakket`, `sessie`, `speler`, `rol` en `code`; `rol` is `mol` of `kandidaat`. Maximum: 4 KB. De import weigert een `rollen`- of `spelers`-array, een tweede speler en een onbekende rolwaarde. Het bestand wordt alleen op het spelersapparaat getoond en nooit in de hostsessie geïmporteerd; de host bewaart de mapping.

## Versiebeleid

- De huidige grammar is **versie 1**.
- Er is geen oudere versie van dit systeem en dus geen importcompatibiliteit om te onderhouden. `docs.md` is visie, geen bestandsformaat.
- Tot v1.0 mag de grammar wijzigen; elke wijziging update `tests/golden/` en de documentatie.
- Na v1.0 komen alleen nieuwe optionele sleutels; een betekeniswijziging krijgt een nieuwe sleutel.
- Een bestand met een hogere versie geeft een waarschuwing en wordt zo ver mogelijk gelezen.

## Vertrouwen en grenzen

- **`.widm` is tekst.** De ingebouwde tools renderen waarden als tekst en gebruiken geen HTML uit het tekstbestand. Dat houdt typfouten voorspelbaar.
- **`.widmpakket` mag code.** De code wordt niet gescand, niet gesandbox en niet ondertekend. De vertrouwensvraag is de enige grens.
- **Geen wachtwoorden of geheimen in een pakket.** Een code in een spel is een spelcode, geen beveiligingsmiddel. Pakketcode kan alles zien wat de app ziet.
- **Bestandslimieten** zijn er voor de snelheid en de opslag van de browser, niet om een aanvaller tegen te houden.
- **Geen server.** Alles gebeurt lokaal; een pakket dat zelf `fetch` doet, is verantwoordelijk voor zijn eigen netwerkgedrag.

## Tests

| Test | Bewijst |
|------|---------|
| Golden files | De grammar verandert niet ongemerkt |
| Round-trip | Parse → serialiseer → parse is gelijk |
| Foutencorpus | Elke fout geeft een regelnummer en een Nederlandse zin |
| Fuzz | 10.000 willekeurige regels crashen nooit |
| Prestatietest | 2 MB / 2.000 regels parsen in < 100 ms |
| Schema-dekking | Elke tool heeft een schema en een voorbeeld dat door de linter komt |
| Code-pakket | Een pakket met `code/main.js` vraagt om vertrouwen, voert na bevestiging uit en stopt netjes bij een fout |

## Acceptatiecriteria

- [ ] De grammar staat in `docs/formaten/widm.md`, met alle blokken, sleutels en voorbeelden.
- [ ] Het volledige voorbeeld hierboven parseert zonder fouten en serialiseert round-trip-gelijk.
- [ ] Een onbekende tool of sleutel levert een waarschuwing, geen crash.
- [ ] De editor kan een pakket openen, bewerken, valideren en exporteren.
- [ ] Een import toont een samenvatting en de eerste fout met regelnummer.
- [ ] De bestandsformaten uit de tabel importeren en exporteren; een `.widmresult` overschrijft nooit de sessie en een `.widmrol` bevat één rol.
- [ ] Een `.widmpakket` met `code/main.js` toont de vertrouwensvraag; annuleren voert niets uit; laden voert de code uit.
- [ ] Pakketcode kan een eigen tool registreren en een ingebouwde tool overschrijven.
- [ ] Een kapot codepakket toont een foutkaart en laat de hub werken.
- [ ] Een share-link van 12 KB werkt; daarboven verschijnt de bestandsfallback.
- [ ] De parser is linear en heeft de limieten uit deze milestone.
- [ ] De schema's genereren de toolreferentie en de instellingen-UI zonder tweede bron.
- [ ] `bun run lint:pakketten` keurt alle meegeleverde pakketten en voorbeelden.

## Risico's

| Risico | Gevolg | Maatregel |
|--------|--------|-----------|
| Grammar wordt te machtig | Gebruikers begrijpen het niet meer | Vijf blokken, één pijlvorm, geen nesting; het punt blijft "simpel" |
| `#` is verwarrend met commentaar | Verkeerd geparseerde bestanden | `//` is commentaar; `#` is altijd een blok; editor legt het uit |
| Stille normalisatie | Gebruiker verliest commentaar of volgorde | Wijzigingslijst tonen; tekststand is de baas |
| Schema's lopen uiteen | UI, docs en parser zeggen iets anders | Eén schema per tool, gegenereerde docs en tests |
| Pakketcode doet iets onverwachts | Gebruiker schrikt of raakt data kwijt | Duidelijke vertrouwensvraag, foutkaart, makkelijk verwijderen |
| Grote bestanden | Browser hangt | Ruime limieten en een lineaire parser |
| Code-pakket is niet offline | Verwachtingen kloppen niet | De core is offline; een pakket dat netwerk gebruikt, zegt dat in zijn leesmij |

## Open beslissingen

| Vraag | Default |
|-------|---------|
| Commentaar bewaren bij export? | Nee; canoniek exporteren, editor waarschuwt |
| Bare getal bij duur | Minuten |
| Scheidingsteken voor lijsten | pipe-teken, met backslash-escape |
| Maximale bestandsgrootte | 2 MB |
| Share-linklimiet | 12 KB |
| Code-entry | `code/main.js`, gewoon script |
| Meerdere pakketten tegelijk open? | Nee; één actieve sessie per tab |

## Relaties

- [M01 — Architectuur](./01-architectuur.md): de package-runtime en het toolcontract.
- [M06 — Test](./06-test.md) en volgende tools vullen hun schema's in.
- [M03 — Thema's](./03-themas.md): het `.widmthema`-formaat deelt de parser.
- [M15 — Pakketten](./15-pakketten.md): de editor, de galerij en het codevoorbeeld.
- [M16 — Documentatie](./16-documentatie.md): genereert de toolreferentie en de codehandleiding.
- [M17 — Kwaliteit](./17-kwaliteit.md): fuzz-, round-trip- en codepakket-tests.
