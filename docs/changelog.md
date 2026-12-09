# Wat er nieuw is

Dit is de changelog van PQ WIDM. Hij beschrijft wat je als gebruiker merkt, niet
welke bestanden er zijn aangepast.

**App-versie 0.1.0 · Formaatversie 1**

De app en het pakketformaat hebben elk hun eigen nummer. De app-versie gaat over
de knoppen en de tools. De formaatversie gaat over de tekst in je `.widm`-bestand.
Een pakket met formaatversie 1 werkt in elke app die versie 1 kent.

## 0.1.0

### Een avond in één bestand

Je importeert een `.widm`-tekstbestand of een `.widm-pakket` met code, thema en
beelden. De app controleert de tekst, bewaart het pakket op je apparaat en toont
de spelers, de mol en de opdrachten. Je kunt een pakket ook slepen of plakken.

### De test

Spelers maken de test op hun eigen telefoon, of om de beurt op één apparaat. De
spelleider ziet de voortgang, sluit de test en onthult de uitslag. Troeven,
tijd, straf, ranglijst, per-vraag-analyse en de afvaller zitten erin. Zonder
wifi kan een speler zijn resultaat als bestand inleveren.

### Schermen en projectie

Je zet scènes met tekst, kleur, beeld en geluid op een tweede venster. De
presentator bedient de volgorde met grote knoppen en sneltoetsen. Notities
blijven op het presentatorscherm staan.

### Executie

De executie speelt de uitslag kandidaat voor kandidaat, met groen en rood. De
mol komt pas in beeld als jij dat wilt. Projector, eigen scherm en handmatig
tempo zijn alle drie mogelijk.

### Timer

De timer telt af of op, kent fasen en beurten, en werkt als gewone klok, bom of
veilingklok. De tijd klopt na een herlaad of een slapende tab. Het alarm gaat
één keer af.

### Code

Sloten met één of meer velden, hints, pogingen, een mastercode en een reeks
codes achter elkaar. De speler typt op zijn telefoon, de spelleider houdt de
antwoorden geheim.

### Portofoon

Een tijdelijke chat per sessie, met een anonieme modus, een maximum per speler
en geschiedenis voor wie later binnenkomt. Stoppen bewaart de chat als
herinnering.

### Hoofdkwartier

Een controlekamer met camera's, gedeelde schermen, chat, notities, status en
opnames. Je kiest zelf de kanalen en de indeling. Opnames downloaden meteen.

### Mol en rollen

Persoonlijke rolcodes, een privécheck online en offline, molpost, hints op tijd
of met de hand, geheime opdrachten en een jokergrootboek. De gewone export laat
codes en geheimen weg.

### Spelleider en draaiboek

Het draaiboek opent bij **Start** de eerste tool van een opdracht en sluit hem
bij **Stop**. De pot, de stand met verborgen mol, het geluidsbord met zeven cues,
de noodknop, de preflight en het log met filters en export staan erbij.

### Pakketten

Drie kant-en-klare pakketten, een galerij met beelden, een pakket-editor, een
testloop met dummy-spelers en printmateriaal. Je kunt je eigen pakket als zip
downloaden.

### Opdrachtvormen en bibliotheek (M21)

Speurtochten met QR, GPS en codes, foto- en video-inzendingen, een knop met
een winnaar, de biecht, het molboekje en de hintwinkel. De bibliotheek heeft 36
voorbeelden in 10 categorieën. Elk voorbeeld is een werkend fragment dat je zo
in een pakket plakt. De hoststand van het molboekje en de verborgen uitslag van
de knop vragen om een hostcode. Zet `Hostcode => 1234` in je pakket. Een
opdracht met `Voor` accepteert alleen de genoemde speler.

### Presentatie en media (M22)

