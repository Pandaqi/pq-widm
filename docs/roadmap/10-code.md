# M10 · Code

[← Timer](./09-timer.md) · [Roadmap](./index.md) · [Volgende: portofoon →](./11-portofoon.md)

> **Status:** Klaar · **Fase:** C — Tools · **Release:** v1.0
> **Afhankelijk van:** [M02](./02-pakketformaat.md), [M04](./04-app-en-sessies.md), [M07](./07-schermen.md) · **Kan starten:** na M07

## Doel

Spelers voeren een code of antwoord in en krijgen direct feedback. Dat lijkt simpel, maar het is de ruggengraat van escape rooms, speurtochten en "kamer"-opdrachten. `website-old/` is inspiratie voor de invoer; deze tool wordt een volwaardig, configureerbaar onderdeel met meerdere sloten, hints, pogingen, reeksen en een nette mobiele bediening. Er is geen compatibiliteitslaag nodig.

## Wat de tool doet

- Een kop, instructie en knoptekst per slot.
- Eén of meerdere invoervelden, elk met een eigen juist antwoord.
- Een optie om de lengte van het antwoord te tonen.
- Een maximaal aantal pogingen en een hint na een fout.
- Een ontsluitingsbericht en een reeks sloten.
- Normalisatie: trimmen, lowercase, spaties negeren of behouden.
- Een waarschuwing bij het verlaten van de pagina als er een poging loopt.
- Een optionele eigen weergave via pakketcode (`app.override('code', …)`), als een maker verder wil dan de standaardvelden.

## Configuratie

```text
### Code
Naam => De kluis
Volgorde => hek | kluis
Mastercode => 0000
Geluid => Ja
```

| Sleutel | Type | Default | Betekenis |
|---------|------|---------|-----------|
| `Naam` | tekst | `Code` | Naam van de tool in het draaiboek |
| `Volgorde` | lijst | alle slots in bestandsvolgorde | Volgorde van de sloten |
| `Mastercode` | tekst | leeg | Noodcode voor de spelleider; opent elk slot |
| `Geluid` | ja/nee | `Ja` | Feedbackgeluid |
| `Thema` | tekst | pakketthema | Aanbeveling voor de hele app; geen lokaal thema |
| `Afsluiten` | keuze `Automatisch`, `Handmatig` | `Automatisch` | Na het laatste slot verder of wachten |

### Slotrecords

Elke `#### Slot: naam` opent een record.

| Sleutel | Type | Default | Betekenis |
|---------|------|---------|-----------|
| `Slot` | tekst | verplicht | Naam/id van het slot |
| `Kop` | tekst | `Code` | Grote titel boven de invoer |
| `Tekst` | tekstblok | leeg | Uitleg boven de invoer |
| `Type` | keuze `Tekst`, `Getal` | `Tekst` | Invoertype en toetsenbord |
| `Code` | tekst of lijst | verplicht | Het juiste antwoord; lijst bij meerdere velden |
| `Velden` | getal | 1 | Aantal invoervelden |
| `Labels` | lijst | leeg | Label per veld |
| `Placeholders` | lijst | leeg | Placeholder per veld |
| `Opmerkingen` | lijst | leeg | Kleine hint per veld |
| `Samenvoegen` | ja/nee | `Nee` | Eén invoerveld voor alle delen |
| `Scheidingsteken` | tekst | leeg | Tussen de delen bij `Samenvoegen` |
| `Pogingen` | getal | `0` | 0 = onbeperkt |
| `Hint` | tekst | leeg | Hint na een fout antwoord |
| `HintNa` | getal | `1` | Toon de hint vanaf deze poging |
| `ToonLengte` | ja/nee | `Nee` | Toon "Verwacht N tekens" |
| `FeedbackGoed` | tekst | `Goed!` | Bericht bij succes |
| `FeedbackFout` | tekst | `Niet juist. Probeer opnieuw.` | Bericht bij fout |
| `Vrijgave` | tekst | `Gefeliciteerd!` | Scherm na succes |
| `Volgende` | tekst | leeg | Naam van het volgende slot |
| `Geluid` | keuze | algemeen | `goed`, `fout`, `alarm`, `geen` |
| `StopTimer` | tekst | leeg | Naam van de timer die stopt bij succes |
| `Scherm` | tekst | leeg | Scène die de projector toont zolang dit slot actief is |
| `Knop` | tekst | `Verstuur` | Tekst op de knop |
| `Einde` | tekst | `Gefaald. Je pogingen zijn op.` | Bericht na de laatste poging |
| `Leestekens` | ja/nee | `Nee` | Leestekens in het midden van een antwoord negeren |
| `Spaties` | keuze `Negeren`, `Behouden` | `Negeren` | `Negeren`: alle spaties weg; `Behouden`: alleen trimmen |

