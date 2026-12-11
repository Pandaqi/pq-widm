# PQ-WIDM To-Dos

Ik heb opnieuw de staat van dit framework handmatig beoordeeld vandaag en vele grote fouten gevonden.

## Milestone 1

**HET ALGEMENE PROBLEEM:** Je hebt een krachtig framework gemaakt dat zo onpraktisch is dat het eigenlijk onbruikbaar is. Je moet bij alles denken: wat heeft iemand nu het meeste nodig, en hoe maak ik dit het allermakkelijkste? Bijvoorbeeld, als iemand een pakket aan het spelen is, waarom maken we het dan zo lastig om bij de tools te komen? Waarom toont de home pagina dan nog allerlei knoppen om nieuwe pakketten te openen of oude pakketten op te rakelen!?

Denk PRAKTISCH. Denk MENSELIJK. Denk aan de gemiddelde gebruiker (organisator / speler) en zorg dat ze zonder moeite precies de dingen te zien krijgen die ze willen, en niet de dingen die nu totaal geen nut voor ze hebben. 


**TAAK 1:** Voeg een duidelijke "modus" (staat) toe voor de app. Hij is altijd in één van deze modi (nooit meerdere tegelijk), en dit wordt permanent duidelijk aangegeven in de header (ook op smal scherm).

* De mogelijke modi zijn: START / EDITEN / SPELEN / AFTERPARTY.
  * In START modus heb je nog geen pakket geladenen bent niet aan het spelen. De huidige home page en header bieden je opties.
  * Zodra je bezig bent met een pakket (zelfs een automatisch concept), ben je in EDITEN. Dit verandert wat je kan zien: de home pagina toont _niets_ dat te maken heeft met het starten van nieuwe pakketten of iets dergelijks. Je bent immers aan het EDITEN. 
  * Op dezelfde wijze: zodra je aan het SPELEN bent, is de home pagina jouw home voor het spel, het moet géén onnodige dingen laten zien (zoals nieuwe pakketten beginnen, oude pakketten opnieuw opstarten, of wat dan ook)
  * Zodra je klaar bent met je spel, ga je naar de afterparty. In plaats van een lullig paneeltje zoals nu, is het een volwaardige modus waar je makkelijk alles kan terugvinden wat er is gebeurd, alle media die is gedeeld, dit kan exporteren/gebruiken/presenteren met verschillende tools, mooie tijdlijn, etcetera.
* Je kan gemakkelijk de knop vinden om uit de andere modi breken (stoppen met spelen/editen/nabespreken, terug naar START/LEEG). Als je die indrukt moet je dat wel nog even extra bevestigen (net zoals protectie tegen herladen in het framework zit als je speelt).
* (We raken nu ook veel ruimte kwijt in de interface met "gepauzeerde" of "opgeslagen" pakketten laten zien. Dit is vrij zinloos. De functionaliteit mag blijven, maar als iemand aan het editen/spelen is willen ze niet constant over andere pakketten heen lezen of misschien zelfs per ongeluk switchen. Stop deze functionaliteit ergens in een hoekje. In principe is altijd maar één pakket per keer geladen/bewerken/mee bezig/opgeslagen.)

BIJVOORBEELD: Waarom is "wat wil je doen?" Of "zelf een pakket bouwen" nog zichtbaar ALS JE ACTIEF EEN PAKKET SPEELT!? Het is allemaal rommelig en super onpraktisch, daarom wil ik dit duidelijke systeem met modi ingebouwd hebben.

Aan het einde van al deze milestones wil ik een veel praktischere flow voor de gebruiker.

