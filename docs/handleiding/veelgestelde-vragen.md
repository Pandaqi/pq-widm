# Veelgestelde vragen

Korte antwoorden op de dingen die mensen het vaakst vragen. Begin je net? Lees
eerst de [Snelstart](/handleiding/snelstart).

## Ik heb een bestand gekregen. Wat moet ik doen?

Heb je een `pq-widm.html` gekregen? Zet hem in een map en dubbelklik erop. Open
daarna de hub en kies je `.widm`- of `.widm-pakket`-bestand.

Heb je alleen een pakket en geen app? Vraag de maker om `pq-widm.html`. Zonder
de app kun je het pakket niet openen.

## Moet ik iets installeren?

Nee, als je `pq-widm.html` hebt. Dat is één bestand dat je in je browser opent.
Je hebt geen account en geen internetverbinding nodig.

Alleen als je de broncode wilt draaien, heb je Bun nodig. Dat staat onderaan
deze pagina.

## Wat is een pakket?

Een pakket beschrijft je avond: spelers, de mol en de opdrachten. Een `.widm`-
bestand is één tekstbestand. Een `.widm-pakket` is een zip met daarin dat
tekstbestand en eventueel code, een thema en afbeeldingen.

Een pakket zonder code is alleen data. De app leest het en voert niets uit.

## De app vraagt: "Dit pakket bevat code. Vertrouw je het?"

Een `.widm-pakket` mag JavaScript bevatten. De app voert dat alleen uit als jij
op **Laad pakket** klikt. Klik je op **Annuleer**, dan gebeurt er niets.

Weet je niet wie het pakket heeft gemaakt? Klik op **Annuleer**. Een pakket
zonder code is veiliger om te openen.

## Is pakketcode veilig?

Nee, niet automatisch. Er is geen sandbox en geen scanner. De code kan alles
doen wat de pagina kan: gegevens op je computer lezen, de pagina aanpassen en
het internet op gaan. De vraag is een waarschuwing, geen beveiligingsgrens.

Importeer alleen pakketten van makers die je vertrouwt. Lees eventueel
`code/main.js` in de zip voordat je het laadt.

## Waar blijven mijn gegevens?

In je browser en in de bestanden die je zelf kiest. Er is geen server die je
pakketten ontvangt. De editor bewaart zijn tekst als concept in de
browseropslag. Geïmporteerde pakketten leven in het geheugen en verdwijnen bij
een herlaad.

## Waarom is mijn pakket weg na een herlaad?

Omdat pakketopslag nog niet is gebouwd. De hub is nu een sessieweergave. Bewaar
je bron als `.widm` of `.widm-pakket`; de editor bewaart zijn eigen tekst wel
als concept. Echte pakketopslag hoort bij M04/M15.

## Kan ik een eigen pakket maken?

Ja. Ga naar **Editor** en typ je avond. De editor controleert je tekst en kan
er een schoon `.widm`-bestand van maken. Begin met
[Een pakket maken](/handleiding/pakket-maken).

Een `.widm-pakket` met code maken kan nog niet in de app. Dat is gepland voor
M15. Je kunt voorlopig een zip met `pakket.widm` en eventueel `code/` maken met
een zip-programma.

## Welke tools werken al?

De timer werkt. `Test`, `Schermen`, `Code`, `Portofoon`, `Hoofdkwartier`, `Mol`
en `Spelleider` worden door de app herkend en bewaard, maar hebben nog geen
volledige weergave. Hun milestones staan in de roadmap.

## Kan ik meerdere pakketten tegelijk openen?

Ja, de hub kan meerdere pakketten in één sessie tonen. Ze staan naast elkaar in
de lijst. Na een herlaad is de lijst leeg.

## Werkt het op een telefoon?

De app is responsief en de timer is groot genoeg voor een telefoon. Voor een
avond met spelers is een groter scherm prettiger. Spelerstools en rolverdeling
zijn nog niet gebouwd.

## Wat kost het?

Niets. De code is MIT en de documentatie is CC BY-SA 4.0. Er is geen account,
abonnement of betaalde laag.

## Is dit het officiële Wie is de Mol?-spel?

Nee. PQ WIDM is niet verbonden aan AVROTROS, NPO, Woestijnvis of het
televisieprogramma. Het is een hulpmiddel voor je eigen avond. Namen, logo's en
beelden van derden blijven eigendom van hun rechthebbenden.

## Er gaat iets mis. Waar meld ik dat?

Kijk eerst bij de [Snelstart](/handleiding/snelstart#als-iets-niet-lukt). Kom je
er niet uit, maak dan een melding op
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