Een leader met muziek en ondertitels, een molbrief die op het juiste moment
opengaat, een rood of groen scherm, een fotomuur en een aftelling. De tool
`Media` leest video, audio, ondertitels en foto's uit de map `media/` van je
pakket. Alles blijft lokaal. Een ontbrekend bestand geeft een plaatsaanduiding
met de bestandsnaam. De app waarschuwt bij media zonder bron of licentie in
`media/LEESMIJ.txt`. Met **Open tweede venster** staan de bediening en de
presentatie apart, elk met een eigen volledig scherm. `Doel` kiest waar de
presentatie verschijnt. Een tweede apparaat volgt via de schermrol en de
kamercode, met hetzelfde volledig scherm en dezelfde momenten. De
mediabestanden en de ingeleverde foto's gaan in kleine delen over de kamer,
zonder dat je daar het pakket installeert. Het scherm neemt standaard alleen
bestanden van de spelleider aan. Een instelling laat spelers toe. Bij heel
veel inzendingen toont het scherm een deel met een melding. Een moment met
`Duur` sluit vanzelf. Na een loop sluit een open moment en opent het pas weer op zijn
tijd. Een mislukte video geeft een plaatsaanduiding. De portofoon gebruikt dezelfde mediaregels voor
foto's, video en audio.

### Productie en organisatie (M23)

Een avond voorbereiden staat nu op één plek. De tool **Productie** maakt een
draaiboek met tijd, materiaal, crew en opzet. Het printcentrum maakt elf
soorten papier: briefgeld, jokers, vrijstellingen, enveloppen, molboekjes,
testformulieren, naamkaartjes, bordjes, een draaiboek, een pocketversie en een
checklist. Elke print gebruikt het thema en heeft snij- en vouwhints.

De materiaallijst telt de aantallen uit de opdrachten. De crew heeft rollen,
telefoonnummers en taken. De locatie heeft ruimte voor weer, bereikbaarheid,
vergunning, EHBO, verzekering en een noodplan. Een buitenopdracht zonder
binnenalternatief geeft een waarschuwing.

De groep kan tot 80 spelers en acht teams. Je stelt de grootte, het aantal
teams en het aantal presentatoren in de tool in. De keuze staat in de sessie
en blijft na een herlaad staan. Boven 40 spelers waarschuwt de app voor de
leesbaarheid. Een tweede presentator opent dezelfde sessie in een eigen
venster. Een groep zonder verbinding gaat op papier verder en voegt later
samen in het logboek.

Elke groep krijgt een eigen portofoonkanaal en een eigen stand. De kamercode
van de sessie is de basis van de kanaalnaam. Spelers zien alleen het kanaal van
hun eigen groep en de host ziet alle kanalen. Je wijst spelers toe met **Groep
van ...**. Een speler zonder groep kan niet sturen. Je voegt groepen toe,
hernoemt ze en koppelt een kanaalnaam. Twee groepen kunnen niet dezelfde
kanaalnaam hebben. De stand staat per groep, met een ranglijst en een koploper.
Gaat een groep op papier verder, dan vul je de punten later in en voeg je ze
samen.

De leeftijd is een filter op de bibliotheek en de standaardwaarden. Kies
`8-12`, `12-16`, `16+`, `18+` of `familie`. De checklist en de generale
repetitie staan in dezelfde tool. Na de avond exporteer je het logboek en de
terugblik als tekst.

### Documentatie

Deze release voegt een printbare cheatsheet, een pagina met noodoplossingen,
screenshots uit de echte app, een visiepagina en deze changelog toe. De
docs-build controleert nu elke link, elk anker, elk volledig voorbeeld en de
dekking van alle tools.

### Kwaliteit en opslag

Je ziet nu een waarschuwing als je browser je avond niet kan bewaren. De app
probeert eerst vaste opslag, dan het tabblad en daarna het geheugen. Een volle
opslag geeft een blijvende melding met een exportknop, zodat er geen avond
stilletjes verdwijnt. De printstand is A4 en gebruikt altijd het papierpalet.
De app heeft een kwaliteitspoort die toegankelijkheid, offline, herstel, print
en de bundelgrootte controleert. De checklist voor een release staat in
[Kwaliteit en release](/release).

## Zo lees je de versienummers

- **App-versie** staat in de app en in deze changelog. Hij verandert bij nieuwe
  knoppen, tools of gedrag.
- **Formaatversie** staat in het `.widm`-bestand onder `# Pakket` bij `Versie`.
  Hij verandert alleen als de tekstvorm niet meer compatibel is.
- Een hogere formaatversie dan de app kent, geeft een melding. Bewaar je pakket
  dan en werk de app bij.

De volledige planning staat in de [roadmap](/roadmap/).
