import { describe, expect, test } from "bun:test";
import {
  VOORBEELD_WIDM,
  parseWidm,
  serialiseerWidm,
} from "../src/core/widm";

function codes(tekst: string): string[] {
  return parseWidm(tekst).diagnoses.map((diagnose) => diagnose.code);
}

describe("sleutels en waarden", () => {
  test("onbekende sleutel geeft een waarschuwing en een hint", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X
Duurr => 5
`);

    const waarschuwing = resultaat.diagnoses.find(
      (diagnose) => diagnose.code === "ONBEKENDE_SLEUTEL",
    );
    expect(waarschuwing?.ernst).toBe("waarschuwing");
    expect(waarschuwing?.hint).toContain("Duur");
    expect(resultaat.pakket.extra.Duurr).toBe("5");
  });

  test("onbekende tool geeft een waarschuwing en blijft staan", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X
# Opdrachten
## A
### Tijmer
Duur => 5m
`);

    expect(resultaat.diagnoses.map((item) => item.code)).toContain(
      "ONBEKENDE_TOOL",
    );
    const tool = resultaat.pakket.opdrachten[0]?.tools[0];
    expect(tool?.type).toBe("tijmer");
    expect(tool?.extra.Duur).toBe("5m");
  });

  test("een ongeldig getal, duur, kleur, ja/nee en keuze geven fouten", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X
AantalSpelers => veel
Duur => 5x
# Spelers
## A
Kleur => blauwgroen
# Opdrachten
## Opdracht
Pot => geen
### Timer
Aftellen => Misschien
Interactief => Deels
`);

    const gevonden = resultaat.diagnoses.map((item) => item.code);
    expect(gevonden).toContain("ONGELDIG_GETAL");
    expect(gevonden).toContain("ONGELDIGE_DUUR");
    expect(gevonden).toContain("ONGELDIGE_KLEUR");
    expect(gevonden).toContain("ONGELDIGE_JA_NEE");
    expect(gevonden).toContain("ONGELDIGE_KEUZE");
  });

  test("een getal met een Nederlandse komma werkt", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X
# Spelers
## A
# Opdrachten
## Opdracht
Pot => 2,5
`);
    expect(resultaat.pakket.opdrachten[0]?.pot).toBe(2.5);
  });

  test("een duur accepteert ms, s, m, u, 1u30m en 2:30", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X
Duur => 1u30m
# Opdrachten
## A
### Timer
Duur => 2:30
Waarschuwing => 500ms
`);
    expect(resultaat.pakket.duur).toBe(5_400_000);
    expect(resultaat.pakket.opdrachten[0]?.tools[0]?.waarden.duur).toBe(150_000);
    expect(
      resultaat.pakket.opdrachten[0]?.tools[0]?.waarden.waarschuwing,
    ).toBe(500);
  });

  test("een lijst splitst op pipe en respecteert de escape", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X
# Opdrachten
## A
### Test
Troeven => Joker | Antwoord\\|Weg
`);
    expect(
      resultaat.pakket.opdrachten[0]?.tools[0]?.waarden.troeven,
    ).toEqual(["Joker", "Antwoord|Weg"]);
  });

  test("een meerregige tekst behoudt inspringing en lege regels", () => {
    const resultaat = parseWidm(`# Pakket
Naam => X
Beschrijving => >
  Regel een.

    Dieper.
  Regel drie.
`);
    expect(resultaat.pakket.beschrijving).toBe(
      "Regel een.\n\n  Dieper.\nRegel drie.",
    );
  });

  test("een dubbele sleutel laat de laatste waarde winnen", () => {
    const resultaat = parseWidm(`# Pakket
Naam => Eerste
Naam => Tweede
Duur => 1m
Duur => 2m
`);
    expect(resultaat.pakket.naam).toBe("Tweede");
    expect(resultaat.pakket.duur).toBe(120_000);
    expect(
      resultaat.diagnoses.filter((item) => item.code === "DUBBELE_SLEUTEL"),
    ).toHaveLength(2);
  });
});
