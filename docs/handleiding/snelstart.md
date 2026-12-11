# Snelstart

Je hebt nog nooit met PQ WIDM gewerkt en wilt je eerste avond openen. Dit is de
kortste route. Je hoeft geen code te schrijven en niets te installeren.

## Zo werkt het

1. **[Open de app](https://widm.pandaqi.com/pq-widm.html).** De app opent in je
   browser. Je kunt het bestand ook bewaren en later dubbelklikken.
2. **Kies je pakket.** Klik op **Kies pakket** en zoek het bestand van de
   organisator.
3. **Bekijk je avond.** Je ziet de spelers, de mol en de opdrachten.
4. **Start de timer.** Ga naar **Timer**, kies een tijd en druk op **Start**.

De rest van deze pagina legt elke stap uit, plus de vragen die je onderweg
tegenkomt.

## Wat heb je nodig?

- Een computer met een browser.
- De app. Dat is één bestand dat je van de maker krijgt.
- Een pakket. Dat krijg je van de organisator, of je maakt het zelf.
- Eventueel een groot scherm voor de timer.

Je hebt geen account, internetverbinding of server nodig. Alles gebeurt in je
browser.

## Stap 1: Open de app

1. Ga naar [widm.pandaqi.com/pq-widm.html](https://widm.pandaqi.com/pq-widm.html).
   De app opent in je browser.
2. Wil je liever offline werken? Bewaar het bestand dan in een map die je
   terugvindt, bijvoorbeeld **Documenten → PQ WIDM**, en dubbelklik erop.
3. Je ziet de hub. Er staat nog geen pakket in. Dat is goed.

Werkt dubbelklikken niet? Open je browser, druk op **Ctrl+O** (Windows) of
**Cmd+O** (Mac) en kies het bestand.

## Stap 2: Kies je pakket

1. Klik in de hub op **Kies pakket**.
2. Zoek het pakketbestand van de organisator.
3. Klik op **Openen**.
4. Lees de melding die verschijnt.

Je kunt een pakket ook op de hub slepen. Heb je alleen tekst? Klik in de hub en
plak met **Ctrl+V**.

### "Dit pakket bevat code. Vertrouw je het?"

Sommige pakketten bevatten een extra programmaatje. Dat kan dingen doen die de
app ook kan: de pagina aanpassen, gegevens op je computer lezen en het internet
op gaan. Daarom vraagt de app eerst om toestemming.

- Kies **Laad pakket** als je de maker kent en vertrouwt.
- Kies **Annuleer** als je twijfelt. Er wordt dan niets uitgevoerd. Je kunt het
  later opnieuw proberen.

Een pakket zonder code krijgt deze vraag niet. Dat is alleen tekst.

## Wat is een pakket?

Een pakket beschrijft je avond: de spelers, de mol en de opdrachten. Er zijn
twee soorten.

- **Eén tekstbestand.** Je kunt het openen in de editor van de app, maar ook in
  Notepad of een ander tekstprogramma. Het heeft de naam die eindigt op
  `.widm`.
- **Een pakketmap.** Dat is één bestand waarin het tekstbestand en eventueel
  code, een thema en afbeeldingen zitten. Het eindigt op `.widm-pakket`. Je
  hoeft zo'n bestand niet zelf uit te pakken; de app leest het.

Een pakket zonder code is de veiligste vorm om uit te wisselen.

## Stap 3: Bekijk je avond

Na het openen zie je wat er in het pakket zit:

- hoeveel spelers, opdrachten, tools en eigenschappen er zijn;
- welke spelers en welke mol erin staan;
- per opdracht de intro, de pot en de tools;
- of de tekst ergens niet klopt.

Met **Open in editor** ga je naar de tekst. Met **Download** bewaar je een
schoon tekstbestand. Met **Verwijder** haal je het pakket uit deze lijst.

## Stap 4: Start de timer

1. Ga naar **Timer** in de navigatie.
2. Kies 5, 10, 20 of 30 minuten.
3. Druk op **Start**.

Met **Pauze** stop je tijdelijk. Met **Reset** ga je terug naar de gekozen
duur. De klok en de balk blijven op hetzelfde scherm staan.

## Stap 5: Pas je tekst aan

1. Ga naar **Editor**.
2. Typ je tekst of open een bestaand pakket.
3. Kijk naar de meldingen aan de rechterkant. Rode meldingen moet je oplossen;
   waarschuwingen mag je laten staan als je weet wat je doet.
4. Klik op **Download .widm** om je tekst te bewaren.

De editor bewaart je laatste tekst ook als concept in je browser. Dat is geen
vervangend pakket: bewaar belangrijke bestanden altijd op je computer.

## Stap 6: Bewaar of deel je avond

- **Download .widm** schrijft een schoon tekstbestand.
- **Deel als link** maakt een link met je tekst erin. Die link werkt zonder
  server, maar wordt lang. De limiet is 12 KB.
- Je kunt het bestand mailen, in een map bewaren of in een
  versiebeheersysteem zetten.

## Als iets niet lukt

- **Ik zie geen bestand.** Controleer of je het juiste bestand hebt gekozen.
  Op Windows kun je in de bestandskiezer bij **Alle bestanden** kijken.
- **Mijn pakket is weg na herladen.** De hub bewaart pakketten op dit apparaat.
  Staat je pakket er niet? Open je bronbestand opnieuw.
- **De app vraagt om code en ik weet het niet.** Klik op **Annuleer**. Een
  pakket zonder code is veiliger om te openen.
- **De timer staat stil.** Controleer of je op **Start** hebt gedrukt. De timer
  stopt niet als je naar een ander tabblad gaat, maar de weergave kan dan even
  niet verversen.
- **De tekst heeft een rode melding.** Klik op de melding; de editor springt
  naar de regel. De uitleg staat erbij.

## Verder lezen

- [Importeren](/handleiding/importeren): bestanden openen en de vraag over
  code.
- [Een pakket maken](/handleiding/pakket-maken): zelf een avond schrijven.
- [De editor](/handleiding/editor): alle knoppen en meldingen.
- [Timer](/handleiding/timer): de timer op een groot scherm.
- [Veelgestelde vragen](/handleiding/veelgestelde-vragen): korte antwoorden.

## Voor ontwikkelaars

De bronversie gebruikt Bun. Je hebt Bun nodig voor de dev-server, de build en
de tests.

```bash
bun install
bun run dev
```

Open [http://127.0.0.1:5173/](http://127.0.0.1:5173/). De dev-server draait op
Bun, met HMR.

Een los bestand voor gebruik zonder server:

```bash
bun run build:single
```

Dat schrijft `dist/pq-widm.html`. Alle JavaScript, CSS en het voorbeeld zitten
in dat ene bestand.

De volledige app heeft drie thema's. Wil je alleen **Klassiek**, dan gebruik je
`bun run build:single:minimaal`. Die minimale build laat ook de thema-editor en
de ingebouwde hulp weg. Elke buildmodus kent `--minimaal` en `--alles`.

Onderdelen zet je daarnaast los aan of uit:

```bash
bun run build:site --zonder=editor,wizard,timer
bun run build:site:minimaal --met=help,thema
```

De documentatie bouwt met VitePress:

```bash
bun run docs:build
```

De technische opbouw staat op [Architectuur](/architectuur). De volledige
controle is `bun run check`.
