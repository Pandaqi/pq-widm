import { describe, expect, test } from "bun:test";
import {
  FORMAAT_TOOLS,
  parseWidm,
  serialiseerWidm,
  zichtbareFormaatTools,
} from "../src/core/widm";

const PAKKET = `# Pakket
Naam => De gesplitste avond
Thema => widm

# Spelers
## Noor
## Bram
## Jada

# Mol
## Noor
Extra => Jij mag één opdracht per ronde laten mislukken.

# Opdrachten
## Alles apart

### Pot en penningmeester
Naam => De pot
Munteenheid => euro
PotDoel => 5000
Penningmeester => Noor

#### Schuld: Bram
Speler => Bram
Bedrag => 100

### Troeven
Naam => Troeven
Jokers => Ja
Vrijstellingen => Groen | Zwart
Inzet => 100

#### Joker: de eerste
Aantal => 2
Waarde => 1 punt

### Afvallers
Naam => Afvallers
Afvallers => Jada | Bram

### Veiling
Naam => De veiling

#### Veiling: kavel 1
Kavel => Joker
Startbod => 100
Stap => 50

### Koffers
Naam => De koffers

#### Koffer: koffer 1
Bedrag => 500
Open => Nee

### Bommen
Naam => De bommen

#### Bom: de rode knop
Tijd => 60s
Geld => 250
Zichtbaar => Ja

### Dilemma's
Naam => De dilemma's

#### Dilemma: de deur
OptieA => Links
OptieB => Rechts
GevolgA => De groep verliest 100 euro.
GevolgB => De groep wint een joker.

### Jury
Naam => De jury
Jury => Afgevallen
Finale => Ja

### Inzendingen
Naam => De reportage
Soort => Video
Beoordeling => Winnaar
MaxInzendingen => 12
MaxGrootte => 20
MaxDuur => 30s
ToonNamen => Ja

#### Opdracht: de gang
Tekst => Film de gang alsof je de mol volgt.
Punten => 2
Verplicht => Ja

### Verhoor
Naam => Het verhoor
Modus => WaarOnwaar
Liegen => Wissel
MaxVragen => 2

#### Vraag: de sleutel
Vraag => Ligt de sleutel in de kast?
Van => Noor

### Biecht
Naam => De biecht
Soort => Video
Vraag => Wie verdenk je?
MaxDuur => 1m
Onthul => BijAfterparty
Anoniem => Nee

### Rollen
Rolcheck => Ja
Molinfo => Jij mag één opdracht per ronde laten mislukken.
Molpost => Ja
Hints => Ja

### Spellen
Naam => Oude spellen
Jokers => Ja

#### Joker: oud
Aantal => 1

### Foto
Naam => Oude foto's

#### Opdracht: oud
Tekst => Maak een foto.
`;

