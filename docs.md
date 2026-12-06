# Documentatie

@TODO: Kies definitieve naam. Iets van **pq-widm** of **pq-demol** of **pq-wieisdemol** ofzo?

Ik heb dit systeem ontwikkeld om allerlei onderdelen van een _"Wie is de Mol?"_ activiteit/feest uit handen te nemen. Het bevat allerlei kleinere tools zoals de _test_, _executie_, _timer_, _bericht van de mol_, etcetera.

In eerste instantie gebruikte ik het slechts voor mijn eigen twist op de formule (De Trol Ontwaakt: @TODO Link). Maar inmiddels zijn deze tools algemeen toepasbaar en is het standaardthema ingesteld op "Wie is de Mol?".

Ben je slechts geïnteresseerd in de tools **gebruiken**? Lees dan de [Snelstart](#snelstart) hieronder. Bijvoorbeeld, misschien heb je een pakket gekocht van mijn website. Dan kan je de bestanden daarvan simpel invoeren op de tool en hoef je verder niks te doen.

Ben je van plan om je eigen custom tool te **ontwikkelen** of ze op een unieke **geavanceerde** manier te gebruiken? Lees dan de gehele documentatie. Het legt uit wat je allemaal kan aanpassen en hoe.

> **Let op:** dit is de oorspronkelijke visie. De definitieve grammar staat in
> [docs/formaten/widm.md](docs/formaten/widm.md). Koppen bevatten geen `=>`
> meer (`# Spelers` + `## Tiamo`) en extensies hebben een streepje
> (`.widm-pakket`). De voorbeelden verderop gebruiken nog de oude notatie en
> zijn historisch.

## Snelstart

Neem de volgende simpele stappen.

* Download deze "repository" => @TODO: Link/leg uit
* Dit zal een `zip` bestand zijn. Pak deze uit.
* Ga naar de `tools` folder en zoek de tool die je wilt.
* Dubbel-klik het `index.html` bestand om deze te openen in je browser.

Ja, elke tool is gewoon een webpagina! Zodra je hem opent in je browser, kan je de hele tool gebruiken en instellen zoals je wilt.

> Deze tools worden dus ook door mij gehost op mijn spellenwebsite. Zo kan je het proces nog verder versimpelen door alleen de link te bezoeken: `widm.pandaqi.com/tool/NAAM_VAN_TOOL_HIER/`. Maar dan heb je dus internet nodig en moet je hopen dat mijn website altijd werkt. Het lijkt mij niet verstandig om jezelf daarvan afhankelijk te maken! Dus ik raad aan om de bestanden gewoon te downloaden en op je eigen computer te hebben.

Er is ook de "alles-in-een" `index.html` die alle tools laadt en je ter plekke laat switchen of kiezen welke je gebruikt. Zoals hieronder uitgelegd kan je deze een tekstbestand geven met precies de tools, opzet, en onderdelen die jij nodig hebt voor je feest/activiteit. Het programma zal deze configuratie dan volgen en je een soort "home base" geven waarvandaan je de activiteit kan runnen.


## Tekstbestanden

Als je de tool opstart geeft het je de optie om een **tekstbestand** te uploaden. Deze bestanden vertellen het systeem hoe het exact moet werken of moet worden ingesteld.

Deze methode vind ik veruit het meest flexibel en makkelijk, dus zo werken _alle_ tools. Je kan _alles_ doen wat je wilt. Elk apparaat ondersteunt het openen van een simpel tekstbestand. Er is **géén computerkennis** nodig: je typt gewoon simpele Nederlandse zinnen.

Het stelt mij (bijvoorbeeld) in staat om simpele bestanden mee te verkopen op mijn webshop, die vervolgens gegarandeerd gaan werken met alle systemen, alle browsers, alle tools, alle mensen die het zouden willen gebruiken.

Het stelt ook de _gebruiker_ in staat om zelf de ervaring nog aan te passen! Je kan altijd dat tekstbestand openen, lezen, en stukjes bijschrijven of aanpassen zoals je wilt. Misschien wil je wat extra vragen toevoegen aan de test. Misschien wil je hem juist inkorten, of vertellen hoe alle spelers heten. Als je dan de tool opstart en het bestand weer invoert, speel je vanaf nu jouw "aangepaste" ervaring!

> _Ik probeer de tools ook volledig bestuurbaar te maken vanuit de tool zelf. Dus met knoppen, instellingen, en tekstvakken---geen bestand om aan het begin te uploaden! Maar die manier van invoeren is langzamer en vervelender voor veel zaken. Dus 100% ondersteuning daar heeft niet de eerste prioriteit._

## De algemene syntax

Bij het schrijven van je tekstbestand hoef je maar een paar regels te kennen.

* Gebruik een nieuwe regel voor elk nieuw stukje informatie.
* Elke regel heeft twee onderdelen: `Sleutel => Waarde`
  * `Sleutel` is de eigenschap die je wilt aanpassen/invullen. Bijvoorbeeld, `Vraag` als je een volgende vraag wil toevoegen aan je test.
  * `Waarde` is de inhoud van die eigenschap die je net bent begonnen. Bijvoorbeeld, `Vraag => Wie is de mol?`
* Dit systeem kent vele verschillende tools. Die kan je allemaal aanspreken in hetzelfde tekstbestand. Dat vereist dus wel dat je laat weten over welke tool je het nu hebt. Dat doe je altijd door een stukje te beginnen met `# Tool => NAAMVANTOOL`
* Als je meerdere waardes wilt invoeren, plaats je een `|` (verticale balk) tussen de opties. Bijvoorbeeld, `Antwoorden => De mol zat bij de Zoekers | De mol zat bij de Verstoppers | De mol deed niet mee`

Je begrijpt het systeem nu al. Vanaf nu legt de documentatie slechts uit, per tool, welke _sleutels_ (en _waardes_) je precies kunt invullen overal.

## Tool: Test

De belangrijkste tool is die van de _test_.

* Het stelt je in staat om _vragen + antwoorden_ in te voeren.
* Het houdt bij of jokers worden ingezet, hoe lang iemand erover doet, etcetera.
* Het geeft de optie om algemene dingen te configureren (zoals hoe het eruit ziet of hoe winnaar wordt bepaald).
* En het slaat al die informatie natuurlijk op.

Toen ik deze tool maakte stelde ik één unieke feature voorop: het moest mogelijk zijn om mensen _tegelijkertijd_ de test te laten maken (op meerdere apparaten). Het feit dat men om en om de test invult, in mijn ervaring, de grootste verspilling van tijd bij dit soort activiteiten. Het duurt erg lang, en de rest heeft al die tijd niks te doen.

Dus, hoe regelt deze tool dat?

* Je kan de resultaten makkelijk _exporteren_ (naar een bestand of klembord), zodat je ze op een andere computer weer kan _importeren_. Zo kan je, nadat iedereen hun test heeft gedaan, de uitkomsten gewoon _verzamelen_ op één algemene computer.
* Of het streamt resultaten _over het internet_ naar één algemene computer. Dit vereist dat de "ontvanger" al aanstaat (voordat de rest aan hun test begint), maar vereist verder niks bijzonders.

@TODO: Dit stukje uitleg moet naar hoe je het systeem GEBRUIKT, niet hier.


Gebruik `# Tool => Test` om aan te geven dat je nu informatie gaat geven voor de Test.

### Configuratie

 De mogelijke instellingen zijn als volgt.

* `Naam`: Een unieke naam voor deze tool. Deze is alleen _cruciaal_ als je testresultaten van meerdere computers over het internet wil verzamelen. Anders toont het systeem de naam van je test, maar gebruikt het nergens voor.
* `Spelers`: Typ hierachter de lijst namen van je medespelers. Het systeem staat zodanig niet toe dat iemand de verkeerde naam invult én weet wanneer het "klaar" is.
* `Mol`: Naam van de speler die de mol is.
* `Thema`: Naam van de folder waarin het "thema" zit dat bepaald hoe de test wordt weergegeven. 
* `Troeven`: Het systeem staat standaard toe dat alle denkbare troeven mogen worden ingezet door spelers. Als je hier een andere lijst invult, zijn alleen _die_ dingen toegestaan.
* `MaximaleTijd`: Als overschreden dan stopt de test meteen voor de speler die het op dit moment aan het invullen is. Gebruik alleen als je bang bent dat mensen er anders veel te lang over doen.

### Vragen

Je geeft elke vraag aan met de volgende twee instellingen.

* `Vraag`: Typ hierachter de vraag
* `Antwoorden`: Typ hierachter de mogelijke antwoorden

Je kan ook aangeven wat het juiste antwoord is met een derde instelling: `Correct`. Zo niet, dan moet je de `Mol` aangeven bij de instellingen. Diens antwoorden worden dan gebruikt om te checken wat correct is.

Het belangrijke is dat je dit dus onder een `# Tool => Test` plaatst (want dit is informatie voor de test!), en dat elke vraag begint met de `Vraag` sleutel. Zo weet het systeem wanneer je vorige vraag eindigt en een nieuwe begint.

@TODO: VOORBEELD

## Tool: Scherm

Deze tool doet niets anders dan schermen laten zien aan spelers (rood, groen, speciale boodschap, wat je maar wilt).

* Met een simpele syntax kan je schermen configureren. (Welke kleur? Tekst erbij of niet?)
* Als je wil kan je meerdere schermen achter elkaar plaatsen, of ter plekke (in de tool zelf) kiezen welke je wilt laten zien.

Gebruik `# Tool => Scherm` om aan te geven dat je nu informatie gaat geven voor een scherm.

@TODO: Zorg voor sterke oplossing voor "twee-schermen"; jij werkt op je eigen scherm maar toont deze resultaten op een _tweede_ venster. Pop-up? Data doorseinen?

### Configuratie

* `Thema`: Naam van de folder waarin het "thema" zit dat bepaald hoe schermen worden weergegeven. 
* `TijdVertraging`: De standaard tijd dat het duurt voordat een scherm wordt getoond.
* `TijdZichtbaar`: De standaard tijd dat een scherm zichtbaar is voordat hij weer verdwijnt.
* `Volgorde`: Een lijst van schermnamen (zie `Scherm` hieronder). De schermen zullen in die volgorde worden getoond.
* `Automatisch`: Als "Ja", dan gaat het systeem automatisch door jouw schermen heen. Als "Nee", dan moet je zelf klikken/knop indrukken om het volgende scherm te tonen. (Zoals we de presentator bij _Wie is de Mol?_ vaak super dramatisch zien doen.)
* `Loop`: Als "Ja", dan gaat het systeem weer terug naar het begin als deze het laatste scherm heeft getoond. Als "Nee", dan blijft het systeem hangen op dat laatste scherm.

### Schermen

Je geeft elk mogelijke scherm aan met de volgende instellingen.

* `Scherm`: Een _naam_ voor het scherm.
* `Kleur`: De kleur in ["hex formaat"](@TODO: Link)
* `Boodschap`: Eventuele tekst om te laten zien
* `TijdVertraging`: Overschrijft de algemene instelling (zie Configuratie), alleen voor dit specifieke scherm.
* `TijdZichtbaar`: Overschrijft de algemene instelling (zie Configuratie), alleen voor dit specifieke scherm.

@TODO: VOORBEELD

## Tool: Timer

Deze tool laat een grote timer zien. Het is niet veel bijzonders, maar toch vond ik het nuttig genoeg om toe te voegen.

* De meeste opdrachten hebben een timer nodig.
* Het is vrijwel altijd een goed idee om deze te _laten zien_ aan kandidaten.
* Veel opdrachten laten kandidaten ook de timer zelf stopzetten, of versnellen, of iets dergelijks. Dat wilde ik ook makkelijk ondersteunen.

Gebruik `# Tool => Timer` om aan te geven dat je nu informatie gaat geven voor een timer.

* `Thema`: Naam van de folder waarin het "thema" zit dat bepaald hoe schermen worden weergegeven. 
* `Duratie`: Hoe lang de timer duurt.
* `Aftellen`: Als "Ja", dan telt het af (van Duratie naar 0).
* `Interactief`: "Nee" zo niet. "Stop" als spelers alleen kunnen stoppen. "Ja" als je de volledige knoppen wilt tonen om de timer aan te passen.
* `Alarm`: Als "Ja", laat een alarm afgaan (geluid + flits) als timer klaar.

@TODO: VOORBEELD

## Tool: Code

Deze tool laat spelers dingen _invullen_ en reageert daarop. Het is wederom niks bijzonders, maar toch erg nuttig voor "quiz" of "escape room" opdrachten.

Gebruik `# Tool => Code` om aan te geven dat je nu informatie gaat geven voor een codescherm.

* `Thema`: Naam van de folder waarin het "thema" zit dat bepaald hoe schermen worden weergegeven. 
* `Naam`: Kopje boven de code.
* `Tekst`: Eventuele extra uitleg.
* `Resultaat`: Wat er moet gebeuren als het juist/onjuist is ingevuld. (@TODO: Alarm? Nieuwe pagina/tekst? Signaal geven? Feedback???)

@TODO: Je wilt eigenlijk meerdere losse codes kunnen invullen. Ofwel op hetzelfde scherm, ofwel een reeks van schermen na elkaar. Kan dit derhalve gecombineerd met de **Schermen** tool? Eigenlijk ben ik nu een soort Slideshow tool aan het maken, en dat voelt als het meest nuttige ...

* `Type`: "Tekst" voor een tekstvak. "Getal" voor een getal invullen.
* `Correct`: Het juiste antwoord.
* `Pogingen`: Maximaal aantal pogingen. (Als niet ingesteld dan heeft men gewoon oneindige pogingen.)
* `Hint`: Dit is een "placeholder" die duidelijk maakt wat je hier moet doen of ongeveer moet invullen.


## Tool: Hoofdkwartier

Deze tool stelt je in staat om camerabeelden of geluidsopnames (live) to maken, streamen, of gebruiken op verschillende manieren.

Dit is een heel geavanceerde tool. Gebruik dit alleen als je bereid bent het goed te testen en weet wat je doet!

Bijvoorbeeld,

* Je kan een paar computers/mobieltjes in kamers plaatsen.
* Laat ze constant filmen.
* En dan die streams verzamelen op één computer in het "hoofdkwartier".

@TODO





## Tool: Portofoon

Deze tool maakt een algemene chat tussen alle spelers. Dit heeft enkele voordelen (tegenover bijv. een WhatsApp groep aanmaken).

* Je kan spelers anoniem maken.
* De chat is gebaseerd op welke _apparaten je gebruikt_, niet perse telefoonnummer of _hoeveel spelers_ of een andere randvoorwaarde waarover je misschien geen controle hebt.
* De chat verdwijnt zodra de opdracht voorbij is.

Gebruik `# Tool => Portofoon` om aan te geven dat je nu informatie gaat geven voor een portofoongebruiker.

* `Naam`: De naam van de "chat room". Deze moet hetzelfde zijn voor alle gebruikers, natuurlijk. (Iedereen moet op hetzelfde "kanaal" zitten.) Kies iets dat lang en uniek is, anders heb je een (hele hele kleine) kans dat je dwars door de chat van andere mensen gaat die tegelijkertijd ook de tool gebruiken ;)
* `Speler`: De naam van de speler/gebruiker in deze kamer.
* `Anoniem`: Als "Ja" dan hebben gebruikers alleen een kleur. Dus je ziet wel dat berichten van dezelfde persoon komen, maar weet niet wie.
* `MaximaleBerichten`: Een maximum op hoeveel berichten één gebruiker mag sturen, als dat relevant is voor de opdracht.
* `AfbeeldingenToegestaan:`
* `VideoToegestaan`:
* `AudioToegestaan`:

