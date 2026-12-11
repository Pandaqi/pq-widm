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

describe("het Code-blok uit het pakket", () => {
  test("elke sleutel uit de specificatie komt in de definitie", () => {
    const definitie = definitieVan();
    expect(definitie.naam).toBe("De kluis");
    expect(definitie.mastercode).toBe("0000");
    expect(definitie.geluid).toBe(true);
    expect(definitie.afsluiten).toBe("automatisch");
    expect(definitie.thema).toBe("basis");
    expect(definitie.volgorde).toEqual(["hek", "kluis"]);
    expect(definitie.slots.map((slot) => slot.naam)).toEqual(["hek", "kluis"]);
    expect(definitie.problemen).toEqual([]);
  });

  test("de standaardwaarden volgen de specificatie", () => {
    const definitie = definitieVan("### Code\n\n#### Slot: deur\nCode => 1\n");
    expect(definitie.naam).toBe("Code");
    expect(definitie.geluid).toBe(true);
    expect(definitie.afsluiten).toBe("automatisch");
    expect(definitie.mastercode).toBe("");
    expect(definitie.thema).toBeUndefined();
    expect(definitie.volgorde).toEqual(["deur"]);

    const slot = definitie.slots[0]!;
    expect(slot.kop).toBe("Code");
    expect(slot.tekst).toBe("");
    expect(slot.type).toBe("tekst");
    expect(slot.velden).toBe(1);
    expect(slot.labels).toEqual([]);
    expect(slot.placeholders).toEqual([]);
    expect(slot.opmerkingen).toEqual([]);
    expect(slot.samenvoegen).toBe(false);
    expect(slot.scheidingsteken).toBe("");
    expect(slot.pogingen).toBe(0);
    expect(slot.hint).toBe("");
    expect(slot.hintNa).toBe(1);
    expect(slot.toonLengte).toBe(false);
    expect(slot.feedbackGoed).toBe("Goed!");
    expect(slot.feedbackFout).toBe("Niet juist. Probeer opnieuw.");
    expect(slot.vrijgave).toBe("Gefeliciteerd!");
    expect(slot.volgende).toBeNull();
    expect(slot.geluid).toBeNull();
    expect(slot.stopTimer).toBeNull();
    expect(slot.scherm).toBeNull();
    expect(slot.knop).toBe("Verstuur");
    expect(slot.einde).toBe("Gefaald. Je pogingen zijn op.");
    expect(slot.leestekens).toBe(false);
    expect(slot.spaties).toBe("negeren");
  });

  test("een slot leest alle eigen sleutels", () => {
    const slot = definitieVan().slots[0]!;
    expect(slot.kop).toBe("Het hek");
    expect(slot.tekst).toContain("bord");
    expect(slot.type).toBe("getal");
    expect(slot.delen).toEqual(["4711"]);
    expect(slot.pogingen).toBe(3);
    expect(slot.hint).toBe("Kijk op het bord.");
    expect(slot.hintNa).toBe(2);
    expect(slot.toonLengte).toBe(true);
    expect(slot.placeholders).toEqual(["Voer de code in."]);
    expect(slot.vrijgave).toBe("Het hek zwaait open.");
    expect(slot.volgende).toBe("kluis");
    expect(slot.knop).toBe("Open");
    expect(slot.stopTimer).toBe("hoofdklok");
    expect(slot.lengtes).toEqual([4]);
  });

  test("zonder Volgorde geldt de bestandsvolgorde", () => {
    const definitie = definitieVan(`### Code
Naam => Los
#### Slot: een
Code => 1
#### Slot: twee
Code => 2
`);
    expect(definitie.volgorde).toEqual(["een", "twee"]);
  });

  test("Volgende voegt een slot aan de reeks toe als de volgorde het mist", () => {
    const definitie = definitieVan(`### Code
Naam => Los
Volgorde => een
#### Slot: een
Code => 1
Volgende => twee
#### Slot: twee
Code => 2
`);
    expect(definitie.volgorde).toEqual(["een", "twee"]);
  });

  test("de lengtehint telt geen spaties of leestekens mee", () => {
    const definitie = definitieVan(`### Code
#### Slot: telefoon
Samenvoegen => Ja
Scheidingsteken => -
Code => 06 | 1234 | 5678
ToonLengte => Ja
`);
    expect(definitie.slots[0]!.lengtes).toEqual([10]);
  });
});
