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

describe("resultaat", () => {
  test("maakt een hostresultaat en leest een offline bestand terug", () => {
    const test = definitie();
    const spelers = pakket().spelers;
    const sessie = testsessie({
      Tiamo: stand({
        v1: { waarde: "Op zolder" },
        v2: { waarde: "12" },
        v3: { waarde: "Help" },
      }),
    });
    const resultaat = maakTestResultaat(
      test,
      sessie,
      { id: "sessie-1", pakket: { naam: "Testavond" } },
      "Tiamo",
    );
    expect(resultaat.score).toBe(6);
    expect(resultaat.antwoorden).toHaveLength(4);
    expect(resultaat.onderdeel).toBe("test-1");

    const offline = maakOfflineResultaat(
      maakTestProjectie(test, sessie),
      "sessie-1",
      "Testavond",
      "Bram",
      stand({ v1: { waarde: "Op zolder" }, v2: { waarde: "12" } }),
    );
    expect(JSON.stringify(offline)).not.toContain("correct");
    const ingelezen = scoreIngezondenResultaat(
      test,
      sessie,
      offline,
      spelers,
    );
    expect(ingelezen.ok).toBe(true);
    expect(ingelezen.speler).toBe("Bram");
    expect(ingelezen.stand?.antwoorden.v1?.waarde).toBe("Op zolder");
    expect(ingelezen.stand?.klaar).toBe(true);
  });

  test("weigert een resultaat van een andere test", () => {
    const test = definitie();
    const sessie = testsessie({});
    const offline = maakOfflineResultaat(
      maakTestProjectie(test, sessie),
      "sessie-1",
      "Testavond",
      "Bram",
      stand({}),
    );
    offline.onderdeel = "andere-test";
    const uitkomst = scoreIngezondenResultaat(
      test,
      sessie,
      offline,
      pakket().spelers,
    );
    expect(uitkomst.ok).toBe(false);
  });

  test("weigert een resultaat van een andere sessie zonder de test te wijzigen", () => {
    const sessie = maakSessie({
      pakketNaam: "Testavond",
      pakketTekst: PAKKET,
      spelers: ["Tiamo", "Noor", "Bram", "Jada"],
      mol: "Noor",
      thema: "basis",
    });
    const metTest = startTestSessie(sessie, definitie());
    const offline = maakOfflineResultaat(
      maakTestProjectie(definitie(), metTest.extra.test as TestSessie),
      sessie.id,
      "Testavond",
      "Bram",
      stand({ v1: { waarde: "Op zolder" } }),
    );
    offline.sessieId = "andere-sessie";
    const { sessie: na, uitkomst } = importeerTestResultaat(metTest, offline);
    expect(uitkomst.ok).toBe(false);
    expect(na).toBe(metTest);
  });

  test("weigert een laat resultaat nadat de uitslag onthuld is", () => {
    const sessie = maakSessie({
      pakketNaam: "Testavond",
      pakketTekst: PAKKET,
      spelers: ["Tiamo", "Noor", "Bram", "Jada"],
      mol: "Noor",
      thema: "basis",
    });
    const metTest = startTestSessie(sessie, definitie());
    const test = metTest.extra.test as TestSessie;
    test.status = "onthuld";
    const offline = maakOfflineResultaat(
      maakTestProjectie(definitie(), test),
      sessie.id,
      "Testavond",
      "Bram",
      stand({ v1: { waarde: "Op zolder" } }),
    );
    const { sessie: na, uitkomst } = importeerTestResultaat(metTest, offline);
    expect(uitkomst.ok).toBe(false);
    expect(uitkomst.probleem).toContain("onthuld");
    expect(na).toBe(metTest);
  });

  test("een ingeleverd bestand kan niet meer troeven gebruiken dan het budget", () => {
    const test = definitie();
    const sessie = testsessie({});
    const offline = maakOfflineResultaat(
      maakTestProjectie(test, sessie),
      "sessie-1",
      "Testavond",
      "Bram",
      stand({
        v1: { waarde: "Op zolder", troef: "joker" },
        v2: { waarde: "", troef: "overslaan" },
        v3: { waarde: "Help", troef: "joker" },
      }),
    );
    const uitkomst = scoreIngezondenResultaat(
      test,
      sessie,
      offline,
      pakket().spelers,
    );
    expect(uitkomst.stand?.troeven).toEqual({ joker: 1, overslaan: 1 });
    expect(uitkomst.stand?.antwoorden.v3?.troef).toBeUndefined();
  });
});