@TODO: Eventueel dat je alvast wat inhoud "van te voren" er in kan zetten? Dus een lijst van "wie het zegt + bericht"?




@TODO


## Opmerkingen over valsspelen

Deze tools zijn gemaakt als webpagina's omdat iedereen, op alle apparaten, een browser heeft. Het is makkelijk. Het is toegankelijk. Het lost veel problemen op en maakt zelfs extra coole online functionaliteit mogelijk.

Maar webpagina's kunnen worden bekeken en gemanipuleerd. Als iemand écht wil, als ze verstand hebben van websitecode, kunnen ze in de tool graaien en ermee klooien. Hier is niks tegen te doen. Ik stel voor dat je alle spelers op het hart drukt om sportief te zijn, en als iemand dat niet is, om diegene niet meer uit te nodigen ;)

De tools hebben wel simpele "beveiliging" tegen ongelukjes en foutjes. Het waarschuwt als je per ongeluk de pagina wil herladen. Het helpt jou en spelers met kleine dingetjes hier en daar. (Bijvoorbeeld, als de code "1234" is, maar jij typt perongeluk " 1234" met een spatie ervoor, dan doet het systeem daar niet moeilijk over. Het rekent je input goed.)

## Opmerkingen over online functionaliteit

Alle tools zijn gemaakt om offline te werken. Het is gewoon een bestand dat je opent in je browser. En die tekstbestanden die zeggen _hoe_ het precies moet werken staan dan ook gewoon op je computer. Je kan controleren in de code dat er absoluut niks is dat verbinding maakt met het internet, of iets van informatie terugstuurt naar mij, of wat dan ook. Desnoods zet je voor de zekerheid je internet volledig uit!

