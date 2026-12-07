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
