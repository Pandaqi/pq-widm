import { describe, expect, test } from "bun:test";
import {
  FORMAAT_NAMEN,
  FORMAAT_SCHEMAS,
  FORMAAT_TOOLS,
  TOOL_VOORBEELDEN,
  parseWidm,
  serialiseerWidm,
} from "../src/core/widm";
import { TOOL_BESCHRIJVINGEN } from "../src/core/widm/vorm";

const NIEUW = [
  "speurtocht",
  "inzending",
  "foto",
  "video",
  "knop",
  "verhoor",
  "biecht",
  "molboekje",
  "hints",
  "pot",
  "troeven",
  "afvallers",
  "veiling",
  "koffers",
  "bommen",
  "dilemma",
  "jury",
] as const;

const PAKKET = `# Pakket
Naam => Opdrachtenavond
Versie => 1
Thema => basis

# Spelers
## Noor
## Bram
## Jada

# Mol
## Noor

# Opdrachten
## De zoektocht
### Speurtocht
Naam => Zoektocht
Start => 52.0907, 5.1214
Eind => 52.0931, 5.1288
Radius => 30
Volgorde => start | markt | brug | finish
Modus => Code
HintKosten => 1
Timer => 45m
Kaart => Ja

#### start
Locatie => 52.0907, 5.1214
Code => 4711
Tekst => Zoek het bord met de jaartallen.
Hint => Bij de kerk.
HintKosten => 1

#### markt
Locatie => 52.0912, 5.1230
Code => 1932
Hint => Tel de kramen aan de noordkant.

#### brug
Locatie => 52.0931, 5.1288
Code => Brug-42
Tekst => Onder de brug hangt een kaartje.

#### finish
Locatie => 52.0931, 5.1288
Code => 0000
Foto => Ja

## De foto-opdracht
### Foto
Naam => Foto's
Opdracht => Maak een foto van de deur.
Beoordeling => Beide
MaxInzendingen => 20
MaxGrootte => 20
ToonNamen => Ja

#### Opdracht: de deur
Tekst => Maak een foto van de deur.
Punten => 2
Voor => Iedereen
Verplicht => Ja

## De video-opdracht
### Video
Naam => Video's
Opdracht => Maak een video van tien seconden.
MaxDuur => 10s

#### Opdracht: de gang
Tekst => Film de gang.
Punten => 1

## De knop
### Knop
Naam => De knop
Vraag => Wie drukt eerst?
Venster => 50ms
Onthul => NaAfloop
Beloning => 1 punt
Straf => 10 euro
Toetsen => 1 | 2 | 3
Geluid => Ja

#### Ronde: ronde 1
Vraag => Wie drukt eerst?
Beloning => 1 punt

## Het verhoor
### Verhoor
Naam => Verhoor
Modus => WaarOnwaar
Liegen => Wissel
Kosten => 0
Betaal => Gratis
MaxVragen => 2

#### Vraag: de sleutel
Vraag => Ligt de sleutel in de kast?
Van => Noor
Onderwerp => De sleutel

## Het molboekje
### Molboekje
Naam => Molboekje
Reden => Ja
Export => Ja
Finale => Ja
Samenvatting => Beide

#### Ronde: ronde 1
Vraag => Wie verdenk je?

## De hintwinkel
### Hints
Naam => Hints
Munteenheid => euro
Puntennaam => punten

#### Hint: de deur
Tekst => De sleutel hangt achter de deur.
Prijs => 1
Betaal => Geld
Moment => Na de eerste opdracht
Voor => Iedereen
Max => 2
Categorie => zoeken
`;

describe("de nieuwe tools in het formaat", () => {
  test("de schema's en namen staan in de tooltabel", () => {
    for (const id of NIEUW) {
      expect(FORMAAT_SCHEMAS[id]).toBeDefined();
      expect(FORMAAT_NAMEN[id]).toBeDefined();
      expect(TOOL_BESCHRIJVINGEN[id]).toBeTruthy();
      expect(TOOL_VOORBEELDEN[id]).toBeTruthy();
    }
    expect(FORMAAT_TOOLS.map((tool) => tool.id)).toEqual(
      expect.arrayContaining([...NIEUW]),
    );
  });

  test("het volledige voorbeeld leest zonder fouten en waarschuwingen", () => {
    const resultaat = parseWidm(PAKKET);
    expect(
      resultaat.diagnoses.map(
        (diagnose) => `${diagnose.code}: ${diagnose.bericht}`,
      ),
    ).toEqual([]);
    const tools = resultaat.pakket.opdrachten.flatMap((opdracht) =>
      opdracht.tools.map((tool) => tool.type),
    );
    expect(tools).toEqual([
      "speurtocht",
      "foto",
      "video",
      "knop",
      "verhoor",
      "molboekje",
      "hints",
    ]);
  });

  test("de waarden komen er hetzelfde uit als ze erin gingen", () => {
    const pakket = parseWidm(PAKKET).pakket;
    const speurtocht = pakket.opdrachten[0]!.tools[0]!;
    expect(speurtocht.waarden.radius).toBe(30);
    expect(speurtocht.waarden.modus).toBe("Code");
    expect(speurtocht.waarden.timer).toBe(2_700_000);
    expect(speurtocht.waarden.kaart).toBe(true);
    expect(speurtocht.records).toHaveLength(4);
    expect(speurtocht.records[3]!.waarden.foto).toBe(true);

    const foto = pakket.opdrachten[1]!.tools[0]!;
    expect(foto.waarden.beoordeling).toBe("Beide");
    expect(foto.waarden.maxgrootte).toBe(20);
    expect(foto.records[0]!.waarden.verplicht).toBe(true);

    const knop = pakket.opdrachten[3]!.tools[0]!;
    expect(knop.waarden.venster).toBe(50);
    expect(knop.waarden.toetsen).toEqual(["1", "2", "3"]);

    const verhoor = pakket.opdrachten[4]!.tools[0]!;
    expect(verhoor.waarden.modus).toBe("WaarOnwaar");
    expect(verhoor.waarden.liegen).toBe("Wissel");

    const molboekje = pakket.opdrachten[5]!.tools[0]!;
    expect(molboekje.waarden.samenvatting).toBe("Beide");

    const hints = pakket.opdrachten[6]!.tools[0]!;
    expect(hints.waarden.puntennaam).toBe("punten");
    expect(hints.records[0]!.waarden.prijs).toBe(1);
    expect(hints.records[0]!.waarden.betaal).toBe("Geld");
  });

  test("schrijven en opnieuw lezen verliest niets", () => {
    const eerste = parseWidm(PAKKET);
    const opnieuw = parseWidm(serialiseerWidm(eerste.pakket));
    expect(opnieuw.diagnoses).toEqual([]);
    expect(opnieuw.pakket).toEqual(eerste.pakket);
  });

  test("elk toolvoorbeeld past in een geldig pakket", () => {
    for (const id of NIEUW) {
      const tekst = `# Pakket
Naam => Test

# Spelers
## Noor
## Bram

# Mol
## Noor

# Opdrachten
## Opdracht
${TOOL_VOORBEELDEN[id]}
`;
      const resultaat = parseWidm(tekst);
      expect(
        resultaat.diagnoses.filter((diagnose) => diagnose.ernst === "fout"),
        id,
      ).toEqual([]);
    }
  });
});
