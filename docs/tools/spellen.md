# Spellen en geld

Je wilt jokers uitdelen, de pot bijhouden, een veiling draaien of koffers
openen. De tool **Spellen** bundelt die systemen in één paneel. Je zet alleen aan
wat je nodig hebt. De rest blijft onzichtbaar.

De kortste route: zet een `### Spellen`-blok in je pakket, open de spelleider en
kies het tabblad **Spel**. Daarna geef je jokers uit, houd je de pot bij en
doorloop je de veiling of de koffers.

## Pot, penningmeester en afvallers op het dashboard

De pot, de penningmeester en de afvallers staan ook op het dashboard. Je hoeft
de tool dus niet te openen om te zien hoe de groep ervoor staat. De tool blijft
de plek waar je geld boekt, jokers uitgeeft en de jury laat stemmen.

## Zo gebruik je het

1. Open de spelleider en zoek het blok **Spellen**.
2. Controleer welke systemen aan staan. Een systeem dat uit staat, heeft geen
   knop en geen teller.
3. Geef jokers, pasvragen en verdubbelaars uit bij **Bezit**.
4. Boek geld bij **Pot**. De pot is het geld van de groep.
5. Draai een veiling, kies een koffer of start een bom als je die systemen hebt
   aangezet.
6. Laat afgevallen spelers stemmen bij **Jury**.
7. Druk op **Laatste stap terug** als je een fout maakt. Elke wijziging staat
   in het log.

De stand staat in de sessie, onder `extra.spellen`. De pot van de sessie en de
pot van de spellenstand blijven gelijk. Een speler ziet zijn eigen bezit in de
test, maar opent deze tool niet zelf. De spelleider is de baas over elke
uitbetaling.

## Jokers, pasvragen en verdubbelaars

Een joker is een munt voor een hint, een extra antwoord of een bedrag. Een
pasvraag slaat één testvraag over. Een verdubbelaar laat één antwoord dubbel
tellen.

Bij **Bezit** zie je per speler hoeveel hij heeft. Met **+1** en **-1** pas je
de teller aan. De app weigert een stand onder nul. Je kunt ook een joker
inzetten op een vraag. Vul dan de speler, de vraag en het antwoord in. Zonder
antwoord blijft de joker behouden, met een melding.

Een joker inzetten kost één joker. De inzet komt in het log met de vraag erbij.
Een verdubbelaar werkt hetzelfde, maar dan voor de punten van die vraag. Een
pasvraag verdwijnt bij gebruik en de vraag komt op de lijst met overgeslagen
vragen.

In de test ziet de speler zijn pasvragen, verdubbelaars, jokers en geld. Kiest
hij een pasvraag of verdubbelaar, dan boekt de host het bezit af en komt de
keuze in het sessielog. Een goed antwoord met een verdubbelaar telt dubbel. Een
pasvraag telt als leeg, niet als fout.

Met `Inzet` zet je een vast geldbedrag per vraag klaar. De speler drukt in de
test op **Inzet** en het bedrag gaat van zijn geld naar de pot. Bij een goed
antwoord krijgt hij het dubbele terug. Bij een fout antwoord blijft zijn inzet
in de pot. De host rekent alle open inzetten af als de test sluit.

Je kunt een joker ook ruilen of uitbetalen. Kies bij **Joker ruilen of
uitbetalen** de gever, de ontvanger, het aantal en een prijs. De koper betaalt
de prijs uit zijn eigen geld. Met **Betaal joker uit** gaat één joker naar de pot
en ontvangt de speler het bedrag dat je invult.

## Vrijstellingen

Er zijn drie soorten vrijstellingen.

- **Groen** maakt de speler veilig bij de volgende executie.
- **Zwart** laat de speler kiezen wie er afvalt.
- **Groep** maakt een heel team veilig.

Geef een vrijstelling bij **Bezit**. Met **Vrijstelling gebruiken** boek je er
één af. Bij zwart kies je eerst een doelwit. Bij groep kies je de houder en
beschermt de app zijn hele team. Zonder doelwit
weigert de app de actie.

Een vrijstelling verloopt aan het eind van de aflevering als je dat zo hebt
ingesteld. De spelleider kan hem ook handmatig laten staan.

## Pot en schulden

De **pot** is wat de groep samen verdient. De penningmeester beheert de pot.
In oude pakketten heet dit veld `Kas`. De app leest die naam nog steeds.
Een speler kan een eigen bedrag hebben. Schulden staan apart en mogen onder nul
komen, de pot niet.

Bij **Pot** boek je een bedrag bij de pot, betaal je uit de pot of verplaats je
geld naar een speler. Elke mutatie krijgt een reden en een tijd. De laatste
mutaties staan onder het formulier.

Met **Wissel penningmeester** kies je een andere speler. De pot blijft staan,
de rol gaat naar de nieuwe penningmeester en het log legt de wissel vast.

De munteenheid staat standaard op euro. Je kunt in het pakket een andere naam
zetten. De app rekent altijd met hele getallen.

## Veiling

Een veiling heeft een kavel, een startbod en een stap. De spelers brengen een
bod uit. Het hoogste bod wint. Een bod boven het geld van de speler is ongeldig.

