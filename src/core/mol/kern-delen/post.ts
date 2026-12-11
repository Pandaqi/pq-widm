import { normaliseer } from "../../widm/normaliseer";
import type {
  MolDefinitie,
  MolGeheimStand,
  MolGeheimStatus,
  MolHintStand,
  MolProjectie,
  MolProjectieHint,
  MolState,
  MolTellerSoort,
  MolUitkomst,
} from "../types";
import {
  MAX_MOLPOST_ANTWOORD,
  MAX_MOLPOST_TEKENS,
  canoniekeSpeler,
  isIedereen,
  metRevisie,
  schoneTekst,
} from "./basis";
import { molTeller, pasMolTellerToe } from "./projectie";
export function zetMolpostOpdracht(state: MolState, opdracht: string): MolState {
  const schoon = opdracht.trim() || "algemeen";
  if (schoon === state.opdracht) return state;
  return metRevisie(state, { opdracht: schoon });
}

/** Een speler stelt een vraag aan de molpost. De afzender blijft op de host. */
export function stelMolpostVraag(
  definitie: MolDefinitie,
  state: MolState,
  speler: string,
  tekst: string,
  nu = Date.now(),
  opdracht?: string,
): MolUitkomst {
  if (!definitie.molpost) {
    return { state, uitslag: "uit", bericht: "De molpost staat uit." };
  }
  const canoniek = canoniekeSpeler(state, speler);
  if (!canoniek) return { state, uitslag: "onbekend" };
  const schoon = schoneTekst(tekst);
  if (!schoon) return { state, uitslag: "leeg" };
  if ([...schoon].length > MAX_MOLPOST_TEKENS) {
    return { state, uitslag: "teLang" };
  }
  const doel = (opdracht ?? state.opdracht).trim() || "algemeen";
  const aantal = state.vragen.filter(
    (vraag) =>
      normaliseer(vraag.van) === normaliseer(canoniek) &&
      vraag.opdracht === doel,
  ).length;
  if (definitie.molpostLimiet > 0 && aantal >= definitie.molpostLimiet) {
    return {
      state,
      uitslag: "maximum",
      bericht: `Je hebt voor deze opdracht al ${definitie.molpostLimiet} vragen gesteld.`,
    };
  }
  return {
    state: metRevisie(state, {
      vragen: [
        ...state.vragen,
        {
          id: `vraag-${nu.toString(36)}-${state.revisie + 1}`,
          van: canoniek,
          opdracht: doel,
          tekst: schoon,
          tijd: nu,
          antwoord: null,
        },
      ],
    }),
    uitslag: "ok",
  };
}

export function beantwoordMolpostVraag(
  state: MolState,
  vraagId: string,
  tekst: string,
  nu = Date.now(),
  door: "mol" | "spelleider" = "spelleider",
): MolUitkomst {
  const index = state.vragen.findIndex((vraag) => vraag.id === vraagId);
  if (index < 0) return { state, uitslag: "onbekend" };
  const vraag = state.vragen[index]!;
  if (vraag.antwoord) {
    return { state, uitslag: "alBeantwoord" };
  }
  const schoon = schoneTekst(tekst);
  if (!schoon) return { state, uitslag: "leeg" };
  if ([...schoon].length > MAX_MOLPOST_ANTWOORD) {
    return { state, uitslag: "teLang" };
  }
  const vragen = [...state.vragen];
  vragen[index] = {
    ...vraag,
    antwoord: { tekst: schoon, tijd: nu, door },
  };
  return { state: metRevisie(state, { vragen }), uitslag: "ok" };
}

export function verwijderMolpostVraag(
  state: MolState,
  vraagId: string,
): MolState {
  if (!state.vragen.some((vraag) => vraag.id === vraagId)) return state;
  return metRevisie(state, {
    vragen: state.vragen.filter((vraag) => vraag.id !== vraagId),
  });
}

function hintVanState(
  state: MolState,
  hintId: string,
): { stand: MolHintStand; index: number } | null {
  const stand = state.hintStanden[hintId];
  if (!stand) return null;
  return { stand, index: 0 };
}

/** Een gratis automatische hint komt vrij zodra zijn tijd verstreken is. */
export function automatischeHints(
  definitie: MolDefinitie,
  state: MolState,
  nu = Date.now(),
): MolState {
  if (!definitie.hints) return state;
  let gewijzigd = false;
  const hintStanden = { ...state.hintStanden };
  for (const hint of definitie.hintLijst) {
    if (hint.onthul !== "automatisch" || hint.naMs === null) continue;
    if (hint.kosten > 0) continue;
    const stand = hintStanden[hint.id];
    if (!stand || stand.vrijgegevenOp !== null || stand.overgeslagen) continue;
    if (nu < state.gestartOp + hint.naMs) continue;
    hintStanden[hint.id] = {
      ...stand,
      vrijgegevenOp: state.gestartOp + hint.naMs,
    };
    gewijzigd = true;
  }
  return gewijzigd ? metRevisie(state, { hintStanden }) : state;
}

export function jokerBeschikbaar(
  state: MolState,
  speler: string,
  kosten: number,
): boolean {
  return molTeller(state, speler).jokers >= Math.max(0, kosten);
}

export interface MolHintBetaling {
  nodig: number;
  betaler: string | null;
  heeft: number;
  kan: boolean;
}

/**
 * Geeft de betaler en het tekort van een betaalde hint terug. De panelen
 * maken daar met de taalcatalogus een zin van. De hint zelf blijft geheim.
 */
