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

describe("de spellenstand", () => {
  test("begint met spelers, kas, koffers, een veiling en een schuld", () => {
    const state = basis();
    expect(state.pot).toBe(0);
    expect(state.kas).toBe(1000);
    expect(Object.keys(state.bezit)).toEqual(["Noor", "Bram", "Jada"]);
    expect(state.bezit.Bram!.geld).toBe(-100);
    expect(state.bezit.Bram!.schuld).toBe(100);
    expect(state.koffers).toHaveLength(2);
    expect(state.veilingen).toHaveLength(1);
    expect(state.bommen).toHaveLength(1);
    expect(state.dilemmas).toHaveLength(1);
    expect(state.transacties).toHaveLength(0);
  });

  test("maakt oud kasgeld zichtbaar in de pot", () => {
    const state = basis();
    const migratie = migreerKasNaarPot(state);
    expect(migratie.pot).toBe(1000);
    expect(migratie.kas).toBe(0);
    expect(state.kas).toBe(1000);
  });

  test("voegt geld toe aan de pot en houdt een transactie en log bij", () => {
    const uitkomst = pasGeldToe(basis(), "pot", 250, "Opdracht 1", "Noor", 2000);
    expect(uitkomst.ok).toBe(true);
    expect(uitkomst.state.pot).toBe(250);
    expect(uitkomst.state.transacties).toHaveLength(1);
    expect(uitkomst.state.transacties[0]!.bedrag).toBe(250);
    expect(uitkomst.state.log.at(-1)?.tekst).toContain("Opdracht 1");
  });

  test("weigert een kas onder nul zonder de stand te wijzigen", () => {
    const voor = basis();
    const uitkomst = betaalVanKas(
      voor,
      1200,
      "speler:Noor",
      "Te veel",
      "Noor",
      2000,
    );
    expect(uitkomst.ok).toBe(false);
    expect(uitkomst.state).toBe(voor);
    expect(uitkomst.bericht).toContain("kas");
  });

  test("wisselt geld tussen kas en speler", () => {
    const uitkomst = verplaatsGeld(
      basis(),
      "kas",
      "speler:Noor",
      300,
      "Voorschot",
      "Noor",
      2000,
    );
    expect(uitkomst.ok).toBe(true);
    expect(uitkomst.state.kas).toBe(700);
    expect(uitkomst.state.bezit.Noor!.geld).toBe(300);
  });

  test("telt pot, kas, teamkassen en schulden", () => {
    const state = basis();
    const telling = telGeld(state);
    expect(telling.pot).toBe(0);
    expect(telling.kas).toBe(1000);
    expect(telling.schulden).toBe(100);
    expect(telling.spelers.Noor!.geld).toBe(0);
  });
});
