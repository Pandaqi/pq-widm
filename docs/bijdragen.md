# Bijdragen

Je wilt iets toevoegen of verbeteren. Fijn. Alles is welkom, van een typefout
tot een nieuwe tool.

## De kortste route

1. Open [de issues](https://github.com/pandaqi/pq-widm/issues).
2. Kies **New issue**.
3. Kies **Bug melden** of **Idee of verbetering**.
4. Schrijf in gewone taal wat je ziet of wat je wilt.

Je hoeft geen code te kennen. Een duidelijke uitleg met een schermafbeelding
helpt al veel. Je krijgt antwoord, ook als je idee niet meteen past.

Een kleine reparatie mag je meteen als pull request sturen. Een grote tool, een
nieuw pakket of een nieuw thema bespreek je eerst in een issue. Dan weet je
zeker dat het past.

## Wat een bijdrage nodig heeft

| Bijdrage | Minimaal nodig |
|----------|----------------|
| Een fout repareren | Korte uitleg en, als het kan, een test |
| Een nieuwe tool | Contract, schema, scherm, voorbeeld en documentatie |
| Een nieuw pakket | Eigen tekst, bron of link, licentie en een testloop |
| Een nieuw thema | Tokens, bestanden met herkomst en een voorbeeld |
| Documentatie | Duidelijke taal en een link die werkt |

Een nieuwe tool, een nieuw pakket of een nieuw thema krijgt dezelfde controle
als de meegeleverde voorbeelden. Dat betekent: de demo werkt, de documentatie
klopt en de tests zijn groen. Zo blijft de app betrouwbaar voor iedereen die
ermee aan de slag gaat.

## Licenties

Je bijdrage valt onder de licentie van het onderdeel waar hij bij hoort.

| Onderdeel | Licentie |
|-----------|----------|
| Code, engine en scripts | MIT |
| Documentatie en roadmap | CC BY-SA 4.0 |
| Meegeleverde voorbeeldpakketten | CC BY-SA 4.0 |
| Ingebouwde thema's: code | MIT |
| Ingebouwde thema's: letters en beelden | Zoals in [LICENTIES.md](https://github.com/pandaqi/pq-widm/blob/main/LICENTIES.md) |
| Jouw eigen pakket | CC BY-SA 4.0, tenzij je iets anders vermeldt |
| De print-PDF's van De Trol Ontwaakt | Alle rechten voorbehouden, blijven buiten de repository |

Zet bij een pakket of thema altijd de bron en de licentie in de tekst. Gebruik
geen beeld, geluid of lettertype waarvan je de rechten niet kent. In
[LICENTIES.md](https://github.com/pandaqi/pq-widm/blob/main/LICENTIES.md) staat
per bestand hoe je dat vastlegt.

Je houdt het auteursrecht op je eigen werk. Met een bijdrage geef je anderen
het recht om je werk onder dezelfde licentie te gebruiken en te verbeteren.

## Merk en disclaimer

> PQ WIDM is een gratis, open source hulpmiddel voor het organiseren van een
> Wie is de Mol?-achtige avond. Het is niet verbonden aan AVROTROS, NPO,
> Woestijnvis of het televisieprogramma. Alle namen, logo's en beelden van
> derden zijn eigendom van hun rechthebbenden.

Gebruik geen logo, tune of beeld uit het televisieprogramma. **Klassiek** is de
publieke naam van het thema, niet **WIDM**. Krijg je een klacht over een
bestand? Dan halen we het weg en vervangen we het. Daar maken we geen discussie
van.

## Zo blijft het vriendelijk

- Wees concreet. Een voorbeeld helpt meer dan een oordeel.
- Houd het bij één onderwerp per issue.
- Zet geen wachtwoorden, sleutels of persoonsgegevens in een issue of pull
  request.
- We halen ongewenste inhoud weg zonder discussie.

## Voor ontwikkelaars

Vereist [Bun](https://bun.sh/). De volledige uitleg staat in de
[README](https://github.com/pandaqi/pq-widm#readme) en in
[Architectuur](/architectuur).

```bash
bun install
bun run check:fast
```

De snelle controle draait `svelte-check`, `tsc --noEmit` en de unit-tests.
Raakt je wijziging de documentatie? Draai dan ook:

```bash
bun run docs:build
```

Werk je aan een scherm of een browserflow? Draai gericht de test die erbij
hoort, niet meteen alles:

```bash
bunx playwright test e2e/m23-productie.spec.ts
```

De volledige poort is `bun run check`. Die duurt lang. Bewaar hem voor een
milestone of een grote wijziging.

### Waar je werk hoort

| Je maakt | Begin hier |
|----------|------------|
| Een nieuwe tool | `src/core/<id>/` en `src/app/<Id>View.svelte`, daarna aanmelden in de toolregistry |
| Een nieuw pakket | `pakketten/<id>/` met een `demo.widm-pakket` |
| Een nieuw thema | `themas/<id>/` met `thema.txt`, tokens en bestanden |
| Documentatie | `docs/` met dezelfde opbouw als de andere pagina's |
| Een test | `tests/` voor de kern en `e2e/` voor een browserflow |

Schrijf je teksten in het Nederlands, in de je-vorm. Gebruik geen puntkomma's en
geen em dashes. Zet uitleg voor ontwikkelaars onderaan de pagina, na de uitleg
voor gebruikers.
