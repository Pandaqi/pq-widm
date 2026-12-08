# M14 · Spelleider en draaiboek

[← Mol en rollen](./13-mol-rollen.md) · [Roadmap](./index.md) · [Volgende: pakketten →](./15-pakketten.md)

> **Status:** Klaar (basis) · **Fase:** C — Tools · **Release:** v1.0
> **Afhankelijk van:** [M04](./04-app-en-sessies.md), [M07](./07-schermen.md), [M09](./09-timer.md) · **Kan starten:** na M09

## Doel

Eén scherm van waaruit de spelleider de hele avond draait: het draaiboek, de pot, de stand, geluiden en een noodknop. Geen zoeken tussen tabs, geen vergeten timer, geen paniek als er iets misgaat.

Deze tool is de "home base" uit `docs.md`: de presentator opent hem, ziet wat er nu komt, start de juiste tool en houdt de voortgang bij. De rest van het systeem blijft bereikbaar, maar dit is de plek waar de avond leeft.

## Het draaiboek

Het draaiboek komt uit de `# Opdracht`-blokken in het pakket. Elke opdracht heeft:

- een naam, intro en verwachte duur;
- de tools die erbij horen (timer, code, schermen, test, …);
- de pot die te verdienen is;
- notities voor de presentator;
- een status: `Te doen`, `Bezig`, `Klaar`, `Overgeslagen`;
- een werkelijke start- en eindtijd.

### Weergave

```text
18:30  Opening                    ✓ klaar     5 min
18:35  Het gemeentehuis            ▶ bezig     12 / 20 min
19:00  De test                     · te doen   10 min
19:15  De executie                 · te doen   10 min
```

- De huidige opdracht is groot en duidelijk; de rest is een rustige lijst.
- "Volgende" markeert de huidige als klaar en opent de volgende.
- "Start" opent de eerste tool van de opdracht; "Stop" sluit hem af.
- Een opdracht kan worden overgeslagen met een reden; dat komt in het log.
- De geschatte tijd is een richtlijn, geen aftelklok; de werkelijke tijd loopt mee.

### Notities

- Per opdracht een notitieveld, alleen zichtbaar voor de spelleider.
- Notities worden opgeslagen in de sessie en geëxporteerd met het draaiboek.
- Geen notities op de projector.

## Configuratie

```text
### Spelleider
Thema => widm
PotDoel => 5000
PotStap => 100
Geluid => Ja
Noodknop => Bevestigen
```

| Sleutel | Type | Default | Betekenis |
|---------|------|---------|-----------|
| `Thema` | tekst | thema van het pakket | Aanbeveling voor de hele app; geen apart thema voor dit scherm |
| `PotDoel` | getal | `5000` | Doelbedrag van de pot, in euro's |
| `PotStap` | keuze `50`, `100`, `250` | `100` | Stap van de +- en −-knoppen |
| `Geluid` | ja/nee | `Ja` | Geluidseffecten van het geluidsbord |
| `Noodknop` | keuze `Direct`, `Bevestigen` | `Bevestigen` | Of de noodknop eerst om bevestiging vraagt |
| `Penningmeester` | tekst | leeg | Naam van de persoon die de kas beheert |
| `Kas` | keuze `Groep`, `Team`, `Speler` | `Groep` | Wie het geld bezit |
| `Koffers` | ja/nee | `Nee` | Geldkoffers aan |
| `Veiling` | ja/nee | `Nee` | Veiling aan |
| `Dilemmas` | ja/nee | `Nee` | Dilemma's aan |
| `Materiaal` | lijst | leeg | Materiaal voor deze opdracht |
| `Crew` | lijst | leeg | Wie helpt |
| `Groepen` | getal | `1` | Aantal parallelle groepen |

Deze waarden komen uit het pakket en zijn in de spelleider aan te passen; de sessie onthoudt de keuze. `PotDoel` en `PotStap` zijn geen financiële administratie: het zijn de knoppen en het doel van de avond.

## De pot

De pot is het geld dat de groep verdient. Hij is visueel en eenvoudig:

- Groot bedrag: `€ 1.250 / € 5.000`.
- Een voortgangsbalk.
- Knoppen: `+` en `−` met instelbare stappen (€50, €100, €250).
- "Corrigeer" met een verplichte reden.
- Historie: elke mutatie met tijd, reden en nieuwe stand.
- Een "Toon op scherm"-knop die een pot-scène op de projector opent.
- Een geluid bij een nieuwe stand (optioneel).

Regels:

- De pot kan niet onder nul.
- De pot kan niet boven het doel, tenzij "over de top" is toegestaan.
- Een opdracht kan een `Pot => 500` hebben; dat is het maximum dat die opdracht kan opleveren, niet een automatische toevoeging.
- De spelleider voegt het werkelijke bedrag toe na de opdracht.
- Elke mutatie is undo-baar zolang de sessie loopt.

## De stand

- De testranglijst uit [M06](./06-test.md), met score, fouten en tijd.
- De afvallers en de nog actieve spelers.
- De mol: alleen zichtbaar op dit scherm, met een "verberg"-knop.
- De pot en het doel.
- Een "Onthul" -knop die de ranglijst naar de projector stuurt.
- Geen automatische onthulling; de presentator bepaalt het moment.

De stand is geen tweede testtool: hij leest de resultaten en toont ze. Correcties gaan via de test of de executie.

## Geluidsbord

Een rij grote knoppen:

| Cue | Gebruik |
|-----|---------|
| Spanning | Voor een reveal of een spannend moment |
| Goed | Succes |
| Fout | Mislukking |
| Alarm | Tijd om |
| Gong | Nieuwe ronde |
| Applaus | Feest |
| Tik | Aftellen |

- Klik of toets `1`–`7`.
- Volume en mute zijn direct bereikbaar.
- "Stop alles" stopt alle geluiden.
- Geen automatisch afspelen; audio is ontgrendeld in de lobby.
- Eigen geluiden toevoegen is v1.1; in v1.0 is de set klein en smaakvol.

## Noodknop

Eén knop, altijd zichtbaar, met een korte bevestiging:

- **Zwart scherm** op de projector.
- **Pauze** alle timers.
- **Mute** alle geluiden.
- **Toon "Pauze"** als scène.
- **Herstel** brengt alles terug naar de vorige stand.

De noodknop beëindigt de sessie niet en wist niets. Hij is bedoeld voor een onverwachte situatie: iemand wordt onwel, de projector doet raar, er moet iets worden besproken.

Sneltoets: `Ctrl + .` (of `Cmd + .`), met bevestiging.

## Preflight

Vóór de start een korte checklist:

- [ ] Thema geladen en leesbaar op de projector.
- [ ] Projectiescherm open en verbonden.
- [ ] Geluid getest (alarm, spanning).
- [ ] Alle spelers in de lobby.
- [ ] Mol aangewezen en gecontroleerd.
- [ ] Timer(s) op de juiste duur.
- [ ] Backup: sessie geëxporteerd of opgeslagen.
- [ ] Laptop op stroom / batterij voldoende.
- [ ] Wifi of hotspot gecontroleerd; fallback bekend.
- [ ] Noodknop gevonden.

De checklist blokkeert de start niet, maar toont een duidelijke samenvatting. "Start avond" blijft altijd mogelijk.

## Logboek

Elke belangrijke gebeurtenis komt in het sessielog:

- sessie gestart/afgerond;
- opdracht gestart/gestopt/overgeslagen;
- potmutatie met reden;
- test gestart/gesloten/uitslag onthuld;
- executie gestart/afvaller;
- correctie;
- noodknop;
- verbinding verbroken/hersteld.

Het log is te bekijken, te filteren en te exporteren als tekst. Het bevat geen antwoorden of molgeheimen tenzij de spelleider "inclusief details" kiest.

## Indeling

- **Boven:** pakketnaam, sessietijd, verbindingsstatus, thema, noodknop.
- **Links:** draaiboek (of boven op mobiel).
- **Midden:** de actieve opdracht met grote "Start/Stop"-knop en notities.
- **Rechts:** pot, stand, geluidsbord (inklapbaar op een klein scherm).
- **Onder:** logregel en "volgende opdracht".

