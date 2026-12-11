import {
  formatteerBedrag,
  resultaat,
  voegLogToe,
} from "./kern-basis";
import type {
  PotRegel,
  PotRegelSoort,
  PotStap,
  SpelleiderState,
  SpelleiderUitkomst,
} from "./types";

function voegPotRegelToe(
  state: SpelleiderState,
  bedrag: number,
  reden: string,
  soort: PotRegelSoort,
  nu: number,
): SpelleiderUitkomst {
  const schoon = Math.trunc(bedrag);
  if (!Number.isFinite(schoon) || schoon === 0) {
    return resultaat(state, "leeg", "Vul een bedrag in.");
  }
  if (schoon > 0 && !state.overDeTop && state.pot + schoon > state.potDoel) {
    return resultaat(
      state,
      "bovenDoel",
      `De pot komt boven ${formatteerBedrag(state.potDoel)}. Zet "over de top" aan om toch toe te voegen.`,
    );
  }
  const nieuw = Math.max(0, state.pot + schoon);
  const werkelijk = nieuw - state.pot;
  if (werkelijk === 0) {
    return resultaat(state, "leeg", "De pot staat al op nul.");
  }
  const regel: PotRegel = {
    id: `pot-${state.potRegels.length + 1}`,
    tijd: nu,
    bedrag: werkelijk,
    stand: nieuw,
    reden: reden.trim() || "Handmatig",
    soort,
    ongedaan: false,
  };
  const metRegel: SpelleiderState = {
    ...state,
    pot: nieuw,
    potRegels: [...state.potRegels, regel],
  };
  const teken = werkelijk > 0 ? "+" : "-";
  return resultaat(
    voegLogToe(
      metRegel,
      "pot",
      `Pot ${teken}${formatteerBedrag(Math.abs(werkelijk))} naar ${formatteerBedrag(nieuw)} (${regel.reden}).`,
      nu,
    ),
    "ok",
  );
}

export function pasPotToe(
  state: SpelleiderState,
  bedrag: number,
  reden: string,
  nu = Date.now(),
): SpelleiderUitkomst {
  return voegPotRegelToe(state, bedrag, reden, "verdienen", nu);
}

export function corrigeerPot(
  state: SpelleiderState,
  bedrag: number,
  reden: string,
  nu = Date.now(),
): SpelleiderUitkomst {
  if (!reden.trim()) {
    return resultaat(state, "leeg", "Een correctie vraagt om een reden.");
  }
  return voegPotRegelToe(state, bedrag, reden, "corrigeren", nu);
}

export function draaiPotRegelTerug(
  state: SpelleiderState,
  regelId: string,
  nu = Date.now(),
): SpelleiderUitkomst {
  const regel = state.potRegels.find((item) => item.id === regelId);
  if (!regel) return resultaat(state, "onbekend");
  if (regel.ongedaan) return resultaat(state, "alOngedaan");
  if (regel.soort !== "verdienen" && regel.soort !== "corrigeren") {
    return resultaat(state, "onbekend");
  }
  const nieuw = Math.max(0, state.pot - regel.bedrag);
  const werkelijk = nieuw - state.pot;
  const terug: PotRegel = {
    id: `pot-${state.potRegels.length + 1}`,
    tijd: nu,
    bedrag: werkelijk,
    stand: nieuw,
    reden: `Ongedaan: ${regel.reden}`,
    soort: "terug",
    ongedaan: false,
  };
  const metTerug: SpelleiderState = {
    ...state,
    pot: nieuw,
    potRegels: [
      ...state.potRegels.map((item) =>
        item.id === regelId ? { ...item, ongedaan: true } : item,
      ),
      terug,
    ],
  };
  return resultaat(
    voegLogToe(
      metTerug,
      "pot",
      `Pot ${formatteerBedrag(nieuw)} (ongedaan: ${regel.reden}).`,
      nu,
    ),
    "ok",
  );
}

export function zetPotStap(state: SpelleiderState, stap: number): SpelleiderState {
  const schoon: PotStap =
    stap === 50 || stap === 100 || stap === 250 ? stap : 100;
  if (schoon === state.potStap) return state;
  return voegLogToe(
    { ...state, potStap: schoon },
    "pot",
    `De potstap is nu ${formatteerBedrag(schoon)}.`,
  );
}

export function zetPotDoel(state: SpelleiderState, doel: number): SpelleiderState {
  const schoon = Math.max(1, Math.floor(Number.isFinite(doel) ? doel : 1));
  if (schoon === state.potDoel) return state;
  return voegLogToe(
    { ...state, potDoel: schoon },
    "pot",
    `Het potdoel is nu ${formatteerBedrag(schoon)}.`,
  );
}

export function zetOverDeTop(
  state: SpelleiderState,
  aan: boolean,
): SpelleiderState {
  if (state.overDeTop === aan) return state;
  return voegLogToe(
    { ...state, overDeTop: aan },
    "pot",
    aan
      ? "De pot mag nu boven het doel komen."
      : "De pot stopt weer bij het doel.",
  );
}