De "online functies" zijn slechts extra "features" omdat ik wilde kijken of het mogelijk was. Deze gebruiken het [Trystero](https://github.com/dmotz/trystero) systeem. Dit werkt als volgt:

* Als je de functionaliteit opstart, meldt de computer zich aan op een openbare server.
* Het gebruikt de unieke naam (of "id")---die jij hebt ingesteld---om te zoeken naar andere computers. Bijvoorbeeld: "Wie is de mol feest van Tiamo 2026"
* Het Trystero systeem gebruikt hiervoor gratis openbare "trackers". Die worden constant door miljoenen mensen gebruikt voor allerlei dingen. Dat is de enige afhankelijkheid: mocht die er toevallig uitliggen, dan werkt het systeem niet.
* Zodra de computer (via deze openbare tracker) de andere computer(s) kan vinden, maakt het een _directe verbinding_.
* Als die is vastgesteld, kunnen de computers rechtstreeks communiceren zonder dat er verder iets voor nodig is. Geen tussenstation, geen server, geen checks. Dit is derhalve razendsnel en staat dus zelfs audio en video toe.

Dit zorgt ervoor dat ik deze functies gratis kan aanbieden. Het kost mij immers niks, want het gebruikt niet mijn server, maar een openbare tracker.

Het nadeel daarvan is natuurlijk dat er _niks wordt opgeslagen_. Stel een opdracht is bezig en een derde computer voegt zich toe aan de chat room, dan kan deze niet _alle oude berichten zien_. Die berichten bestaan namelijk nergens. Die nieuwe computer ontvangt alleen wat _vanaf nu verstuurt wordt_. Dus als je dit wil gebruiken, wil je doorgaans dat alle relevante apparaten bij de opzet worden aangemeld.

> _Opmerking:_ Ik kan natuurlijk iets programmeren waarbij de oudere computers doorsturen wat zij weten, zodat de nieuwe computer alsnog de hele geschiedenis krijgt. Maar dat is niet super makkelijk. En niet haalbaar voor iets groters zoals audio/video. Dus dat heb ik nog niet gedaan!

Het tweede nadeel is dat je dus "name clashes" kan hebben. Als jij een unieke naam kiest die iemand anders toevallig gebruikt, zit je letterlijk in elkaars vaarwater. Hier kan ik niks aan doen, want wederom, het gaat via een openbare tracker en niet een geheime server van mij! Maar je kan dit zo goed als voorkomen door lange rare namen te kiezen.

## Opmerkingen over smartphones

Veel functionaliteit werkt het beste als alle spelers een smartphone (oid) bij zich hebben. Immers werkt zoiets veel beter als "portofoon" dan een volledige computer mee sjouwen.

De meeste mensen, echter, weten niet hoe je deze tools op een mobieltje zou zetten. En dat is ook niet bepaald het meest efficiënte, praktische om te doen. Je wilt het liefst dat spelers kunnen arriveren en meteen met het spel beginnen. Dat _jij_ alles hebt geregeld.

In dat soort gevallen zou ik dus aanraden om deze tools zelf te hosten. Je kan een repository maken op **GitHub** en deze gratis laten hosten door zoiets als **CloudFlare (Pages)**. Dan mag je een webadres kiezen zoals `widm-feestje-02-februari.pages.dev`. Iedereen kan die URL dan gewoon bezoeken op hun mobiel en op die manier je tool gebruiken.

Ik heb deze digitale tools natuurlijk vaak zelf gebruikt voor een WIDM-achtig feest/activiteit. Dit was vrijwel altijd de snelste en handigste manier om dingen te regelen. Maar ik heb een ietwat scheve blik omdat ik natuurlijk al lange tijd websites programmeer en regelmatig nieuwe experimentele adressen opstart en dergelijke ;)



