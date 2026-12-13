# Productie

Je wilt een avond organiseren en niets vergeten. De tool **Productie** maakt één
lijst van het draaiboek, het materiaal, de crew, de locatie, het budget en de
print. Je vult hem in je pakket en de app maakt de rest.

## Wanneer gebruik je dit

- **Je plant de avond vooraf.** Je zet taken, materiaal en crew in één lijst.
- **Je houdt het budget bij.** Elke post staat op dezelfde plek als de rest van
  de productie.
- **Je print de checklist.** De app maakt een overzicht dat je kunt meenemen.

## Zo begin je

1. Open je pakket in de editor.
2. Zet bij elke opdracht een `Tijd`, `Materiaal`, `Crew` en `Opzet`.
3. Voeg in één opdracht een `### Productie`-blok toe.
4. Open **Productie** in de app en kies **Printcentrum**.
5. Vink de checklist af en doorloop **Proefdraaien**.

## Een voorbeeld

Plak dit blok in een opdracht. Pas de namen en tijden aan.

```text
### Productie
Naam => De voorbereiding
Locatie => Buurthuis De Brug
Binnen => Ja
Weer => Droog
Bereikbaarheid => Bus 5, halte kerk
Vergunning => Nee
EHBO => Bram
Verzekering => Ja
Noodplan => >
  Bel 112. Verzamel de groep bij de ingang.
Privacy => Ja
Budget => 150
Leeftijd => 16+
Groep => 40
Teams => 4
Presentatoren => 2
Print => briefgeld | jokers | molboekjes
Checklist => kluis testen | enveloppen vullen
Reserve => >
  Bij regen gebruiken we de gang.

#### Taak: kluis testen
Wie => Bram
Wanneer => 18:00
Status => Open

#### Materiaal: enveloppen
Aantal => 4
Waar => balie
Opdracht => Het gemeentehuis
Status => Open

#### Crew: Tiamo
Rol => Spelleider
Telefoon => 0612345678
Status => Klaar

#### Locatie: Buurthuis De Brug
Adres => Dorpsstraat 1
Binnen => Ja
Parkeren => Ja
OV => Bus 5
Toegankelijk => Ja
Vergunning => Nee
Status => Open

#### Checklist: geluid testen
Klaar => Nee
Wie => Noor

#### Budgetpost: briefgeld
Bedrag => 25
Soort => Kost
Betaald => Nee
Status => Open
```

## De sleutels

| Sleutel | Type | Wat je invult |
|---------|------|---------------|
| `Naam` | tekst | De naam van de productie. |
| `Locatie` | tekst | De plek van de avond. |
| `Binnen` | ja/nee | Of de hele avond binnen is. |
| `Weer` | tekst | De verwachting of je eigen aantekening. |
| `Bereikbaarheid` | tekst | Parkeren, bus en toegang. |
| `Vergunning` | ja/nee | Of de vergunning geregeld is. |
| `EHBO` | tekst | Wie de EHBO-kit heeft. |
| `Verzekering` | ja/nee | Of de locatie of vereniging dekt. |
| `Noodplan` | tekstblok | Wat je doet bij brand, stroom of een zoekgeraakte speler. |
| `Privacy` | ja/nee | Of de print privé blijft. `Ja` verbergt namen. |
| `Budget` | getal | Het bedrag dat je te besteden hebt. |
| `Leeftijd` | keuze | `8-12`, `12-16`, `16+`, `18+` of `familie`. |
| `Groep` | getal | Het aantal spelers. Je kunt dit in de tool aanpassen. |
| `Teams` | getal | Het aantal teams. Je kunt dit in de tool aanpassen. |
| `Presentatoren` | getal | Het aantal mensen dat de app bedient. Je kunt dit in de tool aanpassen. |
| `Print` | lijst | Wat je wilt printen, gescheiden door een pijp. |
| `Checklist` | lijst | Wat je vóór de start afvinkt. |
| `Reserve` | tekstblok | Het algemene plan B. |

## De eigenschappen

Een eigenschap begint met `####`. Heeft de tool meer soorten, zet dan de soort voor
de dubbele punt, zoals `#### Taak: kluis testen`.

### Taak

| Sleutel | Type | Wat je invult |
|---------|------|---------------|
| `Wie` | tekst | De verantwoordelijke. |
| `Wanneer` | tekst | Hoe laat de taak klaar moet zijn. |
| `Status` | keuze | `Open`, `Bezig` of `Klaar`. |

### Materiaal

| Sleutel | Type | Wat je invult |
|---------|------|---------------|
| `Aantal` | getal | Hoeveel je nodig hebt. |
| `Waar` | tekst | Waar het ligt. |
| `Opdracht` | tekst | Bij welke opdracht het hoort. |
| `Wie` | tekst | Wie het meeneemt. |
| `Status` | keuze | `Open`, `Bezig` of `Klaar`. |

### Crew

| Sleutel | Type | Wat je invult |
|---------|------|---------------|
| `Rol` | tekst | Spelleider, camera, geluid of iets anders. |
| `Telefoon` | tekst | Het nummer voor die dag. |
| `Status` | keuze | `Open`, `Bezig` of `Klaar`. |

### Locatie

| Sleutel | Type | Wat je invult |
|---------|------|---------------|
| `Adres` | tekst | Het adres. |
| `Binnen` | ja/nee | Of deze plek binnen is. |
| `Parkeren` | ja/nee | Of er parkeerruimte is. |
| `OV` | tekst | De dichtstbijzijnde halte. |
| `Toegankelijk` | ja/nee | Of iedereen naar binnen kan. |
| `Vergunning` | ja/nee | Of de vergunning geregeld is. |
| `Wie` | tekst | De contactpersoon. |
| `Status` | keuze | `Open`, `Bezig` of `Klaar`. |

