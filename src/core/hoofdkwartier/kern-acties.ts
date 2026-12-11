import { normaliseer } from "../widm/normaliseer";
import {
  ALGEMEEN_KANAAL,
  metRevisie,
  schoneTekst,
  vindKanaal,
  zelfdeApparaat,
} from "./kern-hulp";
import type {
  HoofdkwartierApparaat,
  HoofdkwartierApparaatInvoer,
  HoofdkwartierBericht,
  HoofdkwartierState,
  HoofdkwartierUitslag,
} from "./types";

export function meldHoofdkwartierApparaat(
  state: HoofdkwartierState,
  invoer: HoofdkwartierApparaatInvoer,
  nu = Date.now(),
): { state: HoofdkwartierState; uitslag: HoofdkwartierUitslag } {
  if (state.status !== "open") return { state, uitslag: "gesloten" };
  const kanaal = vindKanaal(state, invoer.kanaalId);
  if (!kanaal) return { state, uitslag: "onbekend" };
  if (!kanaal.camera) return { state, uitslag: "uit" };
  if (invoer.bron === "camera" && !state.instellingen.video) {
    return { state, uitslag: "uit" };
  }
  if (kanaal.bron === "camera" && invoer.bron === "scherm") {
    return { state, uitslag: "uit" };
  }
  if (kanaal.bron === "scherm" && invoer.bron === "camera") {
    return { state, uitslag: "uit" };
  }
  if (
    kanaal.spelers.length > 0 &&
    !kanaal.spelers.some(
      (speler) => normaliseer(speler) === normaliseer(invoer.naam),
    )
  ) {
    return { state, uitslag: "onbekend" };
  }
  if (kanaal.apparaten > 0) {
    const bezet = Object.values(state.apparaten).filter(
      (apparaat) =>
        apparaat.kanaalId === kanaal.id &&
        apparaat.apparaatId !== invoer.apparaatId,
    ).length;
    if (bezet >= kanaal.apparaten) return { state, uitslag: "vol" };
  }
  const naam = schoneTekst(invoer.naam) || "Camera";
  const bestaand = state.apparaten[invoer.apparaatId];
  const verhuisd = bestaand !== undefined && bestaand.kanaalId !== kanaal.id;
  const apparaat: HoofdkwartierApparaat = {
    apparaatId: invoer.apparaatId,
    peerId: invoer.peerId,
    naam,
    kanaalId: kanaal.id,
    bron: invoer.bron === "scherm" ? "scherm" : "camera",
    video: invoer.video === true,
    audio: invoer.audio === true,
    status: verhuisd ? "" : (bestaand?.status ?? ""),
    notitie: verhuisd ? "" : (bestaand?.notitie ?? ""),
    sinds: bestaand?.sinds ?? nu,
    laatste: nu,
  };
  const wijziging = {
    apparaten: { ...state.apparaten, [apparaat.apparaatId]: apparaat },
  };
  if (bestaand && zelfdeApparaat(bestaand, invoer, naam)) {
    return { state: { ...state, ...wijziging }, uitslag: "ok" };
  }
  return {
    state: metRevisie(state, wijziging),
    uitslag: "ok",
  };
}

/** De host verplaatst een camera naar een ander kanaal. */
export function verplaatsHoofdkwartierApparaat(
  state: HoofdkwartierState,
  apparaatId: string,
  kanaalId: string,
  nu = Date.now(),
): { state: HoofdkwartierState; uitslag: HoofdkwartierUitslag } {
  const apparaat = state.apparaten[apparaatId];
  const kanaal = vindKanaal(state, kanaalId);
  if (!apparaat || !kanaal) return { state, uitslag: "onbekend" };
  if (kanaal.apparaten > 0) {
    const bezet = Object.values(state.apparaten).filter(
      (item) => item.kanaalId === kanaal.id && item.apparaatId !== apparaatId,
    ).length;
    if (bezet >= kanaal.apparaten) return { state, uitslag: "vol" };
  }
  return {
    state: metRevisie(state, {
      apparaten: {
        ...state.apparaten,
        [apparaatId]: { ...apparaat, kanaalId: kanaal.id, laatste: nu },
      },
    }),
    uitslag: "ok",
  };
}

export function meldHoofdkwartierApparaatWeg(
  state: HoofdkwartierState,
  apparaatId: string,
  _nu = Date.now(),
): HoofdkwartierState {
  if (!state.apparaten[apparaatId]) return state;
  const { [apparaatId]: _apparaat, ...apparaten } = state.apparaten;
  return metRevisie(state, { apparaten });
}

