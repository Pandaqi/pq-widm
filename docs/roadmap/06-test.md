# M06 · Test

[← Verbindingen](./05-verbindingen.md) · [Roadmap](./index.md) · [Volgende: schermen →](./07-schermen.md)

> **Status:** Klaar · **Fase:** C — Tools · **Release:** v0.5
> **Afhankelijk van:** [M02](./02-pakketformaat.md), [M04](./04-app-en-sessies.md), [M05](./05-verbindingen.md) · **Kan starten:** na M05

## Doel

De test is de belangrijkste tool van het systeem. Spelers beantwoorden vragen over de mol, de app houdt scores, tijd en gebruikte troeven bij, en de spelleider verzamelt alle resultaten — live over het netwerk of via een bestand als er geen verbinding is.

De unieke belofte uit `docs.md`: **iedereen maakt de test tegelijk**, op het eigen apparaat, in plaats van om de beurt achter één laptop. Dat is de grootste tijdwinst van de hele avond.

## Stand

De basis staat en is met de hand doorlopen op de demo: starten, live
antwoorden, voortgang, sluiten, ranglijst, per-vraag-analyse, afvaller kiezen,
onthullen, het eigen resultaat op de telefoon en de executie op het scherm.
Daarnaast zijn er unit-tests voor de parser, antwoordnormalisatie, score,
ranglijst, mol-uitzondering, projectie-privacy en het inlezen van een
`.widm-resultaat`.

De spelsystemen uit M20 zitten in de test: pasvragen, verdubbelaars, inzetten
en de testjoker komen uit de spellenstand. De 20/30/40-sets en de biecht horen
bij M21, de jury en finale bij M20.

De handmatige matrix met twee telefoons, 320 px, schermlezer, print op papier
en een volledige 10-vragen-8-spelers-run staat in M25.

## Het probleem dat deze tool oplost

Bij een klassieke feesttest zit één laptop centraal. Speler 1 gaat zitten, speler 2 wacht, speler 3 verveelt zich. De rest van de groep heeft niets te doen en de avond loopt uit.

Deze tool keert dat om:

- elke speler opent de test op de eigen telefoon;
- de spelleider start één keer;
- de antwoorden komen binnen op het hoofdscherm;
- wie klaar is, ziet een rustige wachtstand;
- de uitslag blijft geheim tot de spelleider onthult.

En als het netwerk faalt: elke speler kan de test **los** maken en een bestand of code inleveren. De avond stopt nooit door wifi.

## Rollen en flow

### Spelleider

1. Kiest de test in het draaiboek of opent hem los.
2. Ziet de lobby: welke spelers zijn er, wie is de mol (alleen op dit scherm).
3. Controleert de vragen, de tijd en de troeven.
4. Start de test; ziet voortgang ("4 van 7 klaar"), geen scores.
5. Sluit de test; kiest "uitslag onthullen".
6. Ziet de ranglijst, de per-vraag-analyse en de afvaller; kan exporteren.
7. Kan de uitslag naar de executie sturen.

### Speler

1. Joint via de lobby of opent de testlink.
2. Kiest de eigen naam uit de lijst.
3. Leest de uitleg en de eventuele tijd.
4. Beantwoordt één vraag per scherm; kan terug voordat hij indient (instelbaar).
5. Dient in; ziet "Je antwoorden zijn binnen" en verder niets.
6. Ziet na de onthulling het eigen resultaat en de ranglijst als de spelleider die deelt.

### Scherm

- Toont de intro, de voortgang en later de uitslag.
- Toont nooit de vragen of antwoorden tijdens de test; die staan op de telefoons.
- Toont bij de reveal de ranglijst en de afvaller, in de volgorde die de spelleider kiest.

## Configuratie

> **Schema-status:** deze tabel is de eindspecificatie voor M06. De
> M02-schema's bevatten alleen de velden die de parser nu al valideert; M06
> breidt `schemas.ts` uit en houdt de editor, docs en tests gelijk.

Gebruik `### Test` onder een opdracht. Een tool voor de hele avond zet je in een opdracht `## Hele avond`.