export function hintBetaling(
  definitie: MolDefinitie,
  state: MolState,
  hintId: string,
  betaler?: string,
): MolHintBetaling {
  const hint = definitie.hintLijst.find((item) => item.id === hintId);
  if (!hint || hint.kosten <= 0) {
    return { nodig: 0, betaler: null, heeft: 0, kan: true };
  }
  const ontvangers = isIedereen(hint.voor)
    ? [...state.spelers]
    : [canoniekeSpeler(state, hint.voor)].filter(
        (naam): naam is string => Boolean(naam),
      );
  const gekozen =
    ontvangers.length === 1
      ? ontvangers[0]
      : betaler
        ? ontvangers.find(
            (naam) => normaliseer(naam) === normaliseer(betaler),
          )
        : undefined;
  if (!gekozen) {
    return {
      nodig: hint.kosten,
      betaler: null,
      heeft: 0,
      kan: false,
    };
  }
  const heeft = molTeller(state, gekozen).jokers;
  return {
    nodig: hint.kosten,
    betaler: gekozen,
    heeft,
    kan: heeft >= hint.kosten,
  };
}

/**
 * Geeft een hint vrij. Een hint met kosten wordt alleen vrijgegeven als er
 * iemand betaalt. Bij één ontvanger is dat die speler, anders kiest de host.
 */
export function vrijGeefHint(
  definitie: MolDefinitie,
  state: MolState,
  hintId: string,
  nu = Date.now(),
  betaler?: string,
): MolUitkomst {
  if (!definitie.hints) {
    return { state, uitslag: "uit", bericht: "De hints staan uit." };
  }
  const hint = definitie.hintLijst.find((item) => item.id === hintId);
  const gevonden = hintVanState(state, hintId);
  if (!hint || !gevonden) return { state, uitslag: "onbekend" };
  if (gevonden.stand.vrijgegevenOp !== null) {
    return { state, uitslag: "alVrij" };
  }
  if (gevonden.stand.overgeslagen) {
    return { state, uitslag: "overgeslagen" };
  }

  const ontvangers = isIedereen(hint.voor)
    ? [...state.spelers]
    : [canoniekeSpeler(state, hint.voor)].filter(
        (naam): naam is string => Boolean(naam),
      );
  if (ontvangers.length === 0) {
    return {
      state,
      uitslag: "onbekend",
      bericht: `De speler "${hint.voor}" staat niet in deze sessie.`,
    };
  }

  let volgende = state;
  let betaaldDoor: string | null = null;
  if (hint.kosten > 0) {
    const gekozen = betaler
      ? ontvangers.find(
          (naam) => normaliseer(naam) === normaliseer(betaler),
        )
      : ontvangers.length === 1
        ? ontvangers[0]
        : undefined;
    if (!gekozen) {
      return { state, uitslag: "kosten" };
    }
    if (!jokerBeschikbaar(state, gekozen, hint.kosten)) {
      return { state, uitslag: "kosten" };
    }
    volgende = pasMolTellerToe(
      state,
      gekozen,
      "joker",
      -hint.kosten,
      `Hint "${hint.tekst.slice(0, 60)}"`,
      nu,
    );
    betaaldDoor = gekozen;
  }

  const hintStanden = { ...volgende.hintStanden };
  hintStanden[hintId] = {
    ...hintStanden[hintId]!,
    vrijgegevenOp: nu,
    betaler: betaaldDoor,
  };
  return {
    state: metRevisie(volgende, { hintStanden }),
    uitslag: "ok",
  };
}

export function zetHintOvergeslagen(
  state: MolState,
  hintId: string,
  nu = Date.now(),
): MolState {
  const stand = state.hintStanden[hintId];
  if (!stand || stand.vrijgegevenOp !== null || stand.overgeslagen) {
    return state;
  }
  return metRevisie(state, {
    hintStanden: {
      ...state.hintStanden,
      [hintId]: { ...stand, overgeslagen: true, overgeslagenOp: nu },
    },
  });
}

export function onthulGeheim(
  state: MolState,
  geheimId: string,
  nu = Date.now(),
): MolState {
  const stand = state.geheimStanden[geheimId];
  if (!stand || stand.onthuldOp !== null) return state;
  return metRevisie(state, {
    geheimStanden: {
      ...state.geheimStanden,
      [geheimId]: { ...stand, onthuldOp: nu },
    },
  });
}

export function meldGeheim(
  state: MolState,
  speler: string,
  geheimId: string,
  nu = Date.now(),
): MolUitkomst {
  const canoniek = canoniekeSpeler(state, speler);
  if (!canoniek) return { state, uitslag: "onbekend" };
  const stand = state.geheimStanden[geheimId];
  if (!stand) return { state, uitslag: "onbekend" };
  if (normaliseer(stand.voor) !== normaliseer(canoniek)) {
    return { state, uitslag: "nietJouw" };
  }
  if (stand.onthuldOp === null) return { state, uitslag: "onbekend" };
  if (stand.gemeld || stand.status !== "open") {
    return { state, uitslag: "ok" };
  }
  return {
    state: metRevisie(state, {
      geheimStanden: {
        ...state.geheimStanden,
        [geheimId]: { ...stand, gemeld: true, gemeldOp: nu },
      },
    }),
    uitslag: "ok",
  };
}

export function zetGeheimStatus(
  state: MolState,
  geheimId: string,
  status: MolGeheimStatus,
  _nu = Date.now(),
): MolState {
  const stand = state.geheimStanden[geheimId];
  if (!stand || stand.status === status) return state;
  if (status !== "open" && status !== "geslaagd" && status !== "mislukt") {
    return state;
  }
  return metRevisie(state, {
    geheimStanden: {
      ...state.geheimStanden,
      [geheimId]: { ...stand, status },
    },
  });
}

