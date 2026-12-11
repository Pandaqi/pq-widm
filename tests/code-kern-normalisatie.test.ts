import { describe, expect, test } from "bun:test";
import {
  beoordeelCode,
  codeDefinitieVanTool,
  codeProjectie,
  codesUitPakket,
  gebruikMastercode,
  isCodeState,
  maakCodeState,
  normaliseerCode,
  ontgrendelCode,
  probeerCode,
  resetCode,
  resetCodeSlot,
  volgendeCode,
  type CodeDefinitie,
  type CodeState,
} from "../src/core/code";
import { parseWidm } from "../src/core/widm";

function pakket(blok: string): string {
  return `# Pakket
Naam => Codetest
Thema => basis

# Spelers
## Tiamo
## Noor

# Opdrachten
## De avond
${blok}
`;
}

const BASIS = `### Code
Naam => De kluis
Volgorde => hek | kluis
Mastercode => 0000
Geluid => Ja
Afsluiten => Automatisch
Thema => basis

#### Slot: hek
Kop => Het hek
Tekst => Voer de code in die je op het bord vond.
Type => Getal
Code => 4711
Pogingen => 3
Hint => Kijk op het bord.
HintNa => 2
ToonLengte => Ja
Placeholders => Voer de code in.
Vrijgave => Het hek zwaait open.
Volgende => kluis
Knop => Open
StopTimer => hoofdklok

#### Slot: kluis
Kop => De kluis
Velden => 3
Labels => Jaartal | Naam | Stad
Code => 1932 | Noor | Amsterdam
Pogingen => 0
`;

function definitieVan(blok: string = BASIS): CodeDefinitie {
  const { pakket: gelezen } = parseWidm(pakket(blok));
  return codesUitPakket(gelezen)[0]!;
}

function toolVan(blok: string = BASIS) {
  const { pakket: gelezen } = parseWidm(pakket(blok));
  return gelezen.opdrachten[0]!.tools[0]!;
}

function stateVan(definitie: CodeDefinitie): CodeState {
  return maakCodeState(definitie);
}

function hekOpen(definitie: CodeDefinitie, state: CodeState): CodeState {
  let huidig = probeerCode(definitie, state, ["4711"], 1000);
  huidig = volgendeCode(definitie, huidig);
  return huidig;
}

describe("normalisatie", () => {
  const tekst = { spaties: "negeren" as const, leestekens: false, type: "tekst" as const };

  test("spaties, hoofdletters en diakritische tekens verdwijnen", () => {
    expect(normaliseerCode("  Café  ", tekst)).toBe("cafe");
    expect(normaliseerCode("De Kat", tekst)).toBe("dekat");
    expect(normaliseerCode("  DE   KAT  ", tekst)).toBe("dekat");
    expect(normaliseerCode("Café!", tekst)).toBe("cafe");
  });

  test("leestekens aan begin en eind verdwijnen altijd", () => {
    expect(normaliseerCode("  (de kat)  ", tekst)).toBe("dekat");
    expect(normaliseerCode("'s-Hertogenbosch!", tekst)).toBe(
      "shertogenbosch",
    );
  });

  test("leestekens in het midden blijven alleen met Leestekens => Ja", () => {
    expect(normaliseerCode("a-b", tekst)).toBe("ab");
    expect(
      normaliseerCode("a-b", { ...tekst, leestekens: true }),
    ).toBe("a-b");
    expect(
      normaliseerCode("(a-b)", { ...tekst, leestekens: true }),
    ).toBe("a-b");
  });

  test("Spaties => Behouden laat spaties binnenin staan", () => {
    expect(
      normaliseerCode("  De  Kat  ", {
        spaties: "behouden",
        leestekens: false,
        type: "tekst",
      }),
    ).toBe("de  kat");
    expect(
      normaliseerCode("De Kat", {
        spaties: "behouden",
        leestekens: false,
        type: "tekst",
      }),
    ).toBe("de kat");
  });

  test("getallen negeren duizendtallen en gebruiken een punt als decimaal", () => {
    const getal = { spaties: "negeren" as const, leestekens: false, type: "getal" as const };
    expect(normaliseerCode("1.234,50", getal)).toBe("1234.5");
    expect(normaliseerCode("1,234.50", getal)).toBe("1234.5");
    expect(normaliseerCode("1234,5", getal)).toBe("1234.5");
    expect(normaliseerCode("1234.5", getal)).toBe("1234.5");
    expect(normaliseerCode("1 234", getal)).toBe("1234");
    expect(normaliseerCode("04711", getal)).toBe("4711");
    expect(normaliseerCode("12,00", getal)).toBe("12");
    expect(normaliseerCode("3,14", getal)).toBe("3.14");
    expect(normaliseerCode("-5", getal)).toBe("-5");
  });
});