export function meldHoofdkwartierPeerWeg(
  state: HoofdkwartierState,
  peerId: string,
  nu = Date.now(),
): HoofdkwartierState {
  const over = Object.fromEntries(
    Object.entries(state.apparaten).filter(
      ([, apparaat]) => apparaat.peerId !== peerId,
    ),
  );
  if (Object.keys(over).length === Object.keys(state.apparaten).length) {
    return state;
  }
  // Een peer kan na een herlaad terugkomen met een nieuwe id. De kanaalstand
  // blijft staan; alleen de technische koppeling verdwijnt.
  return metRevisie(state, { apparaten: over });
}

export function hoofdkwartierHartslag(
  state: HoofdkwartierState,
  apparaatId: string,
  nu = Date.now(),
): HoofdkwartierState {
  const apparaat = state.apparaten[apparaatId];
  if (!apparaat) return state;
  return {
    ...state,
    apparaten: {
      ...state.apparaten,
      [apparaatId]: { ...apparaat, laatste: nu },
    },
  };
}


export function zetHoofdkwartierApparaatStatus(
  state: HoofdkwartierState,
  apparaatId: string,
  status: string,
  _nu = Date.now(),
): { state: HoofdkwartierState; uitslag: HoofdkwartierUitslag } {
  const apparaat = state.apparaten[apparaatId];
  if (!apparaat) return { state, uitslag: "onbekend" };
  if (apparaat.status === status) return { state, uitslag: "ok" };
  return {
    state: metRevisie(state, {
      apparaten: {
        ...state.apparaten,
        [apparaatId]: { ...apparaat, status },
      },
    }),
    uitslag: "ok",
  };
}

export function stuurHoofdkwartierBericht(
  state: HoofdkwartierState,
  invoer: {
    kanaalId: string;
    van: string | null;
    tekst: string;
    soort?: "speler" | "host" | "systeem";
    maxTekens?: number;
  },
  nu = Date.now(),
): { state: HoofdkwartierState; uitslag: HoofdkwartierUitslag } {
  const algemeen = invoer.kanaalId === ALGEMEEN_KANAAL;
  let soort = invoer.soort ?? (algemeen ? "host" : "speler");
  if (algemeen) {
    if (soort === "speler") return { state, uitslag: "onbekend" };
  } else {
    const kanaal = vindKanaal(state, invoer.kanaalId);
    if (!kanaal) return { state, uitslag: "onbekend" };
    if (state.status !== "open" || !state.instellingen.chat || !kanaal.chat) {
      return { state, uitslag: "gesloten" };
    }
    if (
      soort === "speler" &&
      kanaal.spelers.length > 0 &&
      !kanaal.spelers.some(
        (speler) => normaliseer(speler) === normaliseer(invoer.van ?? ""),
      )
    ) {
      return { state, uitslag: "onbekend" };
    }
  }

  const schoon = schoneTekst(invoer.tekst);
  if (!schoon) return { state, uitslag: "leeg" };
  const maxTekens = invoer.maxTekens ?? state.instellingen.maxTekens;
  if (maxTekens > 0 && [...schoon].length > maxTekens) {
    return { state, uitslag: "teLang" };
  }

  const bericht: HoofdkwartierBericht = {
    id: `hq-${nu.toString(36)}-${state.revisie + 1}`,
    kanaalId: invoer.kanaalId,
    soort,
    van: invoer.van,
    tekst: schoon,
    tijd: nu,
  };
  return {
    state: metRevisie(state, {
      berichten: [...state.berichten, bericht],
    }),
    uitslag: "ok",
  };
}

export function verwijderHoofdkwartierBericht(
  state: HoofdkwartierState,
  berichtId: string,
  afzender: string,
  host = false,
  _nu = Date.now(),
): { state: HoofdkwartierState; uitslag: HoofdkwartierUitslag } {
  const bericht = state.berichten.find((item) => item.id === berichtId);
  if (!bericht) return { state, uitslag: "onbekend" };
  if (!host) {
    if (
      bericht.soort !== "speler" ||
      !bericht.van ||
      normaliseer(bericht.van) !== normaliseer(afzender)
    ) {
      return { state, uitslag: "nietJouw" };
    }
  }
  return {
    state: metRevisie(state, {
      berichten: state.berichten.filter((item) => item.id !== berichtId),
    }),
    uitslag: "ok",
  };
}

export function wisHoofdkwartier(
  state: HoofdkwartierState,
  nu = Date.now(),
): HoofdkwartierState {
  if (state.berichten.length === 0 && state.gewistOp !== null) return state;
  return metRevisie(state, { berichten: [], gewistOp: nu });
}

export function sluitHoofdkwartier(
  state: HoofdkwartierState,
  _nu = Date.now(),
): HoofdkwartierState {
  if (state.status === "gesloten") return state;
  return metRevisie(state, { status: "gesloten" });
}

export function openHoofdkwartier(
  state: HoofdkwartierState,
  _nu = Date.now(),
): HoofdkwartierState {
  if (state.status === "open") return state;
  return metRevisie(state, { status: "open" });
}

