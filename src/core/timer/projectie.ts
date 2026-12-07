/**
 * Wat mag een scherm of een speler zien? De host ziet altijd de echte tijd.
 * Een speler ziet bij `Verborgen` en bij een bom geen cijfers. De projectie
 * draagt het moment mee waarop de rest is berekend, zodat elk apparaat zelf
 * verder telt zonder elke seconde een bericht te sturen.
 */
import { actieveFase, restMs, totaleDuur, verstrekenMs } from "./motor";
import type { TimerDefinitie, TimerProjectie, TimerState } from "./types";

export interface TimerProjectieOpties {
  voorSpeler?: boolean;
}

export function timerProjectie(
  definitie: TimerDefinitie,
  state: TimerState,
  nu: number,
  opties: TimerProjectieOpties = {},
): TimerProjectie {
  const verborgen = definitie.verborgen || definitie.modus === "bom";
  const rest = restMs(definitie, state, nu);
  const totaal = totaleDuur(definitie, state);
  const verstreken = Math.min(totaal, verstrekenMs(state, nu));
  const balk =
    totaal > 0
      ? Math.min(
          1,
          Math.max(
            0,
            definitie.modus === "opbouwen"
              ? verstreken / totaal
              : rest / totaal,
          ),
        )
      : 0;
  const fase = actieveFase(definitie, state, nu);
  const speler =
    definitie.perSpeler && state.beurt < state.spelers.length
      ? (state.spelers[state.beurt] ?? null)
      : null;

  return {
    versie: 1,
    id: definitie.toolId,
    naam: definitie.naam,
    status: state.status,
    modus: definitie.modus,
    aftellen: definitie.aftellen,
    restMs: opties.voorSpeler && verborgen ? null : rest,
    totaalMs: totaal,
    balk,
    fase: fase.index + 1,
    faseTotaal: fase.totaal,
    faseNaam: fase.naam,
    waarschuwing:
      definitie.waarschuwingMs !== null &&
      state.status === "loopt" &&
      rest > 0 &&
      rest <= definitie.waarschuwingMs,
    tijd: state.status === "afgelopen",
    verborgen,
    interactief: definitie.interactief,
    vergrendeld: state.vergrendeld,
    beurt: definitie.perSpeler ? state.beurt + 1 : 0,
    speler,
    spelersOver: definitie.perSpeler
      ? Math.max(0, state.spelers.length - state.beurt - 1)
      : 0,
    winnaar: state.winnaar,
    bod: state.bod,
    bodStap: definitie.bodStap,
    alarm: state.alarmOp !== null,
    klokOp: nu,
    loopt: state.status === "loopt",
    revisie: state.revisie,
  };
}
