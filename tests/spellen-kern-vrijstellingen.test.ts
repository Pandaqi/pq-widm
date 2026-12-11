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

describe("vrijstellingen", () => {
  test("een groene vrijstelling maakt de eigenaar veilig", () => {
    const met = kenVrijstellingToe(basis(), "Noor", "groen", "Noor", 2000);
    const gebruikt = gebruikVrijstelling(
      met.state,
      "Noor",
      "groen",
      undefined,
      "Noor",
      3000,
    );
    expect(gebruikt.ok).toBe(true);
    expect(veiligBijExecutie(gebruikt.state)).toContain("Noor");
  });

  test("een zwarte vrijstelling vraagt om een doelwit", () => {
    const met = kenVrijstellingToe(basis(), "Noor", "zwart", "Noor", 2000);
    const zonder = gebruikVrijstelling(
      met.state,
      "Noor",
      "zwart",
      undefined,
      "Noor",
      3000,
    );
    expect(zonder.ok).toBe(false);
    const metDoel = gebruikVrijstelling(
      met.state,
      "Noor",
      "zwart",
      "Bram",
      "Noor",
      3000,
    );
    expect(metDoel.ok).toBe(true);
    expect(metDoel.state.vrijstellingenIngezet.at(-1)?.doelwit).toBe("Bram");
  });

  test("een groepsvrijstelling maakt een team veilig", () => {
    const met = kenVrijstellingToe(basis(), "Noor", "groep", "Noor", 2000);
    const gebruikt = gebruikVrijstelling(
      met.state,
      "Noor",
      "groep",
      "rood",
      "Noor",
      3000,
    );
    expect(gebruikt.ok).toBe(true);
    expect(gebruikt.state.vrijstellingenIngezet.at(-1)?.doelwit).toBe("rood");
    expect(veiligBijExecutie(gebruikt.state)).toContain("Noor");
    expect(veiligBijExecutie(gebruikt.state)).not.toContain("rood");
  });

  test("onbenutte vrijstellingen verlopen aan het eind", () => {
    const met = kenVrijstellingToe(basis(), "Noor", "groen", "Noor", 2000);
    const verlopen = vervalVrijstellingen(met.state, "Noor", 3000);
    expect(verlopen.state.bezit.Noor!.vrijstellingen.groen).toBe(0);
  });
});
