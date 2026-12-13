# Hoofdkwartier

Je wilt meekijken bij een opdracht. Een laserparcours, een sluiproute, een
kamer waar iets stiekem moet gebeuren. Spelers zetten hun telefoon of laptop
neer en jij ziet ze in één raster. Daarnaast kun je chatten, notities klaarzetten,
statussen bijhouden en opnames maken voor later.

De kortste route: zet een `### Hoofdkwartier`-blok in je pakket, open de
spelleider en druk op **Start het hoofdkwartier**. Deel de spelerslink. Elke
speler kiest zijn kanaal en zet zijn camera aan.

Je hoeft niets aan te zetten. Opnemen staat standaard aan en je kunt alles
tijdens de avond nog veranderen.

## Wanneer gebruik je dit

- **Je wilt de groep stiekem volgen.** Elke speler opent zijn camera en jij ziet
  alle kanalen naast elkaar.
- **Je wilt reacties bewaren.** Je neemt het beeld op en gebruikt het later in
  de afterparty.
- **Je wilt met de groep praten zonder naar ze toe te lopen.** De chat en de
  notities zitten in hetzelfde scherm.

## Zo gebruik je het

1. Open de spelleider en zoek het blok **Het hoofdkwartier**.
2. Druk op **Start het hoofdkwartier**. De kamer opent en de kanalen verschijnen.
3. Deel de spelerslink of de QR met de groep. Iedereen die al is toegelaten,
   ziet het hoofdkwartier op zijn telefoon.
4. Een speler kiest een kanaal en drukt op **Camera aanzetten**. De browser
   vraagt om camera en microfoon. Daarna staat het beeld in jouw raster.
5. Klik op een tegel om hem groot te maken, het geluid aan of uit te zetten,
   een snapshot te maken of een opname te starten.
6. Gebruik **Neem het raster op** om alle tegels tegelijk vast te leggen.
7. Met **Stop het hoofdkwartier** stoppen alle camera's. De chat en de
   opnamegegevens blijven als herinnering in de sessie staan.

Een kanaal kan ook zonder camera. Zet **Camera => Nee** en gebruik het kanaal
als chat, als notitie of als statusbord. Zo is het hoofdkwartier net zo goed
een coördinatiepunt voor de organisatie.

## Kanalen

Elk kanaal is een eigen tegel met een eigen naam, kleur en inhoud. Je maakt ze
in het pakket met een `#### Kanaal`-eigenschap. Zonder eigenschappen maakt de app het
aantal uit `Kanalen`, met namen als **Camera 1** en **Camera 2**.

Per kanaal stel je in:

- **Bron**: camera, scherm of beide.
- **Camera** en **Audio**: of dat kanaal beeld en geluid mag sturen.
- **Chat**: of spelers in dat kanaal kunnen chatten.
- **Notitie**: een korte opdracht of aanwijzing die altijd in beeld staat.
- **Status**: knoppen zoals **Bezig**, **Klaar** en **Hulp nodig**. Je kiest
  zelf de woorden.
- **Spelers**: wie op dit kanaal mag. Laat je dit leeg, dan mag iedereen.
- **Opnemen**: of dit kanaal opgenomen mag worden.
- **Kleur**: de accentkleur van de tegel.
- **Apparaten**: hoeveel camera's er tegelijk op mogen. Nul betekent
  onbeperkt.

Je kunt kanalen tijdens de avond toevoegen, hernoemen, verplaatsen en
verwijderen. Dat gebeurt allemaal in het paneel, zonder je pakket opnieuw te
laden.

## Chat, notities en status

De chat werkt per kanaal. Bovenaan staat een vak voor een mededeling aan alle
camera's. Die komt bij iedereen binnen, ook als een kanaal dicht is.

Een notitie is een vaste regel onder de kanaalnaam. Handig voor een
veiligheidslijn, een aanwijzing of een check die de spelleider moet doen.

Met **Status** zet je per kanaal of per camera een label. De spelers zien de
status van hun eigen kanaal. De spelleider ziet ze allemaal.

## Opnames

Opnemen staat standaard aan. Kies **Neem op** op een tegel om dat beeld en
geluid vast te leggen. Kies **Neem het raster op** om alle tegels als één
video vast te leggen. De opname stopt automatisch na `MaxDuur` als je die
instelt. Nul betekent onbeperkt.

