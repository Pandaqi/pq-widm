# Code

Je wilt een deur, kluis of hek open laten gaan met een code. Of je wilt een
reeks codes achter elkaar zetten, zoals in een escape room. De code-tool doet
dat met grote invoervelden, pogingen, hints en een ontsluitingsbericht.

De kortste route: zet een `### Code`-blok met één of meer `#### Slot`-eigenschappen in
je pakket, open de spelleider en druk op **Start de code**. Daarna typt een
speler de code op zijn telefoon.

## Wanneer gebruik je dit

- **Een escaperoom met meerdere sloten.** Elk slot heeft een eigen code en de
  groep opent ze in een vaste volgorde.
- **Een woordpuzzel met losse letters.** Meerdere velden vormen samen één code.
  De app plakt ze aan elkaar of vergelijkt ze los.
- **Een kluis met een beperkt aantal pogingen.** Na drie foute pogingen komt er
  een hint en daarna gaat het slot op slot.

## Zo gebruik je hem

1. Open de spelleider en zoek het blok **De code**.
2. Controleer de sloten en de volgorde. Staat er iets niet goed, pas dan je
   pakket aan.
3. Druk op **Start de code**.
4. Een speler opent de spelerpagina en typt de code in.
5. Na een goed antwoord zie je het ontsluitingsbericht. Met **Volgende slot**
   ga je door naar het volgende slot.
6. Met **Ontgrendel slot** open je een slot als de spelleider. Met
   **Reset slot** begin je dat slot opnieuw.
7. Met **Stop de code** beëindig je de hele reeks.

De telefoon van de speler toont de opdracht, de labels en de hint. De
projectie toont dezelfde opdracht zonder het juiste antwoord.

## Eén slot

Het kleinste slot heeft één invoerveld:

```text
#### Slot: hek
Kop => Het hek
Tekst => Voer de code van het hek in.
Type => Getal
Code => 4711
Pogingen => 3
```

`Pogingen => 3` geeft de speler drie kansen. Daarna staat er **Gefaald. Je
pogingen zijn op.** en moet de spelleider het slot resetten of ontgrendelen.
Met `Pogingen => 0` mag de speler onbeperkt proberen.

Met `Hint => Kijk op het bord.` en `HintNa => 2` verschijnt de hint pas na de
tweede fout. Met `ToonLengte => Ja` ziet de speler **Verwacht 4 tekens.**

## Meerdere velden

Een kluis met drie draaiknoppen krijgt drie velden:

```text
#### Slot: kluis
Kop => De kluis
Velden => 3
Labels => Jaartal | Naam | Stad
Code => 1932 | Noor | Amsterdam
```

Elk veld wordt apart vergeleken. Is één veld leeg, dan springt de app naar dat
veld en telt de poging niet.

## Eén veld voor alle delen

Soms typt de speler één code die uit delen bestaat. Zet dan `Samenvoegen => Ja`.
De delen worden met `Scheidingsteken` aan elkaar geplakt.

```text
#### Slot: telefoon
Kop => De telefoon
Samenvoegen => Ja
Scheidingsteken => -
Code => 06 | 1234 | 5678
```

De speler mag `06-1234-5678` typen. `0612345678` mag ook, want zonder
scheidingsteken is de code nog steeds eenduidig. Een half scheidingsteken,
zoals `061234-5678`, maakt ook niet uit: het teken is een leeshulp.

## Normalisatie

De app is vriendelijk voor spelers die een spatie of hoofdletter vergeten. Bij
het vergelijken gebeurt dit:

- hoofdletters en accenten tellen niet mee, dus `Café` en `cafe` zijn gelijk
- spaties aan het begin en eind vallen weg
- met `Spaties => Negeren` vallen alle spaties weg, met `Behouden` blijven
  spaties binnenin staan
- leestekens aan het begin en eind vallen altijd weg
- met `Leestekens => Nee` vallen ook leestekens in het midden weg, met
  `Leestekens => Ja` blijven ze staan
