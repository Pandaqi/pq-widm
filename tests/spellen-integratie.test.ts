import { describe, expect, test } from "bun:test";
import { maakSessieBestand } from "../src/core/formaten/sessie";
import {
  kenJokerToe,
  kenPasvraagToe,
  kenVerdubbelaarToe,
  kenVrijstellingToe,
  maakSpellenState,
  pasGeldToe,
  plaatsInzet,
  startVeilingKlok,
  tikVeilingKlok,
  wisselPenningmeester,
  neemTestTroef,
  type SpellenDefinitie,
  type SpellenState,
} from "../src/core/spellen";
import {
  beschermdeSpelers,
  bewaarSpellenState,
  gebruikSpellenVrijstelling,
  pasSpellenToe,
  pasTestTroefToe,
  rekenSpellenInzettenAf,
  spellenProjectieVoorSpeler,
  spellenSessieVanSessie,
  startSpellenSessie,
} from "../src/app/spellen-sessie";
import { maakTestProjectie } from "../src/core/test/definitie";
import type {
  TestDefinitie,
  TestSessie,
} from "../src/core/test/types";
import { legeTestStand } from "../src/core/test/types";

function definitie(
  wijziging: Partial<SpellenDefinitie> = {},
): SpellenDefinitie {
  return {
    toolId: "spellen",
    naam: "Spellen",
    munteenheid: "euro",
    kas: "groep",
    potDoel: 5000,
    jokers: true,
    vrijstellingen: ["groen", "zwart", "groep"],
    pasvragen: true,
    verdubbelaars: true,
    inzet: 50,
    veiling: true,
    koffers: true,
    bommen: true,
    dilemmas: true,
    penningmeester: "Noor",
    jury: "afgevallen",
    finale: true,
    spelers: ["Noor", "Bram", "Jada"],
    teams: ["rood", "blauw"],
    afgevallen: [],
    testPunten: 1,
    records: {
      jokers: [],
      vrijstellingen: [],
      koffers: [],
      veilingen: [
        {
          naam: "Kavel",
          kavel: "Joker",
          startbod: 100,
          stap: 50,
          gesloten: false,
        },
      ],
      bommen: [],
      dilemmas: [],
      schulden: [],
    },
    ...wijziging,
  };
}

function basis(): SpellenState {
  return maakSpellenState(definitie(), { kas: 1000, nu: 1000 });
}

function sessie() {
  return maakSessieBestand({
    id: "sessie-1",
    naam: "Avond",
    pakketNaam: "Pakket",
    pakketTekst: "### Pakket\n",
    spelers: ["Noor", "Bram", "Jada"],
    nu: "2026-01-01T20:00:00.000Z",
  });
}

function testDefinitie(): TestDefinitie {
  return {
    toolId: "test",
    toolNaam: "Test",
    naam: "Test",
    vragen: [
      {
        id: "v1",
        nummer: 1,
        tekst: "Vraag 1",
        type: "tekst",
        opties: [],
        correct: ["goed"],
        accepteer: [],
        punten: 10,
        marge: 0,
        scorebaar: true,
      },
      {
        id: "v2",
        nummer: 2,
        tekst: "Vraag 2",
        type: "tekst",
        opties: [],
        correct: ["goed"],
        accepteer: [],
        punten: 10,
        marge: 0,
        scorebaar: true,
      },
    ],
    punten: 10,
    straf: 0,
    winst: "meesteGoed",
    troeven: [],
    troefPerSpeler: 0,
    jokerPunten: 2,
    troefTijd: 30_000,
    onthul: "aanHetEind",
    feedback: false,
    terug: true,
    schudAntwoorden: false,
    modus: "live",
    problemen: [],
  };
}

function testSessie(): TestSessie {
  return {
    versie: 1,
    id: "test-1",
    toolId: "test",
    toolNaam: "Test",
    naam: "Test",
    status: "gesloten",
    gestartOp: "2026-01-01T20:00:00.000Z",
    antwoorden: {
      Noor: {
        ...legeTestStand(),
        antwoorden: {
          v1: { waarde: "goed", tijd: 0, troef: "verdubbelaar" },
          v2: { waarde: "fout", tijd: 0 },
        },
      },
      Bram: {
        ...legeTestStand(),
        antwoorden: {
          v1: { waarde: "", tijd: 0, troef: "pasvraag" },
          v2: { waarde: "fout", tijd: 0 },
        },
      },
    },
  };
}

