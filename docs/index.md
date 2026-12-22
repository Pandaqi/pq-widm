---
layout: home

hero:
  name: PQ WIDM
  text: Een avond voorbereiden en draaien.
  tagline: Bereid je avond voor en draai hem in je browser. Je hebt geen account nodig.
  image:
    src: /logo.svg
    alt: Het PQ WIDM-logo
  actions:
    - theme: brand
      text: Open de app
      link: https://widm.pandaqi.com
    - theme: alt
      text: Begin met de snelstart
      link: /handleiding/snelstart
    - theme: alt
      text: Ik heb een pakket gekregen
      link: /handleiding/importeren
---

<div class="pq-banner">
  <img src="/banner-widm.svg" alt="PQ WIDM. Bereid je avond voor, met een vingerafdruk." width="1200" height="480" />
</div>

## Het idee in één minuut

Je organiseert een activiteit in de trant van *Wie is de Mol?*. Die activiteit
bestaat uit drie lagen.

1. **De activiteit.** Die heeft een naam, spelers en een mol. Dat zijn de
   algemene gegevens. Ze gelden voor de hele avond.
2. **De opdrachten.** Elke opdracht heeft een naam, een korte uitleg, een
   bedrag voor de pot en een plaats in het draaiboek.
3. **De hulpmiddelen.** Elke opdracht heeft één of meer hulpmiddelen. Een
   hulpmiddel doet één ding. Een timer telt af. Een code opent een slot. Een
   molboekje bewaart wie je verdenkt. Een hulpmiddel heeft ook een naam en een
   plaats in het draaiboek.

Je begint dus bovenaan en werkt naar beneden. Eerst vul je de activiteit in.
Dan maak je de opdrachten. Daarna kies je per opdracht de hulpmiddelen. Je hoeft
niet alles in één keer te doen. De app bewaart je werk en je kunt later verder.

## De app en je pakket

Er zijn twee dingen. Het is handig om ze uit elkaar te houden.

- **De app** is één webpagina. Je opent hem op
  [widm.pandaqi.com](https://widm.pandaqi.com). Wil je offline werken? Download
  [pq-widm.html](https://github.com/Pandaqi/pq-widm/releases/latest/download/pq-widm.html)
  en dubbelklik het bestand. De app is het programma. Hij is leeg als je hem
  opent.
- **Je pakket** is een bestand dat je activiteit beschrijft. Het eindigt op
  `.widm` of `.widm-pakket`. Je krijgt het van de organisator of je maakt het
  zelf in de app.

Je opent de app dus altijd eerst. Daarna kies je je pakket.

## In drie stappen

1. **[Open de app](https://widm.pandaqi.com).** De pagina opent in je browser.
2. **Kies je pakket.** Klik op **Bestaande avond laden** en zoek het bestand van de
   organisator. Je kunt het bestand ook op de pagina slepen.
3. **Bekijk je avond.** Je ziet de spelers, de mol, de opdrachten en de
   hulpmiddelen.

Heb je nog geen pakket? Je kunt [zelf een avond maken](/handleiding/pakket-maken).
De editor opent met een voorbeeld dat je meteen kunt aanpassen.

## Wat kun je met de app?

De app is meer dan een timer. Je kunt er een complete avond mee draaien.

- **Voorbereiden.** Spelers, opdrachten en hulpmiddelen instellen. De app
  controleert je tekst en laat zien wat er nog mist.
- **Spelen.** Een dashboard dat je zelf samenstelt: de pot, de spelers, de
  opdrachten en meer. Je zet elk onderdeel aan of uit en start en stopt elke
  opdracht vanaf één plek.
- **Samen spelen.** Spelers krijgen een eigen scherm op hun telefoon. Denk aan
  een test, een portofoon, een rolcheck of een code die alleen zij kunnen
  invoeren.
- **Nabespreken.** De afterparty zet alle berichten, opnames, molboekjes en
  gebeurtenissen op een tijdlijn. Je kunt alles bewaren of presenteren.

Je hebt geen account, geen server en geen internetverbinding nodig. Alles
gebeurt in je browser en blijft op je apparaat.

## Herkenbaar per hulpmiddel

Elk hulpmiddel heeft een eigen lijnicoon. Je ziet hetzelfde icoon in de hub, in
de header en op de pagina van het hulpmiddel.

<ToolIconen />

![De hub van PQ WIDM met de sessie De Testavond](/screenshots/hub.png)

*De hub met de sessie De Testavond. De namen zijn van het voorbeeld.*

## Hulp nodig?

- Je weet niet waar je moet beginnen: [Snelstart](/handleiding/snelstart).
- Je hebt een bestand gekregen: [Importeren](/handleiding/importeren).
- Je wilt zelf een avond maken: [Een pakket maken](/handleiding/pakket-maken).
- Je zoekt een knop of instelling: [De editor](/handleiding/editor) of
  [Timer](/tools/timer).
- Er gaat iets mis: [Noodoplossingen](/handleiding/noodoplossingen) en de
  [veelgestelde vragen](/handleiding/veelgestelde-vragen).
- Je zoekt een kant-en-klare opdracht: [de opdrachtbibliotheek](/tools/opdrachten).
- Je wilt iets op papier: [de cheatsheet](/handleiding/cheatsheet).
- Je wilt de avond voorbereiden: [Productie](/handleiding/productie).
- Je wilt een sleutel of foutcode opzoeken: [Het `.widm`-formaat](/formaten/widm)
  of de [toolreferentie](/tools/referentie).
- Je wilt weten waarom dit project bestaat: [Visie en achtergrond](/visie).

## Voor ontwikkelaars

De app bouwt met Bun. De documentatie gebruikt VitePress. Wil je de broncode
draaien of de docs bouwen? Kijk op [Architectuur](/architectuur) en in de
[README](https://github.com/pandaqi/pq-widm#readme). Het voorbeeldpakket staat
in `examples/pakketten/de-verdwenen-burgemeester/demo.widm-pakket`.

Deze documentatie beschrijft de app zoals hij nu is. Het pakketformaat, de
editor, de wizard, de thema's, de sessies, de spelerstools, de timer, de
schermen, de executie, de code, de portofoon, de spellen, de opdrachten, de
media en de productie zijn klaar.

PQ WIDM is niet verbonden aan AVROTROS, NPO, Woestijnvis of het
televisieprogramma. Namen, logo's en beelden van derden blijven eigendom van
hun rechthebbenden.
