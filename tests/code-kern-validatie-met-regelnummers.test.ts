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

describe("validatie met regelnummers", () => {
  test("Code is verplicht", () => {
    const { diagnoses } = parseWidm(
      pakket("### Code\n\n#### Slot: leeg\nKop => Zonder code\n"),
    );
    const fout = diagnoses.find(
      (diagnose) =>
        diagnose.ernst === "fout" && diagnose.code === "VERPLICHT_VELD",
    );
    expect(fout).toBeDefined();
    expect(fout!.bericht).toContain("Code");
  });

  test("Velden moet evenveel delen hebben als Code", () => {
    const blok = `### Code
#### Slot: kluis
Velden => 3
Code => 1932 | Noor
`;
    const { diagnoses } = parseWidm(pakket(blok));
    const fout = diagnoses.find(
      (diagnose) => diagnose.code === "CODE_COMBINATIE",
    );
    expect(fout).toBeDefined();
    expect(fout!.ernst).toBe("fout");
    expect(fout!.regel).toBe(
      pakket(blok)
        .split("\n")
        .findIndex((regel) => regel.startsWith("#### Slot")) + 1,
    );
    expect(fout!.bericht).toContain("Velden");
  });

  test("Samenvoegen met Velden moet kloppen met de delen", () => {
    const blok = `### Code
#### Slot: kluis
Samenvoegen => Ja
Velden => 3
Code => 1932 | Noor
`;
    const { diagnoses } = parseWidm(pakket(blok));
    const fout = diagnoses.find(
      (diagnose) => diagnose.code === "CODE_COMBINATIE",
    );
    expect(fout).toBeDefined();
    expect(fout!.ernst).toBe("fout");
    expect(fout!.regel).toBe(
      pakket(blok)
        .split("\n")
        .findIndex((regel) => regel.startsWith("#### Slot")) + 1,
    );
  });

  test("een Volgende naar een onbekend slot is een fout", () => {
    const blok = `### Code
#### Slot: kluis
Code => 1
Volgende => deur
`;
    const { diagnoses } = parseWidm(pakket(blok));
    const fout = diagnoses.find(
      (diagnose) =>
        diagnose.code === "VERWIJZING_NIET_GEVONDEN" &&
        diagnose.ernst === "fout",
    );
    expect(fout).toBeDefined();
    expect(fout!.regel).toBe(
      pakket(blok)
        .split("\n")
        .findIndex((regel) => regel.startsWith("#### Slot")) + 1,
    );
    expect(fout!.bericht).toContain("deur");
  });

  test("een geldige reeks geeft geen fouten", () => {
    const { diagnoses } = parseWidm(pakket(BASIS));
    expect(diagnoses.filter((diagnose) => diagnose.ernst === "fout")).toEqual(
      [],
    );
  });
});