Elke opname wordt meteen gedownload als videobestand. Dat is WebM, of MP4 als
de browser dat beter kan. Daarnaast blijft de
naam, het kanaal en de duur in de sessie staan, zodat de opname op de tijdlijn
van [Herinneringen](/tools/herinneringen) terugkomt. Zo heb je na het feest
iets om terug te kijken.

Met `MaxOpnames` bepaal je hoeveel opnames je maximaal bewaart. Nul betekent
onbeperkt. Met `Opslag => Nee` verberg je de opnameknoppen.

## Meerdere controlekamers

Je kunt meer dan één `### Hoofdkwartier`-blok in je pakket zetten. Elk blok is
een eigen controlekamer met eigen kanalen, chat en opnames. Handig als je met
twee groepen speelt, of als de ene kamer de keuken is en de andere het bos.

Je kunt ze tegelijk open hebben. De speler ziet ze allebei en kiest waar hij
zijn camera neerzet. De spelleider ziet per kamer een eigen raster.

## Indeling

De spelleider kiest de indeling live:

- **Kolommen**: automatisch of een vast aantal.
- **Tegelgrootte**: klein, normaal, groot of volle breedte.
- **Namen tonen**, **Tijd tonen**, **Status tonen** en **Notities tonen**.

De instellingen gelden per controlekamer en blijven in de sessie bewaard.

## Spelers

Een speler ziet alleen wat hij nodig heeft. Staat hij op een kanaal, dan ziet
hij zijn eigen camera, zijn status, de notitie en de chat. Hij kan op elk
moment stoppen of van kanaal wisselen. Een kanaal zonder camera verschijnt ook
bij de speler, zodat hij de notitie en de chat kan lezen.

Met `ZelfKiezen => Ja` kiest een speler zelf een kanaal. Zet je dit uit, dan
wijst de spelleider de plekken toe. Zet de naam van de speler in **Spelers** bij
het kanaal. Je kunt een camera die al binnen is ook verplaatsen: kies in de
tegel een ander kanaal in de lijst. Een speler die geen camera wil, kan gewoon
meelezen en de notities gebruiken.