## @TODO: TOOLS OM IN TE BOUWEN

Wie is de Mol TOOLS (JS-framework) => Zie `docs.md` voor plannen hiervoor
* Test
* Executie (dit is een losse tool voor als je dat gewoon handmatig wil doen)
  * COMBI MET: Algemene schermen (voor quizvragen, boodschappen, onthullingen)
* Codes invoeren
* Timers
* Pagina om te zien of je de mol bent?
* Een "gesprek met de mol" verbinding?
* Een tool om geluid/beeld te monitoren voor sluip- of laseropdrachten?
* Ik kom toch weer terug by [Trystero](https://github.com/dmotz/trystero) voor evt digitale tools om mensen met elkaar of een server te verbinden.

Eventueel designs, lettertypes, plaatjes, etcetera ook (als Sneakpeek?). Maar dat kan ik niet verkopen als ik die van WIDM gebruik, en als ik mijn eigen maak is het minder waardevol voor de meesten.

**Een geweldige toevoeging zou een testsysteem zijn dat door meerdere mensen tegelijkertijd kan worden ingevuld!**
* Met Trystero kan je letterlijk live uitslagen doorsturen en zien binnendruppelen op één hoofdscherm.
* Maar voeg ook de optie toe om het simpelweg te exporteren naar een tekstbestand, en dat je die bestanden dan handmatig samen kan brengen op het hoofdscherm (of gewoon een backup hebt of iets)
