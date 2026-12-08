import { describe, expect, test } from "bun:test";
import {
  maakInstallatieId,
  vergelijkPakketVersies,
} from "../src/core/pakketten/versie";

const OUD = `# Pakket
Naam => De avond
Versie => 1
# Spelers
## Tiamo
## Noor
## Bram
## Jada
# Opdrachten
## De start
### Timer
Duur => 10m
### Test
#### Vraag een
Antwoorden => A | B
Correct => A
## De finish
### Code
#### Slot een
Code => 1234
`;

const NIEUW = `# Pakket
Naam => De avond
Versie => 2
# Spelers
## Tiamo
## Noor
## Bram
## Jada
# Opdrachten
## De start
### Timer
Duur => 15m
### Test
#### Vraag twee
Antwoorden => A | B
Correct => B
## De finish
### Code
#### Slot een
Code => 1234
## De finale
### Executie
`;

describe("installatie-id", () => {
  test("maakt een leesbare, unieke id per installatie", () => {
    const een = maakInstallatieId("Mijn Avond", "a1b2");
    const twee = maakInstallatieId("Mijn Avond", "c3d4");
    expect(een).toBe("mijn-avond-a1b2");
    expect(twee).toBe("mijn-avond-c3d4");
    expect(een).not.toBe(twee);
  });

  test("werkt ook zonder bruikbare naam", () => {
    expect(maakInstallatieId("", "x9")).toMatch(/^pakket-x9$/);
    expect(maakInstallatieId("!!!", "x9")).toMatch(/^pakket-x9$/);
  });
});

describe("verschillen tussen pakketversies", () => {
  test("ziet nieuwe, weggehaalde en gewijzigde opdrachten", () => {
    const verschil = vergelijkPakketVersies(OUD, NIEUW);
    expect(verschil.vanVersie).toBe(1);
    expect(verschil.naarVersie).toBe(2);
    expect(verschil.opdrachten.toegevoegd).toEqual(["De finale"]);
    expect(verschil.opdrachten.verwijderd).toEqual([]);
    expect(verschil.opdrachten.gewijzigd).toEqual(["De start"]);
  });

  test("ziet nieuwe en weggehaalde testvragen", () => {
    const verschil = vergelijkPakketVersies(OUD, NIEUW);
    expect(verschil.vragen.toegevoegd).toEqual(["Vraag twee"]);
    expect(verschil.vragen.verwijderd).toEqual(["Vraag een"]);
    expect(verschil.vragen.gewijzigd).toEqual([]);
  });

  test("ziet codebestanden en een samenvatting in gewone taal", () => {
    const verschil = vergelijkPakketVersies(
      OUD,
      NIEUW,
      "// oud\napp.addTool({ id: 'x', naam: 'X', start() {} });",
      "// nieuw\napp.addTool({ id: 'x', naam: 'X', start() {} });",
    );
    expect(verschil.code.gewijzigd).toBe(true);
    expect(verschil.code.bestanden).toContain("code/main.js");
    expect(verschil.samenvatting.length).toBeGreaterThan(0);
    expect(verschil.samenvatting.join(" ")).toContain("De finale");
  });

  test("ziet code die nieuw is of verdwenen", () => {
    expect(
      vergelijkPakketVersies(OUD, OUD, undefined, "app.addTool({});").code
        .toegevoegd,
    ).toBe(true);
    expect(
      vergelijkPakketVersies(OUD, OUD, "app.addTool({});", undefined).code
        .verwijderd,
    ).toBe(true);
  });

  test("twee keer dezelfde tekst geeft geen verschillen", () => {
    const verschil = vergelijkPakketVersies(OUD, OUD);
    expect(verschil.opdrachten).toEqual({
      toegevoegd: [],
      verwijderd: [],
      gewijzigd: [],
    });
    expect(verschil.vragen).toEqual({
      toegevoegd: [],
      verwijderd: [],
      gewijzigd: [],
    });
    expect(verschil.code.gewijzigd).toBe(false);
    expect(verschil.samenvatting).toEqual([]);
  });
});
