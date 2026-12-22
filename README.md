# (Pandaqi) Wie is de Mol?

![Screenshot van home page.](./assets/marketing/pq-widm-header.webp)

**Deze tools helpen je een avond of activiteit in de trant van _Wie is de Mol?_ voorbereiden en draaien!** 

* Je stopt de spelers, de mol, en de opdrachten in één `.widm`-tekstbestand. 
* De "app" (gewoon een webpagina die je opent in de browser) leest en controleert dat bestand.
* Het tovert je plan om in een uitgewerkt, interactief hoofdkwartier die je helpt je droomactiviteit uit te voeren :)

Gebruik het voor een custom test en executie. Gebruik het slechts voor een timer bij een opdracht en jokers bijhouden. Of gebruik de volledige kracht om gave opdrachten te maken, zoals bewakingscamera's, hoofdkwartier, privéchats, en escaperoom-achtige sloten.

De meeste mensen kunnen **direct aan de slag** met de [Snelstart](https://github.com/pandaqi/pq-widm/blob/main/docs/handleiding/snelstart.md).

Ik heb een artikel geschreven [op mijn blog (TiamoPastoor)](https://tiamopastoor.com/blog/2026/12/pq-widm-tools-voor-wie-is-de-mol-activiteiten/) met **details, achtergrondinformatie, en andere opmerkingen** die je misschien interessant vindt.

Je hoeft dit systeem niet perse zelf te downloaden. Ik **host altijd de laatste versie** op [widm.pandaqi.com](https://widm.pandaqi.com). Deze is natuurlijk "leeg", want je moet je eigen activiteit naar wens samenstellen, of een pakket uploaden.

## Voor gebruikers

![Screenshot van thema kiezer + Trol Ontwaakt thema.](./assets/marketing/pq-widm-thema.webp)

De documentatie noemt het systeem vaak een "app". In werkelijkheid is het gewoon een webpagina (`pq-widm.html`). Je kan deze openen in elke browser. Geen internet nodig, geen installatie nodig.

> Dubbelklik het bestand. Of rechtermuisklik + "Openen met" en kies je browser naar keuze.

Je kan dit bestand downloaden van de [laatste release](https://github.com/Pandaqi/pq-widm/releases/latest/). 

> Elke release bevat ook de andere scripts of bestanden die je nodig hebt als je op andere manier speelt, zoals een `.js` bestand voor functionaliteit, of plaatjes en lettertypes voor een mooie weergave. De "alles-in-één" release heeft dat allemaal in één `.html` bestand.

### Je hebt een pakket gekregen

1. Zet `pq-widm.html` in een map die je terugvindt.
2. Dubbelklik op het bestand. De app opent in je browser.
3. Klik op **Bestaande avond laden** en open je `.widm`- of `.widm-pakket`-bestand.

Een pakket zonder code is alleen tekst. Een pakket met code vraagt eerst of je
de maker vertrouwt. Weet je het niet? Klik op **Annuleer**.

### Je wilt zelf een avond maken

1. Open **Editor** in de app. 
2. Daar typ je de avond of vul je de formulieren in.
3. De app controleert je tekst en je kunt een schoon `.widm`-bestand downloaden.

Wil je snel beginnen? Op **Home** staat **Nieuwe avond maken**. De uitleg staat
in [Een pakket maken](https://github.com/pandaqi/pq-widm/blob/main/docs/handleiding/pakket-maken.md).

### Je zoekt hulp

* De [handleiding](https://github.com/pandaqi/pq-widm/tree/main/docs/handleiding) begint bij de snelstart en gaat daarna verder met importeren, de editor en de timer. 
* Wil je met meerdere apparaten spelen? Lees [Samen spelen](https://github.com/pandaqi/pq-widm/blob/main/docs/verbindingen.md).
* Korte antwoorden staan in de [veelgestelde vragen](https://github.com/pandaqi/pq-widm/blob/main/docs/handleiding/veelgestelde-vragen.md).

### Let op: online spelen

Een krachtig onderdeel van deze hulpmiddelen is dat je **apparaten met elkaar kan verbinden**. 

Zo kan je spelers "portofoons" geven, of camerabeelden laten doorsturen, of als spelleider alles in een digitaal hoofdkwartier managen. Supergaaf! Maar het systeem dat hiervoor nodig is werkt niet op héle oude apparaten, en sommige Wi-Fi routers verbieden "directe connecties tussen apparaten". Test van tevoren of deze online/digitale gereedschappen werken voor jouw opzet.

> Dit systeem (WebRTC) heeft geen tussenserver. Zo kan ik deze hulpmiddelen gratis aanbieden, want het kost mij niks. Het betekent ook dat er géén data wordt opgeslagen of naar een server gestuurd, dus alles is volledig privé.

## Voor ontwikkelaars

![Begin van het proces van een nieuwe avond/pakket opzetten.](./assets/marketing/pq-widm-example.webp)

Vereist [Bun](https://bun.sh/).

```bash
bun install
bun run dev
```

Open [http://127.0.0.1:5173/](http://127.0.0.1:5173/). De dev-server draait op
Bun, met HMR.

### Bouwen

| Commando | Uitvoer |
|----------|---------|
| `bun run build` | SPA in `dist/` met `pq-widm.html` |
| `bun run build:site` | Site met een pagina per route en een sitemap |
| `bun run build:single` | Alleen `dist/pq-widm.html`, met JS en CSS inline |
| `bun run build:tool timer` | Eén offline tool |
| `bun run build:tools` | Alle offline tools |
| `bun run release:artifacts` | De zipbestanden en checksums in `dist/` |

Elke buildmodus accepteert `--minimaal` of `--alles`. Onderdelen kun je daarna
los aan- of uitzetten met `--zonder` en `--met`:

```bash
bun run build:site --zonder=editor,wizard,timer
bun run build:site:minimaal --met=help,thema
```

Zie [Architectuur](docs/architectuur.md) voor de namen en de routegevolgen.

### Controleren

```bash
bun run check:fast
```

Dat draait `svelte-check`, `tsc --noEmit`, en de unit-tests. Het duurt enkele seconden.

Een gerichte test of browserflow:

```bash
bun run test:focus tests/portofoon-kern.test.ts tests/portofoon-sessie.test.ts tests/herinneringen.test.ts
bun run test:ui -- m11-portofoon.spec.ts
```

De volledige controle:

```bash
bun run check
```

Dat draait `svelte-check`, `tsc --noEmit`, de unit-tests, het pakkettenlint, de
sitebuilds met beide themaprofielen, de single-file- en toolbuilds, de
groottegate, de VitePress-docs en daarna alle Playwright-flows. De browsertest
start zelf een Bun-dev-server op poort 5174. Gebruik deze alleen na een grote
wijziging die builds, docs en alle browserflows raakt.

Alleen de grootte van de laatste build meten:

```bash
bun run size
```

De kwaliteitspoort, de testlagen en de releasechecklist staan in
[Kwaliteit en release](./docs/release.md).

### Schermen nalopen

```bash
bun run schermen
bun run schermen:vellen
```

Dat fotografeert elk scherm op telefoon en laptop in `tests/schermtour/uit/`. Werk je met
Claude Code? Vraag dan om een `frictie-ronde`. De werkwijze staat in `.claude/skills/`.

### Documentatie

De documentatie staat in `docs/` en wordt met VitePress gebouwd:

```bash
bun run docs:dev
bun run docs:build
bun run docs:preview
bun run test:docs
```

`docs:build` controleert eerst elke link, elk anker, elk volledig voorbeeld en
de dekking van alle tools. `test:docs` opent de site op 320 pixels, test het
toetsenbord en controleert dat de cheatsheet op één A4 past. Met
`bun run docs:screenshots` maak je de screenshots opnieuw uit de echte app.

GitHub Actions publiceert de site via `.github/workflows/docs.yml` naar GitHub
Pages. De base is standaard `/pq-widm/`. Zet de repositoryvariabele `DOCS_BASE`
op `/` als de site op een eigen domein draait.

## Privacy

* Je pakketten, sessies, en thema's staan in je browser. 
* Je kan het hele systeem derhalve offline gebruiken.
* De app heeft geen account, geen tracking en geen analytics. Er is geen server of tussenkomst van mij.
* Bij spelen tussen apparaten gaan berichten rechtstreeks van browser naar browser, dus deelnemers kunnen elkaars IP-adres zien, meer niet. 
* De gehoste site loopt via Cloudflare en die bewaart gewone bezoekerslogs.

## Licenties

De code is MIT. Documentatie en voorbeeldpakketten zijn CC BY-SA 4.0. 

"De Trol Ontwaakt" en diens pakketten zijn een imprint van [The Wayward Melody](https://thewaywardmelody.com) (copyright Tiamo Pastoor). Deze repository bevat een optioneel thema voor deze pakketten, maar de PDFs zelf zijn geen onderdeel hiervan.

PQ WIDM is een gratis, open source hulpmiddel voor het organiseren van een _Wie is de Mol?_-achtige avond. 

Het is niet verbonden aan AVROTROS, NPO, Woestijnvis of het televisieprogramma. Alle namen, logo's en beelden van
derden zijn eigendom van hun rechthebbenden.

Wil je helpen? Lees [Bijdragen](./docs/bijdragen.md) voor de kortste route en de eisen per bijdrage.
