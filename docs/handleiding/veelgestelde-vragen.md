# Veelgestelde vragen

Korte antwoorden op de dingen die mensen het vaakst vragen. Begin je net? Lees
eerst de [Snelstart](/handleiding/snelstart).

## Ik heb een bestand gekregen. Wat moet ik doen?

Heb je de app gekregen? Zet hem in een map en dubbelklik erop. Open daarna de
hub en kies je pakket.

Heb je alleen een pakket en geen app? Vraag de maker om de app. Zonder de app
kun je het pakket niet openen.

## Moet ik iets installeren?

Nee, als je de app hebt. Dat is één bestand dat je in je browser opent. Je hebt
geen account en geen internetverbinding nodig.

Alleen als je de broncode wilt draaien, heb je Bun nodig. Dat staat onderaan
deze pagina.

## Wat is een pakket?

Een pakket beschrijft je avond: spelers, de mol en de opdrachten. Er zijn twee
soorten.

- **Eén tekstbestand.** Dit eindigt op `.widm`. Je kunt het in de editor of in
  een tekstprogramma openen.
- **Een pakketmap.** Dit is één bestand met daarin de tekst en eventueel code,
  een thema en afbeeldingen. Het eindigt op `.widm-pakket`.

Een pakket zonder code is alleen data. De app leest het en voert niets uit.

## De app vraagt: "Dit pakket bevat code. Vertrouw je het?"

Een pakket mag een extra programmaatje bevatten. De app voert dat alleen uit
als jij op **Laad pakket** klikt. Klik je op **Annuleer**, dan gebeurt er niets.

Weet je niet wie het pakket heeft gemaakt? Klik op **Annuleer**. Een pakket
zonder code is veiliger om te openen.

## Is pakketcode veilig?

Nee, niet automatisch. Er is geen sandbox en geen scanner. De code kan alles
doen wat de pagina kan: gegevens op je computer lezen, de pagina aanpassen en
het internet op gaan. De vraag is een waarschuwing, geen beveiligingsgrens.

Importeer alleen pakketten van makers die je vertrouwt. Je kunt de code eerst
bekijken in de codestand van de editor.

## Waar blijven mijn gegevens?

In je browser en in de bestanden die je zelf kiest. Er is geen server die je
pakketten ontvangt. Sessies, instellingen en thema's worden in de browseropslag
bewaard; sessies overleven dus een herlaad. De editor bewaart zijn tekst als
concept. Geïmporteerde pakketten worden ook bewaard, met hun beelden en code.
Ze overleven dus een herlaad.

## Blijft mijn pakket bewaard na een herlaad?

Ja. De hub bewaart een geïmporteerd pakket op dit apparaat, inclusief beelden
en vertrouwde code. Bewaar je bron toch als bestand, zodat je het pakket kunt
delen of op een ander apparaat kunt openen.

## Kan ik een eigen pakket maken?

Ja. Ga naar **Editor** en vul de vormstand in of typ je avond in de tekststand.
De editor controleert je tekst en kan er een schoon bestand van maken. Begin
met [Een pakket maken](/handleiding/pakket-maken).

Een pakketmap met code maken kan ook in de codestand van de editor. Je kunt
natuurlijk ook zelf een zip maken met een tekstprogramma. De afspraken staan in
[Eigen code en thema's](/handleiding/eigen-code).

## Welke tools werken al?

Alle tools uit het formaat werken: de timer, de test, de schermen, de executie,
de code, de portofoon, het hoofdkwartier, de mol en de spelleider. De
spelsystemen van M20, zoals de kas en de koffers, volgen later. Zie de
[roadmap](/roadmap/).

## Kan ik meerdere pakketten tegelijk openen?

Ja, de hub kan meerdere pakketten in één sessie tonen. Ze staan naast elkaar in
de lijst. Na een herlaad is de lijst leeg. Er is één actieve sessie per tab;
start of hervat je een andere, dan pauzeert de vorige.

## Werkt het op een telefoon?

De app past zich aan je scherm aan en de timer is groot genoeg voor een
telefoon. Voor een avond met spelers is een groter scherm prettiger. De
gehoste versie heeft een webapp-manifest en een serviceworker, zodat je hem op
een telefoon als app kunt openen. De spelerstools en rolverdeling zijn nog niet
gebouwd.

## Wat kost het?

Niets. De code is MIT en de documentatie is CC BY-SA 4.0. Er is geen account,
abonnement of betaalde laag.

## Is dit het officiële Wie is de Mol?-spel?

Nee. PQ WIDM is niet verbonden aan AVROTROS, NPO, Woestijnvis of het
televisieprogramma. Het is een hulpmiddel voor je eigen avond. Namen, logo's en
beelden van derden blijven eigendom van hun rechthebbenden.

## Waar vind ik alles op één pagina?

Print de [cheatsheet](/handleiding/cheatsheet). Daar staan de vier niveaus, de
basisregel, lijsten, tekstblokken en de belangrijkste sneltoetsen op één A4.

## Er gaat iets mis. Waar meld ik dat?

Kijk eerst bij de [noodoplossingen](/handleiding/noodoplossingen). Kom je er
niet uit, maak dan een melding op
[github.com/pandaqi/pq-widm/issues](https://github.com/pandaqi/pq-widm/issues).
Zet erbij wat je deed, wat je verwachtte en wat er gebeurde.

## Voor ontwikkelaars

### Hoe draai ik de broncode?

Vereist [Bun](https://bun.sh/).

```bash
bun install
bun run dev
```

Open [http://127.0.0.1:5173/](http://127.0.0.1:5173/). De dev-server draait op
Bun, met HMR. Voor een los bestand:

```bash
bun run build:single
```

Dat schrijft `dist/pq-widm.html`.

### Hoe bouw ik de documentatie?

De documentatie gebruikt VitePress:

```bash
bun run docs:dev
bun run docs:build
```

GitHub Actions publiceert de docs naar GitHub Pages. De app bouwt met Bun;
VitePress is alleen voor de documentsite.

### Hoe draag ik bij?

De repository staat op
[github.com/pandaqi/pq-widm](https://github.com/pandaqi/pq-widm). Draai
`bun run check` voordat je een wijziging instuurt. De roadmap en de ADR's
leggen de gemaakte keuzes vast.

### Waar horen de nog niet gebouwde onderdelen?

- De themamotor, preview en het activeren van een thema zijn M03 en staan.
- Het `.widm-sessie`-formaat, de startwizard, het hervatten en de rollen
  staan in M04. De lobby en QR-join zijn M05; de schermstand is M07.
- Het `.widm-resultaat`-formaat en de JSON-export zijn klaar; de test-UI en het
  volledige samenvoegen op de host zijn M06.
- Het `.widm-rol`-formaat is klaar; de rolcheck en molpost zijn M13.
- De galerij, print en versiebeheer van pakketten: M15.
