import { describe, expect, test } from "bun:test";
import {
  parseWidm,
  serialiseerWidm,
  zetDigitaleTools,
} from "../src/core/widm";

const BASIS = `// Testpakket
# Pakket
Naam => Testavond
Thema => basis

# Spelers
## Tiamo
## Noor
`;

describe("DigitaleTools in het pakket", () => {
  test("staat standaard uit als de sleutel ontbreekt", () => {
    const resultaat = parseWidm(BASIS);

    expect(resultaat.pakket.digitaleTools).toBeUndefined();
    expect(resultaat.diagnoses).toEqual([]);
  });

  test("leest Ja, Nee en de gewone schrijfwijzen", () => {
    for (const waarde of ["Ja", "ja", "aan", "1"]) {
      const resultaat = parseWidm(
        BASIS.replace("Thema => basis", `Thema => basis\nDigitaleTools => ${waarde}`),
      );
      expect(resultaat.pakket.digitaleTools).toBe(true);
      expect(resultaat.diagnoses).toEqual([]);
    }

    for (const waarde of ["Nee", "nee", "uit", "0"]) {
      const resultaat = parseWidm(
        BASIS.replace("Thema => basis", `Thema => basis\nDigitaleTools => ${waarde}`),
      );
      expect(resultaat.pakket.digitaleTools).toBe(false);
      expect(resultaat.diagnoses).toEqual([]);
    }
  });

  test("een ongeldige waarde is een fout en laat de standaard staan", () => {
    const resultaat = parseWidm(
      BASIS.replace("Thema => basis", "Thema => basis\nDigitaleTools => misschien"),
    );

    expect(resultaat.pakket.digitaleTools).toBeUndefined();
    expect(resultaat.diagnoses.map((diagnose) => diagnose.code)).toContain(
      "ONGELDIGE_JA_NEE",
    );
  });

  test("schrijft de keuze terug en leest hem opnieuw", () => {
    const eerste = parseWidm(BASIS);
    const tekst = serialiseerWidm({ ...eerste.pakket, digitaleTools: true });
    const tweede = parseWidm(tekst);

    expect(tekst).toContain("DigitaleTools => Ja");
    expect(tweede.pakket.digitaleTools).toBe(true);
    expect(tweede.diagnoses).toEqual([]);
  });
});

describe("zetDigitaleTools in de tekst", () => {
  test("voegt de sleutel toe aan het pakketblok", () => {
    const tekst = zetDigitaleTools(BASIS, true);

    expect(tekst).toContain("DigitaleTools => Ja");
    expect(parseWidm(tekst).pakket.digitaleTools).toBe(true);
    expect(tekst).toContain("//");
  });

  test("vervangt een bestaande waarde zonder de rest te verliezen", () => {
    const metNee = BASIS.replace(
      "Thema => basis",
      "Thema => basis\nDigitaleTools => Nee",
    );
    const tekst = zetDigitaleTools(metNee, true);

    expect(tekst.match(/DigitaleTools/g)).toHaveLength(1);
    expect(tekst).toContain("DigitaleTools => Ja");
    expect(tekst).toContain("# Spelers\n## Tiamo");
    expect(parseWidm(tekst).pakket.digitaleTools).toBe(true);
  });

  test("bewaart commentaar en Windows-regelafbrekingen", () => {
    const metCommentaar = BASIS.replace(
      "# Pakket",
      "// Gemaakt in de editor\r\n# Pakket",
    ).replace(/\n/g, "\r\n");
    const tekst = zetDigitaleTools(metCommentaar, true);

    expect(tekst).toContain("// Gemaakt in de editor\r\n");
    expect(tekst).toContain("DigitaleTools => Ja\r\n");
    expect(parseWidm(tekst).pakket.digitaleTools).toBe(true);
  });

  test("laat een tekst zonder pakketblok ongemoeid", () => {
    const zonderPakket = "# Spelers\n## Tiamo\n";
    expect(zetDigitaleTools(zonderPakket, true)).toBe(zonderPakket);
  });
});