* Start de app (START); je krijgt uitleg, opties voor waar te beginnen, etcetera
* Laad pakket / edit pakket (EDITEN); zodra je begint met editen kom je in deze modus en kan je meteen alles opzetten, testen, etcetera
* Als tevreden, doorloop de korte wizard (spelers invoeren, bevestiging, double-check, etc), en start met spelen (SPELEN).
  * Je krijgt een duidelijk overzicht met de opdrachten in je pakket, de huidige stand van zaken, een duidelijk dashboard op de home pagina. Geen onzinnige dingen leiden je af. De header brengt je bij alle belangrijke plekken van dit pakket / terwijl je speelt.
  * Dit is robuust, consistent, foutloos zodat je urenlang de activiteit kan doen. Switchen van opdracht naar opdracht, helemaal uitvoeren, geen probleem.
* Als je klaar bent, druk je op de knop en gaat napraten (AFTERPARTY); alle molboekjes, biechten, ingezonden foto/audio/video, opgeslagen grote gebeurtenissen tijdens het spelen, alles komt langs op handige tijdlijnen en tools en andere dingen om lekker na te bespreken.



**TAAK 2:** Als we dat nog niet hebben, voeg duidelijke "rol" (staat) toe: of je speler bent of spelleider. Zodoende kan de onnodige `/spelleider/` pagina weg.

* De HOME pagina is je hoofdkwartier met alle juiste hulpmiddelen, als je spelleider bent. Je HEADER bevat alle belangrijke tools en links die je nu nodig hebt, niet andere shit die je _niet_ nodig hebt (zoals Editor als je aan het spelen bent).
* De HOME pagina is je scherm waarop alles gebeurt, als je speler bent. Je HEADER bevat alle belangrijke tools en links die je nu nodig hebt, niet andere shit die je _niet_ nodig hebt (spelers mogen in het algemeen niet bij de Editor en dergelijke komen).

Consistenter, simpeler, duidelijker. Vanaf nu ga ik deze home pagina ook je DASHBOARD noemen om het punt duidelijk te maken.

**TAAK 3 (gerelateerd):** Dit DASHBOARD moet een echt, functioneel, bruikbaar hoofdkwartier voor spelleider of speler worden. **Het op een helder rijtje zetten van je opdrachten, en die makkelijk kunnen starten/eindigen, is cruciaal.**

