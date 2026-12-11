import { describe, expect, test } from "bun:test";
import { parseWidm } from "../src/core/widm";
import { VOORBEELD_WIDM } from "../src/core/widm/voorbeeld";
import {
  berekenUitslag,
  codeerLosTest,
  isTestAntwoordGoed,
  isTestProjectie,
  leesLosTest,
  maakOfflineResultaat,
  maakLosTest,
  maakTestProjectie,
  maakTestResultaat,
  scoreIngezondenResultaat,
  scoreTest,
  testenUitPakket,
  type TestSessie,
  type TestSpelerStand,
  type TestTroef,
} from "../src/core/test";
import { normaliseerTestAntwoord } from "../src/core/test";
import { maakSessie } from "../src/core/sessie/cyclus";
import {
  bewaarTestAntwoord,
  importeerTestResultaat,
  startTestSessie,
} from "../src/app/test-sessie";

const PAKKET = `# Pakket
Naam => Testavond
Versie => 1
Thema => basis

# Spelers
## Tiamo
## Noor
## Bram
## Jada

# Mol
## Noor

# Opdrachten
## De test
### Test
Naam => De grote test
Modus => Live
Punten => 2
Straf => 1
Winst => MeesteGoed
Troeven => Joker | AntwoordWeg | Overslaan
TroefPerSpeler => 2
JokerPunten => 1
Onthul => AanHetEind
Feedback => Ja
Terug => Ja
MaximaleTijd => 10m

#### Waar staat de mol?
Antwoorden => In de keuken | In de tuin | Op zolder
Correct => Op zolder

#### Hoeveel stappen telde de trap?
Type => Getal
Correct => 12

#### Wat riep de burgemeester?
Type => Tekst
Correct => Help
Accepteer => Help me | Red mij

#### Zonder sleutel
Type => Tekst
`;

function pakket() {
  return parseWidm(PAKKET).pakket;
}

function definitie() {
  return testenUitPakket(pakket())[0]!;
}

function stand(
  antwoorden: Record<string, { waarde: string; troef?: TestTroef }>,
): TestSpelerStand {
  return {
    antwoorden: Object.fromEntries(
      Object.entries(antwoorden).map(([id, waarde]) => [
        id,
        { waarde: waarde.waarde, tijd: 1000, ...(waarde.troef ? { troef: waarde.troef } : {}) },
      ]),
    ),
    klaar: true,
    troeven: {},
    hints: {},
  };
}

function testsessie(antwoorden: Record<string, TestSpelerStand>): TestSessie {
  return {
    versie: 1,
    id: "test-1",
    toolId: "test",
    toolNaam: "Test",
    naam: "De grote test",
    status: "gesloten",
    gestartOp: "2026-01-01T20:00:00.000Z",
    antwoorden,
  };
}

describe("score", () => {
  test("telt goede, foute en lege antwoorden en de joker", () => {
    const score = scoreTest(
      definitie(),
      stand({
        v1: { waarde: "Op zolder" },
        v2: { waarde: "11" },
        v3: { waarde: "Help", troef: "joker" },
        v4: { waarde: "iets" },
      }),
    );
    expect(score.goed).toBe(2);
    expect(score.fout).toBe(1);
    expect(score.leeg).toBe(1);
    expect(score.score).toBe(2 - 1 + 2 + 1);
    expect(score.troeven).toBe(1);
    expect(score.antwoorden[3]?.scorebaar).toBe(false);
  });

  test("overslaan telt als leeg en niet als fout", () => {
    const score = scoreTest(
      definitie(),
      stand({ v1: { waarde: "", troef: "overslaan" } }),
    );
    expect(score.leeg).toBe(4);
    expect(score.fout).toBe(0);
    expect(score.score).toBe(0);
  });

  test("een pasvraag telt als leeg en een verdubbelaar verdubbelt de punten", () => {
    const score = scoreTest(
      definitie(),
      stand({
        v1: { waarde: "", troef: "pasvraag" },
        v2: { waarde: "12", troef: "verdubbelaar" },
      }),
    );
    expect(score.leeg).toBe(3);
    expect(score.goed).toBe(1);
    expect(score.score).toBe(4);
    expect(score.troeven).toBe(2);
  });
});