### Checklist

| Sleutel | Type | Wat je invult |
|---------|------|---------------|
| `Klaar` | ja/nee | Of het punt al gedaan is. |
| `Wie` | tekst | Wie het doet. |

### Budgetpost

| Sleutel | Type | Wat je invult |
|---------|------|---------------|
| `Bedrag` | getal | Het bedrag in euro. |
| `Soort` | keuze | `Kost` of `Dekking`. |
| `Betaald` | ja/nee | Of de post betaald is. |
| `Status` | keuze | `Open`, `Bezig` of `Klaar`. |

## De opdrachtregels

Deze sleutels staan direct onder `## Opdracht`, niet onder `### Productie`.

| Sleutel | Type | Wat je invult |
|---------|------|---------------|
| `Tijd` | duur | De geplande duur, bijvoorbeeld `20m`. |
| `Materiaal` | lijst | Nodig materiaal, bijvoorbeeld `4 enveloppen | 1 kluis`. |
| `Crew` | lijst | Wie helpt, bijvoorbeeld `Tiamo (spelleider) | Noor (camera)`. |
| `Opzet` | tekstblok | De stappen voor de voorbereiding. |
| `Reserve` | tekstblok | Het alternatief bij regen of uitval. |
| `Checklist` | lijst | Wat je vóór deze opdracht afvinkt. |
| `Print` | lijst | Wat je voor deze opdracht print. |
| `Binnen` | ja/nee | Of de opdracht binnen is. |

Een opdracht met `Binnen => Nee` en zonder `Reserve` geeft een waarschuwing in
de app. Zo verdwijnt een natte buitenopdracht niet stil.

## Printcentrum

De app maakt elf soorten print. Elk vel gebruikt het thema en heeft een snij-
of vouwhint.

| Print | Formaat | Wat je krijgt |
|-------|---------|---------------|
| `draaiboek` | A4 | Tijd, materiaal, crew, opzet en het binnenalternatief. |
| `pocket` | A4, klein | Dezelfde inhoud in een klein lettertype. |
| `briefgeld` | A4 | Briefjes van € 50, € 100, € 250 en € 500. |
| `jokers` | A4 | Acht jokers per vel, elk met een eigen code. |
| `vrijstellingen` | A4 | Groen, zwart en groep. |
| `enveloppen` | A4 | Voor de molbrief, hints en opdrachten. |
| `molboekjes` | A5 | Eén per speler, met naam en vier rondes. |
| `testformulieren` | A4 | Voor de papieren test, met een correctiesleutel. |
| `naamkaartjes` | A4 | Voor spelers en crew. |
| `bordjes` | A4 | De test, de executie, de briefing en een richting. |
| `checklist` | A4 | Taken, materiaal en de tijdlijn. |

De optie `Privacy => Ja` laat namen weg uit de molboekjes. De app print nooit
zelf. Hij opent een printbare pagina en jij kiest **Afdrukken**.

## Grote groepen

| Grootte | Advies |
|---------|--------|
| 3 tot 6 | Eén groep en één spelleider. |
| 7 tot 16 | Twee teams en één helper. |
| 17 tot 40 | Vier teams en meerdere spelleiders. |
| 41 tot 80 | Acht teams, een leider per plek en een centrale host. |
| 80 plus | Alleen met een draaiboek, crew en centrale techniek. |

Boven 40 spelers waarschuwt de app. Het scherm is dan minder leesbaar en de
test duurt langer. Een tweede presentator opent dezelfde sessie in een eigen
venster.

De aantallen groep, teams en presentatoren zijn in de tool instelbaar. De keuze
staat in de sessie en blijft na een herlaad staan. De app blokkeert een andere
keuze niet. Het advies is een richtlijn.

Elke groep heeft een eigen portofoonkanaal en een eigen stand. Je beheert ze in
het tabblad **Groepen en kanalen**. De kamercode van de sessie is de basis van
de kanaalnaam. Spelers zien alleen het kanaal van hun eigen groep. De host ziet
alle kanalen. Wijs elke speler toe met **Groep van ...**. Zonder groep kan
een speler niet sturen. De stand staat per groep. Een papieren groep voeg je
later samen. Zie
[De avond voorbereiden](/handleiding/productie#groepen-en-kanalen).

## Leeftijd

De leeftijd is een filter op de bibliotheek en de standaardwaarden. Het is geen
blokkade. De organisator beslist.

| Leeftijd | Wat de app aanpast |
|----------|--------------------|
| `8-12` | Korte opdrachten, geen geld, geen dilemma's en geen uitsluiting. |
| `12-16` | Teams en een langere test, zonder alcohol en zonder enge plekken. |
| `16+` | De volledige set met geld en dilemma's. |
| `18+` | Alles, met verantwoorde dilemma's. |
| `familie` | Gemengde teams, korte rondes en geen uitsluiting. |

## Technische details

- De schema's staan in `src/core/widm/schemas.ts` onder `productie`.
- De rekenregels staan in `src/core/productie/`.
- De print wordt uit dezelfde definitie gemaakt als het scherm.
- Een print bevat geen scripts en gebruikt alleen lokale gegevens.
- De stand van de checklist staat in de sessie onder `extra.productie`.
- Het logboek en de terugblik zijn tekst met vaste koppen, zodat je ze kunt
  bewaren of in een verslag kunt plakken.

Werkt een sleutel niet? Kijk naar de melding in de editor. De naam van de
melding staat in de [formaatreferentie](/formaten/widm).
