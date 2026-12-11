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

describe("koffers", () => {
  test("de eerste keuze wint en de tweede moet opnieuw kiezen", () => {
    const state = basis();
    const koffer = state.koffers[0]!;
    const eerste = kiesKoffer(state, "Noor", koffer.id, 2000);
    expect(eerste.ok).toBe(true);
    const tweede = kiesKoffer(eerste.state, "Bram", koffer.id, 3000);
    expect(tweede.ok).toBe(false);
    expect(tweede.state.koffers[0]!.gekozenDoor).toBe("Noor");
  });

  test("ruilen, openen en stelen werken", () => {
    const state = basis();
    const [een, twee] = state.koffers;
    const gekozen = kiesKoffer(
      kiesKoffer(state, "Noor", een!.id, 2000).state,
      "Bram",
      twee!.id,
      2500,
    );
    expect(gekozen.ok).toBe(true);
    const geruild = ruilKoffers(gekozen.state, "Noor", "Bram", 3000);
    expect(geruild.ok).toBe(true);
    expect(geruild.state.koffers[0]!.gekozenDoor).toBe("Bram");
    expect(geruild.state.koffers[1]!.gekozenDoor).toBe("Noor");

    const gestolen = steelKoffer(
      geruild.state,
      "Bram",
      "Noor",
      een!.id,
      4000,
    );
    expect(gestolen.ok).toBe(true);
    expect(gestolen.state.koffers[0]!.gekozenDoor).toBe("Noor");

    const geopend = openKoffer(gestolen.state, een!.id, "Noor", 5000);
    expect(geopend.ok).toBe(true);
    expect(geopend.state.koffers[0]!.open).toBe(true);
    expect(geopend.state.pot).toBe(500);
  });
});