## Alle sleutels

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Naam` | tekst | `Hoofdkwartier` | Naam van de kamer in het draaiboek. |
| `Video` | ja/nee | `Ja` | Camera's toestaan. |
| `Audio` | ja/nee | `Ja` | Geluid toestaan. |
| `Opnemen` | ja/nee | `Ja` | Opnames toestaan. |
| `MaxDuur` | duur | `0s` | Automatische stop. Nul betekent onbeperkt. |
| `Indicator` | ja/nee | `Nee` | Een zichtbare opnamemarkering tonen. |
| `Kwaliteit` | keuze | `480p` | `360p`, `480p`, `720p`, `1080p` of `eigen`. |
| `Breedte` | getal | `640` | Breedte bij `Kwaliteit => eigen`. |
| `Hoogte` | getal | `480` | Hoogte bij `Kwaliteit => eigen`. |
| `Fps` | getal | `15` | Beelden per seconde. |
| `Kolommen` | getal | `0` | Aantal kolommen. Nul betekent automatisch. |
| `Tegel` | keuze | `normaal` | `klein`, `normaal`, `groot` of `vol`. |
| `ToonLabels` | ja/nee | `Ja` | Kanaalnamen in de tegels. |
| `ToonKlok` | ja/nee | `Ja` | Tijd in de tegels. |
| `ToonStatus` | ja/nee | `Ja` | Status in de tegels. |
| `Chat` | ja/nee | `Ja` | Chat in de kamers. |
| `Notities` | ja/nee | `Ja` | Notities tonen. |
| `ZelfKiezen` | ja/nee | `Ja` | Spelers kiezen hun eigen kanaal. |
| `Opslag` | ja/nee | `Ja` | Opnameknoppen tonen. |
| `Raster` | ja/nee | `Ja` | Het raster als geheel opnemen. |
| `Kanalen` | getal | `4` | Aantal lege camerakanalen zonder eigenschappen. Geen bovengrens. |
| `MaxTekens` | getal | `500` | Maximale berichtlengte. Nul betekent onbeperkt. |
| `Geschiedenis` | getal | `0` | Eerdere berichten tonen. Nul betekent alles in het archief. De live-snapshot houdt de laatste berichten die in één bericht passen. |
| `MaxOpnames` | getal | `0` | Maximale opnames. Nul betekent onbeperkt. |
| `Welkom` | tekstblok | leeg | Korte uitleg op de telefoon van de speler. |
| `Volgorde` | lijst | leeg | Volgorde van de kanalen. |

Een `#### Kanaal`-eigenschap heeft deze sleutels:

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Bron` | keuze | `Camera` | `Camera`, `Scherm` of `Beide`. |
| `Camera` | ja/nee | `Ja` | Beeld toestaan. |
| `Audio` | ja/nee | `Ja` | Geluid toestaan. |
| `Chat` | ja/nee | `Ja` | Chat toestaan. |
| `Notitie` | tekstblok | leeg | Vaste aanwijzing. |
| `Status` | lijst | `Bezig \| Klaar` | Keuzes voor de statusknop. |
| `Spelers` | lijst | leeg | Wie op dit kanaal mag. Leeg betekent iedereen. |
| `Opnemen` | ja/nee | `Ja` | Opnemen toestaan. |
| `Kleur` | kleur | automatisch | Accentkleur van de tegel. |
| `Apparaten` | getal | `0` | Maximum aantal camera's. Nul betekent onbeperkt. |

## Voorbeeld

```text
### Hoofdkwartier
Naam => Controlekamer
Video => Ja
Audio => Ja
Opnemen => Ja
MaxDuur => 0s
Indicator => Nee
Kwaliteit => 480p
Breedte => 640
Hoogte => 480
Fps => 15
Kolommen => 0
Tegel => normaal
ToonLabels => Ja
ToonKlok => Ja
ToonStatus => Ja
Chat => Ja
Notities => Ja
ZelfKiezen => Ja
Opslag => Ja
Raster => Ja
Kanalen => 4
MaxTekens => 500
Geschiedenis => 0
MaxOpnames => 0
Welkom => Zet je telefoon neer en laat hem staan.
Volgorde => Laserparcours | Keuken

#### Kanaal: Laserparcours
Bron => Camera
Camera => Ja
Audio => Ja
Chat => Ja
Notitie => Blijf achter de lijn.
Status => Bezig | Klaar | Hulp nodig
Spelers => Tiamo | Noor
Opnemen => Ja
Kleur => #e4572e
Apparaten => 0

#### Kanaal: Keuken
Bron => Scherm
Camera => Ja
Audio => Nee
Chat => Ja
Notitie => De sleutel ligt in de lade.
Status => Bezig | Klaar
Opnemen => Ja
Apparaten => 2
```

Dit pakket levert twee kanalen. De volgorde uit `Volgorde` gaat voor. Bestaat
een kanaal niet, dan slaat de app die naam over.

## Technische details

Het hoofdkwartier gebruikt `getUserMedia` voor camera's en `getDisplayMedia`
voor een gedeeld scherm. Het beeld gaat rechtstreeks tussen de apparaten via
WebRTC (Trystero). Er is geen server die video opslaat.

Een camera-apparaat stuurt zijn aanmelding als `hoofdkwartier:apparaat` naar de
host, met het kanaal, de bron en of beeld en geluid aan staan. De host bewaart
de stand in de sessie onder `extra.hoofdkwartier`, als een map per tool-id.
Stoppen verplaatst de kamer naar `extra.hoofdkwartierArchief`.

Een speler of camera ziet een projectie zonder technische peer-id's. De host
ziet de volledige staat. De chat, status en notities gaan mee in de
momentopname die de spelleider toch al verstuurt.

Een opname gebruikt `MediaRecorder`. De host bewaart alleen de naam, het
kanaal, de duur en de bestandsgrootte in de sessie. Het bestand zelf
downloadt meteen naar de computer. Zo blijft de sessie klein en houd je toch
een bestand om terug te kijken.

Camera's werken alleen in een beveiligde context. Op `https` en op
`localhost` werkt het. Op een gewoon `http`-adres op je netwerk blokkeert de
browser de camera. De app zegt dat en laat de rest van het hoofdkwartier
gewoon werken.
