import { describe, expect, test } from "bun:test";
import {
  betaalVanKas,
  brengJuryStemUit,
  draaiTerug,
  gebruikPasvraag,
  gebruikVrijstelling,
  kenJokerToe,
  kenPasvraagToe,
  kenVerdubbelaarToe,
  neemJokerAf,
  neemPasvraagAf,
  neemVerdubbelaarAf,
  kenVrijstellingToe,
  kiesDilemma,
  kiesKoffer,
  kanFinale,
  leesSpellenState,
  losJokerUit,
  maakBom,
  maakDilemma,
  maakJury,
  maakKoffers,
  maakSpellenState,
  maakVeiling,
  migreerKasNaarPot,
  noteerVerdachte,
  openKoffer,
  pasGeldToe,
  plaatsBod,
  plaatsInzet,
  keerInzetUit,
  controleerSpellen,
  ruilJoker,
  ruilKoffers,
  sluitVeiling,
  startBom,
  steelKoffer,
  telGeld,
  tikBom,
  veiligBijExecutie,
  verdubbelScore,
  vervalVrijstellingen,
  verplaatsGeld,
  zetJokerIn,
  zetVerdubbelaarIn,
  juryUitslag,
  type SpellenDefinitie,
} from "../src/core/spellen";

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
    inzet: 0,
    veiling: true,
    koffers: true,
    bommen: true,
    dilemmas: true,
    penningmeester: "Noor",
    jury: "afgevallen",
    finale: true,
    spelers: ["Noor", "Bram", "Jada"],
    teams: ["rood", "blauw"],
    afgevallen: ["Jada"],
    testPunten: 1,
    records: {
      jokers: [
        { naam: "Joker", aantal: 1, waarde: "1 punt", verhandelbaar: true },
      ],
      vrijstellingen: [
        { naam: "Groen", soort: "groen", verloopt: true },
        { naam: "Zwart", soort: "zwart", verloopt: true },
      ],
      koffers: [
        { naam: "Koffer 1", bedrag: 500, open: false },
        { naam: "Koffer 2", bedrag: 1000, open: false },
      ],
      veilingen: [
        {
          naam: "Kavel 1",
          kavel: "Joker",
          startbod: 100,
          stap: 50,
          gesloten: false,
        },
      ],
      bommen: [
        { naam: "Bom 1", tijd: 60_000, geld: 250, zichtbaar: false },
      ],
      dilemmas: [
        {
          naam: "De twee deuren",
          optieA: "Deur links",
          optieB: "Deur rechts",
          gevolgA: "De groep verliest 100 euro.",
          gevolgB: "De groep wint 100 euro.",
        },
      ],
      schulden: [{ naam: "Bram", speler: "Bram", bedrag: 100 }],
    },
    ...wijziging,
  };
}

function basis(wijziging: Partial<SpellenDefinitie> = {}) {
  return maakSpellenState(definitie(wijziging), { kas: 1000, nu: 1000 });
}

describe("veiling", () => {
  test("weigert een bod onder het startbod of boven de kas", () => {
    const state = basis();
    const veiling = state.veilingen[0]!;
    expect(plaatsBod(state, veiling.id, "Noor", 50, 2000).ok).toBe(false);
    expect(plaatsBod(state, veiling.id, "Noor", 1500, 2000).ok).toBe(false);
  });

  test("een bod mag uit de pot komen als de kas leeg is", () => {
    const state = maakSpellenState(definitie(), { kas: 0, pot: 500, nu: 1000 });
    const veiling = state.veilingen[0]!;
    const bod = plaatsBod(state, veiling.id, "Noor", 150, 2000);
    expect(bod.ok).toBe(true);
    const gesloten = sluitVeiling(bod.state, veiling.id, "Noor", 3000);
    expect(gesloten.ok).toBe(true);
    expect(gesloten.state.pot).toBe(500);
  });

  test("de hoogste bieder krijgt het kavel en de pot het geld", () => {
    const state = basis();
    const veiling = state.veilingen[0]!;
    const eerste = plaatsBod(state, veiling.id, "Noor", 100, 2000);
    expect(eerste.ok).toBe(true);
    const tweede = plaatsBod(eerste.state, veiling.id, "Bram", 150, 3000);
    expect(tweede.ok).toBe(true);
    const gesloten = sluitVeiling(tweede.state, veiling.id, "Noor", 4000);
    expect(gesloten.ok).toBe(true);
    expect(gesloten.state.pot).toBe(150);
    expect(gesloten.state.bezit.Bram!.jokers).toBe(1);
    expect(gesloten.state.veilingen[0]!.status).toBe("gesloten");
  });

  test("een veiling zonder bieders gaat terug naar de bank", () => {
    const state = basis();
    const gesloten = sluitVeiling(state, state.veilingen[0]!.id, "Noor", 2000);
    expect(gesloten.ok).toBe(true);
    expect(gesloten.state.pot).toBe(0);
    expect(gesloten.state.veilingen[0]!.status).toBe("geenBieders");
  });

  test("kan een nieuwe veiling aanmaken", () => {
    const state = maakVeiling(basis(), {
      naam: "Kavel 2",
      kavel: "Vrijstelling",
      startbod: 200,
      stap: 25,
      gesloten: true,
    });
    expect(state.veilingen).toHaveLength(2);
    expect(state.veilingen[1]!.gesloten).toBe(true);
  });
});
