/**
 * De ceremoniemotor. Elke knop van de presentator is een pure functie van de
 * stand en de klok. Daardoor kan een test de hele avond naspelen, hervat een
 * herlaad op dezelfde stap en is een verkeerde klik terug te draaien.
 *
 * De volgorde is altijd: intro → opstelling → per kandidaat → afvaller →
 * (jury) → (mol onthullen) → terugblik.
 */
import type {
  ExecutieDefinitie,
  ExecutieKleur,
  ExecutiePlan,
  ExecutieStap,
  ExecutieState,
  ExecutieUndo,
} from "./types";

function maakUndo(state: ExecutieState): ExecutieUndo {
  return {
    stap: state.stap,
    index: state.index,
    kleuren: { ...state.kleuren },
    onthuld: state.onthuld,
    afvallers: [...state.afvallers],
    terugkomers: [...state.terugkomers],
    molOnthuld: state.molOnthuld,
    onthuldSinds: state.onthuldSinds,
  };
}

/**
 * Elke wijziging krijgt een nieuw revisienummer. Een undo-punt wordt bewaard
 * zolang de ceremonie niet naar de volgende kandidaat gaat.
 */
function nieuw(
  state: ExecutieState,
  wijziging: Partial<ExecutieState>,
  bewaarUndo = true,
): ExecutieState {
  return {
    ...state,
    ...wijziging,
    undo: bewaarUndo ? maakUndo(state) : null,
    revisie: state.revisie + 1,
  };
}

export function maakExecutieState(
  plan: ExecutiePlan,
  nu: number,
): ExecutieState {
  return {
    versie: 1,
    stap: "intro",
    volgorde: [...plan.volgorde],
    afvallers: [...plan.afvallers],
    kandidaten: [...plan.kandidaten],
    gedeeld: plan.gedeeld,
    ...(plan.mol ? { mol: plan.mol } : {}),
    index: -1,
    kleuren: {},
    onthuld: false,
    molOnthuld: false,
    pauze: false,
    zwart: false,
    sinds: nu,
    onthuldSinds: null,
    juryStemmen: {},
    terugkomers: [],
    undo: null,
    revisie: 0,
  };
}

/** Start de ceremonie bij de intro. De presentator drukt daarna op Begin. */
export function beginExecutie(
  _definitie: ExecutieDefinitie,
  plan: ExecutiePlan,
  nu: number,
): ExecutieState {
  return maakExecutieState(plan, nu);
}

function huidigeNaam(state: ExecutieState): string | null {
  if (state.index < 0 || state.index >= state.volgorde.length) return null;
  return state.volgorde[state.index] ?? null;
}

export function onthulKandidaat(
  _definitie: ExecutieDefinitie,
  state: ExecutieState,
  nu: number,
): ExecutieState {
  if (state.stap !== "kandidaat" || state.onthuld) return state;
  const naam = huidigeNaam(state);
  if (!naam) return state;
  const kleur: ExecutieKleur = state.afvallers.includes(naam)
    ? "rood"
    : "groen";
  return nieuw(state, {
    onthuld: true,
    onthuldSinds: nu,
    kleuren: { ...state.kleuren, [naam]: kleur },
  });
}

function volgendeKandidaat(
  definitie: ExecutieDefinitie,
  state: ExecutieState,
  nu: number,
): ExecutieState {
  const volgende = state.index + 1;
  if (volgende < state.volgorde.length) {
    // Vanaf hier is de vorige onthulling definitief.
    return nieuw(
      state,
      {
        index: volgende,
        onthuld: false,
        onthuldSinds: null,
        sinds: nu,
      },
      false,
    );
  }
  if (state.afvallers.length > 0) {
    return nieuw(state, { stap: "afvaller", sinds: nu }, false);
  }
  return nieuw(state, { stap: "terugblik", sinds: nu }, false);
}

/** De grote knop van de presentator: Begin, daarna steeds Volgende. */
export function volgendeStap(
  definitie: ExecutieDefinitie,
  state: ExecutieState,
  nu: number,
): ExecutieState {
  switch (state.stap) {
    case "intro":
      return nieuw(state, { stap: "opstelling", sinds: nu });
    case "opstelling":
      return nieuw(state, {
        stap: "kandidaat",
        index: 0,
        onthuld: false,
        onthuldSinds: null,
        sinds: nu,
      });
    case "kandidaat":
      if (!state.onthuld) return onthulKandidaat(definitie, state, nu);
      return volgendeKandidaat(definitie, state, nu);
    case "afvaller":
      if (definitie.jury !== "nee" && state.afvallers.length > 0) {
        return nieuw(state, { stap: "jury", sinds: nu });
      }
      return nieuw(state, { stap: "terugblik", sinds: nu });
    case "jury":
      return nieuw(state, { stap: "terugblik", sinds: nu });
    case "mol":
      return nieuw(state, { stap: "terugblik", sinds: nu });
    default:
      return state;
  }
}