Validatie: `Code` is verplicht; bij `Velden > 1` moet `Code` evenveel delen hebben; `Samenvoegen => Ja` met `Velden > 1` is alleen geldig als de delen samen één code vormen. Een ongeldige combinatie geeft een fout met regelnummer.

### Eén canonieke vorm

Er is geen oude vorm en geen alias. Elk slot begint met `#### Slot: naam`; de toolnaam komt uit `### Code`. Een voorbeeld:

```text
# Opdrachten
## De deur van het gemeentehuis
### Code
Naam => De kluis

#### Slot: hoofd
Kop => De deur van het gemeentehuis
Tekst => Voer de code in die je op het bord vond.
Type => Getal
Code => 4711
Pogingen => 3
Placeholders => Voer de code in.
Vrijgave => Het hek zwaait open.
```

De editor kan een leeg `Slot` automatisch aanvullen, maar dat is een gemakkelijke invoerhulp, geen compatibility-laag. De export schrijft altijd de canonieke vorm.

## Meerdere velden

Eén invoer per code is de eenvoudigste vorm:

```text
Slot => hek
Kop => Het hek
Tekst => Voer de code van het hek in.
Code => 4711
Pogingen => 3
```

Meerdere velden:

```text
Slot => kluis
Velden => 3
Labels => Jaartal | Naam | Stad
Code => 1932 | Noor | Amsterdam
Pogingen => 2
```

Eén veld voor alle delen:

```text
Slot => telefoon
Samenvoegen => Ja
Scheidingsteken => -
Code => 06 | 1234 | 5678
```

Dan is de verwachte invoer `06-1234-5678`, maar spaties en hoofdletters maken niet uit.

## Normalisatie

Dezelfde functie als bij de test (M06), met een eigen testtabel:

- alle spaties negeren, tenzij `Spaties => Behouden`; dan alleen trimmen en spaties binnenin laten staan;
- hoofdletters negeren;
- diakritische tekens negeren;
- leestekens aan het begin/eind negeren; in het midden alleen als `Leestekens => Ja`;
- bij `Type => Getal`: komma/punt als decimaalteken, duizendtallen negeren;
- `Samenvoegen`: de delen worden met `Scheidingsteken` verbonden; de speler mag zonder of met een half scheidingsteken typen.

Waarom zo ruim? Omdat een speler die " 4711 " typt niet gestraft moet worden voor een spatie. Dat is goed gedrag.

## Pogingen en feedback

- `Pogingen => 0` betekent onbeperkt.
- Na een fout: velden leegmaken, focus naar het eerste veld, feedback tonen, poging tellen.
- `HintNa` toont de hint vanaf poging N; daarvoor blijft hij verborgen.
- Bij de laatste poging waarschuwt de UI: "Dit is je laatste poging."
- Bij overschrijding: `Einde => …` (standaard "Gefaald. Je pogingen zijn op.") en een knop **Reset slot** voor de spelleider.
- De spelleider kan altijd "Ontgrendel" kiezen; dat komt in het logboek.
- Een goed antwoord na een fout reset de pogingenteller niet; het slot is gewoon open.

## Reeksen

- `Volgorde => hek | kluis | deur` speelt de sloten achter elkaar.
- Na succes gaat de tool naar `Volgende` of het volgende item in de volgorde. Met `Afsluiten => Automatisch` doet de host dat zelf na een korte pauze. Met `Handmatig` kies je **Volgende slot** of **Afronden**. De speler kan ook **Verder** kiezen.
- De voortgang is zichtbaar: "Slot 2 van 3".
- `Mastercode` opent elk slot en logt "spelleider heeft ontgrendeld".
- Een reeks kan per slot een andere achtergrond/scène tonen via `Scherm => …`.
- Bij een leeg `Volgorde` geldt de bestandsvolgorde.

## Codes en eerlijkheid

Een code in een statisch bestand is nooit echt geheim. Dat is prima voor een escape room: het gaat om het plezier, niet om cryptografie. De code staat leesbaar in het pakket en de mastercode ook. Wie per se wil spieken, kan dat; de avond vertrouwt op een sociale afspraak. De spelleider kan altijd een mastercode gebruiken om een vastgelopen slot te openen.

## Koppeling met andere tools

- **Schermen (M07):** `Scherm => …` toont de gekoppelde scène op de projector; de speler typt op de telefoon.
- **Timer (M09):** `StopTimer` stopt de klok bij succes; een slot kan ook een timer starten.
- **Executie (M08):** een code kan een scène of een reeks starten.
- **Draaiboek (M14):** "Ontgrendel" en "Reset" zijn commando's.

## UI en toegankelijkheid