Met **Nieuwe veiling** maak je een lege veiling. Daarna kies je een speler, vul
je een bod in en druk je op **Bod uitbrengen**. Met **Sluit veiling** gaat de
veiling dicht. De winnaar en het bedrag blijven in het overzicht staan.

Met **Start klok** loopt de veilingklok zichtbaar af. De klok stopt op nul en de
spelleider sluit de veiling daarna zelf. Met **Stop klok** zet je hem eerder
stil.

## Koffers

Een koffer heeft een bedrag en kan dicht of open zijn. De eerste speler die een
koffer kiest, houdt hem. Een tweede speler kan de koffer daarna stelen.

Met **Drie koffers maken** zet je een eenvoudige set klaar. Kies een koffer en
druk op **Kies**, **Open** of **Steel**. Een gestolen koffer gaat naar de nieuwe
speler. De oude eigenaar raakt hem kwijt.

## Bommen

Een bom kost tijd of geld als hij afgaat. Met **Start** begint de klok. Met
**Tik 10 seconden** gaat de tijd tien seconden omlaag. Met **Stop** zet je de
bom stil.

Een zichtbare bom laat de tijd zien. Een verborgen bom telt stilletjes door. De
spelleider ziet altijd de stand.

## Dilemma's

Een dilemma heeft twee opties en twee gevolgen. Kies een dilemma, kies een
speler en kies **A** of **B**. De keuze en het gevolg komen in het log.

Gebruik dit voor een keuze die iemand anders raakt. De app dwingt geen morele
keuze af. De spelleider bepaalt wat er gebeurt.

## Jury en finale

De jury bestaat uit de afgevallen spelers. Vink bij **Spel** aan wie afgevallen
is. Daarna kunnen alleen die spelers stemmen.

Bij **Jury** kies je een stemmer en een doelwit. De stem zelf blijft geheim. Het
overzicht toont alleen het aantal stemmen per speler. Met **Jury: afgevallen**
of **Jury: tien mollen** kies je de variant.

De finale gebruikt dezelfde stand. Een finale zonder afgevallen spelers gaat
gewoon door met de overgebleven spelers.

## Molboekje

Elke speler kan een verdachte noteren. De notitie komt bij zijn eigen
molboekje. De jury en de finale kunnen die notities gebruiken. De mol wordt
nooit automatisch genoemd of uitgesloten.

## Alle sleutels

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Naam` | tekst | `Spellen` | Naam van het blok in het draaiboek. |
| `Munteenheid` | tekst | `euro` | Naam van de valuta in de UI. |
| `Pot` | keuze | `groep` | Wie het geld bezit: `groep`, `team` of `speler`. |
| `PotDoel` | getal | `0` | Doelbedrag van de pot. Nul betekent geen doel. |
| `Jokers` | ja/nee | `Nee` | Het jokersysteem aanzetten. |
| `Vrijstellingen` | lijst | leeg | `Groen`, `Zwart` en `Groep`, gescheiden door een pijp. |
| `Pasvragen` | ja/nee | `Nee` | Pasvragen aanzetten. |
| `Verdubbelaars` | ja/nee | `Nee` | Verdubbelaars aanzetten. |
| `Inzet` | getal | `0` | Vast geldbedrag voor een inzet op één testvraag. Nul betekent uit. |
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
| `Verloopt` | ja/nee | `Ja` | De vrijstelling verloopt aan het eind van de aflevering. |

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
GevolgA => >
  De groep verliest 100 euro.
GevolgB => >
  De groep wint een joker.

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
stand en geven een nieuwe stand terug, met een logregel en een geschiedenisregel.
De stand staat in `sessie.extra.spellen`, zodat de test, de executie en een
herlaad dezelfde stand zien. De losse tool schrijft die sessie weg. Zonder
sessie valt hij terug op `pqwidm:v1:spellen:<sessieId>`.

De bedragen zijn gehele getallen. De pot en het spelersgeld zijn aparte
rekeningen. Een joker kan punten of geld geven, maar nooit beide in één actie.
Een speler of team kan een schuld hebben. De pot kan niet onder nul.

Elke actie levert een `SpellenUitkomst` op met `ok`, `state` en een bericht. De
UI toont het bericht als de actie niet mag. De geschiedenis bewaart de vorige
stand, zodat **Laatste stap terug** precies één actie ongedaan maakt.

De test- en executiekoppeling gebruikt de spellenstand. De test leest jokers,
pasvragen, verdubbelaars, geld en het inzetbedrag uit deze stand. Een pasvraag,
verdubbelaar of inzet kost het bezit van de speler. Een testjoker kost een joker
uit deze stand en de host boekt hem per vraag af. Na het sluiten van de test
rekent de host open inzetten af. De pot van deze tool en `state.pot` van de
sessie blijven gelijk.

Bij de executie kan een zwarte vrijstelling een speler als afvaller aanwijzen.
Een groepsvrijstelling beschermt de houder en zijn teamgenoten. Het
uitvoeringspaneel toont per speler de beschikbare soorten, zodat je precies de
groene, zwarte of groepsvrijstelling afboekt die je kiest. De keuze gaat mee in
het executieplan, ook als de ranglijst een ander doelwit geeft.
