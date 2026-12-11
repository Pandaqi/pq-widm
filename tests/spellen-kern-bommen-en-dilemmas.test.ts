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

describe("bommen en dilemma's", () => {
  test("een bom tikt alleen als hij loopt en kost geld bij ontploffen", () => {
    const state = basis();
    const bom = state.bommen[0]!;
    expect(tikBom(state, bom.id, 10_000, 2000).ok).toBe(false);
    const gestart = startBom(state, bom.id, "Noor", 2000);
    expect(gestart.ok).toBe(true);
    const getikt = tikBom(gestart.state, bom.id, 30_000, 3000);
    expect(getikt.state.bommen[0]!.resteert).toBe(30_000);
    const ontploft = tikBom(getikt.state, bom.id, 30_000, 4000);
    expect(ontploft.state.bommen[0]!.status).toBe("ontploft");
    expect(ontploft.state.kas).toBe(750);
    expect(ontploft.state.bommen[0]!.zichtbaar).toBe(false);
  });

  test("een dilemma legt de keuze en het gevolg vast", () => {
    const state = basis();
    const dilemma = state.dilemmas[0]!;
    const gekozen = kiesDilemma(state, dilemma.id, "Noor", "B", 2000);
    expect(gekozen.ok).toBe(true);
    expect(gekozen.state.dilemmas[0]!.keuze).toBe("B");
    expect(gekozen.state.dilemmas[0]!.gevolg).toContain("wint");
  });

  test("kan een nieuwe bom en een nieuw dilemma aanmaken", () => {
    const metBom = maakBom(basis(), {
      naam: "Bom 2",
      tijd: 5000,
      geld: 50,
      zichtbaar: true,
    });
    expect(metBom.bommen).toHaveLength(2);
    expect(metBom.bommen[1]!.zichtbaar).toBe(true);
    const metDilemma = maakDilemma(basis(), {
      naam: "Nieuwe keuze",
      optieA: "A",
      optieB: "B",
      gevolgA: "Gevolg A",
      gevolgB: "Gevolg B",
    });
    expect(metDilemma.dilemmas).toHaveLength(2);
  });
});
