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

describe("testdefinitie", () => {
  test("de demo heeft een volledige test", () => {
    const demo = testenUitPakket(parseWidm(VOORBEELD_WIDM).pakket)[0];
    expect(demo).toBeDefined();
    expect(demo?.problemen).toEqual([]);
    expect(demo?.vragen.every((vraag) => vraag.scorebaar)).toBe(true);
  });

  test("leest de configuratie en de vragen", () => {
    const test = definitie();
    expect(test.naam).toBe("De grote test");
    expect(test.punten).toBe(2);
    expect(test.straf).toBe(1);
    expect(test.maxTijd).toBe(600_000);
    expect(test.troeven).toEqual(["joker", "antwoordweg", "overslaan"]);
    expect(test.troefPerSpeler).toBe(2);
    expect(test.troefTijd).toBe(30_000);
    expect(test.vragen).toHaveLength(4);
    expect(test.vragen[1]?.type).toBe("getal");
    expect(test.vragen[2]?.type).toBe("tekst");
    expect(test.vragen[3]?.scorebaar).toBe(false);
    expect(test.problemen.join(" ")).toContain("geen Correct");
  });

  test("leest de gedeelde modus en zet terug uit", () => {
    const gedeeld = parseWidm(
      PAKKET.replace("Modus => Live", "Modus => Gedeeld").replace(
        "Terug => Ja",
        "Terug => Ja\nTroefTijd => 45s",
      ),
    ).pakket;
    const test = testenUitPakket(gedeeld)[0]!;
    const projectie = maakTestProjectie(test, testsessie({}));
    expect(test.modus).toBe("gedeeld");
    expect(test.troefTijd).toBe(45_000);
    expect(projectie.gedeeld).toBe(true);
    expect(projectie.terug).toBe(false);
  });

  test("een projectie bevat geen sleutel of uitleg", () => {
    const projectie = maakTestProjectie(definitie(), testsessie({}));
    expect(isTestProjectie(projectie)).toBe(true);
    const tekst = JSON.stringify(projectie);
    expect(tekst).not.toContain('"correct"');
    expect(tekst).not.toContain('"accepteer"');
    expect(tekst).not.toContain('"uitleg"');
    expect(projectie.vragen[0]).not.toHaveProperty("correct");
  });

  test("schudt antwoorden stabiel als dat is ingesteld", () => {
    const test = definitie();
    test.schudAntwoorden = true;
    const eerste = maakTestProjectie(test, testsessie({}));
    const tweede = maakTestProjectie(test, testsessie({}));
    expect(eerste.vragen[0]?.opties).toEqual(tweede.vragen[0]?.opties);
    expect([...(eerste.vragen[0]?.opties ?? [])].sort()).toEqual(
      ["In de keuken", "In de tuin", "Op zolder"].sort(),
    );
  });

  test("een losse test gaat heen en terug zonder sleutel", () => {
    const projectie = maakTestProjectie(definitie(), testsessie({}));
    const los = maakLosTest("sessie-1", "Demo", ["Tiamo", "Noor"], projectie);
    const gelezen = leesLosTest(codeerLosTest(los));
    expect(gelezen?.sessieId).toBe("sessie-1");
    expect(gelezen?.test.vragen).toHaveLength(4);
    expect(JSON.stringify(gelezen)).not.toContain("correct");
    expect(gelezen?.test.status).toBe("actief");
  });
});
