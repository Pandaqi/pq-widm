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
      text: Begin met de snelstart
      link: /handleiding/snelstart
    - theme: alt
      text: Ik heb een pakket gekregen
      link: /handleiding/importeren
---

## In drie stappen

1. **Open de app.** Dubbelklik op het bestand dat je hebt gekregen. De app
   opent in je browser.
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

![De hub van PQ WIDM met een eerder geopend pakket en de tools](/screenshots/hub.png)

*De hub met een pakket dat je eerder opende. De namen zijn van het voorbeeld.*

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
in `pakketten/de-verdwenen-burgemeester/demo.widm-pakket`.

Deze documentatie beschrijft de app zoals hij nu is. Het pakketformaat, de vier
editorstanden, import/export, de wizard, de thema's, de sessies, de lobby, de
spelerstools, de timer, de schermen, de executie, de code en de portofoon zijn
klaar. De portofoon bewaart de chat als herinnering en het
[herinneringenpaneel](/tools/herinneringen) maakt daar een tijdlijn en
afterparty van. De productie, het draaiboek en de spelsystemen zijn ook klaar.
Zie de [roadmap](/roadmap/).

Deze documentatie hoort bij **app-versie 0.1.0** en **formaatversie 1**. Wat er
aan veranderd is, staat in [Wat er nieuw is](/changelog).

PQ WIDM is niet verbonden aan AVROTROS, NPO, Woestijnvis of het
televisieprogramma. Namen, logo's en beelden van derden blijven eigendom van
hun rechthebbenden.