- bij `Type => Getal` mag je een komma of een punt als decimaalteken gebruiken,
  en duizendtallen met een punt of komma worden genegeerd

Deze regels staan in een eigen testtabel, zodat een spatie nooit per ongeluk
een goede code afkeurt.

## Pogingen en feedback

- Na een fout antwoord worden de velden leeg en gaat de focus terug naar het
  eerste veld.
- De melding verschijnt in een live region, zodat een schermlezer hem voorleest.
- Bij de laatste poging staat er **Dit is je laatste poging.**
- `FeedbackGoed` en `FeedbackFout` bepalen de tekst. `Einde` bepaalt de tekst
  als de pogingen op zijn.
- `Vrijgave` is het scherm na een goed antwoord.
- De spelleider kan altijd ontgrendelen en resetten. Dat staat in het log.

## Een reeks

Met `Volgorde => hek | kluis | deur` speelt de tool de sloten in die volgorde.
Zonder `Volgorde` geldt de volgorde van het bestand. De speler ziet **Slot 2 van
3**.

`Volgende => kluis` op een slot bepaalt het volgende slot. Zo mag je een eigen
spoor maken dat afwijkt van de volgorde. Bestaat dat slot niet, dan geeft de
editor een fout met het regelnummer.

Na het laatste slot is de reeks klaar. Met `Afsluiten => Automatisch` ga je
meteen verder. Met `Handmatig` wacht de tool op de spelleider.

## De mastercode

Met `Mastercode => 0000` heeft de spelleider een noodcode. Vul die in bij
**Mastercode** en druk op **Ontgrendel met mastercode**. Elk slot gaat open en
het log zegt dat de spelleider de mastercode gebruikte.

Een code in een pakket is nooit echt geheim. Iemand die het bestand opent, kan
het antwoord lezen. Dat is prima voor een escape room. De avond vertrouwt op de
afspraak dat niemand spiekt, en de mastercode redt een vastgelopen slot.

## Geluid en timer

Met `Geluid => Ja` op de tool speelt er een geluid bij goed en fout. Per slot
kies je met `Geluid` uit `Goed`, `Fout`, `Alarm` of `Geen`. Zonder keuze geldt
de standaard van de tool.

Met `StopTimer => hoofdklok` stopt de timer met die naam zodra het slot
opengaat. Staat die timer niet in het pakket, dan werkt het slot gewoon door
en gebeurt er met de timer niets.

Met `Scherm => …` noteer je welke scène bij dit slot hoort. Staat die scène in
een `### Schermen`-blok, dan toont de projector die scène zolang het slot
actief is. De scène wordt op naam of id gevonden. Zonder match toont de
projector het slot zelf.

