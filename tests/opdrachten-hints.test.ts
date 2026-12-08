import { describe, expect, test } from "bun:test";
import {
  betaalHintTerug,
  geefHintGratis,
  hintsDefinitieVanWaarden,
  hintsSamenvatting,
  isHintsState,
  koopHint,
  leesHintsState,
  maakHintsState,
  type HintsDefinitie,
} from "../src/core/hints";
import type { WidmRecord } from "../src/core/widm";

const records: WidmRecord[] = [
  {
    soort: "hint",
    naam: "gratis",
    waarden: { tekst: "Kijk onder de tafel.", prijs: 0, betaal: "Gratis" },
    extra: {},
  },
  {
    soort: "hint",
    naam: "punten",
    waarden: { tekst: "De code begint met 4.", prijs: 2, betaal: "Punten" },
    extra: {},
  },
  {
    soort: "hint",
    naam: "geld",
    waarden: {
      tekst: "De sleutel hangt achter de deur.",
      prijs: 100,
      betaal: "Geld",
      max: 1,
    },
    extra: {},
  },
  {
    soort: "hint",
    naam: "joker",
    waarden: {
      tekst: "De mol zit in het midden.",
      prijs: 0,
      betaal: "Joker",
      voor: "Noor",
    },
    extra: {},
  },
];

function definitie(wijziging: Partial<HintsDefinitie> = {}): HintsDefinitie {
  return {
    ...hintsDefinitieVanWaarden(
      { naam: "Hints", munteenheid: "euro", puntennaam: "punten" },
      records,
      { toolId: "hints", naam: "Hints" },
    ),
    ...wijziging,
  };
}

function basis() {
  return maakHintsState(definitie(), 1000);
}

const genoeg = { punten: 5, geld: 500, jokers: 2 };

describe("de hintdefinitie", () => {
  test("leest de prijs, het betaalmiddel en de doelgroep", () => {
    const hints = definitie().hints;
    expect(hints.map((hint) => hint.id)).toEqual([
      "gratis",
      "punten",
      "geld",
      "joker",
    ]);
    expect(hints[1]!.prijs).toBe(2);
    expect(hints[1]!.betaal).toBe("Punten");
    expect(hints[3]!.voor).toBe("Noor");
    expect(definitie().munteenheid).toBe("euro");
  });
});

describe("een hint kopen", () => {
  test("punten, geld en een joker worden als betaalmiddel geaccepteerd", () => {
    const punten = koopHint(basis(), definitie(), "punten", "Bram", genoeg, 2000);
    expect(punten.ok).toBe(true);
    expect(punten.betaling).toEqual({ punten: 2, geld: 0, jokers: 0 });
    expect(punten.state.gekocht[0]!.betaal).toBe("Punten");

    const geld = koopHint(basis(), definitie(), "geld", "Bram", genoeg, 2000);
    expect(geld.ok).toBe(true);
    expect(geld.betaling).toEqual({ punten: 0, geld: 100, jokers: 0 });

    const joker = koopHint(basis(), definitie(), "joker", "Noor", genoeg, 2000);
    expect(joker.ok).toBe(true);
    expect(joker.betaling).toEqual({ punten: 0, geld: 0, jokers: 1 });
  });

  test("te weinig punten, geld of jokers wordt geweigerd", () => {
    const arm = { punten: 1, geld: 0, jokers: 0 };
    expect(koopHint(basis(), definitie(), "punten", "Noor", arm, 2000).ok).toBe(
      false,
    );
    const bijna = { punten: 0, geld: 99, jokers: 0 };
    expect(koopHint(basis(), definitie(), "geld", "Noor", bijna, 2000).ok).toBe(
      false,
    );
    const geenJoker = { punten: 0, geld: 0, jokers: 0 };
    expect(
      koopHint(basis(), definitie(), "joker", "Noor", geenJoker, 2000).ok,
    ).toBe(false);
  });

  test("een hint voor één speler is niet voor een ander", () => {
    const uitkomst = koopHint(basis(), definitie(), "joker", "Bram", genoeg, 2000);
    expect(uitkomst.ok).toBe(false);
    expect(uitkomst.bericht).toContain("Noor");
  });

  test("de maximale verkoop per hint telt", () => {
    const eerste = koopHint(basis(), definitie(), "geld", "Noor", genoeg, 2000);
    const tweede = koopHint(
      eerste.state,
      definitie(),
      "geld",
      "Bram",
      genoeg,
      3000,
    );
    expect(tweede.ok).toBe(false);
  });

  test("de spelleider kan een hint gratis geven", () => {
    const gratis = geefHintGratis(basis(), definitie(), "punten", "Jada", 2000);
    expect(gratis.ok).toBe(true);
    expect(gratis.state.gekocht[0]!.betaal).toBe("Gratis");
    expect(gratis.state.gekocht[0]!.prijs).toBe(0);
  });

  test("terugbetalen kan één keer en geeft het betaalmiddel terug", () => {
    const gekocht = koopHint(basis(), definitie(), "geld", "Noor", genoeg, 2000);
    const aankoop = gekocht.state.gekocht[0]!;
    const terug = betaalHintTerug(gekocht.state, aankoop.id, 3000);
    expect(terug.ok).toBe(true);
    expect(terug.terugbetaling).toEqual({ punten: 0, geld: 100, jokers: 0 });
    expect(terug.state.gekocht[0]!.terugbetaald).toBe(true);
    const dubbel = betaalHintTerug(terug.state, aankoop.id, 4000);
    expect(dubbel.ok).toBe(false);
  });

  test("de samenvatting telt de verkopen en de omzet", () => {
    const eerste = koopHint(basis(), definitie(), "geld", "Noor", genoeg, 2000);
    const tweede = koopHint(
      eerste.state,
      definitie(),
      "punten",
      "Bram",
      genoeg,
      3000,
    );
    const samenvatting = hintsSamenvatting(tweede.state);
    expect(samenvatting.verkopen).toBe(2);
    expect(samenvatting.omzetGeld).toBe(100);
    expect(samenvatting.omzetPunten).toBe(2);
  });

  test("leest een kapotte stand veilig in", () => {
    const gelezen = leesHintsState(basis(), {
      gekocht: "geen",
      log: 42,
      toolId: 7,
    });
    expect(isHintsState(gelezen)).toBe(true);
    expect(gelezen.gekocht).toEqual([]);
    expect(gelezen.log).toEqual([]);
  });
});
