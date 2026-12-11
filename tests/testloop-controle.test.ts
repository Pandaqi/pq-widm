import { describe, expect, test } from "bun:test";
import { maakTestloop, testloopSamenvatting } from "../src/core/pakketten/testloop";
import { parseWidm } from "../src/core/widm";

const TEKST = `# Pakket
Naam => Controleavond
Duur => 75m
# Spelers
## Tiamo
## Noor
## Bram
## Jada
# Mol
## Noor
# Opdrachten
## De start
Pot => 500
### Timer
Duur => 10m
### Test
#### Vraag een
Antwoorden => A | B
Correct => A
## De lege opdracht
## De code
Pot => 250
### Code
#### Slot een
Code => 1234
## Dubbel
### Executie
### Executie
`;

const pakket = parseWidm(TEKST).pakket;

describe("testloop controles", () => {
  test("geeft totalen voor spelers, opdrachten, tools, pot en duur", () => {
    const loop = maakTestloop(pakket);
    expect(loop.totalen.spelers).toBe(4);
    expect(loop.totalen.opdrachten).toBe(4);
    expect(loop.totalen.tools).toBe(5);
    expect(loop.totalen.pot).toBe(750);
    expect(loop.totalen.duur).toBe(75 * 60_000);
    expect(testloopSamenvatting(loop)).toContain("750");
    expect(testloopSamenvatting(loop)).toContain("75");
  });

  test("noemt een opdracht zonder hulpmiddelen ontbrekend", () => {
    const loop = maakTestloop(pakket);
    const leeg = loop.stappen.find((stap) => stap.opdracht === "De lege opdracht");
    expect(leeg?.status).toBe("ontbreekt");
    expect(leeg?.controle.length).toBeGreaterThan(10);
    expect(loop.waarschuwingen.join(" ")).toContain("De lege opdracht");
  });

  test("waarschuwt voor een dubbel tooltype en zet die stap op aandacht", () => {
    const loop = maakTestloop(pakket);
    const dubbel = loop.stappen.filter((stap) => stap.opdracht === "Dubbel");
    expect(dubbel).toHaveLength(2);
    expect(dubbel.every((stap) => stap.status === "aandacht")).toBe(true);
    expect(loop.waarschuwingen.join(" ")).toContain("meer dan één");
  });

  test("een tool met alleen standaardwaarden vraagt om aandacht", () => {
    const alleen = parseWidm(`# Pakket
Naam => Kaal
# Spelers
## Een
## Twee
# Opdrachten
## Start
### Executie
`).pakket;
    const loop = maakTestloop(alleen);
    expect(loop.stappen[0]?.status).toBe("aandacht");
    expect(loop.stappen[0]?.waarde).toContain("standaard");
  });

  test("een test zonder vragen ontbreekt en noemt wat je mist", () => {
    const zonder = parseWidm(`# Pakket
Naam => Zonder vragen
# Spelers
## Een
## Twee
# Opdrachten
## Start
### Test
MaximaleTijd => 5m
`).pakket;
    const loop = maakTestloop(zonder);
    expect(loop.stappen[0]?.status).toBe("ontbreekt");
    expect(loop.stappen[0]?.waarde.toLowerCase()).toContain("vragen");
    expect(loop.status).toBe("ontbreekt");
  });

  test("toont nooit echte spelernamen, antwoorden of de mol", () => {
    const loop = maakTestloop(pakket);
    const json = JSON.stringify(loop);
    expect(json).not.toContain("Tiamo");
    expect(json).not.toContain("Noor");
    expect(json).not.toContain("1234");
    expect(json).not.toContain('"A"');
  });

  test("een leeg pakket heeft een duidelijke waarschuwing", () => {
    const leeg = maakTestloop(parseWidm("# Pakket\nNaam => Leeg\n").pakket);
    expect(leeg.stappen).toEqual([]);
    expect(leeg.status).toBe("ontbreekt");
    expect(leeg.waarschuwingen.length).toBeGreaterThan(0);
  });
});