Op een telefoon wordt dit één kolom: status, actieve opdracht, pot, knoppen. De spelleider moet het ook op een tablet kunnen draaien.

## Toegankelijkheid

- Grote knoppen, duidelijke labels, geen hover-only.
- De pot en de tijd zijn ook als tekst beschikbaar, niet alleen als balk.
- Het geluidsbord is met het toetsenbord te bedienen en heeft een zichtbare focus.
- De noodknop is bereikbaar zonder door menu's te gaan.
- Bij `prefers-reduced-motion` geen pulserende pot of timer.
- Het log is een lijst, geen onleesbare console.

## Randgevallen

| Situatie | Gedrag |
|----------|--------|
| Spelleider herlaadt | Draaiboek, pot en status herstellen uit de sessie |
| Opdracht duurt langer | Geen automatische stop; de tijd kleurt oranje |
| Pot boven doel | Waarschuwing; alleen toevoegen als toegestaan |
| Verkeerde potmutatie | Undo + logregel |
| Geluid geblokkeerd | Visuele cue en "Geluid testen" |
| Projector weg | Noodknop blijft lokaal werken; scherm opnieuw verbinden |
| Speler valt weg | Status in de lobby; draaiboek gaat door |
| Twee spelleiders | Niet ondersteund in v1.0; één host |

## Geld, bezit en dilemma's

De pot is het begin, niet het einde. M14 beheert ook de kas, de koffers, de
veiling en de dilemma's; de regels en de tools staan in
[M20](./20-spelsystemen-en-geld.md).

- **Penningmeester:** één speler of crewlid beheert de kas; de host ziet
  dezelfde stand.
- **Kas:** pot, teamkas en schulden; elke mutatie heeft een reden.
- **Koffers:** openen, ruilen, stelen; de host bevestigt elke stap.
- **Veiling:** kavel, bod, klok en hoogste bod.
- **Dilemma:** twee opties, met een expliciete keuze en een logregel.
- **Bezit:** jokers, vrijstellingen, pasvragen en geld per speler.

De spelleider kan elk systeem handmatig toepassen; de automaat is een gemak.

## Productie en organisatie

Naast de live-bediening ondersteunt de spelleider de voorbereiding:

- **Draaiboek:** tijd, materiaal, crew, opzet en reserve per opdracht.
- **Printcentrum:** briefgeld, jokers, vrijstellingen, enveloppen,
  molboekjes en testformulieren.
- **Materiaallijst:** per opdracht, met aantallen en status.
- **Crew:** rollen, taken en telefoonnummers.
- **Grote groepen:** teams, meerdere presentatoren en een centrale host.
- **Leeftijd:** een filter op de bibliotheek en de standaardwaarden.
- **Locatie en weer:** binnen/buiten, bereikbaarheid, vergunning, EHBO en
  een noodplan.
- **Proefdraaien:** een generale repetitie en een checklist.

De volledige uitwerking staat in
[M23](./23-productie-en-organisatie.md).

## Acceptatiecriteria

- [x] Een demo-avond is volledig vanuit het draaiboek te draaien zonder andere pagina's te openen. Alle tools staan als paneel op dezelfde pagina.
- [ ] Kas, koffers, veiling, dilemma's en bezit zijn vanuit hetzelfde scherm te bedienen. Deze systemen staan in M20 en M14 levert alleen de pot.
- [ ] Het draaiboek bevat tijd, materiaal, crew en opzet en is te printen. Tijd en notities staan erin, materiaal, crew en print staan in M23.
- [x] Opdrachten starten/stoppen/overslaan werkt en wordt gelogd. Start opent de eerste tool van de opdracht en Stop sluit hem weer, ook bij de executie.
- [x] De pot is te muteren, te corrigeren en te tonen; hij kan niet onder nul.
- [x] De stand toont de testranglijst en de afvallers; de mol is verbergbaar.
- [x] Het geluidsbord werkt met muis en toetsenbord; mute werkt direct.
- [x] De noodknop zet scherm, timers en geluid in één actie veilig.
- [x] De preflight is te doorlopen en blokkeert de start niet.
- [x] Het log is te filteren en te exporteren.
- [x] De indeling werkt op 320 px en op een tablet. De 320-pixelcontrole staat in de Playwright-test, de tabletstand in de CSS.
- [x] `docs/tools/spelleider.md` bevat alle acties en sneltoetsen.

