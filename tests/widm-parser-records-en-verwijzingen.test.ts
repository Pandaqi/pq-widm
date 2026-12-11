import { describe, expect, test } from "bun:test";
import {
  VOORBEELD_WIDM,
  parseWidm,
  serialiseerWidm,
} from "../src/core/widm";

function codes(tekst: string): string[] {
  return parseWidm(tekst).diagnoses.map((diagnose) => diagnose.code);
}

describe("records en verwijzingen", () => {
  test("de eerste dubbele recordnaam blijft staan", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X
# Opdrachten
## A
### Code
#### hek
Code => 1
#### hek
Code => 2
`);

    expect(resultaat.diagnoses.map((item) => item.code)).toContain(
      "DUBBELE_NAAM",
    );
    expect(resultaat.pakket.opdrachten[0]?.tools[0]?.records).toHaveLength(1);
    expect(
      resultaat.pakket.opdrachten[0]?.tools[0]?.records[0]?.waarden.code,
    ).toBe("1");
  });

  test("een record met een dubbele punt in de vraag houdt de vraag heel", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X
# Opdrachten
## A
### Test
#### Wat is de code 2:30?
Correct => 2:30
`);

    expect(resultaat.diagnoses).toEqual([]);
    expect(
      resultaat.pakket.opdrachten[0]?.tools[0]?.records[0]?.naam,
    ).toBe("Wat is de code 2:30?");
  });

  test("een verplicht veld en een onbekende verwijzing worden gemeld", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X
# Opdrachten
## A
### Code
Volgorde => hek | kluis
#### hek
Tekst => Zonder code
`);

    const gevonden = resultaat.diagnoses.map((item) => item.code);
    expect(gevonden).toContain("VERPLICHT_VELD");
    expect(gevonden).toContain("VERWIJZING_NIET_GEVONDEN");
  });

  test("een mol die geen speler is, is een fout", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X
# Spelers
## Tiamo
# Mol
## Noor
`);

    const fout = resultaat.diagnoses.find(
      (diagnose) => diagnose.code === "MOL_NIET_GEVONDEN",
    );
    expect(fout?.ernst).toBe("fout");
    expect(fout?.voorbeeld).toContain("## Noor");
  });

  test("een correct antwoord dat niet in de lijst staat, is een waarschuwing", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X
# Opdrachten
## A
### Test
#### Wie is de mol?
Antwoorden => Tiamo | Noor
Correct => Bram
`);
    expect(resultaat.diagnoses.map((item) => item.code)).toContain(
      "ANTWOORD_NIET_IN_LIJST",
    );
  });
});