describe("de spellenstand in de sessie", () => {
  test("start in extra.spellen en houdt de pot gelijk met de sessie", () => {
    const gestart = startSpellenSessie(sessie(), definitie());
    const stand = spellenSessieVanSessie(gestart);
    expect(stand?.state.bezit.Noor?.geld).toBe(0);

    const metPot = pasSpellenToe(
      gestart,
      pasGeldToe(stand!.state, "pot", 500, "Opdracht"),
    );
    expect(metPot.pot).toBe(500);
    expect(spellenSessieVanSessie(metPot)?.state.pot).toBe(500);
    expect(metPot.log.at(-1)?.regel).toContain("500");
  });

  test("een speler ziet alleen zijn eigen testbezit", () => {
    const gestart = startSpellenSessie(sessie(), definitie());
    const metBezit = pasSpellenToe(
      gestart,
      kenJokerToe(spellenSessieVanSessie(gestart)!.state, "Noor", 2),
    );
    const noor = spellenProjectieVoorSpeler(metBezit, "Noor");
    const bram = spellenProjectieVoorSpeler(metBezit, "Bram");
    expect(noor?.jokers).toBe(2);
    expect(noor?.inzet).toBe(50);
    expect(bram?.jokers).toBe(0);
  });
});

describe("testtroeven uit M20", () => {
  test("een pasvraag, verdubbelaar en joker worden van het bezit afgeboekt", () => {
    let state = basis();
    state = {
      ...state,
      bezit: {
        ...state.bezit,
        Noor: {
          ...state.bezit.Noor!,
          pasvragen: 1,
          verdubbelaars: 1,
          jokers: 1,
          geld: 500,
        },
      },
    };
    const pasvraag = neemTestTroef(state, "Noor", "pasvraag", "v1");
    expect(pasvraag.ok).toBe(true);
    expect(pasvraag.state.bezit.Noor?.pasvragen).toBe(0);
    expect(pasvraag.state.pasvragenGebruikt).toContain("v1");

    const verdubbelaar = neemTestTroef(pasvraag.state, "Noor", "verdubbelaar", "v2");
    expect(verdubbelaar.ok).toBe(true);
    expect(verdubbelaar.state.bezit.Noor?.verdubbelaars).toBe(0);
    expect(verdubbelaar.state.verdubbelaarsIngezet).toContain("v2");

    const joker = neemTestTroef(verdubbelaar.state, "Noor", "joker", "v1");
    expect(joker.ok).toBe(true);
    expect(joker.state.bezit.Noor?.jokers).toBe(0);

    const inzet = neemTestTroef(joker.state, "Noor", "inzet", "v1");
    expect(inzet.ok).toBe(true);
    expect(inzet.state.bezit.Noor?.geld).toBe(450);
    expect(inzet.state.pot).toBe(50);
  });

  test("zonder bezit of bedrag weigert de troef", () => {
    const state = basis();
    expect(neemTestTroef(state, "Bram", "pasvraag", "v1").ok).toBe(false);
    expect(neemTestTroef(state, "Bram", "verdubbelaar", "v1").ok).toBe(false);
    expect(neemTestTroef(state, "Bram", "joker", "v1").ok).toBe(false);
    expect(neemTestTroef(state, "Bram", "inzet", "v1").ok).toBe(false);
  });

  test("de host boekt de troef af en de speler ziet het nieuwe bezit", () => {
    let gestart = startSpellenSessie(sessie(), definitie());
    gestart = pasSpellenToe(
      gestart,
      kenVerdubbelaarToe(spellenSessieVanSessie(gestart)!.state, "Noor", 1),
    );
    const uitkomst = pasTestTroefToe(gestart, "Noor", "verdubbelaar", "v1");
    expect(uitkomst.ok).toBe(true);
    expect(spellenProjectieVoorSpeler(uitkomst.sessie, "Noor")?.verdubbelaars).toBe(0);
    expect(spellenSessieVanSessie(uitkomst.sessie)?.state.verdubbelaarsIngezet).toContain(
      "v1",
    );
    expect(pasTestTroefToe(gestart, "Bram", "verdubbelaar", "v1").ok).toBe(false);

    const metJoker = pasSpellenToe(
      gestart,
      kenJokerToe(spellenSessieVanSessie(gestart)!.state, "Noor", 1),
    );
    const joker = pasTestTroefToe(metJoker, "Noor", "joker", "v2");
    expect(joker.ok).toBe(true);
    expect(
      spellenSessieVanSessie(joker.sessie)?.state.testJokersGebruikt,
    ).toContain("v2");
  });

  test("de testprojectie krijgt het bezit van de speler mee", () => {
    const projectie = maakTestProjectie(testDefinitie(), testSessie(), {
      jokers: 1,
      pasvragen: 2,
      verdubbelaars: 0,
      geld: 250,
      inzet: 50,
    });
    expect(projectie.spellen).toEqual({
      jokers: 1,
      pasvragen: 2,
      verdubbelaars: 0,
      geld: 250,
      inzet: 50,
    });
  });
});