## Bewijs

De kern staat in `src/core/spelleider/`. De tests
`tests/spelleider-kern.test.ts`, `tests/spelleider-sessie.test.ts` en
`tests/spelleider-docs.test.ts` dekken de definitie, het draaiboek, de pot,
de noodknop, de preflight, de projectie, het log, de sessieacties en de
documentatie. Dat zijn 56 tests, allemaal groen.

De paneelbediening gaat door `spelleiderActieSessie`. De projector leest
`KamerSnapshot.spelleider` en kent alleen `pot`, `stand` en `pauze`. De mol
zit nooit in die momentopname.

`tests/spelleider-toolplan.test.ts` dekt het plan waarmee Start de eerste tool
opent, Stop hem sluit, Volgende de oude sluit en de nieuwe opent en Overslaan
alleen de lopende tool raakt. `tests/spelleider-executie-start.test.ts` dekt de
executie: een duidelijke afvaller start meteen, de mol valt nooit af, een
vrijstelling blijft veilig en een gedeelde stand of handmatige bron vraagt om
een keuze.

`e2e/m14-spelleider.spec.ts` start de spelleider, start en stopt een opdracht,
controleert dat de timer mee start en stopt, laat de volgende opdracht met de
code beginnen en controleert dat de timer sluit en de code opent. Daarna slaat
hij die opdracht over met een reden, mute de pot,
toont hem op een tweede venster, draait een mutatie terug, doorloopt de
preflight en test de noodknop met herstel. Dezelfde test controleert dat de
pagina op 320 pixels geen horizontale overloop heeft.

De executie start ook vanuit het draaiboek zodra het plan veilig is. Bij een
gedeelde stand, een ontbrekende uitslag of een handmatige bron verschijnt een
melding en springt het executiepaneel in beeld. Zo doet Start nooit stil niets.

De kas, koffers, veiling en dilemma's zijn bewust niet gebouwd. Die horen bij
[M20](./20-spelsystemen-en-geld.md). Print, materiaal en crew horen bij
[M23](./23-productie-en-organisatie.md).

## Risico's

| Risico | Gevolg | Maatregel |
|--------|--------|-----------|
| Te veel op één scherm | Spelleider raakt de weg kwijt | Hiërarchie: nu, volgende, pot, rest inklapbaar |
| Potklok loopt niet synchroon | Verkeerde stand | Eén bron in de sessie; undo en log |
| Noodknop per ongeluk | Stilte/verwarring | Bevestiging en duidelijke herstelknop |
| Geluid te hard | Schrik/reactie | Volume vooraf, mute, kleine set |
| Draaiboek en pakket lopen uiteen | Verkeerde volgorde | Draaiboek leest het pakket; geen tweede lijst |
| Spelleider is de enige host | Geen reserve | Sessie-export en herstel op een tweede laptop |

## Open beslissingen

| Vraag | Default |
|-------|---------|
| Potstappen | €50 / €100 / €250 |
| Noodknop-sneltoets | `Ctrl/Cmd + .` |
| Geluidsbord | 7 vaste cues |
| Meerdere spelleiders | Nee in v1.0 |
| Log bewaren | Ja, in de sessie; export optioneel |

## Relaties

- [M04 — App en sessies](./04-app-en-sessies.md): de sessie en rollen.
- [M06 — Test](./06-test.md): de ranglijst.
- [M07 — Schermen](./07-schermen.md): de projector.
- [M09 — Timer](./09-timer.md): starten en pauzeren.
- [M15 — Pakketten](./15-pakketten.md): het draaiboek als onderdeel van een pakket.