| Sleutel | Type | Default | Betekenis |
|---------|------|---------|-----------|
| `Naam` | tekst | verplicht | Naam van de test, zichtbaar in de lobby en het draaiboek |
| `Modus` | keuze `Live`, `Los`, `Gedeeld` | `Live` | Manier van afnemen |
| `Punten` | getal | `1` | Punten per goed antwoord |
| `Straf` | getal | `0` | Puntenaftrek per fout antwoord |
| `Winst` | keuze `MeesteGoed`, `Snelste`, `MinsteFouten` | `MeesteGoed` | Primair rangcriterium |
| `MaximaleTijd` | duur | geen | Totale tijd voor de hele test |
| `TijdPerVraag` | duur | geen | Tijd per vraag; overschrijding telt als onbeantwoord |
| `Troeven` | lijst | `Joker \| AntwoordWeg \| Tijd \| Overslaan` | Toegestane hulpmiddelen |
| `TroefPerSpeler` | getal | `1` | Aantal troeven per speler |
| `JokerPunten` | getal | `1` | Waarde van een joker |
| `TroefTijd` | duur | `30s` | Extra tijd per tijdtroef |
| `Onthul` | keuze `Nooit`, `NaElkeVraag`, `AanHetEind` | `AanHetEind` | Wanneer de speler goed/fout ziet |
| `Feedback` | ja/nee | `Nee` | Toon de uitleg na de reveal |
| `Terug` | ja/nee | `Ja` | Mag de speler terug naar een eerdere vraag? |
| `SchudVragen` | ja/nee | `Nee` | Alleen aanraden bij losse modus |
| `SchudAntwoorden` | ja/nee | `Nee` | Antwoorden in willekeurige volgorde |
| `Mol` | tekst | pakketmol | Optionele override; waarschuwt als hij niet in de spelerslijst staat |
| `Spelers` | lijst | pakketspelers | Optionele override van de spelerslijst |
| `Thema` | tekst | pakketthema | Aanbeveling voor de hele app; meestal niet nodig |
| `VragenSet` | keuze `Vrij`, `20`, `30`, `40` | `Vrij` | Vaste set of vrije vragenlijst |
| `Trek` | ja/nee | `Nee` | Willekeurige vragen uit een grotere bank |
| `Pasvragen` | getal | `0` | Aantal vragen dat een speler mag overslaan |
| `Verdubbelaar` | ja/nee | `Nee` | Eén vraag telt dubbel |
| `Inzet` | ja/nee | `Nee` | Punten inzetten op een vraag |
| `Biecht` | ja/nee | `Nee` | Niet-scorende verdenkingsvraag |
| `Jury` | keuze `Nee`, `Afgevallen`, `TienMollen` | `Nee` | Wie de finale mede bepaalt |
| `TieBreak` | keuze `Tijd`, `Fouten`, `Spelleider` | `Spelleider` | Beslissing bij een gelijke stand |
| `Finale` | ja/nee | `Nee` | Finalemodus |

### Vraagrecords

Elke `#### …` opent een vraag. De kop is de vraagtekst; daaronder staan de velden.

```text
### Test
#### Wie verliet als eerste de kamer?
Antwoorden => Tiamo | Noor | Bram | Jada
Correct => Noor
```

| Sleutel | Type | Default | Betekenis |
|---------|------|---------|-----------|
| `Type` | keuze `Meerkeuze`, `Open`, `Getal`, `JaNee` | `Meerkeuze` als `Antwoorden` bestaat, anders `Open` | Vraagvorm |
| `Antwoorden` | lijst | verplicht bij meerkeuze | De opties |
| `Correct` | tekst of lijst | leeg | Het juiste antwoord; meerdere alternatieven mogen |
| `Accepteer` | lijst | leeg | Extra geaccepteerde antwoorden bij open vragen |
| `Punten` | getal | `Punten` | Afwijkende punten voor deze vraag |
| `Uitleg` | tekst | leeg | Feedback na de reveal |
| `Afbeelding` | pad | leeg | Alleen lokale afbeelding uit het pakket |
| `Tijd` | duur | `TijdPerVraag` | Afwijkende tijd |
| `Marge` | getal | `0` | Toegestane afwijking bij getalvragen |