/** Overslaan onthult niets. De kandidaat komt niet in de uitslag voor. */
export function slaOver(
  _definitie: ExecutieDefinitie,
  state: ExecutieState,
  nu: number,
): ExecutieState {
  if (state.stap !== "kandidaat" || state.onthuld) return state;
  const naam = huidigeNaam(state);
  if (!naam) return state;
  const volgende = state.index + 1;
  return nieuw(state, {
    kleuren: { ...state.kleuren, [naam]: "passeer" },
    index: Math.min(volgende, state.volgorde.length - 1),
    onthuld: false,
    onthuldSinds: null,
    sinds: nu,
    ...(volgende >= state.volgorde.length
      ? { stap: "terugblik" as ExecutieStap }
      : {}),
  });
}

/** Draait de laatste stap terug, zolang de volgende kandidaat niet start. */
export function ongedaan(
  _definitie: ExecutieDefinitie,
  state: ExecutieState,
  _nu: number,
): ExecutieState {
  const undo = state.undo;
  if (!undo) return state;
  return {
    ...state,
    stap: undo.stap,
    index: undo.index,
    kleuren: { ...undo.kleuren },
    onthuld: undo.onthuld,
    afvallers: [...undo.afvallers],
    terugkomers: [...undo.terugkomers],
    molOnthuld: undo.molOnthuld,
    onthuldSinds: undo.onthuldSinds,
    undo: null,
    revisie: state.revisie + 1,
  };
}

export function schakelPauze(
  _definitie: ExecutieDefinitie,
  state: ExecutieState,
  _nu: number,
): ExecutieState {
  return { ...state, pauze: !state.pauze, revisie: state.revisie + 1 };
}

export function schakelZwart(
  _definitie: ExecutieDefinitie,
  state: ExecutieState,
  _nu: number,
): ExecutieState {
  return { ...state, zwart: !state.zwart, revisie: state.revisie + 1 };
}

export function stopExecutie(
  _definitie: ExecutieDefinitie,
  state: ExecutieState,
  nu: number,
): ExecutieState {
  if (state.stap === "gestopt") return state;
  return nieuw(state, { stap: "gestopt", sinds: nu, pauze: false });
}

/**
 * De mol komt pas in beeld na een bewuste klik, en nooit als de avond nog
 * doorgaat. `OnthulMol => Nooit` geeft geen knop.
 */
export function onthulMol(
  definitie: ExecutieDefinitie,
  state: ExecutieState,
  nu: number,
): ExecutieState {
  if (definitie.onthulMol === "nooit") return state;
  if (!state.mol || state.molOnthuld) return state;
  if (
    state.stap !== "afvaller" &&
    state.stap !== "jury" &&
    state.stap !== "terugblik"
  ) {
    return state;
  }
  return nieuw(state, { stap: "mol", molOnthuld: true, sinds: nu });
}

/** Een jury stemt op het spelleiderapparaat. Nooit op de projector. */
export function stemJury(
  definitie: ExecutieDefinitie,
  state: ExecutieState,
  van: string,
  op: string,
): ExecutieState {
  if (definitie.jury === "nee") return state;
  const kiezer = van.trim();
  const doel = op.trim();
  if (!kiezer || !doel || kiezer === doel) return state;
  return nieuw(state, {
    juryStemmen: { ...state.juryStemmen, [kiezer]: doel },
  });
}

/** Alleen bij `Comeback => Ja` en alleen na een expliciete keuze. */
export function laatTerugkomen(
  definitie: ExecutieDefinitie,
  state: ExecutieState,
  naam: string,
  _nu: number,
): ExecutieState {
  if (!definitie.comeback) return state;
  if (!state.afvallers.includes(naam)) return state;
  return nieuw(state, {
    afvallers: state.afvallers.filter((item) => item !== naam),
    terugkomers: [...state.terugkomers, naam],
    kleuren: { ...state.kleuren, [naam]: "groen" },
  });
}

/**
 * Eén tik van de klok bij `Timing => Automatisch`. De presentator houdt altijd
 * de regie: pauze stopt de klok en de afvaller- en molstap wachten op een klik.
 */
export function tikExecutie(
  definitie: ExecutieDefinitie,
  state: ExecutieState,
  nu: number,
): ExecutieState {
  if (definitie.timing !== "automatisch") return state;
  if (state.pauze || state.zwart) return state;

  if (state.stap === "intro" || state.stap === "opstelling") {
    if (nu - state.sinds < definitie.tijdPerSpeler) return state;
    return volgendeStap(definitie, state, nu);
  }

  if (state.stap === "kandidaat") {
    const basis = state.onthuld
      ? (state.onthuldSinds ?? state.sinds)
      : state.sinds;
    const wachttijd = state.onthuld
      ? definitie.tijdOnthulling
      : definitie.tijdPerSpeler;
    if (nu - basis < wachttijd) return state;
    return volgendeStap(definitie, state, nu);
  }

  return state;
}
