# Snelstart

Je hebt nog nooit met PQ WIDM gewerkt. Hier staat alles wat je nodig hebt om
te beginnen. Je hoeft geen code te schrijven en je hoeft niets te installeren
als je een kant-en-klaar bestand hebt.

## Wat heb je nodig?

- Een computer met een browser.
- De app: één bestand met de naam `pq-widm.html`. Je kunt dit van de maker
  krijgen. Heb je het niet? Onderaan staat hoe je het zelf bouwt.
- Een pakket: een `.widm`- of `.widm-pakket`-bestand. Je kunt ook de demo uit
  deze repository gebruiken.
- Eventueel een groot scherm voor de timer.

Je hebt geen account, internetverbinding of server nodig. Alles gebeurt in je
browser.

## Stap 1: Open de app

1. Zet `pq-widm.html` in een map die je terugvindt, bijvoorbeeld
   **Documenten → PQ WIDM**.
2. Dubbelklik op het bestand. Het opent in je browser.
3. Je ziet de hub. Er staat nog geen pakket in. Dat is goed.

Werkt dubbelklikken niet? Open je browser, druk op **Ctrl+O** (Windows) of
**Cmd+O** (Mac) en kies `pq-widm.html`.

## Stap 2: Open een pakket

1. Klik in de hub op **Kies bestand**.
2. Zoek je `.widm`- of `.widm-pakket`-bestand.
3. Klik op **Openen**.
4. Lees de melding die verschijnt.

### "Dit pakket bevat code. Vertrouw je het?"

Sommige pakketten bevatten extra code. Die code kan dingen doen die de app ook
kan: de pagina aanpassen, gegevens op je computer lezen en het internet op
gaan. Daarom vraagt de app eerst om toestemming.

- Kies **Laad pakket** als je de maker kent en vertrouwt.
- Kies **Annuleer** als je twijfelt. Er wordt dan niets uitgevoerd. Je kunt het
  later opnieuw proberen.

Een pakket zonder code krijgt deze vraag niet. Dat is alleen tekst.

### Wat is een pakket?

Een pakket beschrijft je avond: de spelers, de mol en de opdrachten. Een
`.widm`-bestand is één tekstbestand. Een `.widm-pakket` is een zip met daarin
dat tekstbestand en eventueel code, een thema en afbeeldingen. Je hoeft de zip
niet zelf uit te pakken; de app leest hem.

## Stap 3: Bekijk je avond

Na het openen zie je wat er in het pakket zit:

- hoeveel spelers, opdrachten, tools en records er zijn;
- welke spelers en welke mol erin staan;
- per opdracht de intro, de pot en de tools;
- of de tekst ergens niet klopt.

Met **Open in editor** ga je naar de tekst. Met **Download** bewaar je een
schoon `.widm`-bestand. Met **Verwijder** haal je het pakket uit deze sessie.

## Stap 4: Start de timer

1. Ga naar **Timer** in de navigatie.
2. Kies 5, 10, 20 of 30 minuten.
3. Druk op **Start**.

Met **Pauze** stop je tijdelijk. Met **Reset** ga je terug naar de gekozen
duur. De klok en de balk blijven op hetzelfde scherm staan.

## Stap 5: Pas je tekst aan

1. Ga naar **Editor**.
2. Typ je tekst of open een bestaand `.widm`-bestand.
3. Kijk naar de meldingen aan de rechterkant. Rode meldingen moet je oplossen;
   waarschuwingen mag je laten staan als je weet wat je doet.
4. Klik op **Download** om je tekst als `.widm`-bestand te bewaren.

De editor bewaart je laatste tekst ook als concept in je browser. Dat is geen
vervangend pakket: bewaar belangrijke bestanden altijd op je computer.

## Stap 6: Bewaar of deel je avond

- **Download** schrijft een schoon `.widm`-bestand.
- **Deel** maakt een link met je tekst erin. Die link werkt zonder server, maar
  wordt lang. De limiet is 12 KB.
- Je kunt het `.widm`-bestand mailen, in een map bewaren of in een
  versiebeheersysteem zetten.

## Als iets niet lukt

- **Ik zie geen bestand.** Controleer of je het juiste bestand hebt geopend.
  Op Windows kun je in de bestandskiezer bij **Alle bestanden** kijken.
- **Mijn pakket is weg na herladen.** De hub bewaart pakketten nog niet. Bewaar
  je bron als bestand en open het opnieuw.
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

De documentatie bouwt met VitePress:

```bash
bun run docs:build
```

De technische opbouw staat op [Architectuur](/architectuur). De volledige
controle is `bun run check`.
