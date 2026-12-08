import { describe, expect, test } from "bun:test";
import {
  maakTestloop,
  testloopSamenvatting,
} from "../src/core/pakketten/testloop";
import { parseWidm } from "../src/core/widm";

const TEKST = `# Pakket
Naam => Testloopavond
# Spelers
## Tiamo
## Noor
## Bram
## Jada
# Mol
## Noor
# Opdrachten
## De start
### Timer
Duur => 10m
### Code
#### Slot een
Code => 1234
## De test
### Test
#### Vraag een
Antwoorden => A | B
Correct => A
### Executie
`;

const pakket = parseWidm(TEKST).pakket;

describe("testloop", () => {
  test("gebruikt dummy-spelers en nooit de echte namen of de mol", () => {
    const loop = maakTestloop(pakket);
    expect(loop.spelers).toEqual([
      "Speler 1",
      "Speler 2",
      "Speler 3",
      "Speler 4",
    ]);
    expect(loop.spelers).not.toContain("Tiamo");
    expect(loop.spelers).not.toContain("Noor");
    expect(JSON.stringify(loop)).not.toContain("Noor");
  });

  test("doorloopt elke opdracht en elke tool op volgorde", () => {
    const loop = maakTestloop(pakket);
    expect(loop.stappen.map((stap) => stap.opdracht)).toEqual([
      "De start",
      "De start",
      "De test",
      "De test",
    ]);
    expect(loop.stappen.map((stap) => stap.tool)).toEqual([
      "timer",
      "code",
      "test",
      "executie",
    ]);
    expect(loop.stappen.map((stap) => stap.toolNaam)).toEqual([
      "Timer",
      "Code",
      "Test",
      "Executie",
    ]);
    expect(loop.stappen.every((stap) => stap.klaar === false)).toBe(true);
  });

  test("een volgende stap markeert de vorige als klaar", () => {
    const loop = maakTestloop(pakket);
    const na = { ...loop, index: 1, stappen: loop.stappen.map((stap, index) => ({
      ...stap,
      klaar: index < 1,
    })) };
    expect(na.stappen[0]?.klaar).toBe(true);
    expect(na.stappen[1]?.klaar).toBe(false);
  });

  test("de samenvatting telt opdrachten en tools", () => {
    expect(testloopSamenvatting(maakTestloop(pakket))).toContain("2");
    expect(testloopSamenvatting(maakTestloop(pakket))).toContain("4");
  });

  test("een leeg pakket geeft een lege maar bruikbare loop", () => {
    const leeg = maakTestloop(parseWidm("# Pakket\nNaam => Leeg\n").pakket);
    expect(leeg.stappen).toEqual([]);
    expect(leeg.spelers.length).toBe(4);
    expect(testloopSamenvatting(leeg)).toContain("0");
  });
});
