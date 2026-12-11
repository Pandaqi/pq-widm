---
layout: home

hero:
  name: PQ WIDM
  text: Een avond voorbereiden en draaien.
  tagline: Open de app, kies je pakket en start de timer. Je hebt geen account nodig.
  image:
    src: /logo.svg
    alt: Het PQ WIDM-logo
  actions:
    - theme: brand
      text: Open de app
      link: https://widm.pandaqi.com/pq-widm.html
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

## Zo zit een avond in elkaar

Een avond heeft **opdrachten**. Elke opdracht heeft een naam, een plaats in het
draaiboek en een of meer **gereedschappen**. Een gereedschap doet één ding:
een timer aftellen, een code controleren, foto's verzamelen of de pot bijhouden.
De spelers, de mol en de algemene gegevens staan in het pakket zelf.

Je begint dus bij het pakket. Daarna vul je per opdracht de gereedschappen in.
De [toolreferentie](/tools/referentie) legt per gereedschap uit wanneer je het
gebruikt en welke sleutels je invult.

## In drie stappen

1. **[Open de app](https://widm.pandaqi.com/pq-widm.html).** De app opent in je
   browser. Je kunt het bestand ook bewaren en later dubbelklikken.
2. **Kies je pakket.** Klik op **Kies pakket** en zoek het bestand van de
   organisator.
3. **Bekijk je avond.** Je ziet de spelers, de mol, de opdrachten en de timer.

Heb je nog geen pakket? Je kunt [zelf een avond maken](/handleiding/pakket-maken).
De editor opent met een voorbeeld dat je meteen kunt aanpassen.

## Wat is PQ WIDM?

PQ WIDM is een hulpmiddel voor een avond in de trant van *Wie is de Mol?*. Je
stopt de spelers, de mol en de opdrachten in één bestand. De app leest dat
bestand, controleert het en toont wat erin zit. De timer kun je op een groot
scherm zetten.

Je hoeft geen programmeur te zijn. Als je de kant-en-klare app hebt, hoef je
niets te installeren. Een pakket zonder code is alleen tekst. Een pakket met
code vraagt eerst of je de maker vertrouwt.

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
  [Timer](/handleiding/timer).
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