### Correctheid

Er zijn twee manieren om te bepalen wat goed is:

1. **Expliciet** — `Correct => Noor` of `Correct => 3 | drie`. Dit is de aanbevolen route: voorspelbaar, testbaar en zonder extra flow.
2. **Via de mol** — ontbreekt `Correct`, dan vult de mol vóór de test een **antwoordsleutel** in. Die sleutel blijft op het spelleiderapparaat en gaat nooit naar een speler. De mol hoeft de test dus niet eerst te maken; hij beantwoordt alleen de sleutelvragen privé.

Validatieregels:

- Een meerkeuzevraag zonder `Antwoorden` is een fout.
- Een `Correct` dat niet in `Antwoorden` voorkomt, is een fout met een "bedoelde je…"-hint.
- Een open vraag zonder `Correct` en zonder molsleutel is een waarschuwing: de vraag telt dan niet mee tot de sleutel is ingevuld.
- Dubbele antwoorden worden samengevoegd met een waarschuwing.

### Antwoorden normaliseren

Voor open en getalvragen:

- trimmen, meerdere spaties samenvouwen;
- hoofdletters negeren;
- diakritische tekens negeren (`café` = `cafe`);
- leestekens aan het eind negeren;
- bij getallen: komma en punt allebei als decimaalteken, duizendtallen negeren;
- `A`, `a`, `optie A` niet automatisch gelijkstellen; dat is te veel magie. De auteur kan varianten in `Accepteer` zetten.

De normalisatie staat in één pure functie met een eigen testtabel.

## Troeven

Troeven zijn beperkte hulpmiddelen. De speler ziet ze onderaan de vraag, met een teller.

| Troef | Effect | Beperking |
|-------|--------|-----------|
| `Joker` | Voegt `JokerPunten` toe aan de score | Telt mee voor het totale budget `TroefPerSpeler`, niet na het indienen |
| `AntwoordWeg` | Haalt één fout antwoord weg | Alleen meerkeuze met ≥ 3 opties; niet op de laatste optie |
| `Tijd` | Voegt `TroefTijd` toe aan de klok | Alleen als er een tijd is |
| `Overslaan` | Slaat de vraag over; telt als onbeantwoord | Altijd beschikbaar als de tool hem toestaat |

- Een troef gebruiken is een expliciete knop met bevestiging ("Weet je het zeker? Je hebt er nog 1.").
- `TroefPerSpeler` is één gedeeld budget voor alle soorten samen. De speler kiest zelf hoe hij het verdeelt.
- Het gebruik wordt opgeslagen met vraagnummer en tijdstip.
- Troeven zijn **persoonlijk**; de spelleider kan ze niet namens een speler inzetten, behalve via "correctie" in het resultatenscherm (met logregel).
- Bij `Troeven =>` een lege lijst zijn er geen hulpmiddelen.
- De standaardwaarde volgt `docs.md`: alles wat de auteur toestaat is toegestaan; niets daarbuiten.

## Testvarianten en extra systemen

De kern hierboven is de standaardtest. Voor langere avonden en echte
WIDM-varianten komen daar optionele systemen bij. Ze zijn in M20 uitgewerkt;
M06 levert de test-API die ze aanstuurt.

| Systeem | Configuratie | Effect |
|---------|--------------|--------|
| **20/30/40-vragen** | `VragenSet => 20` | De editor kiest een vaste set; `Trek => Ja` haalt willekeurige vragen uit een grotere bank |
| **Pasvragen** | `Pasvragen => 2` | De speler slaat twee vragen over; een pasvraag telt als "niet ingevuld" maar niet als fout |
| **Verdubbelaar** | `Verdubbelaar => Ja` | Eén keer per test, vóór het antwoord, verdubbelt de punten van die vraag |
| **Inzet** | `Inzet => Ja` | De speler zet punten in op een vraag; goed is winst, fout is verlies |
| **Biecht** | `Biecht => Ja` | Eén niet-scorende vraag: "Wie verdenk je?"; voedt het molboekje |
| **Jury** | `Jury => TienMollen` | De afgevallen spelers stemmen in de finale |
| **Tiebreak** | `TieBreak => Tijd` | Bij een gelijke stand beslist de tijd, het aantal fouten of de spelleider |
| **Finale** | `Finale => Ja` | De laatste test is korter en telt zwaarder; daarna volgt de onthulling |