describe("de opgesplitste hulpmiddelen", () => {
  test("staan allemaal in de toolijst en de oude namen zijn verborgen", () => {
    const ids: string[] = FORMAAT_TOOLS.map((tool) => tool.id);
    for (const id of [
      "pot",
      "troeven",
      "afvallers",
      "veiling",
      "koffers",
      "bommen",
      "dilemma",
      "jury",
      "inzending",
      "verhoor",
      "biecht",
    ]) {
      expect(ids).toContain(id);
    }

    const verborgen = FORMAAT_TOOLS.filter((tool) => tool.verborgen).map(
      (tool) => tool.id,
    );
    expect(verborgen.sort()).toEqual(["foto", "spellen", "video"]);

    const zichtbaar = zichtbareFormaatTools().map((tool) => tool.id);
    expect(zichtbaar).not.toContain("spellen");
    expect(zichtbaar).not.toContain("foto");
    expect(zichtbaar).toContain("pot");
    expect(zichtbaar).toContain("inzending");
  });

  test("parsen elk met hun eigen sleutels en records", () => {
    const resultaat = parseWidm(PAKKET);
    expect(
      resultaat.diagnoses.filter((diagnose) => diagnose.ernst === "fout"),
    ).toEqual([]);
    const opdracht = resultaat.pakket.opdrachten[0]!;
    expect(opdracht.tools.map((tool) => tool.id)).toEqual([
      "pot",
      "troeven",
      "afvallers",
      "veiling",
      "koffers",
      "bommen",
      "dilemma",
      "jury",
      "inzending",
      "verhoor",
      "biecht",
      "mol",
      "spellen",
      "foto",
    ]);

    const [pot, troeven, afvallers, , koffers, bommen, dilemma, jury] =
      opdracht.tools;
    expect(pot!.waarden.potdoel).toBe(5000);
    expect(pot!.records[0]!.soort).toBe("schuld");
    expect(pot!.records[0]!.waarden.speler).toBe("Bram");
    expect(troeven!.waarden.jokers).toBe(true);
    expect(troeven!.records[0]!.waarden.aantal).toBe(2);
    expect(afvallers!.waarden.afvallers).toEqual(["Jada", "Bram"]);
    expect(koffers!.records[0]!.waarden.bedrag).toBe(500);
    expect(bommen!.records[0]!.waarden.tijd).toBe(60_000);
    expect(dilemma!.records[0]!.waarden.optiea).toBe("Links");
    expect(jury!.waarden.jury).toBe("Afgevallen");
  });

  test("verhoor en biecht zijn twee losse hulpmiddelen", () => {
    const resultaat = parseWidm(PAKKET);
    const tools = resultaat.pakket.opdrachten[0]!.tools;
    const verhoor = tools.find((tool) => tool.id === "verhoor")!;
    const biecht = tools.find((tool) => tool.id === "biecht")!;
    expect(verhoor.records[0]!.waarden.vraag).toBe(
      "Ligt de sleutel in de kast?",
    );
    expect(biecht.waarden.soort).toBe("Video");
    expect(biecht.waarden.onthul).toBe("BijAfterparty");
    expect(biecht.records).toHaveLength(0);
  });

  test("een oud Biecht-blok met Verhoor-sleutels blijft werken", () => {
    const oud = `# Pakket
Naam => Oude avond
Thema => widm

# Opdrachten
## De biecht

### Biecht
Naam => Biecht
Liegen => Ja
Kosten => 2
Betaal => Punten
Hint => De mol liegt.

#### Vraag: de sleutel
Vraag => Ligt de sleutel in de kast?
Van => Noor
`;
    const resultaat = parseWidm(oud);
    expect(
      resultaat.diagnoses.filter((diagnose) => diagnose.ernst === "fout"),
    ).toEqual([]);
    const biecht = resultaat.pakket.opdrachten[0]!.tools[0]!;
    expect(biecht.type).toBe("biecht");
    expect(biecht.waarden.liegen).toBe("Ja");
    expect(biecht.waarden.kosten).toBe(2);
    expect(biecht.waarden.betaal).toBe("Punten");
    expect(biecht.records[0]!.soort).toBe("vraag");
    expect(biecht.records[0]!.waarden.vraag).toBe(
      "Ligt de sleutel in de kast?",
    );
  });

  test("de molinformatie staat bij de rollen", () => {
    const resultaat = parseWidm(PAKKET);
    const mol = resultaat.pakket.opdrachten[0]!.tools.find(
      (tool) => tool.id === "mol",
    )!;
    expect(mol.waarden.molinfo).toBe(
      "Jij mag één opdracht per ronde laten mislukken.",
    );
  });

  test("opslaan en opnieuw lezen verandert niets", () => {
    const een = parseWidm(PAKKET);
    const twee = parseWidm(serialiseerWidm(een.pakket));
    expect(twee.diagnoses.filter((diagnose) => diagnose.ernst === "fout")).toEqual(
      [],
    );
    expect(twee.pakket.opdrachten[0]!.tools).toEqual(
      een.pakket.opdrachten[0]!.tools,
    );
  });
});
