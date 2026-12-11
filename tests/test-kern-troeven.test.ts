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

describe("troeven", () => {
  test("de host telt het totale budget en negeert troeven daarboven", () => {
    const sessie = maakSessie({
      pakketNaam: "Testavond",
      pakketTekst: PAKKET,
      spelers: ["Tiamo", "Noor", "Bram", "Jada"],
      mol: "Noor",
      thema: "basis",
    });
    const metTest = startTestSessie(sessie, definitie());
    const na = bewaarTestAntwoord(
      metTest,
      "Tiamo",
      {
        v1: { waarde: "Op zolder", troef: "joker" },
        v2: { waarde: "", troef: "overslaan" },
        v3: { waarde: "Help", troef: "joker" },
      },
      0,
      false,
    );
    const stand = (na.extra.test as TestSessie).antwoorden.Tiamo!;
    expect(stand.troeven).toEqual({ joker: 1, overslaan: 1 });
    expect(stand.antwoorden.v1?.troef).toBe("joker");
    expect(stand.antwoorden.v3?.troef).toBeUndefined();
  });
});