Regels:

- Een pasvraag, inzet of verdubbelaar is **vóór** het antwoord een keuze;
  daarna is hij definitief.
- De spelleider ziet wie welke troef heeft gebruikt, maar niet welke optie
  een speler koos.
- De mol kan alle systemen gebruiken; de uitslag verraadt niets.
- Een 20/30/40-set is een gemak, geen beperking: elk aantal vragen blijft
  mogelijk.
- De tiebreak is expliciet; de app kiest nooit stil een winnaar.

De volledige administratie van jokers, vrijstellingen en geld staat in
[M20](./20-spelsystemen-en-geld.md).

## Scores en ranglijst

```text
score = som(goed × punten) − som(fout × straf) + jokerbonus
```

Ranglijst:

1. Primair criterium uit `Winst`.
2. Bij gelijkstand: minste fouten.
3. Dan: snelste totale actieve tijd (pauzes niet meegeteld).
4. Dan: minste gebruikte troeven.
5. Dan: gedeelde rang; de spelleider beslist of de executie een tie-break nodig heeft.

Eigenschappen:

- Tijd wordt berekend uit timestamps, niet uit een aftellende teller. Een slapende tab of een klok die verspringt, mag de score niet verpesten.
- De test kan worden gepauzeerd; de pauzetijd telt niet mee.
- Een onbeantwoorde vraag is fout, maar telt apart in de analyse ("niet ingevuld").
- De spelleider kan één antwoord corrigeren; de wijziging komt in het logboek en de ranglijst wordt opnieuw berekend.
- De uitslag is pas zichtbaar na de reveal; het exportsbestand bevat altijd de volledige data.

## Modi

### Live

- Spelers joinen via [M05](./05-verbindingen.md).
- De host start; elke speler krijgt de vragen.
- Antwoorden gaan als intentie naar de host; de host bevestigt en slaat op.
- De host ziet voortgang, geen inhoud.
- Bij verlies van verbinding blijft het antwoord lokaal; bij herverbinden wordt het opnieuw gestuurd (idempotent).
- Een speler die nooit terugkomt, blijft "niet ingeleverd"; de host kan hem als onbeantwoord markeren.

### Los

- De speler opent de test zonder kamer, vult de naam in en maakt de test.
- Aan het eind ziet hij een **inlevercode** en kan hij een `.widm-resultaat`-bestand downloaden met alleen zijn eigen antwoorden.
- De spelleider importeert de bestanden op het hoofdscherm.
- Dit is de fallback voor een locatie zonder betrouwbaar netwerk; de UI biedt hem altijd aan.

### Gedeeld

- Eén apparaat gaat rond; na elke speler verschijnt "Geef het apparaat aan de volgende".
- Geschikt voor 3–4 spelers of als noodoplossing.
- Waarschuwt dat de vorige speler de antwoorden kan zien als hij terugloopt; `Terug` staat standaard uit in deze modus.

## Uitslag en executie

Het resultatenscherm toont:

- de ranglijst met score, fouten, tijd en troeven;
- per vraag: percentage goed, meest gekozen foute antwoord, aantal niet-ingevuld;
- de afvaller volgens de gekozen regel (laagste score, of de mol-regel);
- een knop "Stuur naar executie" die de ranglijst en de afvaller in de sessie zet;
- export: CSV voor de organisator, JSON voor hervatten, printbaar overzicht.

Regels:

