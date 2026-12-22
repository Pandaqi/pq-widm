# Handleiding

Je wilt een avond doen met PQ WIDM. Deze pagina wijst je de weg. Je hoeft geen
programmeur te zijn en je hoeft niets te installeren als je de app al hebt.

## In drie stappen

1. **[Open de app](https://widm.pandaqi.com).** De pagina opent in je browser.
   Je kunt ook `pq-widm.html` van de laatste release downloaden en dubbelklikken.
2. **Kies je pakket.** Klik in de hub op **Bestaande avond laden** en zoek je
   `.widm`-bestand.
3. **Begin.** De app zet je in de juiste stand. In **Spelen** zie je het
dashboard met de pot en de opdrachten.

De volledige uitleg, met de vragen die je onderweg tegenkomt, staat in de
[Snelstart](/handleiding/snelstart).

## Kies wat je wilt doen

| Ik wil… | Begin hier |
|---------|------------|
| De app voor het eerst openen | [Snelstart](/handleiding/snelstart) |
| Een pakket openen dat ik heb gekregen | [Importeren](/handleiding/importeren) |
| Zelf een avond schrijven | [Een pakket maken](/handleiding/pakket-maken) |
| De avond voorbereiden en printen | [Productie](/handleiding/productie) |
| Mijn tekst aanpassen | [De editor](/handleiding/editor) |
| De timer op een scherm zetten | [Timer](/handleiding/timer) |
| De test met de groep doen | [De test](/handleiding/test) |
| Met meerdere apparaten spelen | [Samen spelen](/verbindingen) |
| De schermen en executie draaien | [Schermen](/tools/schermen) en [Executie](/tools/executie) |
| Het draaiboek, de crew en de print regelen | [Productie](/handleiding/productie) |
| De code en de portofoon gebruiken | [Code](/tools/code) en [Portofoon](/tools/portofoon) |
| De app een andere sfeer geven | [Thema's](/handleiding/themas) |
| Een eigen tool of thema maken | [Eigen code en thema's](/handleiding/eigen-code) |
| De basis op één A4 hebben | [Cheatsheet](/handleiding/cheatsheet) |
| Iets snel oplossen | [Noodoplossingen](/handleiding/noodoplossingen) |
| Een korte vraag stellen | [Veelgestelde vragen](/handleiding/veelgestelde-vragen) |

## De woorden die je tegenkomt

- **De app.** De pagina die je in je browser opent. Daarin zit de hub, de
  editor, de tools en de timer.
- **Een pakket.** Eén bestand met je spelers, de mol en de opdrachten. Je kunt
  het van iemand krijgen of zelf maken.
- **De hub.** Het beginscherm van de app. Daar open je pakketten en zie je wat
  je al hebt geopend.
- **De editor.** Het scherm waar je je pakket schrijft of aanpast.
- **De timer.** De klok voor een opdracht. Je kunt hem op een groot scherm
  zetten.
- **Code.** Een extra programmaatje in een pakket. De app voert dat alleen uit
  als jij op **Laad pakket** klikt. Vertrouw je het bestand niet? Klik op
  **Annuleer**.

De namen van de bestanden leggen we uit bij
[Importeren](/handleiding/importeren#wat-is-een-pakket). Je hoeft ze niet uit je
hoofd te kennen. De app herkent ze zelf.

## Wat je nodig hebt

- Een moderne browser, zoals Chrome, Edge, Firefox of Safari.
- Een pakketbestand. Dat kun je van iemand krijgen of zelf maken.
- Eventueel een groot scherm voor de timer.

Je hebt geen account en geen server nodig. Een pakket zonder code is alleen
tekst en doet niets vanzelf.

## Voor ontwikkelaars

De bronversie draait op [Bun](https://bun.sh/). De commando's en de opbouw van
de app staan in de [README](https://github.com/pandaqi/pq-widm#readme) en op
[Architectuur](/architectuur). De documentatie zelf bouwt met VitePress:

```bash
bun run docs:build
```
