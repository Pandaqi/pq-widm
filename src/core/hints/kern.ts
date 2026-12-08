import type {
  HintsBetaalmiddelen,
  HintsBetaal,
  HintsBetaling,
  HintsDefinitie,
  HintsState,
  HintsTerugbetaling,
  HintsUitkomst,
} from "./types";

function isGetal(waarde: unknown): waarde is number {
  return typeof waarde === "number" && Number.isFinite(waarde);
}

function isRecord(waarde: unknown): waarde is Record<string, unknown> {
  return Boolean(waarde) && typeof waarde === "object" && !Array.isArray(waarde);
}

function kopie<T>(waarde: T): T {
  return JSON.parse(JSON.stringify(waarde)) as T;
}

function logToe(state: HintsState, tekst: string, tijd: number): void {
  state.log.push({ tijd, tekst });
}

function fout(state: HintsState, bericht: string): HintsUitkomst {
  return { state, ok: false, bericht };
}

function nul(): HintsBetaling {
  return { punten: 0, geld: 0, jokers: 0 };
}

function getalOfNul(waarde: number): number {
  return Number.isFinite(waarde) ? Math.max(0, Math.trunc(waarde)) : 0;
}

export function maakHintsState(
  definitie: HintsDefinitie,
  nu = Date.now(),
): HintsState {
  return {
    versie: 1,
    toolId: definitie.toolId,
    gekocht: [],
    log: [
      {
        tijd: nu,
        tekst: `${definitie.naam} geopend met ${definitie.hints.length} hints.`,
      },
    ],
    revisie: 1,
  };
}

function koopbaar(
  state: HintsState,
  definitie: HintsDefinitie,
  hintId: string,
  speler: string,
): { hint: HintsDefinitie["hints"][number] } | { bericht: string } {
  const hint = definitie.hints.find((item) => item.id === hintId);
  if (!hint) return { bericht: "Onbekende hint." };
  const voor = hint.voor.trim();
  if (
    voor &&
    voor.toLowerCase() !== "iedereen" &&
    voor.toLowerCase() !== speler.trim().toLowerCase()
  ) {
    return { bericht: `Deze hint is alleen voor ${voor}.` };
  }
  if (
    hint.max > 0 &&
    state.gekocht.filter((aankoop) => aankoop.hintId === hintId).length >=
      hint.max
  ) {
    return { bericht: "Deze hint is al zo vaak verkocht als mag." };
  }
  return { hint };
}

export function hintPrijs(
  hint: HintsDefinitie["hints"][number],
): HintsBetaling {
  const betaling = nul();
  const prijs = Math.max(0, Math.trunc(hint.prijs));
  if (hint.betaal === "Punten") betaling.punten = prijs;
  else if (hint.betaal === "Geld") betaling.geld = prijs;
  else if (hint.betaal === "Joker") betaling.jokers = 1;
  return betaling;
}

export function kanHintBetalen(
  hint: HintsDefinitie["hints"][number],
  middelen: HintsBetaalmiddelen,
): boolean {
  const prijs = hintPrijs(hint);
  return (
    getalOfNul(middelen.punten) >= prijs.punten &&
    getalOfNul(middelen.geld) >= prijs.geld &&
    getalOfNul(middelen.jokers) >= prijs.jokers
  );
}

export function koopHint(
  state: HintsState,
  definitie: HintsDefinitie,
  hintId: string,
  speler: string,
  middelen: HintsBetaalmiddelen,
  nu = Date.now(),
  actor = "Speler",
): HintsUitkomst {
  const naam = speler.trim();
  if (!naam) return fout(state, "Kies eerst een speler.");
  const check = koopbaar(state, definitie, hintId, naam);
  if ("bericht" in check) return fout(state, check.bericht);
  if (!kanHintBetalen(check.hint, middelen)) {
    return fout(state, "Je hebt niet genoeg om deze hint te betalen.");
  }
  const betaling = hintPrijs(check.hint);
  const volgende = kopie(state);
  volgende.gekocht.push({
    id: `aankoop-${volgende.gekocht.length + 1}`,
    hintId,
    speler: naam,
    betaal: check.hint.betaal,
    prijs: check.hint.prijs,
    tijd: nu,
    terugbetaald: false,
    actor,
  });
  volgende.revisie += 1;
  logToe(
    volgende,
    `${naam} kocht hint "${check.hint.naam}" met ${check.hint.betaal.toLowerCase()}.`,
    nu,
  );
  return { state: volgende, ok: true, betaling };
}

