# Spellen en geld (oude tool)

De oude tool **Spellen** bundelde alles wat met geld en troeven te maken heeft.
Hij werkt nog en bestaande pakketten blijven werken. Toch hebben de losse tools
de voorkeur. Je opent dan alleen wat je nodig hebt, met een eigen icoon en een
eigen uitleg.

Dit zijn de losse tools.

- [Pot en penningmeester](/tools/pot): de pot, de penningmeester en elke boeking.
- [Troeven](/tools/troeven): jokers, vrijstellingen, pasvragen en verdubbelaars.
- [Afvallers](/tools/afvallers): wie al afgevallen is.
- [Veiling](/tools/veiling): een kavel veilen.
- [Koffers](/tools/koffers): koffers kiezen, openen, ruilen en stelen.
- [Bommen](/tools/bommen): een tikkende bom met geld.
- [Dilemma's](/tools/dilemma): twee opties met gevolgen.
- [Jury](/tools/jury): laat afgevallen spelers of finalisten stemmen.

## Wanneer gebruik je dit

- **Je hebt al een pakket met `### Spellen`.** Je hoeft niets te veranderen. Deze
  pagina blijft de volledige naslag voor die oude tool.
- **Je bouwt een nieuw pakket.** Kies de losse tools. Dan zie je alleen de
  instellingen die bij dat onderdeel horen.
- **Je wilt alles op één plek.** De oude tool heeft alle onderdelen bij elkaar.
  Dat is handig als je tijdens de avond veel heen en weer schakelt.

## Zo gebruik je het

1. Zet een `### Spellen`-blok in je pakket.
2. Open de tool via **Home**.
3. Zet alleen aan wat je gebruikt.
4. Geef jokers uit, boek geld bij de pot en doorloop de veiling of de koffers.
5. Elke wijziging komt in het log. Met **Laatste stap terug** maak je één stap
   ongedaan.

## Alle sleutels

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Naam` | tekst | `Spellen` | Naam van het blok in het draaiboek. |
| `Munteenheid` | tekst | `euro` | Naam van de valuta in de UI. |
| `Pot` | keuze | `groep` | Wie het geld bezit: `groep`, `team` of `speler`. Oude pakketten gebruiken `Kas`. |
| `PotDoel` | getal | `0` | Doelbedrag van de pot. Nul betekent geen doel. |
| `Jokers` | ja/nee | `Nee` | Het jokersysteem aanzetten. |
| `Vrijstellingen` | lijst | leeg | `Groen`, `Zwart` en `Groep`, gescheiden door een pijp. |
| `Pasvragen` | ja/nee | `Nee` | Pasvragen aanzetten. |
| `Verdubbelaars` | ja/nee | `Nee` | Verdubbelaars aanzetten. |
| `Inzet` | getal | `0` | Vast geldbedrag voor een inzet op één testvraag. |
| `Veiling` | ja/nee | `Nee` | De veiling aanzetten. |
| `Koffers` | ja/nee | `Nee` | Geldkoffers aanzetten. |
| `Bommen` | ja/nee | `Nee` | Bommen aanzetten. |
| `Dilemmas` | ja/nee | `Nee` | Dilemma's aanzetten. |
| `Penningmeester` | tekst | leeg | Naam van de penningmeester. |
| `Jury` | keuze | `Nee` | `Nee`, `Afgevallen` of `TienMollen`. |
| `Finale` | ja/nee | `Nee` | De finalemodus aanzetten. |

### Joker

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Aantal` | getal | `1` | Aantal jokers dat de speler krijgt. |
| `Waarde` | tekst | `1 punt` | Wat een joker waard is. |
| `Verhandelbaar` | ja/nee | `Nee` | Spelers mogen de joker ruilen of verkopen. |

### Vrijstelling

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Soort` | keuze | `Groen` | `Groen`, `Zwart` of `Groep`. |
| `Voor` | tekst | leeg | De speler of het team dat de vrijstelling krijgt. |
| `Verloopt` | ja/nee | `Ja` | De vrijstelling verloopt na één ronde. |

### Koffer

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Bedrag` | getal | `0` | Het bedrag in de koffer. |
| `Open` | ja/nee | `Nee` | De koffer begint open of dicht. |

### Veiling

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Kavel` | tekst | `Joker` | Wat er geveild wordt. |
| `Startbod` | getal | `0` | Het eerste bod. |
| `Stap` | getal | `50` | De stap tussen twee biedingen. |
| `Gesloten` | ja/nee | `Nee` | De veiling begint al gesloten. |

### Bom

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Tijd` | duur | `60s` | Hoe lang de bom tikt. |
| `Geld` | getal | `0` | Wat de bom kost als hij afgaat. |
| `Zichtbaar` | ja/nee | `Nee` | De tijd is zichtbaar of verborgen. |

### Dilemma

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `OptieA` | tekst | `Optie A` | De eerste keuze. |
| `OptieB` | tekst | `Optie B` | De tweede keuze. |
| `GevolgA` | tekstblok | leeg | Wat er gebeurt bij keuze A. |
| `GevolgB` | tekstblok | leeg | Wat er gebeurt bij keuze B. |

### Schuld

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Speler` | tekst | leeg | De speler met de schuld. |
| `Bedrag` | getal | `0` | Hoeveel de speler schuldig is. |

### Transactie

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Van` | tekst | leeg | De rekening waar het geld vandaan komt. |
| `Naar` | tekst | leeg | De rekening waar het geld naartoe gaat. |
| `Bedrag` | getal | `0` | Het bedrag van de mutatie. |
| `Reden` | tekst | leeg | Waarom het geld beweegt. |

## Voorbeeld

```text
### Spellen
Naam => Spellen
Munteenheid => euro
Pot => groep
PotDoel => 5000
Jokers => Ja
Vrijstellingen => Groen | Zwart | Groep
Pasvragen => Ja
Verdubbelaars => Ja
Veiling => Ja
Koffers => Ja
Bommen => Ja
Dilemmas => Ja
Penningmeester => Noor
Jury => Afgevallen
Finale => Ja

#### Joker: eerste joker
Aantal => 1
Waarde => 1 punt
Verhandelbaar => Ja

#### Vrijstelling: groene kaart
Soort => Groen
Voor => Noor
Verloopt => Ja

#### Koffer: koffer 3
Bedrag => 500
Open => Nee

#### Veiling: kavel 1
Kavel => Joker
Startbod => 100
Stap => 50
Gesloten => Nee

#### Bom: de rode knop
Tijd => 60s
Geld => 250
Zichtbaar => Ja

#### Dilemma: de deur
OptieA => De deur links
OptieB => De deur rechts
GevolgA => De groep verliest 100 euro.
GevolgB => De groep wint een joker.

#### Schuld: Noor
Speler => Noor
Bedrag => 100

#### Transactie: startpot
Van => bank
Naar => pot
Bedrag => 1000
Reden => Start
```

## Technische details

De motor staat in `src/core/spellen`. Alle functies zijn puur. Ze krijgen een
stand en geven een nieuwe stand terug, met een logregel en een
geschiedenisregel. De stand staat in `sessie.extra.spellen`, zodat de test, de
executie en een herlaad dezelfde stand zien. Zonder sessie valt de tool terug op
`pqwidm:v1:spellen:<sessieId>`.

De bedragen zijn gehele getallen. De pot en het spelersgeld zijn aparte
rekeningen. Een speler of team kan een schuld hebben. De pot kan niet onder nul.
