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

describe("pasvragen en verdubbelaars", () => {
  test("neemt een pasvraag af en weigert een stand onder nul", () => {
    const met = kenPasvraagToe(basis(), "Noor", 2, "Noor", 2000);
    const af = neemPasvraagAf(met.state, "Noor", 1, "Noor", 3000);
    expect(af.ok).toBe(true);
    expect(af.state.bezit.Noor!.pasvragen).toBe(1);
    const teVeel = neemPasvraagAf(af.state, "Noor", 2, "Noor", 4000);
    expect(teVeel.ok).toBe(false);
    expect(teVeel.state.bezit.Noor!.pasvragen).toBe(1);
  });

  test("neemt een verdubbelaar af en weigert een stand onder nul", () => {
    const met = kenVerdubbelaarToe(basis(), "Noor", 2, "Noor", 2000);
    const af = neemVerdubbelaarAf(met.state, "Noor", 1, "Noor", 3000);
    expect(af.ok).toBe(true);
    expect(af.state.bezit.Noor!.verdubbelaars).toBe(1);
    const teVeel = neemVerdubbelaarAf(af.state, "Noor", 2, "Noor", 4000);
    expect(teVeel.ok).toBe(false);
    expect(teVeel.state.bezit.Noor!.verdubbelaars).toBe(1);
  });

  test("een pasvraag wordt gebruikt en onthouden", () => {
    const met = kenPasvraagToe(basis(), "Noor", 1, "Noor", 2000);
    const gebruikt = gebruikPasvraag(met.state, "Noor", "vraag-2", "Noor", 3000);
    expect(gebruikt.ok).toBe(true);
    expect(gebruikt.state.bezit.Noor!.pasvragen).toBe(0);
    expect(gebruikt.state.pasvragenGebruikt).toContain("vraag-2");
  });

  test("een verdubbelaar verdubbelt alleen een goed antwoord", () => {
    const met = kenVerdubbelaarToe(basis(), "Noor", 1, "Noor", 2000);
    const ingezet = zetVerdubbelaarIn(
      met.state,
      "Noor",
      "vraag-3",
      "Noor",
      3000,
    );
    expect(ingezet.ok).toBe(true);
    expect(verdubbelScore(ingezet.state, "Noor", "vraag-3", 1, true)).toBe(2);
    expect(verdubbelScore(ingezet.state, "Noor", "vraag-3", 1, false)).toBe(1);
  });

  test("een verdubbelaar zonder inzet doet niets", () => {
    expect(verdubbelScore(basis(), "Noor", "vraag-1", 1, true)).toBe(1);
  });
});