* Het moet het heel makkelijk maken om naar elke opdracht te springen. (In de huidige UI is het fucking onmogelijk om überhaupt de opdracht te vinden die je had ingevoerd en zou willen spelen. Ze staan zeker niet duidelijk beschreven, makkelijk bereikbaar, op de juiste volgorde.)
* Het moet heel duidelijk maken wanneer je in een bepaalde opdracht zit, zelfs als je van tools wisselt (veel opdrachten hebben meerdere tools) of anderzijds niet op hetzelfde scherm blijft. (Oftewel, de cruciale informatie is MODUS > OPDRACHT > TOOL te allen tijde.)
* De ALGEMENE INFORMATIE zoals hoeveel geld in de pot zit, algemene timer, overzicht van spelers, etcetera moet ALTIJD lekker groot, duidelijk, direct beschikbaar zijn op je dashboard. Alles wat een spelleider of speler constant wil zien of weten, moet groot en duidelijk beschikbaar zijn overal. Alles waar een spelleider of speler snel naartoe moet op dit moment, moet snel te vinden en te navigeren zijn.
* (De spelleider kan eventueel geheime informatie, zoals hints of wie de mol is, ook binnen handbereik hebben. Maar die moeten dan achter zo'n "spoiler tag" zitten: het verschijnt alleen als je erop drukt/ingedrukt houdt, om te voorkomen dat mensen het per ongeluk zien.)



## Milestone 2

**FOUTJES EN VERBETERINGEN:** Een lange lijst, veelal kleine dingen.

- BUG: Als een pakket custom instellingen meebrengt, zoals een eigen thema, zijn deze niet te kiezen bij instellingen.
- BUG: Veel knoppen die naar `/spelleider/` zouden moeten gaan ("start sessie", "open sessie", etc) doen NIKS. Eventueel al opgelost als die pagina helemaal verdwijnt en HOME gewoon alles regelt.
- BUG: De knop om de code te resetten (bij een slot/code tool) verschijnt nu voor spelers. Dat is debiel, want dan heeft het instellen van limieten en dergelijke dus geen zin.
- BUG: Demo pakket noemt twee sloten (hek | kluis) maar definieert dat tweede slot helemaal nooit.
- BUG: Eerste Pakket beweert dat het een opdracht bevat ... Maar die is er helemaal niet. Of de UI is zo slecht dat ik hem niet kan vinden. (Als het de bedoeling was dat het slot de opdracht was, is het super verwarrend en slecht weergegeven.)
- BUG/MISTAKE: HOU OP MET DE EINDELOZE WAARSCHUWINGEN OVER PAKKETTEN MET CODE. Noem het één keer in documentatie, op één plek, en NIET VAKER.
- BUG/MISTAKE: STOP MET OVERAL BEGINNEN OVER DE TIMER TOOL EN DE TIMER SUPERBELANGRIJK MAKEN. De meeste activiteiten hébben helemaal geen algemene timer. Het moet geen verplichte tool zijn, niet in elk voorbeeld duizend keer voorkomen, niet als enige worden uitgelicht steeds of gedaan alsof je activiteit pas kan beginnen als je een timer hebt aangezet.
  - In plaats daarvan moet er een LOSSE timer zijn voor de HELE ACTIVITEIT. _Die_ moet makkelijk in te stellen zijn, goed zichtbaar als ingesteld, maar nog steeds volledig optioneel. (Het is onhandig om hier een tool-timer voor te gebruiken, die toch bedoeld is voor per-opdracht.)


## Milestone 3

**VERBETERINGEN:** Ook een lange lijst, iets grotere dingen.

- VERBETER: Panelen hebben vaak twee keer dezelfde kop (klein bovenaan, grotere titel daaronder). Als die identiek zijn, laat dan alleen de grotere kop zien. (Vaak genoeg zijn ze ook anders; laat ze dan natuurlijk staan.)
- VERBETER: We horen echt allang één simpele, gedeelde component te hebben voor uitklapbare panels. ALLES moet inklapbaar/uitklapbaar zijn. De pijl daarvoor mag ook mooier: perfect uitgelijnd met koptekst, geen lelijke randen eromheen, en wisselt tussen pijl omhoog (ipv pijl opzij???) en pijl omlaag
- VERBETER: "Start de avond" wizard. De "controle" mag veel meer details geven over de opdrachten en beschikbare tools enzo. (En/of meer stappen of opties hebben bij het starten.)
- VERBETER: De Test moet automatisch uitrekenen hoeveel vragen iedereen goed had. Het moet ook één handig knop hebben om meteen de Executie op te starten _met deze informatie meegenomen_ (dus dat al is ingesteld wie afvaller is en dergelijke, jij hoeft niks meer te doen). 
  - OOK: Je moet tijd bijhouden van hoe lang iemand over de test deed. Bij gelijkspel verliest langzaamste speler---niet de onzin die jij nu hebt geprogrammeerd/opgeschreven in documentatie.
- VERBETER: Veel berichten vertellen speler alleen dat iets mist / nog moet worden ingesteld... Maar het is veel behulpzamer als je direct de optie geeft om het te fixen/in te stellen! (Bijvoorbeeld: als je nu een tool start die niet is ingesteld, zegt het alleen maar "dit is niet ingesteld" of iets dergelijks. Geef spelers de knop om het meteen in te stellen OF leg uit waarom dat niet kan---bijv "Stop met spelen en ga naar Editen om bla bla".)
- VERBETER: Laat pakketten/widm syntax kiezen welke tools automatisch in de "quick access" (header) komen, standaard, zonder dat speler die zelf nog daar hoeft neer te zetten. ===> Is het niet beter om gewoon ALLE opdrachten/tools daar te laten zien?
- VERBETER: Hoeveel geld de groep heeft heet ALTIJD de "pot" in het Nederlands. (Als in "er zit zoveel geld in de pot" of "er komt 500 euro in de pot".) Nooit kas of iets anders.
- VERBETER: Standaard mag je in "SPELEN" modus dus niet je tools/opdrachten editen. Maar maak het MAKKELIJK, vlekkeloos, om te switchen tussen "spelen" en "editen" (zonder voortgang te verliezen). Zo kan iemand bijvoorbeeld snel de juiste antwoorden voor de test neerzetten, en dan weer terug switchen naar spelen om de uitslag te laten uitrekenen en de executie te doen. Maak dus ook duidelijk dat dit KAN aan gebruikers. (Desnoods voegen we ook een instelling toe waarmee je dit wisselen geheel uit kan zetten.)
- VERBETER: Syntax.
  - Sta een shorthand toe voor spelers definieren (dit is geen uitzondering, dit moet gewoon flexibiliteit van de syntax/parser zijn). `Spelers => NaamA | NaamB | ...` in pakketinformatie.
  - De `# Mol` syntax is compleet overbodig. Sta betere manieren toe om de Mol aan te wijzen. Ofwel `Mol => Naam` in pakket blok, ofwel `Mol => Ja/Nee` onder die specifieke speler (tussen diens andere eigenschappen daar).
  - Het "KLEINSTE WERKENDE PAKKET" ... is een leeg pakket. De documentatie geeft nu een veel groter pakket. Waarom is timer verplicht? Waarom is mol verplicht? Onnodig restrictief. Laat mensen deze tools gebruiken voor welke activiteiten dan ook. Niks is verplicht, zeker niet die kuttimer van jou.
- VERBETER: Eerste pakket laden is super overweldigend. Het scherm toont allerlei dingen die niet staan ingesteld in het pakket. Als dat zo is, laat ze dan niet zien! Het is compleet zinloos om allerlei tools aan de spelleider te tonen, alleen maar om te zeggen "dit doet niks, stel het in"
- VERBETER: Het grotere / betere spelers display lijkt alleen te zijn gebruikt voor het demo pakket (Burgemeester). Exact dezelfde stijl/component moet gebruikt voor alle plekken waarop spelers worden getoond/in een lijst staan/klikbaar zijn.
- VERBETER: De app accepteert nu alleen precies onze extensies (`.widm` en dergelijke). Sta gewoon alle andere extensies ook toe, en gok dan welke het zou moeten zijn met je beste gok. Een tekstbestand dat eigenschappen heeft van onze syntax? Zal wel `.widm` zijn. Een folder/ZIP bestand met de structuur van een pakket? Parse het als `.widm-pakket` Etcetera
- VERBETER: Het is mij totaal niet duidelijk wat nou het nut is van de "testloop" functionaliteit en hij lijkt ook vrij weinig te doen. Maak duidelijk, krachtig, en robuust---of haal weg.
- VERBETER: Het doen van acties, zeker belangrijke acties, behoeft veel meer feedback. Een animatie, een interactie, een geluidseffect, een bericht (error/notificatie). Dit brengt meer leven in de UI en laat alles fijner voelen. Het zorgt ook dat mensen die belangrijke info niet missen. Belangrijke acties zijn _bijvoorbeeld_ geld in de pot erbij/eraf, nieuwe penningmeester, opdracht begonnen/voorbij, code juist/onjuist, etcetera. (Zo'n notificatie is zo'n typisch bericht dat over alles zweeft en je weg kan klikken of uit zichzelf na een paar tellen wegvaagt. Je kan notificaties uitzetten in instellingen.)


## Milestone 4

**TOOLVERBETERINGEN:**

- Tools moeten ook offline / "op één apparaat" te doen zijn. Bijvoorbeeld: mol laten weten wie ze zijn door je mobiel rond te laten gaan en ieder een voor een hun rol te tonen. (Dit is misschien al mogelijk, maar dan is dat niet duidelijk.)
- Het belangrijke van dit spel is dat de mol EXTRA INFORMATIE KRIJGT (zodat ze opdrachten kunnen verpesten/al weten hoe het gaat). Zodra de Mol zijn rol ziet, moet er dus automatisch al wat extra informatie op dat scherm kunnen staan. TIjdens het spelen van de activiteit, op allerlei andere momenten, kan de mol weer stiekem informatie krijgen (bijv. op diens mobiel) Dit moet goed ondersteund en uitgelegd zijn! 
  - (De huidige "Mol" tool heeft eigenlijk een verkeerde naam en moet meer iets als "Rollen" of "Speciale Rollen" zijn. Ook vind ik de informatie voor de mol hier erg vaag en niet direct bruikbaar, dat kan beter of beter uitgelegd.)
- De "spellen" tool is eigenlijk heel veel gereedschappen in één: "pot + penningmeester", "troeven", "afvallers", "jury/stemmen", etcetera. Splits dit in allemaal losse gereedschappen.
  - Zeker zoiets als de huidige stand van de pot, de huidige penningmeester, en de afvallers tot nog toe is van die informatie die we dus permanent in je DASHBOARD willen hebben. Cruciale informatie, altijd, tools die bijna elke activiteit zal gebruiken. Dus first-class support!
- Foto/Video kan misschien samengevoegd in één, en dan met Audio er ook bij. Allemaal doen ze "inzendingen verzamelen en beoordelen", en met syntax kan je dan gewoon kiezen wat voor SOORT media (foto/audio/video, of combinaties daarvan) zijn toegestaan.
- De "Biecht" tool is ook super onduidelijk voor mij. 
  - Een "biecht" in WIDM betekent simpelweg dat spelers voor zich uit praten, dus het gereedschap staat gewoon toe dat spelers van alles inzenden, en dat wordt dan bij de afterparty/later onthuld of gebruikt zo nodig.
  - De huidige invulling van de tool, "vraag voor de mol" (of "vraag voor speler naar keuze"), moet een NIEUWE tool worden met passende naam. Dat is namelijk iets heel anders dan de "biecht".
- Molboekjes moeten onderdeel kunnen zijn van herinneringen/afterparty. Het moet een serieus handige tool zijn voor mensen om notities te maken, verdachten te kenmerken, per persoon snel dingen bij te houden (zoals hoeveel geld ze opleverden of wat ze stemden). Bijna alsof ze een geweldige note-taking / notities app hebben, maar dan binnen dit framework en helemaal geïntegreerd.

Gebruik deze lessen om alle andere tools ook grondig te bestuderen. Moeten ze gesplitst in meerdere tools? Zijn ze direct bruikbaar en praktisch voor activiteiten? Hebben ze geen misleidende naam en een duidelijke uitleg voor spelleiders/spelers voor wat de tool nou precies doet of van je verwacht?


## Milestone 5

**DOCMENTATIE:** Nog wat verbeteringen aan de documentatie.

- De UI / documentatie / snelstart blijven constant zeggen "open de app" of "download de app" of zulke vage dingen. **Maak het gewoon een link naar het HTML bestand!** We kunnen makkelijk overal linken naar de laatste/huidige versie van dat ene HTML bestand wat de "app" is. Veel duidelijker, veel behulpzamer.
- Zeker omdat Snelstart bijvoorbeeld twee keer op rij praat over "het bestand". Maar de eerste keer gaat het over het HTML bestand, en de tweede keer over een WIDM pakket. Voorkom dit soort onduidelijke en onbehulpzame informatie.
- Begin de documentatie met een korte uitleg van het algemene _idee_. Zoiets als: activiteit heeft opdrachten (en globale eigenschappen, zoals de naam en spelers), opdrachten hebben gereedschappen (en globale eigenschappen, zoals naam en plaats in draaiboek). Dat helpt véél meer om mensen een idee te geven waar ze moeten beginnen. Trek dit vervolgens door met specifieke, directe "use cases" uitlichten voor elke tool die we hebben. Want als de documentatie niet minstens twee of drie hele duidelijke use cases kan geven, waarom zit de tool dan überhaupt in het systeem?
