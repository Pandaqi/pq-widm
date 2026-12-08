import type { WidmSessieBestand } from "../core/formaten/sessie";
import {
  betaalHintTerug,
  geefHintGratis,
  koopHint,
  maakHintsState,
  type HintsBetaalmiddelen,
  type HintsDefinitie,
  type HintsState,
} from "../core/hints";
import { hintsDefinitieVanWaarden } from "../core/hints/definitie";
import { isHintsState } from "../core/hints/types";
import { kenJokerToe, neemJokerAf, pasGeldToe } from "../core/spellen";
import { parseWidm } from "../core/widm";
import { leesOpdrachtSessie, startOpdrachtSessie } from "./opdrachten-sessie";
import {
  pasSpellenToe,
  spellenSessieVanSessie,
} from "./spellen-sessie";

const SLOT = "hints";

export function puntenVanSpeler(
  sessie: WidmSessieBestand,
  speler: string,
): number {
  return sessie.resultaten
    .filter((resultaat) => resultaat.speler === speler)
    .reduce((som, resultaat) => som + (resultaat.score ?? 0), 0);
}

function puntenUitgegeven(sessie: WidmSessieBestand, speler: string): number {
  const hints = hintsSessieVanSessie(sessie);
  if (!hints) return 0;
  return hints.state.gekocht
    .filter(
      (aankoop) =>
        aankoop.speler === speler &&
        aankoop.betaal === "Punten" &&
        !aankoop.terugbetaald,
    )
    .reduce((som, aankoop) => som + aankoop.prijs, 0);
}

