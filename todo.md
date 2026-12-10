# To-Do / Roadmap

_Aan AI Agents: dit bestand is van mij. NIET veranderen, verwijderen, of anderzijds aanpassen._

## KLEINE DINGEN

* **Maak een fatsoenlijke favicon + logo.** Was helemaal vergeten dat AI daar iets lelijks had neergekwakt.
* De standaardtaal als je het systeem voor het eerst laadt is Engels. Dat moet Nederlands zijn.
* Het bijvoegen van _drie_ voorbeeld/demo pakketten in de standaardbuild is oké maar een beetje veel. Maak de drie pakketten een duidelijke "drie staps plan" voor de nieuwe gebruiker.
  * Het eerste pakket is supersimpel en alleen wat een compleet nieuwe, onwetende gebruiker nu nodig heeft.
  * Het tweede pakket laat nieuwe kanten van het systeem zien voor de iets gevorderde gebruiker.
  * Het derde pakket laat weer alle overgebleven kanten van het systeem zien voor de ervaren gebruiker die stappen 1 en 2 niet meer nodig heeft.
* Het is een beetje raar dat Timer constant wordt uitgelicht als enige tool, niet de rest. Beter als je zelf in instellingen een soort "Quick Access" kunt instellen, waar je bepaalde tools pint (of unpint), en DIE staan dan permanent in je header of op je hoofdscherm.
* INPUT NODES: Dit ziet er nog niet geweldig uit. 
  * Checkboxes die onder de instelling gaan in plaats van ernaast (fix dat).
  * Tekstvlakken die niet netjes de beschikbare ruimte vullen of resizable zijn (fix dat).
  * Nog steeds wat krap, weinig ruimte rondom elementen, weinig ruimte om te ademen (fix dat).
* RELOAD PROTECTION: Terwijl je niet-opgeslagen gegevens hebt, terwijl je aan het spelen bent, wanneer het dan ook belangrijk is dat je NIET per ongeluk de pagina verlaat/herlaadt/weggooit, voeg beveiliging daartegen toe. (Dus stop het en geef een popup/alert die mensen bewust moeten bevestigen om de actie te doen.)
* Maak panelen standaard "inklapbaar". Zo kunnen mensen zelf samenstellen wat ze wel of niet willen zien, waar ze meer of mindere ruimte voor willen hebben, etcetera. Moet een kleine verandering zijn om dit shared/standaard te maken voor alle componenten, en simpelweg een pijl of iets in de rechterbovenhoek te tonen hiervoor.
* De belangrijkste elementen mogen nog wel wat groter. Bijvoorbeeld, de tijd van de Timer mag véél groter (nu vrij klein terwijl het HET ding is). Bovendien mag de timer veel meer tools krijgen om echt precies de tijd in te stellen die je wilt. Typ je tijd, scroll links<->rechts voor hoger of lager, switch van countdown naar countup, etcetera.
  * Check andere tools of ze ook té simplistisch of restrictief zijn, of hun allerbelangrijkste tekst/plaatje/instelling niet visueel duidelijk genoeg maken.


## SYNTAX

DOCS ZEGGEN:

```
Intro =>
  De groep staat klaar bij de deur.
  De klok loopt zodra de eerste speler beweegt.
```

Begin met >, zet de tekst op de volgende regels en laat twee spaties inspringen. Regeleinden blijven bewaard.

DIT IS NIET IDEAAL:

* Sta gewoon toe dat mensen tekst direct op dezelfde regel schrijven, en direct zelf `\n` of ` | ` invoegen op of andere handige wijze de regels opbreken.
* In ieder geval is dit voorbeeld dus fout, want het begint niet met een `>`.

OPMERKING: De DOCS gebruiken nog vaak het woord "record". Dat moet eigenschap of attribuut zijn, overal.


## UITLEG

Het framework zit nu vol met uitlegteksten voor de helft van de dingen, en géén uitleg voor de andere helft. (Voornamelijk een probleem bij het opzetten/instellen/ontwerpen van nieuwe pakketten.)

De oplossing:

* Implementeer een "tooltip"-systeem. Een simpele "?" knop die achter tekst of andere elementen kan staan. Een gebruiker kan erop klikken / hoveren om de tooltip te laten verschijnen in een floating box/paneel.
* Stop alle huidige uitlegteksten in zulke tooltips bij het element waarbij ze horen.
* Voeg uitlegteksten toe voor alle onderdelen die nu niet zijn uitgelegd, of die hun uitleg op een hele andere plek hebben. (De gebruiker wil de uitleg _bij het ding_, anders kan het net zo goed niet bestaan)
* (Waar mogelijk, voeg een directe link toe naar het deel van de documentatie dat het in meer detail / volledig uitlegt.)

Ga ervan uit dat alles een bondige maar duidelijke uitleg nodig heeft. Ga er ook van uit dat die uitleg ALTIJD in een tooltip moet zitten, niet meteen op de pagina, want daarvan raakt het overvol en overweldigend.

Ook: **GEBRUIK ICOONTJES.** Elke tool moet een duidelijk icoontje hebben. Elk deel van de interface/stap in het proces/belangrijk bericht een herkenbaar icoon. Dit helpt gebruikers veel meer dan tekst, ziet er mooier en professioneler uit, en stelt ons misschien in staat om nóg meer tekst weg te halen of in te korten. Gebruik een simpele stijl voor de icoontjes die matcht bij het vingerafdruk/WIDM/mysterious/beetje grunge thema.

OPMERKING: De "hulp" tab in de header (en de bijbehorende pagina) was al vrij zinloos, maar is nu helemaal zinloos geworden. Die knop moet gewoon een directe link zijn naar `pandaqi.github.io/pq-widm/`, de documentatie (docs) van dit framework.

## HULPMIDDELEN

De huidige homepage laat de lijst van tools (hulpmiddelen/gereedschappen) zien. Als je er eentje klikt geeft het een error (in veel gevallen) omdat hij niet is ingesteld.

Dat is vrij verwarrend en onpraktisch. 

* Laat geen tools zien zolang je ze toch niet kunt gebruiken (er geen pakket geladen is/activiteit bezig is/juiste configuratie bestaat). Laat alleen zien wat je direct kan gebruiken. Plaats een knop op de homepage om toch "meer tools" of "alle tools" te laden als mensen willen, maar ze zijn er niet standaard. (Want dat is dus overweldigend en verwarrend.)
* Als je zo'n tool opent (zonder een pakket te hebben geladen/een event te spelen), moet je meteen de knop krijgen om deze aan te passen of in te stellen.
  * Dit kan op de pagina zelf door gewoon de bestaande (Svelte) componenten te hergebruiken.
  * Of je krijgt een knop die leidt naar de pakketpagina/UI waar je het normaal zou instellen.
  * Die eerste optie heeft mijn voorkeur. Liever direct op de pagina, direct aanpassen, simpel---dan naar een andere pagina worden gestuurd en dat allerlei problemen ontstaan met opslag en consistentie.
* Als je nog niet met een pakket bezig was, dan begint het systeem er automatisch eentje. Zodoende kan je organisch beginnen met het samenstellen van een pakket en die aan het einde downloaden/vastleggen. Zo kan je de tools ook "snel" gebruiken _zonder_ helemaal een pakket in te stellen.
* Maak het héél duidelijk wanneer je in een pakket/actieve activiteit zit of niet. Zo niet, dan is klikken op een tool het _toevoegen van de tool aan een pakket_. Zo wel, dan is klikken op de tool _de tool gebruiken zoals je hem eerder hebt geconfigureerd!_