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

describe("uitslag", () => {
  test("sorteert op goede antwoorden en houdt de mol buiten de afvaller", () => {
    const test = definitie();
    const sessie = testsessie({
      Tiamo: stand({ v1: { waarde: "Op zolder" }, v2: { waarde: "12" } }),
      Noor: stand({ v1: { waarde: "Verkeerd" } }),
      Bram: stand({ v1: { waarde: "Op zolder" }, v2: { waarde: "11" } }),
      Jada: stand({ v1: { waarde: "In de tuin" } }),
    });
    const uitslag = berekenUitslag(
      test,
      sessie,
      pakket().spelers,
      "Noor",
    );
    expect(uitslag.regels[0]?.speler).toBe("Tiamo");
    expect(uitslag.regels[0]?.goed).toBe(2);
    expect(uitslag.afvaller).toBe("Jada");
    expect(uitslag.regels.find((regel) => regel.speler === "Noor")?.mol).toBe(
      true,
    );
  });

  test("geeft een gedeelde laatste plaats terug als kandidaten", () => {
    const test = definitie();
    const sessie = testsessie({
      Tiamo: stand({ v1: { waarde: "Op zolder" } }),
      Noor: stand({ v1: { waarde: "Op zolder" } }),
      Bram: stand({ v1: { waarde: "Fout" } }),
      Jada: stand({ v1: { waarde: "Fout" } }),
    });
    const uitslag = berekenUitslag(
      test,
      sessie,
      pakket().spelers,
      "Noor",
    );
    expect(uitslag.gedeeld).toBe(true);
    expect(uitslag.kandidaten.sort()).toEqual(["Bram", "Jada"]);
    expect(uitslag.afvaller).toBeUndefined();
  });

  test("bij een gelijke score verliest de langzaamste speler", () => {
    const test = definitie();
    const snel = {
      ...stand({ v1: { waarde: "Op zolder" }, v2: { waarde: "12" } }),
      tijd: 5_000,
    };
    const langzaam = {
      ...stand({ v1: { waarde: "Op zolder" }, v2: { waarde: "12" } }),
      tijd: 50_000,
    };
    const sessie = testsessie({
      Tiamo: snel,
      Noor: stand({ v1: { waarde: "Fout" } }),
      Bram: langzaam,
      Jada: stand({ v1: { waarde: "Fout" } }),
    });
    const uitslag = berekenUitslag(
      test,
      sessie,
      pakket().spelers,
      "Noor",
    );
    expect(uitslag.regels[0]?.speler).toBe("Tiamo");
    expect(uitslag.afvaller).toBe("Jada");
    expect(
      uitslag.regels.find((regel) => regel.speler === "Bram")?.rang,
    ).toBeGreaterThan(
      uitslag.regels.find((regel) => regel.speler === "Tiamo")?.rang ?? 0,
    );
  });

  test("gebruikt de gekozen kandidaat bij een gelijke stand", () => {
    const test = definitie();
    const sessie = testsessie({
      Tiamo: stand({ v1: { waarde: "Op zolder" } }),
      Noor: stand({ v1: { waarde: "Op zolder" } }),
      Bram: stand({ v1: { waarde: "Fout" } }),
      Jada: stand({ v1: { waarde: "Fout" } }),
    });
    sessie.afvaller = "Jada";
    const uitslag = berekenUitslag(
      test,
      sessie,
      pakket().spelers,
      "Noor",
    );
    expect(uitslag.afvaller).toBe("Jada");
    expect(uitslag.gedeeld).toBe(false);
  });

  test("kan bewust zonder afvaller onthullen", () => {
    const test = definitie();
    const sessie = testsessie({
      Tiamo: stand({ v1: { waarde: "Op zolder" } }),
      Noor: stand({ v1: { waarde: "Op zolder" } }),
      Bram: stand({ v1: { waarde: "Fout" } }),
      Jada: stand({ v1: { waarde: "Fout" } }),
    });
    sessie.geenAfvaller = true;
    const uitslag = berekenUitslag(
      test,
      sessie,
      pakket().spelers,
      "Noor",
    );
    expect(uitslag.afvaller).toBeUndefined();
    expect(uitslag.gedeeld).toBe(false);
  });
});