- Grote invoervelden, `inputmode` `numeric` bij `Type => Getal`, `autocomplete="off"`, `spellcheck="false"`.
- Enter dient in; Tab gaat naar het volgende veld; autofocus op het eerste veld.
- Plakken is toegestaan; een geplakte code met spaties wordt genormaliseerd.
- Foutmeldingen via een live region; focus blijft bij de invoer.
- Geen kleur als enige signaal: icoon + tekst.
- De knop is minimaal 48 px; op mobiel onderaan binnen duimbereik.
- Een `ToonLengte`-hint is optioneel; sommige organisatoren vinden dat te veel weggeven.
- De pagina waarschuwt bij verlaten als er een poging loopt, maar niet als de sessie al is afgerond.

## Randgevallen

| Situatie | Gedrag |
|----------|--------|
| Lege code | Validatiefout; het slot kan niet open |
| Code met spaties | Volgt `Spaties`; standaard genegeerd |
| Code met hoofdletters | Genegeerd |
| Meerdere velden, één leeg | Fout; focus naar het lege veld |
| `Pogingen => 1` en fout | Direct "Gefaald"; reset alleen door spelleider |
| Mastercode | Opent altijd; logregel |
| Timer ontbreekt | Waarschuwing, slot werkt zonder |
| Volgende slot bestaat niet | Fout bij validatie; laatste scherm blijft |
| Speler herlaadt | Laatste pogingstatus blijft; invoer wist uit veiligheid |

## Acceptatiecriteria

- [x] Een slot met één veld werkt: code, pogingen, hint en vrijgave.
- [x] Meerdere velden en `Samenvoegen`/`Scheidingsteken` werken zoals gespecificeerd.
- [x] Meerdere sloten in een reeks werken met voortgang en een mastercode.
- [x] Pogingen, hints, feedback en reset werken zoals gespecificeerd.
- [x] Normalisatie is getest met spaties, hoofdletters, accenten en getallen.
- [x] De tool is volledig met toetsenbord en op 320 px te bedienen.
- [x] Een fout antwoord geeft een live-region-melding en verliest de focus niet.
- [x] De spelleider kan altijd ontgrendelen en resetten; dat staat in het log.
- [x] Een slot met `Scherm => …` toont die scène op de projector; zonder match blijft de codeweergave.
- [x] Een pakket kan de losse codepagina met `app.override('code', …)` vervangen.
- [x] `docs/tools/code.md` bevat alle sleutels en voorbeelden.

## Bewijs

De code is gebouwd en getest met:

- `bun test tests`: 410 tests groen, waaronder de codekern, de sessie, de scènematch, de pakketoverride, de docs en de timerkoppeling.
- `bun run typecheck` en `bunx svelte-check`: geen fouten.
- `bunx playwright test e2e/m10-code.spec.ts`: twee volledige flows groen, inclusief 320 px, twee foute pogingen en de laatste-pogingwaarschuwing.
- `bunx playwright test e2e/code-override.spec.ts`: een pakketoverride vervangt de losse codepagina en leest de slotrecords.
- `bunx playwright test`: 36 tests groen in één run, inclusief M07, M10 en de override.
- `bun run build:site`, `bun run build:site:minimaal` en `bun run build:tools`: de site, de minimale site en de offline codepagina bouwen.
- `bun run docs:build`: de documentatie bouwt.

## Grenzen

- De scène is een achtergrond op de projector. De telefoon van de speler houdt de code-invoer.
- Een eigen pakketweergave vervangt de losse codepagina, niet het spelleiderpaneel.
- De mastercode is een afspraak, geen geheim. Wie het pakket opent, ziet de code.
- Geluid speelt pas na de eerste tik in de app, zoals bij de andere tools.

## Risico's

| Risico | Gevolg | Maatregel |
|--------|--------|-----------|
| Codes staan leesbaar in het bestand | Spelers kunnen spieken | Eerlijke uitleg; sociale afspraak; mastercode voor de spelleider |
| Te ruime normalisatie | Verkeerde code wordt goedgekeurd | Testtabel en duidelijke regels |
| Te strikte normalisatie | Speler met spatie faalt | Trim/lowercase/space-negeren als default |
| Pogingen raken op door een bug | Avond stuk | Spelleider-reset en mastercode |
| Meerdere velden verwarren | Verkeerd veld focus | Labels, placeholders, duidelijke volgorde |

## Open beslissingen

| Vraag | Default |
|-------|---------|
| `Pogingen` | 0 = onbeperkt |
| `ToonLengte` | Nee |
| `Samenvoegen` | Nee |
| `Spaties` | `Negeren` |
| Code in het pakket | Leesbaar; geen geheim |
| Mastercode | Leeg (uit) |

## Relaties

- [M02 — Pakketformaat](./02-pakketformaat.md): `Slot`-records en de canonieke grammar.
- [M07 — Schermen](./07-schermen.md): codes op de projector.
- [M09 — Timer](./09-timer.md): timer stoppen bij succes.
- [M15 — Pakketten](./15-pakketten.md): escape-roomvoorbeeld en eigen pakketten.
