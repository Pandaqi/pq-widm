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

describe("jury en molboekje", () => {
  test("alleen afgevallen spelers stemmen en de stem blijft geheim", () => {
    const state = basis();
    const eerste = brengJuryStemUit(state, "Jada", "Noor", 2000);
    expect(eerste.ok).toBe(true);
    const log = eerste.state.log.at(-1)?.tekst ?? "";
    expect(log).toContain("Jada");
    expect(log).not.toContain("Noor");

    const dubbel = brengJuryStemUit(eerste.state, "Jada", "Bram", 3000);
    expect(dubbel.ok).toBe(false);
    const nietAfgevallen = brengJuryStemUit(
      eerste.state,
      "Bram",
      "Noor",
      4000,
    );
    expect(nietAfgevallen.ok).toBe(false);
  });

  test("de uitslag telt de stemmen en de finale kan starten", () => {
    const state = basis();
    const gestemd = brengJuryStemUit(state, "Jada", "Noor", 2000);
    const uitslag = juryUitslag(gestemd.state);
    expect(uitslag[0]!).toEqual({ naam: "Noor", stemmen: 1 });
    expect(kanFinale(gestemd.state)).toBe(true);
  });

  test("zonder afgevallen spelers is de jury uit en de finale open", () => {
    const zonder = basis({ jury: "nee", afgevallen: [] });
    expect(kanFinale(zonder)).toBe(true);
    const leeg = basis({ afgevallen: [] });
    expect(kanFinale(leeg)).toBe(false);
  });

  test("het molboekje weigert de eigen naam", () => {
    const state = basis();
    expect(noteerVerdachte(state, "Noor", "Noor", 1, 2000).ok).toBe(false);
    const genoteerd = noteerVerdachte(state, "Noor", "Bram", 1, 2000);
    expect(genoteerd.ok).toBe(true);
    expect(genoteerd.state.bezit.Noor!.molboekje.at(-1)?.verdachte).toBe("Bram");
  });

  test("een jury kan opnieuw worden ingesteld", () => {
    const state = maakJury(basis(), "tienMollen");
    expect(state.jury.modus).toBe("tienMollen");
    expect(state.jury.stemmen).toHaveLength(0);
  });
});
