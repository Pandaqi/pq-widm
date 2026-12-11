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

describe("jokers", () => {
  test("geeft een joker en zet hem in op een beantwoorde vraag", () => {
    const metJoker = kenJokerToe(basis(), "Noor", 1, "Verdiend", "Noor", 2000);
    expect(metJoker.state.bezit.Noor!.jokers).toBe(1);
    const ingezet = zetJokerIn(
      metJoker.state,
      "Noor",
      "vraag-1",
      "Antwoord",
      3000,
    );
    expect(ingezet.ok).toBe(true);
    expect(ingezet.state.bezit.Noor!.jokers).toBe(0);
    expect(ingezet.state.inzetten.at(-1)?.soort).toBe("joker");
  });

  test("neemt een joker af en weigert een stand onder nul", () => {
    const metJoker = kenJokerToe(basis(), "Noor", 2, "Verdiend", "Noor", 2000);
    const af = neemJokerAf(metJoker.state, "Noor", 1, "Noor", 3000);
    expect(af.ok).toBe(true);
    expect(af.state.bezit.Noor!.jokers).toBe(1);
    const teVeel = neemJokerAf(af.state, "Noor", 3, "Noor", 4000);
    expect(teVeel.ok).toBe(false);
    expect(teVeel.state.bezit.Noor!.jokers).toBe(1);
  });

  test("houdt een joker bij een leeg antwoord", () => {
    const metJoker = kenJokerToe(basis(), "Noor", 1, "Verdiend", "Noor", 2000);
    const uitkomst = zetJokerIn(metJoker.state, "Noor", "vraag-1", "   ", 3000);
    expect(uitkomst.ok).toBe(false);
    expect(uitkomst.state.bezit.Noor!.jokers).toBe(1);
    expect(uitkomst.bericht).toContain("behouden");
  });

  test("weigert inzetten zonder joker", () => {
    const uitkomst = zetJokerIn(basis(), "Noor", "vraag-1", "Antwoord", 3000);
    expect(uitkomst.ok).toBe(false);
  });

  test("ruilt een joker tegen geld en weigert een lege beurs", () => {
    const metJoker = kenJokerToe(basis(), "Noor", 1, "Verdiend", "Noor", 2000);
    const arm = ruilJoker(metJoker.state, "Noor", "Bram", 1, 100, "Noor", 3000);
    expect(arm.ok).toBe(false);
    expect(arm.state.bezit.Noor!.jokers).toBe(1);

    const rijk = pasGeldToe(
      metJoker.state,
      "speler:Bram",
      200,
      "Startgeld",
      "Noor",
      2500,
    );
    const ruil = ruilJoker(rijk.state, "Noor", "Bram", 1, 100, "Noor", 3000);
    expect(ruil.ok).toBe(true);
    expect(ruil.state.bezit.Noor!.jokers).toBe(0);
    expect(ruil.state.bezit.Bram!.jokers).toBe(1);
    expect(ruil.state.bezit.Noor!.geld).toBe(100);
  });

  test("betaalt een joker uit aan de pot", () => {
    const metJoker = kenJokerToe(basis(), "Noor", 1, "Verdiend", "Noor", 2000);
    const uitkomst = losJokerUit(metJoker.state, "Noor", 250, "Noor", 3000);
    expect(uitkomst.ok).toBe(true);
    expect(uitkomst.state.bezit.Noor!.jokers).toBe(0);
    expect(uitkomst.state.pot).toBe(250);
  });
});
