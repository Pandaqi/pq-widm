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

describe("antwoorden", () => {
  const vragen = definitie().vragen;

  test("negeert spaties, hoofdletters, diakritische tekens en eindleestekens", () => {
    expect(normaliseerTestAntwoord("  Café! ")).toBe("cafe");
    expect(
      isTestAntwoordGoed(vragen[2]!, " help. "),
    ).toBe(true);
    expect(isTestAntwoordGoed(vragen[2]!, "HELP ME")).toBe(true);
  });

  test("leest getallen met een komma of duizendtallen", () => {
    expect(isTestAntwoordGoed(vragen[1]!, "12")).toBe(true);
    expect(isTestAntwoordGoed(vragen[1]!, "12,0")).toBe(true);
    expect(isTestAntwoordGoed(vragen[1]!, "13")).toBe(false);
  });

  test("een lege vraag is nooit goed", () => {
    expect(isTestAntwoordGoed(vragen[0]!, "")).toBe(false);
    expect(isTestAntwoordGoed(vragen[3]!, "Zonder sleutel")).toBe(false);
  });
});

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