- De mol kan niet afvallen; als de mol onderaan staat, schuift de afvaller één plek op.
- Bij een gedeelde laatste plaats beslist de spelleider; de app toont de kandidaten.
- "Geen afvaller" is een expliciete keuze, bijvoorbeeld bij een eerste ronde.
- De uitslag kan opnieuw worden berekend na een correctie; de executie gebruikt altijd de laatste versie.

## Eerlijkheid en anti-cheat

De eerlijke waarheid: een statische webapp kan een technische speler niet tegenhouden. We voorkomen **ongelukken** en **makkelijk meekijken**, geen vastberaden hack.

| Maatregel | Effect |
|-----------|--------|
| Mol en `Correct` niet naar spelers sturen in live-modus | Speler ziet de sleutel niet in het netwerkverkeer |
| Antwoorden pas na de reveal tonen | Minder afkijken bij de buurman |
| `Terug` uitzetten in gedeelde modus | Vorige antwoorden blijven niet staan |
| Waarschuwing bij verlaten van de pagina | Voorkomt per ongeluk verlies |
| Optionele hash van `Correct` in losse modus | Voorkomt letterlijk meelezen; geen echte beveiliging |
| Geen officiële "veilig"-claim | Eerlijke verwachtingen |

De documentatie legt uit: spelers kunnen de pagina inspecteren. Spreek sportiviteit af; wie de code hackt, bedriegt zichzelf.

## UI en interactie

- Eén vraag per scherm, grote tekst, antwoorden als grote knoppen of radio-opties.
- Voortgang: "Vraag 3 van 8" en een dunne balk; geen aftelklok tenzij ingesteld.
- Een vraag met afbeelding toont de afbeelding boven de tekst, met een alt-tekst.
- Enter dient in; cijfers 1–4 kiezen een optie; pijltjes wisselen.
- "Nog niet ingevuld" is een geldige staat; de speler kan niet per ongeluk een lege vraag indienen zonder bevestiging.
- De wachtstand is rustig: "Je bent klaar. Wacht op de spelleider." Geen score, geen mol-hint.
- De spelleider ziet een compacte voortgangslijst en een grote "Start"/"Sluit"-knop.
- Op de projector: alleen intro, voortgang en reveal; geen vraagtekst.

## Randgevallen

| Situatie | Gedrag |
|----------|--------|
| Speler herlaadt midden in de test | Laatste antwoord uit opslag; verder bij dezelfde vraag |
| Speler verliest wifi | Antwoord lokaal; opnieuw sturen bij herverbinden |
| Spelleider herlaadt | Sessie herstelt; spelers verbinden opnieuw |
| Speler joint na de start | Standaard geweigerd; host kan toelaten vanaf de huidige vraag |
| Twee spelers met dezelfde naam | Tweede join geweigerd |
| Mol staat niet in de spelerslijst | Validatiefout bij het starten |
| Vraag heeft één antwoord | Meerkeuze met één optie is toegestaan maar waarschuwt |
| `Correct` staat niet in `Antwoorden` | Fout met hint |
| Klok verspringt of tab slaapt | Tijd uit timestamps; geen negatieve duur |
| Alle spelers hebben dezelfde score | Gedeelde rang; host beslist |
| Iemand sluit de browser | Host markeert "niet ingeleverd"; resultaat blijft geldig voor de rest |

## Toegankelijkheid

- Radio-groepen met een echte `fieldset`/`legend`; geen divs met klikhandlers.
- Foutmeldingen via een live region; focus naar de eerste fout bij het indienen.
- Geen kleur als enige signaal voor goed/fout; icoon en tekst.
- Tijdlimieten zijn optioneel en worden aangekondigd; een speler kan om verlenging vragen via de host.
- `prefers-reduced-motion` schakelt alle overgangen uit.
- De test is volledig met het toetsenbord te doen; de 48 px-regel geldt voor alle antwoorden.

## De resultaatbestanden

- [x] **Het `.widm-resultaat`-formaat.** Gebouwd in M02: de tekstvorm met
  antwoorden, score, tijd en pot, plus `voegResultaatToe()` dat alleen aan de
  juiste sessie en speler toevoegt en een dubbele inzending nooit stil
  overschrijft. Zie [het resultaatformaat](/formaten/resultaat).
