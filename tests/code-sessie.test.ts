import { describe, expect, test } from "bun:test";
import type { WidmSessieBestand } from "../src/core/formaten/sessie";
import {
  codeAntwoordSessie,
  codeMasterSessie,
  codeOntgrendelSessie,
  codeResetSessie,
  codeResetSlotSessie,
  codeSessieVanSessie,
  codeVolgendeSessie,
  codesVanSessie,
  startCodeSessie,
  stopCodeSessie,
} from "../src/app/code-sessie";

export const CODE_WIDM = `# Pakket
Naam => Codeavond
Thema => basis

# Spelers
## Tiamo
## Noor

# Mol
## Noor

# Opdrachten
## De avond
### Code
Naam => De kluis
Volgorde => hek | kluis
Mastercode => 0000
Geluid => Nee
Afsluiten => Handmatig

#### Slot: hek
Kop => Het hek
Tekst => Voer de code van het hek in.
Type => Getal
Code => 4711
Pogingen => 3
Hint => Kijk op het bord.
HintNa => 2
ToonLengte => Ja
Vrijgave => Het hek zwaait open.
Volgende => kluis

#### Slot: kluis
Kop => De kluis
Velden => 3
Labels => Jaartal | Naam | Stad
Code => 1932 | Noor | Amsterdam
Pogingen => 0
`;

function proefSessie(tekst = CODE_WIDM): WidmSessieBestand {
  const nu = "2026-12-07T19:00:00.000Z";
  return {
    formaat: "widm-sessie",
    versie: 1,
    id: "code-sessie",
    naam: "Codeavond",
    status: "actief",
    aangemaakt: nu,
    bijgewerkt: nu,
    appVersie: "0.1.0",
    pakket: { naam: "Codeavond", tekst, thema: "basis" },
    spelers: [{ naam: "Tiamo" }, { naam: "Noor" }],
    mol: "Noor",
    thema: "basis",
    pot: 0,
    resultaten: [],
    log: [],
    extra: {},
  };
}

function gestart(): WidmSessieBestand {
  return startCodeSessie(proefSessie(), "code", 1000);
}

describe("de code in de sessie", () => {
  test("leest de code uit de pakkettekst", () => {
    const codes = codesVanSessie(proefSessie());
    expect(codes.length).toBe(1);
    expect(codes[0]?.naam).toBe("De kluis");
    expect(codes[0]?.slots.length).toBe(2);
  });

  test("starten bewaart de stand en schrijft in het log", () => {
    const sessie = gestart();
    const code = codeSessieVanSessie(sessie);
    expect(code).toBeDefined();
    expect(code!.toolId).toBe("code");
    expect(code!.state.fase).toBe("invoer");
    expect(code!.state.actief).toBe("hek");
    expect(sessie.log.at(-1)?.regel).toContain("gestart");
  });

  test("een goed antwoord opent het slot en schrijft in het log", () => {
    const sessie = codeAntwoordSessie(gestart(), "Tiamo", ["4711"], 2000);
    const code = codeSessieVanSessie(sessie)!;
    expect(code.state.fase).toBe("vrijgave");
    expect(sessie.log.at(-1)?.regel).toContain("Tiamo");
    expect(sessie.log.at(-1)?.regel).toContain("geopend");
  });

  test("een fout antwoord telt maar schrijft geen logregel", () => {
    const voor = gestart();
    const na = codeAntwoordSessie(voor, "Tiamo", ["0000"], 2000);
    expect(codeSessieVanSessie(na)!.state.slots.hek?.pogingen).toBe(1);
    expect(na.log.length).toBe(voor.log.length);
  });

  test("alleen een speler uit de sessie mag antwoorden", () => {
    const voor = gestart();
    const na = codeAntwoordSessie(voor, "Bram", ["4711"], 2000);
    expect(na).toBe(voor);
  });

  test("de naam van de speler wordt canoniek", () => {
    const na = codeAntwoordSessie(gestart(), "tiamo", ["4711"], 2000);
    expect(codeSessieVanSessie(na)!.state.fase).toBe("vrijgave");
    expect(na.log.at(-1)?.regel).toContain("Tiamo");
  });

  test("volgende slot gaat verder in de reeks", () => {
    let sessie = codeAntwoordSessie(gestart(), "Tiamo", ["4711"], 2000);
    sessie = codeVolgendeSessie(sessie, 3000);
    const code = codeSessieVanSessie(sessie)!;
    expect(code.state.actief).toBe("kluis");
    expect(code.state.fase).toBe("invoer");
  });

  test("de spelleider ontgrendelt en dat staat in het log", () => {
    const sessie = codeOntgrendelSessie(gestart(), 2000);
    const code = codeSessieVanSessie(sessie)!;
    expect(code.state.fase).toBe("vrijgave");
    expect(sessie.log.at(-1)?.regel).toContain("Spelleider");
    expect(sessie.log.at(-1)?.regel).toContain("ontgrendeld");
  });

  test("de mastercode werkt alleen met de juiste waarde", () => {
    const voor = gestart();
    const fout = codeMasterSessie(voor, "9999", 2000);
    expect(fout.gelukt).toBe(false);
    expect(fout.sessie).toBe(voor);

    const goed = codeMasterSessie(voor, "0000", 2000);
    expect(goed.gelukt).toBe(true);
    expect(codeSessieVanSessie(goed.sessie)!.state.fase).toBe("vrijgave");
    expect(goed.sessie.log.at(-1)?.regel).toContain("mastercode");
  });

  test("reset van een slot en van de hele reeks staat in het log", () => {
    const na = codeResetSlotSessie(gestart(), 2000);
    expect(codeSessieVanSessie(na)!.state.slots.hek?.pogingen).toBe(0);
    expect(na.log.at(-1)?.regel).toContain("gereset");

    const helemaal = codeResetSessie(gestart(), 3000);
    expect(codeSessieVanSessie(helemaal)!.state.fase).toBe("invoer");
    expect(helemaal.log.at(-1)?.regel).toContain("gereset");
  });

  test("stoppen haalt de code uit de sessie en schrijft in het log", () => {
    const sessie = stopCodeSessie(gestart());
    expect(codeSessieVanSessie(sessie)).toBeUndefined();
    expect(sessie.log.at(-1)?.regel).toContain("gestopt");
  });

  test("een andere tool-id start niets", () => {
    const voor = proefSessie();
    expect(startCodeSessie(voor, "bestaat-niet", 1000)).toBe(voor);
  });

  test("zonder lopende code doen de acties niets", () => {
    const voor = proefSessie();
    expect(codeAntwoordSessie(voor, "Tiamo", ["4711"], 2000)).toBe(voor);
    expect(codeVolgendeSessie(voor, 2000)).toBe(voor);
    expect(codeOntgrendelSessie(voor, 2000)).toBe(voor);
    expect(codeResetSlotSessie(voor, 2000)).toBe(voor);
    expect(codeResetSessie(voor, 2000)).toBe(voor);
    expect(stopCodeSessie(voor)).toBe(voor);
  });
});