describe("inzetten afrekenen na de test", () => {
  test("een goed antwoord betaalt de inzet dubbel uit", () => {
    let state = basis();
    state = {
      ...state,
      bezit: {
        ...state.bezit,
        Noor: { ...state.bezit.Noor!, geld: 500 },
        Bram: { ...state.bezit.Bram!, geld: 500 },
      },
    };
    state = plaatsInzet(state, "Noor", 100, "v1").state;
    state = plaatsInzet(state, "Bram", 100, "v2").state;
    const metSpellen = pasSpellenToe(
      startSpellenSessie(sessie(), definitie()),
      { state, ok: true },
    );
    const na = rekenSpellenInzettenAf(metSpellen, testSessie(), testDefinitie());
    const eind = spellenSessieVanSessie(na)!.state;
    expect(eind.inzetten.every((inzet) => inzet.uitbetaald)).toBe(true);
    expect(eind.bezit.Noor?.geld).toBe(600);
    expect(eind.bezit.Bram?.geld).toBe(400);
    expect(eind.pot).toBe(100);
  });
});

describe("vrijstellingen in de executie", () => {
  test("een groepsvrijstelling beschermt de houder en zijn team", () => {
    const metTeams = sessie();
    metTeams.spelers = [
      { naam: "Noor", team: "rood" },
      { naam: "Bram", team: "rood" },
      { naam: "Jada", team: "blauw" },
    ];
    let gestart = startSpellenSessie(metTeams, definitie());
    gestart = pasSpellenToe(
      gestart,
      kenVrijstellingToe(spellenSessieVanSessie(gestart)!.state, "Noor", "groep"),
    );
    const vrij = gebruikSpellenVrijstelling(
      gestart,
      "Noor",
      "groep",
      "Noor",
    );
    expect(vrij?.ok).toBe(true);
    const gebruikt = pasSpellenToe(gestart, vrij!);
    expect(spellenSessieVanSessie(gebruikt)?.state.veilig).toEqual(
      expect.arrayContaining(["Noor", "Bram"]),
    );
    expect(spellenSessieVanSessie(gebruikt)?.state.veilig).not.toContain(
      "Jada",
    );
    expect(beschermdeSpelers(gebruikt, [])).toEqual(
      expect.arrayContaining(["Noor", "Bram"]),
    );

    const naDeExecutie = bewaarSpellenState(gebruikt, {
      ...spellenSessieVanSessie(gebruikt)!.state,
      veilig: [],
    });
    expect(beschermdeSpelers(naDeExecutie, ["Noor"])).not.toContain("Bram");
  });

  test("een zwarte keuze boekt alleen zwart af", () => {
    let gestart = startSpellenSessie(sessie(), definitie());
    gestart = pasSpellenToe(
      gestart,
      kenVrijstellingToe(spellenSessieVanSessie(gestart)!.state, "Noor", "groen"),
    );
    gestart = pasSpellenToe(
      gestart,
      kenVrijstellingToe(spellenSessieVanSessie(gestart)!.state, "Noor", "zwart"),
    );
    const vrij = gebruikSpellenVrijstelling(gestart, "Noor", "zwart", "Bram");
    expect(vrij?.ok).toBe(true);
    const gebruikt = pasSpellenToe(gestart, vrij!);
    const stand = spellenSessieVanSessie(gebruikt)!.state;
    expect(stand.bezit.Noor?.vrijstellingen.groen).toBe(1);
    expect(stand.bezit.Noor?.vrijstellingen.zwart).toBe(0);
    expect(stand.afvaller).toBe("Bram");
  });
});

describe("de veilingklok", () => {
  test("telt af en stopt op nul", () => {
    const state = basis();
    const veilingId = state.veilingen[0]!.id;
    const gestart = startVeilingKlok(state, veilingId, 10, 1000);
    expect(gestart.ok).toBe(true);
    expect(gestart.state.veilingen[0]?.klok).toBe(10);
    expect(gestart.state.veilingen[0]?.loopt).toBe(true);

    const later = tikVeilingKlok(gestart.state, veilingId, 4000);
    expect(later.veilingen[0]?.klok).toBe(7);
    const klaar = tikVeilingKlok(later, veilingId, 12_000);
    expect(klaar.veilingen[0]?.klok).toBe(0);
    expect(klaar.veilingen[0]?.loopt).toBe(false);
  });
});

describe("de penningmeester", () => {
  test("wisselen van penningmeester komt in de stand en het log", () => {
    const state = basis();
    expect(state.penningmeester).toBe("Noor");
    const gewisseld = wisselPenningmeester(state, "Bram", "Spelleider", 2000);
    expect(gewisseld.ok).toBe(true);
    expect(gewisseld.state.penningmeester).toBe("Bram");
    expect(gewisseld.state.log.at(-1)?.tekst).toContain("Bram");
    expect(wisselPenningmeester(state, "Onbekend").ok).toBe(false);
  });
});
