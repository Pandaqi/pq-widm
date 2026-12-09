# To-Do / Roadmap

_Aan AI Agents: dit bestand is van mij. NIET veranderen, verwijderen, of anderzijds aanpassen._

## KLEINE DINGEN

* De standaardtaal als je het systeem voor het eerst laadt is Engels. Dat moet Nederlands zijn.
* Het bijvoegen van _drie_ voorbeeld/demo pakketten in de standaardbuild is dan weer overweldigend en overkill. Kies er eentje die de boel fatsoenlijk uitlegt en een gebruiker makkelijk laat beginnen.



## UITLEG

Het framework zit nu vol met uitlegteksten voor de helft van de dingen, en géén uitleg voor de andere helft. (Voornamelijk een probleem bij het opzetten/instellen/ontwerpen van nieuwe pakketten.)

De oplossing:

* Implementeer een "tooltip"-systeem. Een simpele "?" knop die achter tekst of andere elementen kan staan. Een gebruiker kan erop klikken / hoveren om de tooltip te laten verschijnen in een floating box/paneel.
* Stop alle huidige uitlegteksten in zulke tooltips bij het element waarbij ze horen.
* Voeg uitlegteksten toe voor alle onderdelen die nu niet zijn uitgelegd, of die hun uitleg op een hele andere plek hebben. (De gebruiker wil de uitleg _bij het ding_, anders kan het net zo goed niet bestaan)
* (Waar mogelijk, voeg een directe link toe naar het deel van de documentatie dat het in meer detail / volledig uitlegt.)

OPMERKING: De "hulp" tab in de header (en de bijbehorende pagina) was al vrij zinloos, maar is nu helemaal zinloos geworden. Die knop moet gewoon een directe link zijn naar `pandaqi.github.io/pq-widm/`, de documentatie (docs) van dit framework.

## HULPMIDDELEN

De huidige homepage laat de lijst van tools (hulpmiddelen/gereedschappen) zien. Als je er eentje klikt geeft het een error (in veel gevallen) omdat hij niet is ingesteld.

Dat is vrij verwarrend en onpraktisch. 

* Als je zo'n tool opent (zonder een pakket te hebben geladen/een event te spelen), moet je meteen de knop krijgen om deze aan te passen of in te stellen.
  * Dit kan op de pagina zelf door gewoon de bestaande (Svelte) componenten te hergebruiken.
  * Of je krijgt een knop die leidt naar de pakketpagina/UI waar je het normaal zou instellen.
  * Die eerste optie heeft mijn voorkeur. Liever direct op de pagina, direct aanpassen, simpel---dan naar een andere pagina worden gestuurd en dat allerlei problemen ontstaan met opslag en consistentie.
* Als je nog niet met een pakket bezig was, dan begint het systeem er automatisch eentje. Zodoende kan je organisch beginnen met het samenstellen van een pakket en die aan het einde downloaden/vastleggen. Zo kan je de tools ook "snel" gebruiken _zonder_ helemaal een pakket in te stellen.