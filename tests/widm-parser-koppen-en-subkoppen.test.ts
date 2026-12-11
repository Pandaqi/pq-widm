import { describe, expect, test } from "bun:test";
import {
  VOORBEELD_WIDM,
  parseWidm,
  serialiseerWidm,
} from "../src/core/widm";

function codes(tekst: string): string[] {
  return parseWidm(tekst).diagnoses.map((diagnose) => diagnose.code);
}

describe("koppen en subkoppen", () => {
  test("spelers en mol staan als gewone koppen, zonder pijl", () => {
    const resultaat = parseWidm(`# Pakket
Naam => Kort
# Spelers
## Tiamo
Kleur => rood
## Noor
# Mol
## Noor
`);

    expect(resultaat.diagnoses).toEqual([]);
    expect(resultaat.pakket.spelers.map((speler) => speler.naam)).toEqual([
      "Tiamo",
      "Noor",
    ]);
    expect(resultaat.pakket.mol).toBe("Noor");
  });

  test("spelers en mol mogen in het pakketblok staan", () => {
    const resultaat = parseWidm(`# Pakket
Naam => Kort
Spelers => Tiamo | Noor | Bram
Mol => Noor
`);

    expect(resultaat.diagnoses).toEqual([]);
    expect(resultaat.pakket.spelers.map((speler) => speler.naam)).toEqual([
      "Tiamo",
      "Noor",
      "Bram",
    ]);
    expect(resultaat.pakket.mol).toBe("Noor");
  });

  test("een speler mag met Mol => Ja de mol zijn", () => {
    const resultaat = parseWidm(`# Pakket
Naam => Kort
Spelers => Tiamo | Noor
# Spelers
## Tiamo
Mol => Ja
## Noor
Mol => Nee
`);

    expect(resultaat.diagnoses).toEqual([]);
    expect(resultaat.pakket.mol).toBe("Tiamo");
  });

  test("een pijl in een kop is een fout met een concreet voorbeeld", () => {
    const resultaat = parseWidm(`# Pakket
Naam => Oud
# Speler => Tiamo
`);

    const fout = resultaat.diagnoses.find(
      (diagnose) => diagnose.code === "HEADER_MET_PIJL",
    );
    expect(fout?.ernst).toBe("fout");
    expect(fout?.regel).toBe(3);
    expect(fout?.voorbeeld).toContain("## Tiamo");
    expect(resultaat.pakket.spelers).toEqual([]);
  });

  test("een ongeldige kop opent geen sectie", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X
# Speler => Tiamo
# Spelers
## Noor
`);

    const gevonden = resultaat.diagnoses.map((item) => item.code);
    expect(gevonden).toContain("HEADER_MET_PIJL");
    expect(gevonden).not.toContain("DUBBELE_SECTIE");
    expect(resultaat.pakket.spelers.map((speler) => speler.naam)).toEqual([
      "Noor",
    ]);
  });

  test("alleen hekjes is een lege kop", () => {
    expect(codes("# Pakket\nNaam => X\n#\n")).toContain("LEGE_KOP");
  });

  test("een hostcode van vier cijfers wordt bewaard en teruggeschreven", () => {
    const resultaat = parseWidm(`# Pakket
Naam => Met hostcode
Hostcode => 1234
`);
    expect(resultaat.diagnoses).toEqual([]);
    expect(resultaat.pakket.hostcode).toBe("1234");
    const terug = parseWidm(serialiseerWidm(resultaat.pakket));
    expect(terug.pakket.hostcode).toBe("1234");
  });

  test("een ongeldige hostcode is een waarschuwing", () => {
    const resultaat = parseWidm(`# Pakket
Naam => Zonder hostcode
Hostcode => 12
`);
    expect(resultaat.pakket.hostcode).toBeUndefined();
    expect(resultaat.diagnoses.map((item) => item.code)).toContain(
      "ONGELDIGE_HOSTCODE",
    );
  });

  test("een tool met een instantienaam achter de dubbele punt", () => {
    const resultaat = parseWidm(`# Pakket
Naam => Twee klokken
# Opdrachten
## A
### Timer: hoofdklok
Duur => 20m
### Timer: reserve
Duur => 5m
`);

    expect(resultaat.diagnoses).toEqual([]);
    const tools = resultaat.pakket.opdrachten[0]?.tools ?? [];
    expect(tools.map((tool) => tool.id)).toEqual(["timer", "timer-2"]);
    expect(tools.map((tool) => tool.naam)).toEqual(["hoofdklok", "reserve"]);
    expect(tools[0]?.waarden.duur).toBe(1_200_000);
    expect(tools[1]?.waarden.duur).toBe(300_000);
  });

  test("twee keer dezelfde M21-tool is een fout", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X

# Opdrachten
## Een
### Speurtocht
Naam => Een

## Twee
### Speurtocht
Naam => Twee
`);
    expect(resultaat.diagnoses.map((item) => item.code)).toContain(
      "DUBBELE_TOOL",
    );
  });

  test("een tool zonder opdracht komt in de impliciete opdracht", () => {
    const resultaat = parseWidm(`# Pakket
Naam => Kort
# Opdrachten
### Timer
Duur => 1m
`);

    expect(resultaat.diagnoses).toEqual([]);
    expect(resultaat.pakket.opdrachten[0]?.naam).toBe("Hele avond");
    expect(resultaat.pakket.opdrachten[0]?.tools[0]?.type).toBe("timer");
  });

  test("een recordkop zonder tool geeft een fout", () => {
    expect(
      codes(`# Pakket
Naam => X
# Opdrachten
#### Vraag
`),
    ).toContain("SUBHEADER_ZONDER_HEADER");
  });

  test("te diepe koppen worden gemeld en niet gelezen", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X
# Opdrachten
## A
### Test
#### Vraag
##### Extra
Correct => A
`);

    expect(resultaat.diagnoses.map((item) => item.code)).toContain("TE_DIEP");
  });
});
