import { describe, expect, test } from "bun:test";
import { parseWidm } from "../src/core/widm";

function beschrijving(tekst: string): string | undefined {
  return parseWidm(tekst).pakket.beschrijving;
}

describe("tekst op dezelfde regel", () => {
  test("tekst direct na de pijl blijft staan", () => {
    const tekst = `# Pakket
Naam => Kort
Beschrijving => De groep staat klaar bij de deur.
`;
    expect(beschrijving(tekst)).toBe("De groep staat klaar bij de deur.");
  });

  test("een letterlijke \\n maakt een nieuwe regel", () => {
    const tekst = `# Pakket
Naam => Kort
Beschrijving => De groep staat klaar.\\nDe klok loopt.
`;
    expect(beschrijving(tekst)).toBe(
      "De groep staat klaar.\nDe klok loopt.",
    );
  });

  test("een rechte streep met spaties maakt een nieuwe regel", () => {
    const tekst = `# Pakket
Naam => Kort
Beschrijving => De groep staat klaar. | De klok loopt.
`;
    expect(beschrijving(tekst)).toBe(
      "De groep staat klaar.\nDe klok loopt.",
    );
  });

  test("een pijl zonder tekst leest de inspringende regels", () => {
    const tekst = `# Pakket
Naam => Kort
Beschrijving =>
  De groep staat klaar bij de deur.
  De klok loopt zodra de eerste speler beweegt.
`;
    expect(beschrijving(tekst)).toBe(
      "De groep staat klaar bij de deur.\nDe klok loopt zodra de eerste speler beweegt.",
    );
    expect(
      parseWidm(tekst).diagnoses.filter((item) => item.ernst === "fout"),
    ).toEqual([]);
  });

  test("de oude bloknotatie met > blijft werken", () => {
    const tekst = `# Pakket
Naam => Kort
Beschrijving => >
  Eerste regel
  Tweede regel
`;
    expect(beschrijving(tekst)).toBe("Eerste regel\nTweede regel");
  });

  test("een tekstblok met een pijp in een lijst blijft een lijst", () => {
    const tekst = `# Pakket
Naam => Kort
# Spelers
## Noor
# Opdrachten
## De opdracht
Materiaal => touw | emmer
`;
    const opdracht = parseWidm(tekst).pakket.opdrachten[0];
    expect(opdracht?.materiaal).toEqual(["touw", "emmer"]);
  });
});