export function hintsDefinitieVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): HintsDefinitie | undefined {
  if (!sessie) return undefined;
  try {
    const pakket = parseWidm(sessie.pakket.tekst).pakket;
    for (const opdracht of pakket.opdrachten) {
      for (const tool of opdracht.tools) {
        if (tool.type !== "hints") continue;
        return hintsDefinitieVanWaarden(tool.waarden, tool.records, {
          toolId: tool.id,
          naam: tool.naam,
        });
      }
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export function hintsSessieVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): { versie: 1; toolId: string; state: HintsState } | undefined {
  return leesOpdrachtSessie(sessie, SLOT, isHintsState);
}

export function startHintsSessie(
  sessie: WidmSessieBestand,
  definitie: HintsDefinitie,
  nu = Date.now(),
): WidmSessieBestand {
  if (hintsSessieVanSessie(sessie)) return sessie;
  const state = maakHintsState(definitie, nu);
  return startOpdrachtSessie(sessie, SLOT, definitie.toolId, state);
}

export function bewaarHintsState(
  sessie: WidmSessieBestand,
  state: HintsState,
): WidmSessieBestand {
  const bestaand = hintsSessieVanSessie(sessie);
  if (!bestaand) return sessie;
  return startOpdrachtSessie(sessie, SLOT, bestaand.toolId, state);
}

export function middelenVanSessie(
  sessie: WidmSessieBestand,
  speler: string,
): HintsBetaalmiddelen {
  const spellen = spellenSessieVanSessie(sessie);
  const bezit = spellen?.state.bezit[speler];
  return {
    punten: Math.max(0, puntenVanSpeler(sessie, speler) - puntenUitgegeven(sessie, speler)),
    geld: bezit?.geld ?? 0,
    jokers: bezit?.jokers ?? 0,
  };
}

function pasBetalingToe(
  sessie: WidmSessieBestand,
  speler: string,
  betaling: { punten: number; geld: number; jokers: number },
  nu: number,
): { sessie: WidmSessieBestand; ok: boolean; bericht?: string } {
  const spellen = spellenSessieVanSessie(sessie);
  if (betaling.geld <= 0 && betaling.jokers <= 0) {
    return { sessie, ok: true };
  }
  if (!spellen) {
    return {
      sessie,
      ok: false,
      bericht: "Er is geen spellenstand om mee af te rekenen.",
    };
  }
  let state = spellen.state;
  if (betaling.geld > 0) {
    const geld = pasGeldToe(
      state,
      `speler:${speler}`,
      -betaling.geld,
      "Hint gekocht",
      "Hints",
      nu,
    );
    if (!geld.ok) return { sessie, ok: false, bericht: geld.bericht };
    state = geld.state;
  }
  if (betaling.jokers > 0) {
    const joker = neemJokerAf(
      state,
      speler,
      betaling.jokers,
      "Hint gekocht",
      nu,
    );
    if (!joker.ok) return { sessie, ok: false, bericht: joker.bericht };
    state = joker.state;
  }
  return { sessie: pasSpellenToe(sessie, { state, ok: true }), ok: true };
}

export interface HintsVerkoop {
  sessie: WidmSessieBestand;
  ok: boolean;
  bericht?: string;
}

export function koopHintSessie(
  sessie: WidmSessieBestand,
  definitie: HintsDefinitie,
  hintId: string,
  speler: string,
  nu = Date.now(),
): HintsVerkoop {
  const bestaand = hintsSessieVanSessie(sessie);
  const state = bestaand?.state ?? maakHintsState(definitie, nu);
  const uitkomst = koopHint(
    state,
    definitie,
    hintId,
    speler,
    middelenVanSessie(sessie, speler),
    nu,
  );
  if (!uitkomst.ok) {
    return { sessie, ok: false, ...(uitkomst.bericht ? { bericht: uitkomst.bericht } : {}) };
  }
  const betaling = pasBetalingToe(
    sessie,
    speler.trim(),
    uitkomst.betaling ?? { punten: 0, geld: 0, jokers: 0 },
    nu,
  );
  if (!betaling.ok) {
    return { sessie, ok: false, ...(betaling.bericht ? { bericht: betaling.bericht } : {}) };
  }
  const metHint = bestaand
    ? bewaarHintsState(betaling.sessie, uitkomst.state)
    : startOpdrachtSessie(
        betaling.sessie,
        SLOT,
        definitie.toolId,
        uitkomst.state,
      );
  return { sessie: metHint, ok: true };
}

export function geefHintGratisSessie(
  sessie: WidmSessieBestand,
  definitie: HintsDefinitie,
  hintId: string,
  speler: string,
  nu = Date.now(),
): HintsVerkoop {
  const bestaand = hintsSessieVanSessie(sessie);
  const state = bestaand?.state ?? maakHintsState(definitie, nu);
  const uitkomst = geefHintGratis(state, definitie, hintId, speler, nu);
  if (!uitkomst.ok) {
    return {
      sessie,
      ok: false,
      ...(uitkomst.bericht ? { bericht: uitkomst.bericht } : {}),
    };
  }
  const metHint = bestaand
    ? bewaarHintsState(sessie, uitkomst.state)
    : startOpdrachtSessie(
        sessie,
        SLOT,
        definitie.toolId,
        uitkomst.state,
      );
  return { sessie: metHint, ok: true };
}

export function betaalHintTerugSessie(
  sessie: WidmSessieBestand,
  aankoopId: string,
  nu = Date.now(),
): HintsVerkoop {
  const bestaand = hintsSessieVanSessie(sessie);
  if (!bestaand) {
    return { sessie, ok: false, bericht: "Er is nog geen hintwinkel." };
  }
  const uitkomst = betaalHintTerug(bestaand.state, aankoopId, nu);
  if (!uitkomst.ok) {
    return { sessie, ok: false, ...(uitkomst.bericht ? { bericht: uitkomst.bericht } : {}) };
  }
  const terug = uitkomst.terugbetaling ?? { punten: 0, geld: 0, jokers: 0 };
  let volgende = bewaarHintsState(sessie, uitkomst.state);
  const spellen = spellenSessieVanSessie(volgende);
  if (spellen) {
    let state = spellen.state;
    if (terug.geld > 0) {
      const geld = pasGeldToe(
        state,
        `speler:${uitkomst.state.gekocht.find((item) => item.id === aankoopId)?.speler ?? ""}`,
        terug.geld,
        "Hint terugbetaald",
        "Hints",
        nu,
      );
      if (!geld.ok) return { sessie, ok: false, bericht: geld.bericht };
      state = geld.state;
    }
    if (terug.jokers > 0) {
      const aankoop = uitkomst.state.gekocht.find(
        (item) => item.id === aankoopId,
      );
      if (aankoop) {
        const joker = kenJokerToe(
          state,
          aankoop.speler,
          terug.jokers,
          "Hint terugbetaald",
          "Hints",
          nu,
        );
        if (!joker.ok) return { sessie, ok: false, bericht: joker.bericht };
        state = joker.state;
      }
    }
    volgende = pasSpellenToe(volgende, { state, ok: true });
  }
  return { sessie: volgende, ok: true };
}