/** De host geeft een hint weg. Dat kost de speler niets. */
export function geefHintGratis(
  state: HintsState,
  definitie: HintsDefinitie,
  hintId: string,
  speler: string,
  nu = Date.now(),
): HintsUitkomst {
  const naam = speler.trim();
  if (!naam) return fout(state, "Kies eerst een speler.");
  const check = koopbaar(state, definitie, hintId, naam);
  if ("bericht" in check) return fout(state, check.bericht);
  const volgende = kopie(state);
  volgende.gekocht.push({
    id: `aankoop-${volgende.gekocht.length + 1}`,
    hintId,
    speler: naam,
    betaal: "Gratis",
    prijs: 0,
    tijd: nu,
    terugbetaald: false,
    actor: "Spelleider",
  });
  volgende.revisie += 1;
  logToe(
    volgende,
    `De spelleider gaf ${naam} hint "${check.hint.naam}" gratis.`,
    nu,
  );
  return { state: volgende, ok: true, betaling: nul() };
}

export function koopHintSessie(
  state: HintsState,
  definitie: HintsDefinitie,
  hintId: string,
  speler: string,
  middelen: HintsBetaalmiddelen,
  nu = Date.now(),
): HintsUitkomst {
  return koopHint(state, definitie, hintId, speler, middelen, nu);
}

export function betaalHintTerug(
  state: HintsState,
  aankoopId: string,
  nu = Date.now(),
): HintsTerugbetaling {
  const aankoop = state.gekocht.find((item) => item.id === aankoopId);
  if (!aankoop) return { state, ok: false, bericht: "Onbekende aankoop." };
  if (aankoop.terugbetaald) {
    return { state, ok: false, bericht: "Deze aankoop is al terugbetaald." };
  }
  const volgende = kopie(state);
  const doel = volgende.gekocht.find((item) => item.id === aankoopId)!;
  doel.terugbetaald = true;
  volgende.revisie += 1;
  const terug = terugbetalingVoor(aankoop.betaal, aankoop.prijs);
  logToe(
    volgende,
    `${aankoop.speler} kreeg de hint "${aankoop.hintId}" terugbetaald.`,
    nu,
  );
  return { state: volgende, ok: true, terugbetaling: terug };
}

export function terugbetalingVoor(
  betaal: HintsBetaal,
  prijs: number,
): HintsBetaling {
  const terug = nul();
  if (betaal === "Punten") terug.punten = Math.max(0, Math.trunc(prijs));
  else if (betaal === "Geld") terug.geld = Math.max(0, Math.trunc(prijs));
  else if (betaal === "Joker") terug.jokers = 1;
  return terug;
}

export interface HintsSamenvatting {
  verkopen: number;
  omzetGeld: number;
  omzetPunten: number;
  jokers: number;
}

export function hintsSamenvatting(state: HintsState): HintsSamenvatting {
  const samenvatting: HintsSamenvatting = {
    verkopen: 0,
    omzetGeld: 0,
    omzetPunten: 0,
    jokers: 0,
  };
  for (const aankoop of state.gekocht) {
    if (aankoop.terugbetaald) continue;
    samenvatting.verkopen += 1;
    if (aankoop.betaal === "Geld") samenvatting.omzetGeld += aankoop.prijs;
    if (aankoop.betaal === "Punten") samenvatting.omzetPunten += aankoop.prijs;
    if (aankoop.betaal === "Joker") samenvatting.jokers += 1;
  }
  return samenvatting;
}

export function leesHintsState(
  basis: HintsState,
  waarde: unknown,
): HintsState {
  if (!isRecord(waarde)) return kopie(basis);
  const state = kopie(basis);
  state.gekocht = Array.isArray(waarde.gekocht)
    ? waarde.gekocht
        .filter(
          (item): item is Record<string, unknown> =>
            Boolean(item) && typeof item === "object",
        )
        .filter(
          (item) =>
            typeof item.id === "string" &&
            typeof item.hintId === "string" &&
            typeof item.speler === "string" &&
            isGetal(item.tijd),
        )
        .map((item) => ({
          id: item.id as string,
          hintId: item.hintId as string,
          speler: item.speler as string,
          betaal:
            item.betaal === "Punten" ||
            item.betaal === "Geld" ||
            item.betaal === "Joker"
              ? item.betaal
              : "Gratis",
          prijs: isGetal(item.prijs) ? Math.max(0, item.prijs) : 0,
          tijd: item.tijd as number,
          terugbetaald: item.terugbetaald === true,
          actor: typeof item.actor === "string" ? item.actor : "Speler",
        }))
    : [];
  state.log = Array.isArray(waarde.log)
    ? waarde.log
        .filter(
          (regel): regel is Record<string, unknown> =>
            Boolean(regel) && typeof regel === "object",
        )
        .filter(
          (regel) => typeof regel.tekst === "string" && isGetal(regel.tijd),
        )
        .map((regel) => ({
          tekst: regel.tekst as string,
          tijd: regel.tijd as number,
        }))
    : [];
  state.revisie = basis.revisie + 1;
  return state;
}
