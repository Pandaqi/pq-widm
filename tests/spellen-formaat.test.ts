import { describe, expect, test } from "bun:test";
import { parseWidm, serialiseerWidm } from "../src/core/widm";
import { spellenDefinitieVanWaarden } from "../src/core/spellen/definitie";

const PAKKET = `# Pakket
Naam => De avond met geld
Versie => 1
Thema => widm

# Spelers
## Noor
## Bram
## Jada

# Mol
## Noor

# Opdrachten
## De veiling
Pot => 500

### Spellen
Naam => Geld en jokers
Munteenheid => euro
Kas => groep
PotDoel => 5000
Jokers => Ja
Vrijstellingen => Groen | Zwart | Groep
Pasvragen => Ja
Verdubbelaars => Ja
Veiling => Ja
Koffers => Ja
Bommen => Ja
Dilemmas => Ja
Penningmeester => Noor
Jury => Afgevallen
Finale => Ja

#### Joker: eerste joker
Aantal => 1
Waarde => 1 punt
Verhandelbaar => Ja

#### Vrijstelling: groene kaart
Soort => Groen
Verloopt => Ja

#### Koffer: koffer 3
Bedrag => 500
Open => Nee

#### Veiling: kavel 1
Kavel => Joker
Startbod => 100
Stap => 50
Gesloten => Nee

#### Bom: de bom
Tijd => 30s
Geld => 250
Zichtbaar => Nee

#### Dilemma: twee deuren
OptieA => Deur links
OptieB => Deur rechts
GevolgA => De groep verliest 100 euro.
GevolgB => De groep wint 100 euro.

#### Schuld: Bram
Speler => Bram
Bedrag => 100
`;

describe("het Spellen-toolblok", () => {
  test("parst de sleutels en de records zonder fouten", () => {
    const resultaat = parseWidm(PAKKET);
    expect(
      resultaat.diagnoses.filter((diagnose) => diagnose.ernst === "fout"),
    ).toEqual([]);
    const opdracht = resultaat.pakket.opdrachten[0]!;
    const tool = opdracht.tools[0]!;
    expect(tool.type).toBe("spellen");
    expect(tool.waarden.jokers).toBe(true);
    expect(tool.waarden.jury).toBe("Afgevallen");
    expect(tool.records.map((record) => record.soort)).toEqual([
      "joker",
      "vrijstelling",
      "koffer",
      "veiling",
      "bom",
      "dilemma",
      "schuld",
    ]);
    expect(tool.records[0]!.waarden.aantal).toBe(1);
    expect(tool.records[3]!.waarden.startbod).toBe(100);
  });

  test("maakt een volledige definitie met standaardwaarden", () => {
    const resultaat = parseWidm(PAKKET);
    const tool = resultaat.pakket.opdrachten[0]!.tools[0]!;
    const definitie = spellenDefinitieVanWaarden(tool.waarden, tool.records, {
      toolId: tool.id,
      naam: "Spellen",
      spelers: ["Noor", "Bram", "Jada"],
      teams: [],
      afgevallen: ["Jada"],
      testPunten: 1,
    });
    expect(definitie.jokers).toBe(true);
    expect(definitie.vrijstellingen).toEqual(["groen", "zwart", "groep"]);
    expect(definitie.veiling).toBe(true);
    expect(definitie.koffers).toBe(true);
    expect(definitie.bommen).toBe(true);
    expect(definitie.dilemmas).toBe(true);
    expect(definitie.jury).toBe("afgevallen");
    expect(definitie.penningmeester).toBe("Noor");
    expect(definitie.records.jokers).toHaveLength(1);
    expect(definitie.records.koffers[0]!.bedrag).toBe(500);
    expect(definitie.records.bommen[0]!.tijd).toBe(30_000);
    expect(definitie.records.schulden[0]!.speler).toBe("Bram");
  });

  test("onbekende waarden vallen terug op veilige standaarden", () => {
    const definitie = spellenDefinitieVanWaarden(
      { jury: "misschien", kas: "niemand" },
      [],
      {
        toolId: "spellen",
        naam: "Spellen",
        spelers: ["Noor"],
        teams: [],
        afgevallen: [],
        testPunten: 1,
      },
    );
    expect(definitie.jury).toBe("nee");
    expect(definitie.kas).toBe("groep");
    expect(definitie.jokers).toBe(false);
    expect(definitie.vrijstellingen).toEqual([]);
  });

  test("schrijft het toolblok weer terug", () => {
    const resultaat = parseWidm(PAKKET);
    const opnieuw = serialiseerWidm(resultaat.pakket);
    expect(opnieuw).toContain("### Spellen");
    expect(opnieuw).toContain("#### Joker: eerste joker");
    expect(parseWidm(opnieuw).pakket.opdrachten[0]!.tools[0]!.type).toBe(
      "spellen",
    );
  });
});