## Alle sleutels van het Code-blok

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Naam` | tekst | `Code` | Naam van de tool in het draaiboek. |
| `Volgorde` | lijst | alle slots in bestandsvolgorde | Volgorde van de sloten. |
| `Mastercode` | tekst | leeg | Noodcode voor de spelleider. Opent elk slot. |
| `Geluid` | ja/nee | `Ja` | Feedbackgeluid. |
| `Thema` | tekst | pakketthema | Aanbeveling voor de hele app. |
| `Afsluiten` | `Automatisch`, `Handmatig` | `Automatisch` | Na het laatste slot verder of wachten. |

## Alle sleutels van een Slot

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Kop` | tekst | `Code` | Grote titel boven de invoer. |
| `Tekst` | tekstblok | leeg | Uitleg boven de invoer. |
| `Type` | `Tekst`, `Getal` | `Tekst` | Invoertype en toetsenbord. |
| `Code` | tekst of lijst | verplicht | Het juiste antwoord. Een lijst bij meerdere velden. |
| `Velden` | getal | `1` | Aantal invoervelden. |
| `Labels` | lijst | leeg | Label per veld. |
| `Placeholders` | lijst | leeg | Placeholder per veld. |
| `Opmerkingen` | lijst | leeg | Kleine hint per veld. |
| `Samenvoegen` | ja/nee | `Nee` | Eén invoerveld voor alle delen. |
| `Scheidingsteken` | tekst | leeg | Tussen de delen bij `Samenvoegen`. |
| `Pogingen` | getal | `0` | Aantal pogingen. Nul betekent onbeperkt. |
| `Hint` | tekst | leeg | Hint na een fout antwoord. |
| `HintNa` | getal | `1` | Toon de hint vanaf deze poging. |
| `ToonLengte` | ja/nee | `Nee` | Toon **Verwacht N tekens**. |
| `FeedbackGoed` | tekst | `Goed!` | Bericht bij succes. |
| `FeedbackFout` | tekst | `Niet juist. Probeer opnieuw.` | Bericht bij een fout. |
| `Vrijgave` | tekst | `Gefeliciteerd!` | Scherm na succes. |
| `Volgende` | tekst | leeg | Naam van het volgende slot. |
| `Geluid` | `Goed`, `Fout`, `Alarm`, `Geen` | algemeen | Geluid voor dit slot. |
| `StopTimer` | tekst | leeg | Naam van de timer die stopt bij succes. |
| `Scherm` | tekst | leeg | Scène die de projector toont zolang dit slot actief is. |
| `Knop` | tekst | `Verstuur` | Tekst op de knop. |
| `Einde` | tekst | `Gefaald. Je pogingen zijn op.` | Bericht na de laatste poging. |
| `Leestekens` | ja/nee | `Nee` | Leestekens in het midden van een antwoord negeren. |
| `Spaties` | `Negeren`, `Behouden` | `Negeren` | Alle spaties weg of alleen trimmen. |

## Voorbeeld

```text
### Code
Naam => De kluis
Volgorde => hek | kluis
Mastercode => 0000
Geluid => Ja
Thema => basis
Afsluiten => Automatisch

#### Slot: hek
Kop => Het hek
Tekst => Voer de code in die je op het bord vond.
Type => Getal
Code => 4711
Pogingen => 3
Hint => Kijk op het bord.
HintNa => 2
ToonLengte => Ja
Placeholders => Voer de code in.
Vrijgave => Het hek zwaait open.
Volgende => kluis
Knop => Open
StopTimer => hoofdklok

#### Slot: kluis
Kop => De kluis
Velden => 3
Labels => Jaartal | Naam | Stad
Code => 1932 | Noor | Amsterdam
Pogingen => 2
```

## Technische details

De spelleider beoordeelt elk antwoord. De telefoon stuurt alleen de invoer en
krijgt daarna een projectie terug. Die projectie bevat nooit `Code` of de delen
ervan. Een speler kan dus niet met een aangepaste client het antwoord opvragen.

De stand staat in de sessie onder `extra.code`. Een herlaad van de spelleider
of een speler verliest de pogingen en de geopende sloten niet. De invoervelden
op de telefoon zijn wel leeg na een herlaad, want wat iemand typte hoeft niet
bewaard te blijven.

Op een scherm van 320 pixels passen de velden en de knoppen onder elkaar. De
knop is minstens 48 pixels hoog en staat op mobiel onderaan binnen
duimbereik. Enter verstuurt en Tab gaat naar het volgende veld. Een foutmelding
komt in een live region en de focus blijft bij de invoer.

De code werkt volledig offline. Geluid gebruikt dezelfde ontgrendeling als de
timer en de schermen: pas na de eerste tik in de app mag er audio spelen. Een
waarschuwing bij het verlaten van de pagina verschijnt zolang een slot op een
antwoord wacht.

### Eigen weergave via pakketcode

Een pakket kan de losse codepagina vervangen met `app.override('code', …)` in
`code/main.js`. De override krijgt `ctx.tool` met `summary()`, `state()` en
`command(naam, waarde)`. De commando's zijn `volgende`, `ontgrendel`, `reset`,
`resetSlot`, `master` en `antwoord`. `ctx.waarden` bevat de Code-instellingen
en onder `eigenschappen` de `#### Slot`-eigenschappen. Zonder override blijft de
standaardweergave. De override vervangt de losse pagina, niet het
spelleiderpaneel.
