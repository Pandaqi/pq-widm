import { describe, expect, test } from "bun:test";
import { parseWidm } from "../src/core/widm";
import { executiesUitPakket } from "../src/core/executie";
import type { TestUitslag } from "../src/core/test";
import { spelleiderExecutieStart } from "../src/app/spelleider-sessie";

const PAKKET = `# Pakket
Naam => Executieavond

# Spelers
## Noor
## Bram
## Raf

# Mol
## Noor

# Opdrachten
## De avond
### Executie
Naam => De executie
Weergave => Projector
Timing => Handmatig
Afvallers => 1
MolRegel => Ja
Volgorde => Ranglijst
OnthulMol => AanHetEind
TijdPerSpeler => 2s
TijdOnthulling => 1s
Geluid => Nee
Bron => Test
TieBreak => Spelleider
Vrijstelling => Groen
Comeback => Nee
Finale => Nee
Jury => Nee
Molbrief => Nee
`;

function definitie() {
  return executiesUitPakket(parseWidm(PAKKET).pakket)[0]!;
}

function uitslag(regels: Array<[string, number, number?]>): TestUitslag {
  return {
    testId: "test-1",
    naam: "De test",
    regels: regels.map(([speler, score, rang], index) => ({
      speler,
      rang: rang ?? index + 1,
      score,
      goed: score,
      fout: 0,
      leeg: 0,
      tijd: 60_000,
      troeven: 0,
      klaar: true,
      mol: speler === "Noor",
    })),
    perVraag: [],
    kandidaten: [],
    gedeeld: false,
    onthuld: true,
  };
}

describe("executie starten vanuit het draaiboek", () => {
  test("met een uitslag start de executie met de laagste speler", () => {
    const start = spelleiderExecutieStart(
      definitie(),
      uitslag([
        ["Noor", 3],
        ["Bram", 2],
        ["Raf", 1],
      ]),
      ["Noor", "Bram", "Raf"],
      "Noor",
      {},
    );
    expect(start).not.toBeNull();
    expect(start?.plan.afvallers).toEqual(["Raf"]);
    expect(start?.veilig).toEqual([]);
  });

  test("de mol valt nooit af, ook niet met de laagste score", () => {
    const start = spelleiderExecutieStart(
      definitie(),
      uitslag([
        ["Noor", 0],
        ["Bram", 2],
        ["Raf", 1],
      ]),
      ["Noor", "Bram", "Raf"],
      "Noor",
      {},
    );
    expect(start).not.toBeNull();
    expect(start?.plan.afvallers).toEqual(["Raf"]);
  });

  test("een gedeelde stand vraagt om een keuze en start niet", () => {
    const start = spelleiderExecutieStart(
      definitie(),
      uitslag([
        ["Noor", 3, 1],
        ["Bram", 1, 2],
        ["Raf", 1, 2],
      ]),
      ["Noor", "Bram", "Raf"],
      "Noor",
      {},
    );
    expect(start).toBeNull();
  });

  test("een handmatige bron vraagt om een keuze en start niet", () => {
    const handmatig = executiesUitPakket(
      parseWidm(PAKKET.replace("Bron => Test", "Bron => Handmatig")).pakket,
    )[0]!;
    const start = spelleiderExecutieStart(
      handmatig,
      uitslag([
        ["Noor", 3],
        ["Bram", 2],
        ["Raf", 1],
      ]),
      ["Noor", "Bram", "Raf"],
      "Noor",
      {},
    );
    expect(start).toBeNull();
  });

  test("zonder uitslag start de executie niet en blijft de keuze aan de spelleider", () => {
    const start = spelleiderExecutieStart(
      definitie(),
      null,
      ["Noor", "Bram", "Raf"],
      "Noor",
      {},
    );
    expect(start).toBeNull();
  });

  test("een vrijstelling houdt de speler veilig en wijst de volgende aan", () => {
    const start = spelleiderExecutieStart(
      definitie(),
      uitslag([
        ["Noor", 3],
        ["Bram", 2],
        ["Raf", 1],
      ]),
      ["Noor", "Bram", "Raf"],
      "Noor",
      { Raf: 1 },
    );
    expect(start).not.toBeNull();
    expect(start?.veilig).toEqual(["Raf"]);
    expect(start?.plan.afvallers).toEqual(["Bram"]);
  });

  test("zonder vrijstellingsregel telt een token niet mee", () => {
    const zonder = executiesUitPakket(
      parseWidm(PAKKET.replace("Vrijstelling => Groen", "Vrijstelling => Geen"))
        .pakket,
    )[0]!;
    const start = spelleiderExecutieStart(
      zonder,
      uitslag([
        ["Noor", 3],
        ["Bram", 2],
        ["Raf", 1],
      ]),
      ["Noor", "Bram", "Raf"],
      "Noor",
      { Raf: 1 },
    );
    expect(start).not.toBeNull();
    expect(start?.veilig).toEqual([]);
    expect(start?.plan.afvallers).toEqual(["Raf"]);
  });
});
