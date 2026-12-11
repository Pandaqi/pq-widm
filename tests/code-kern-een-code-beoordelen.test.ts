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

describe("een code beoordelen", () => {
  test("één veld met tekst en getal", () => {
    const tekst = definitieVan(`### Code
#### Slot: deur
Code => De kluis
`).slots[0]!;
    expect(beoordeelCode(tekst, ["de kluis"])).toEqual({ goed: true });
    expect(beoordeelCode(tekst, ["DE KLUIS!"])).toEqual({ goed: true });
    expect(beoordeelCode(tekst, ["de schuur"])).toEqual({
      goed: false,
      reden: "fout",
    });

    const getal = definitieVan(`### Code
#### Slot: deur
Type => Getal
Code => 4711
`).slots[0]!;
    expect(beoordeelCode(getal, ["4 711"])).toEqual({ goed: true });
    expect(beoordeelCode(getal, ["4711!"])).toEqual({ goed: true });
    expect(beoordeelCode(getal, ["4712"])).toEqual({
      goed: false,
      reden: "fout",
    });
  });

  test("een leeg veld wijst naar het juiste veld", () => {
    const slot = definitieVan().slots[1]!;
    expect(beoordeelCode(slot, ["1932", "", "Amsterdam"])).toEqual({
      goed: false,
      reden: "leeg",
      veld: 1,
    });
    expect(beoordeelCode(slot, ["", "Noor", "Amsterdam"])).toEqual({
      goed: false,
      reden: "leeg",
      veld: 0,
    });
  });

  test("meerdere velden vergelijken veld voor veld", () => {
    const slot = definitieVan().slots[1]!;
    expect(beoordeelCode(slot, ["1932", "noor", "amsterdam"])).toEqual({
      goed: true,
    });
    expect(beoordeelCode(slot, ["1932", "Noor", "Utrecht"])).toEqual({
      goed: false,
      reden: "fout",
    });
  });

  test("Samenvoegen accepteert met en zonder scheidingsteken", () => {
    const slot = definitieVan(`### Code
#### Slot: telefoon
Samenvoegen => Ja
Scheidingsteken => -
Code => 06 | 1234 | 5678
`).slots[0]!;
    expect(beoordeelCode(slot, ["06-1234-5678"])).toEqual({ goed: true });
    expect(beoordeelCode(slot, ["0612345678"])).toEqual({ goed: true });
    expect(beoordeelCode(slot, ["06 1234 5678"])).toEqual({ goed: true });
    expect(beoordeelCode(slot, ["06-1234-5679"])).toEqual({
      goed: false,
      reden: "fout",
    });
  });

  test("met Leestekens => Ja blijft het scheidingsteken optioneel", () => {
    const slot = definitieVan(`### Code
#### Slot: telefoon
Samenvoegen => Ja
Scheidingsteken => -
Leestekens => Ja
Code => 06 | 1234 | 5678
`).slots[0]!;
    expect(beoordeelCode(slot, ["06-1234-5678"])).toEqual({ goed: true });
    expect(beoordeelCode(slot, ["0612345678"])).toEqual({ goed: true });
    // Het scheidingsteken is een leeshulp, ook als het maar half getypt is.
    expect(beoordeelCode(slot, ["061234-5678"])).toEqual({ goed: true });
    expect(beoordeelCode(slot, ["06-12345678"])).toEqual({ goed: true });
  });

  test("Spaties => Behouden is strenger", () => {
    const slot = definitieVan(`### Code
#### Slot: deur
Spaties => Behouden
Code => De kluis
`).slots[0]!;
    expect(beoordeelCode(slot, ["De kluis"])).toEqual({ goed: true });
    expect(beoordeelCode(slot, ["Dekluis"])).toEqual({
      goed: false,
      reden: "fout",
    });
  });
});