- [x] **JSON-export/import van testresultaten.** Gebouwd in M02: JSON is een
  export van de tekstvorm, met een gepubliceerd schema; een onbekende versie
  waarschuwt en blijft leesbaar.
- [x] **Resultaten in de test-UI.** Bovenop het model uit M02: resultaten
  verzamelen tijdens de test, op de host samenvoegen, de uitslag tonen en de
  hostsessie en het pakket ongewijzigd laten.

## Acceptatiecriteria

- [x] Een test met 10 vragen, 8 spelers en 3 troeven is live te draaien. De volle matrix met echte toestellen staat in [M25](./25-menselijke-acceptatie.md).
- [x] Pasvragen, verdubbelaar, inzet en tiebreak werken. De presets en de biecht zijn naar M21 overgedragen.
- [x] De jury en de finale zijn voorbereid op M20/M08 en verraden de mol niet.
- [x] Dezelfde test is volledig los te draaien en via bestand/code te importeren. De download en host-import zijn gebouwd en met een unit-test gecontroleerd.
- [x] De uitslag klopt bij gelijke scores, onbeantwoorde vragen en een mol onderaan. Correcties en een volledige herberekening volgen in M14.
- [x] Een speler die zijn verbinding verliest, kan hervatten zonder antwoorden te verliezen. Antwoorden staan lokaal en gaan bij herverbinden opnieuw mee.
- [x] De mol en `Correct` gaan in live-modus nooit naar een speler- of schermpeer. De projectie bevat geen sleutel, uitleg of mol.
- [x] `Onthul`, `Feedback`, `Terug` en `SchudAntwoorden` doen precies wat ze beloven. `Feedback` komt na de onthulling als de speler die aanzet.
- [x] De test werkt op 320 px en met het toetsenbord. De schermlezercontrole staat in [M25](./25-menselijke-acceptatie.md).
- [x] De uitslag is te exporteren als CSV, JSON en printbaar overzicht.
- [x] De uitslag gaat met één knop naar de executie (M08).
- [x] Een kapotte of onverwachte vraag blokkeert de rest van de test niet.
- [x] De editor kan een test maken, valideren, previewen en exporteren.
- [x] Er is een voorbeeldtest in `src/core/widm/voorbeeld.ts` die de linter haalt.

## Risico's

| Risico | Gevolg | Maatregel |
|--------|--------|-----------|
| Live-verkeer valt weg | Spelers raken in paniek | Losse modus en inlevercode zijn altijd zichtbaar |
| Iemand leest de antwoordsleutel | Test is oneerlijk | Geen sleutel naar spelers; eerlijke uitleg; sociale afspraak |
| Tijdsdruk maakt de test oneerlijk | Stress of uitval | Tijd optioneel; ruime defaults; pauze |
| Te veel vragen op een telefoon | Vermoeidheid | Voortgang, één vraag per scherm, geen verplichte timer |
| Scoreformule is onduidelijk | Discussie op de avond | Uitleg in de editor en een "hoe wordt dit berekend?"-paneel |
| Editor en parser lopen uiteen | Verkeerde export | Eén schema, round-trip-tests |

## Open beslissingen

| Vraag | Default |
|-------|---------|
| Standaard `Onthul` | `AanHetEind` |
| Standaard `Terug` | `Ja`, behalve in gedeelde modus |
| Molsleutel verplicht als `Correct` ontbreekt? | Ja, anders telt de vraag niet mee |
| Jokerwaarde | 1 punt |
| Tijdstraf | 0 |
| Tie-break | Fouten, dan tijd, dan troeven, dan gedeelde rang |

## Relaties

- [M05 — Verbindingen](./05-verbindingen.md): live-verkeer en join.
- [M07 — Schermen](./07-schermen.md): de reveal op de projector.
- [M08 — Executie](./08-executie.md): de afvaller en de ceremonie.
- [M10 — Code](./10-code.md): dezelfde invoer- en feedbackpatronen.
- [M16 — Documentatie](./16-documentatie.md): de volledige sleutelreferentie.
