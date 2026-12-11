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

describe("de motor", () => {
  test("een nieuwe reeks begint bij het eerste slot", () => {
    const definitie = definitieVan();
    const state = stateVan(definitie);
    expect(state.status).toBe("bezig");
    expect(state.fase).toBe("invoer");
    expect(state.actief).toBe("hek");
    const beeld = codeProjectie(definitie, state);
    expect(beeld.nummer).toBe(1);
    expect(beeld.totaal).toBe(2);
    expect(beeld.slot?.naam).toBe("hek");
    expect(beeld.opgelost).toEqual([]);
  });

  test("een goed antwoord opent het slot en toont de vrijgave", () => {
    const definitie = definitieVan();
    const state = probeerCode(definitie, stateVan(definitie), ["4711"], 1000);
    expect(state.fase).toBe("vrijgave");
    expect(state.laatsteUitslag).toBe("goed");
    expect(state.slots.hek?.opgelost).toBe(true);
    expect(state.slots.hek?.pogingen).toBe(0);
    expect(state.stopTimer).toBe("hoofdklok");
    expect(state.stopTimerOp).toBe(1000);
    const beeld = codeProjectie(definitie, state);
    expect(beeld.fase).toBe("vrijgave");
    expect(beeld.slot?.vrijgave).toBe("Het hek zwaait open.");
    expect(beeld.opgelost).toEqual(["hek"]);
  });

  test("een fout antwoord telt en de hint komt pas bij HintNa", () => {
    const definitie = definitieVan();
    let state = stateVan(definitie);
    state = probeerCode(definitie, state, ["0000"], 1000);
    expect(state.fase).toBe("invoer");
    expect(state.laatsteUitslag).toBe("fout");
    expect(state.slots.hek?.pogingen).toBe(1);
    expect(codeProjectie(definitie, state).slot?.hintZichtbaar).toBe(false);

    state = probeerCode(definitie, state, ["0001"], 2000);
    expect(state.slots.hek?.pogingen).toBe(2);
    expect(codeProjectie(definitie, state).slot?.hintZichtbaar).toBe(true);
  });

  test("na de laatste poging is het slot mislukt en stopt de invoer", () => {
    const definitie = definitieVan();
    let state = stateVan(definitie);
    state = probeerCode(definitie, state, ["0"], 1000);
    state = probeerCode(definitie, state, ["1"], 2000);
    state = probeerCode(definitie, state, ["2"], 3000);
    expect(state.fase).toBe("einde");
    expect(state.laatsteUitslag).toBe("einde");
    expect(state.slots.hek?.mislukt).toBe(true);
    expect(state.slots.hek?.pogingen).toBe(3);
    const nog = probeerCode(definitie, state, ["4711"], 4000);
    expect(nog).toBe(state);
  });

  test("Pogingen => 0 betekent onbeperkt", () => {
    const definitie = definitieVan(BASIS.replace("Pogingen => 3", "Pogingen => 0"));
    let state = stateVan(definitie);
    for (let poging = 0; poging < 10; poging += 1) {
      state = probeerCode(definitie, state, ["fout"], poging);
    }
    expect(state.fase).toBe("invoer");
    expect(state.slots.hek?.pogingen).toBe(10);
    expect(codeProjectie(definitie, state).slot?.pogingenOver).toBeNull();
  });

  test("reset zet de pogingen en de fase terug", () => {
    const definitie = definitieVan();
    let state = stateVan(definitie);
    state = probeerCode(definitie, state, ["fout"], 1000);
    state = probeerCode(definitie, state, ["fout"], 2000);
    expect(state.slots.hek?.pogingen).toBe(2);
    state = resetCodeSlot(definitie, state);
    expect(state.fase).toBe("invoer");
    expect(state.slots.hek?.pogingen).toBe(0);
    expect(state.slots.hek?.mislukt).toBe(false);
    expect(state.laatsteUitslag).toBeNull();
  });

  test("een goed antwoord reset de pogingenteller niet", () => {
    const definitie = definitieVan();
    let state = stateVan(definitie);
    state = probeerCode(definitie, state, ["fout"], 1000);
    state = probeerCode(definitie, state, ["4711"], 2000);
    expect(state.slots.hek?.pogingen).toBe(1);
    expect(state.fase).toBe("vrijgave");
  });

  test("Volgende slot gaat naar de volgende in de reeks", () => {
    const definitie = definitieVan();
    let state = probeerCode(definitie, stateVan(definitie), ["4711"], 1000);
    state = volgendeCode(definitie, state, 2000);
    expect(state.actief).toBe("kluis");
    expect(state.fase).toBe("invoer");
    expect(state.laatsteUitslag).toBeNull();
    expect(state.stopTimer).toBeNull();
    expect(codeProjectie(definitie, state).nummer).toBe(2);
  });

  test("na het laatste slot is de reeks klaar", () => {
    const definitie = definitieVan();
    let state = hekOpen(definitie, stateVan(definitie));
    state = probeerCode(definitie, state, ["1932", "Noor", "Amsterdam"], 3000);
    expect(state.fase).toBe("vrijgave");
    state = volgendeCode(definitie, state, 4000);
    expect(state.status).toBe("klaar");
    expect(state.fase).toBe("klaar");
    const beeld = codeProjectie(definitie, state);
    expect(beeld.opgelost).toEqual(["hek", "kluis"]);
  });

  test("Volgende => slaat een slot in de volgorde over", () => {
    const definitie = definitieVan(`### Code
Naam => Eigen spoor
Volgorde => hek | kluis | deur
Mastercode => 0000
#### Slot: hek
Code => 1
Volgende => deur
#### Slot: kluis
Code => 2
#### Slot: deur
Code => 3
`);
    let state = stateVan(definitie);
    expect(state.actief).toBe("hek");
    state = probeerCode(definitie, state, ["1"], 1000);
    state = volgendeCode(definitie, state, 2000);
    expect(state.actief).toBe("deur");
    expect(codeProjectie(definitie, state).nummer).toBe(3);
  });

  test("de mastercode opent elk slot", () => {
    const definitie = definitieVan();
    const start = stateVan(definitie);
    const fout = gebruikMastercode(definitie, start, "9999", 1000);
    expect(fout.gelukt).toBe(false);
    expect(fout.state).toBe(start);

    const goed = gebruikMastercode(definitie, start, "0000", 1000);
    expect(goed.gelukt).toBe(true);
    expect(goed.state.fase).toBe("vrijgave");
    expect(goed.state.slots.hek?.opgelost).toBe(true);
    expect(goed.state.masterGebruikt).toBe(1);
  });

  test("zonder mastercode doet de noodcode niets", () => {
    const definitie = definitieVan(BASIS.replace("Mastercode => 0000\n", ""));
    const state = stateVan(definitie);
    const uitkomst = gebruikMastercode(definitie, state, "0000", 1000);
    expect(uitkomst.gelukt).toBe(false);
    expect(uitkomst.state).toBe(state);
  });

  test("de spelleider kan altijd ontgrendelen", () => {
    const definitie = definitieVan();
    const state = ontgrendelCode(definitie, stateVan(definitie), 1000);
    expect(state.fase).toBe("vrijgave");
    expect(state.slots.hek?.opgelost).toBe(true);
    expect(state.masterGebruikt).toBe(0);
  });

  test("resetCode begint helemaal opnieuw", () => {
    const definitie = definitieVan();
    let state = hekOpen(definitie, stateVan(definitie));
    state = probeerCode(definitie, state, ["fout"], 3000);
    const vers = resetCode(definitie);
    expect(vers.actief).toBe("hek");
    expect(vers.fase).toBe("invoer");
    expect(vers.slots.hek?.pogingen).toBe(0);
    expect(vers.slots.kluis?.opgelost).toBe(false);
  });

  test("de projectie bevat nooit het juiste antwoord", () => {
    const definitie = definitieVan();
    const state = probeerCode(definitie, stateVan(definitie), ["0000"], 1000);
    const beeld = codeProjectie(definitie, state);
    const tekst = JSON.stringify(beeld);
    expect(tekst).not.toContain("4711");
    expect(tekst).not.toContain("1932");
    expect(tekst).not.toContain("Amsterdam");
    expect(
      (beeld.slot as unknown as Record<string, unknown>).delen,
    ).toBeUndefined();
  });

  test("de projectie toont pogingen, hint en voortgang", () => {
    const definitie = definitieVan();
    let state = stateVan(definitie);
    state = probeerCode(definitie, state, ["fout"], 1000);
    state = probeerCode(definitie, state, ["fout"], 2000);
    const beeld = codeProjectie(definitie, state);
    expect(beeld.slot?.pogingenGebruikt).toBe(2);
    expect(beeld.slot?.pogingen).toBe(3);
    expect(beeld.slot?.pogingenOver).toBe(1);
    expect(beeld.slot?.hint).toBe("Kijk op het bord.");
    expect(beeld.slot?.hintZichtbaar).toBe(true);
    expect(beeld.slot?.labels).toEqual([]);
  });

  test("een stand overleeft opslag en herlaad", () => {
    const definitie = definitieVan();
    const state = probeerCode(definitie, stateVan(definitie), ["fout"], 1000);
    expect(isCodeState(JSON.parse(JSON.stringify(state)))).toBe(true);
    expect(isCodeState({ versie: 1, status: "bezig" })).toBe(false);
    expect(isCodeState(null)).toBe(false);
  });

  test("de tool levert dezelfde definitie als het pakket", () => {
    const tool = toolVan();
    expect(codeDefinitieVanTool(tool).slots.length).toBe(2);
  });
});
