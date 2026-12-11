import { describe, expect, test } from "bun:test";
import {
  VOORBEELD_WIDM,
  parseWidm,
  serialiseerWidm,
} from "../src/core/widm";

function codes(tekst: string): string[] {
  return parseWidm(tekst).diagnoses.map((diagnose) => diagnose.code);
}

describe("secties en grenzen", () => {
  test("een onbekende sectie wordt bewaard en teruggeschreven", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X
# Toekomst
Iets => waarde
## Sub
Meer => 1
`);

    expect(resultaat.diagnoses.map((item) => item.code)).toContain(
      "ONBEKENDE_SECTIE",
    );
    expect(resultaat.pakket.extraSecties).toEqual([
      {
        titel: "Toekomst",
        regels: ["Iets => waarde", "## Sub", "Meer => 1"],
      },
    ]);

    const opnieuw = parseWidm(serialiseerWidm(resultaat.pakket));
    expect(opnieuw.pakket.extraSecties).toEqual(resultaat.pakket.extraSecties);
  });

  test("een bestand zonder pakketkop en een leeg bestand geven één duidelijke fout", () => {
    expect(codes("# Spelers\n## A\n")).toContain("GEEN_PAKKET");
    expect(codes("")).toEqual(["LEEG"]);
  });

  test("te veel regels geeft één limietfout", () => {
    const tekst = `# Pakket\nNaam => X\n${"// regel\n".repeat(2100)}`;
    const resultaat = parseWidm(tekst);
    expect(resultaat.diagnoses).toHaveLength(1);
    expect(resultaat.diagnoses[0]?.code).toBe("LIMIET");
    expect(resultaat.pakket.naam).toBe("");
  });

  test("een toekomstige versie is een waarschuwing", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X
Versie => 9
`);
    expect(resultaat.diagnoses.map((item) => item.code)).toContain(
      "TOEKOMSTIGE_VERSIE",
    );
  });

  test("een ongeldige datum is een waarschuwing", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X
Bijgewerkt => 6 december
`);
    expect(resultaat.diagnoses.map((item) => item.code)).toContain(
      "ONGELDIGE_DATUM",
    );
  });
});
