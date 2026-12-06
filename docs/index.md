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

## Begin hier

1. **Open de app.** Heb je een bestand `pq-widm.html` gekregen? Zet het in een
   map die je terugvindt en dubbelklik erop. De app opent in je browser.
2. **Open je pakket.** Klik op **Kies bestand** en zoek je `.widm`- of
   `.widm-pakket`-bestand.
3. **Bekijk je avond.** De app laat de spelers, de mol, de opdrachten en de
   timer zien.

Heb je nog geen pakket? Je kunt [zelf een pakket maken](/handleiding/pakket-maken)
of de demo uit de repository openen: `pakketten/demo/demo.widm-pakket`.

## Wat is PQ WIDM?

PQ WIDM is een hulpmiddel voor een avond in de trant van *Wie is de Mol?*. Je
stopt de spelers, de mol en de opdrachten in één tekstbestand. De app leest dat
bestand, controleert het en toont wat erin zit. De timer kun je op een groot
scherm zetten.

Je hoeft geen programmeur te zijn. Als je een kant-en-klaar `pq-widm.html`
hebt, hoef je ook niets te installeren. Een pakket zonder code is alleen tekst.
Een pakket met code vraagt eerst of je de maker vertrouwt.

## Hulp nodig?

- Je weet niet waar je moet beginnen: [Snelstart](/handleiding/snelstart).
- Je hebt een bestand gekregen: [Importeren](/handleiding/importeren).
- Je wilt zelf een avond maken: [Een pakket maken](/handleiding/pakket-maken).
- Je zoekt een knop of instelling: [De editor](/handleiding/editor) of
  [Timer](/handleiding/timer).
- Er gaat iets mis: [Veelgestelde vragen](/handleiding/veelgestelde-vragen).
- Je wilt een sleutel of foutcode opzoeken: [Het `.widm`-formaat](/formaten/widm).

## Voor ontwikkelaars

De app bouwt met Bun. De documentatie gebruikt VitePress. Wil je de broncode
draaien of de docs bouwen? Kijk op [Architectuur](/architectuur) en in de
[README](https://github.com/pandaqi/pq-widm#readme).

Deze documentatie beschrijft de app zoals hij nu is. M00, M01 en de tekstvorm
van M02 zijn klaar. Thema's, sessies, spelerstools, rollen en de visuele
pakket-editor zijn gepland. Zie de [roadmap](/roadmap/).

PQ WIDM is niet verbonden aan AVROTROS, NPO, Woestijnvis of het
televisieprogramma. Namen, logo's en beelden van derden blijven eigendom van
hun rechthebbenden.
