import { resultaat, voegLogToe } from "./kern-basis";
import type {
  DraaiboekItem,
  DraaiboekStand,
  SpelleiderState,
  SpelleiderUitkomst,
} from "./types";

function standVan(
  state: SpelleiderState,
  id: string,
): DraaiboekStand | undefined {
  return state.draaiboek[id];
}

export function startOpdracht(
  state: SpelleiderState,
  id: string,
  nu = Date.now(),
): SpelleiderUitkomst {
  const doelStand = standVan(state, id);
  if (!doelStand) return resultaat(state, "onbekend");
  if (state.actief === id) return resultaat(state, "alBezig");

  let volgende: SpelleiderState = {
    ...state,
    avondGestartOp: state.avondGestartOp ?? nu,
    draaiboek: { ...state.draaiboek },
  };
  const vorigeId = state.actief;
  const vorige = vorigeId ? state.draaiboek[vorigeId] : undefined;
  if (vorigeId && vorige && vorige.status === "bezig") {
    volgende.draaiboek[vorigeId] = {
      ...vorige,
      status: "klaar",
      gestoptOp: nu,
    };
    volgende = voegLogToe(
      volgende,
      "opdracht",
      `Opdracht "${vorige.naam}" afgesloten.`,
      nu,
    );
  }

  volgende = {
    ...volgende,
    actief: id,
    draaiboek: {
      ...volgende.draaiboek,
      [id]: {
        ...doelStand,
        status: "bezig",
        gestartOp: nu,
        gestoptOp: null,
        reden: doelStand.status === "overgeslagen" ? "" : doelStand.reden,
      },
    },
  };
  return resultaat(
    voegLogToe(volgende, "opdracht", `Opdracht "${doelStand.naam}" gestart.`, nu),
    "ok",
  );
}

export function stopOpdracht(
  state: SpelleiderState,
  id: string,
  nu = Date.now(),
): SpelleiderUitkomst {
  const stand = standVan(state, id);
  if (!stand) return resultaat(state, "onbekend");
  if (stand.status !== "bezig" && state.actief !== id) {
    return resultaat(state, "onbekend");
  }
  const volgende: SpelleiderState = {
    ...state,
    actief: state.actief === id ? null : state.actief,
    draaiboek: {
      ...state.draaiboek,
      [id]: { ...stand, status: "klaar", gestoptOp: nu },
    },
  };
  return resultaat(
    voegLogToe(volgende, "opdracht", `Opdracht "${stand.naam}" gestopt.`, nu),
    "ok",
  );
}

/** De volgende opdracht in het draaiboek die nog moet gebeuren. */
export function volgendeOpdracht(
  state: SpelleiderState,
  nu = Date.now(),
): SpelleiderUitkomst {
  const volgorde = Object.keys(state.draaiboek);
  const huidig = state.actief;
  const index = huidig ? volgorde.indexOf(huidig) : -1;
  let volgende: SpelleiderState = state;
  if (huidig && state.draaiboek[huidig]?.status === "bezig") {
    const stand = state.draaiboek[huidig]!;
    volgende = {
      ...state,
      draaiboek: {
        ...state.draaiboek,
        [huidig]: { ...stand, status: "klaar", gestoptOp: nu },
      },
      actief: null,
    };
    volgende = voegLogToe(
      volgende,
      "opdracht",
      `Opdracht "${stand.naam}" afgesloten.`,
      nu,
    );
  }
  const kandidaat = volgorde
    .slice(index + 1)
    .find((id) => volgende.draaiboek[id]!.status === "teDoen");
  if (!kandidaat) {
    return {
      ...resultaat(
        voegLogToe(
          { ...volgende, actief: null },
          "opdracht",
          "Het draaiboek is klaar.",
          nu,
        ),
        "ok",
      ),
      volgende: null,
    };
  }
  const gestart = startOpdracht(volgende, kandidaat, nu);
  return { ...gestart, volgende: kandidaat };
}

export function slaOpdrachtOver(
  state: SpelleiderState,
  id: string,
  reden: string,
  nu = Date.now(),
): SpelleiderUitkomst {
  const stand = standVan(state, id);
  if (!stand) return resultaat(state, "onbekend");
  if (!reden.trim()) {
    return resultaat(state, "leeg", "Vul een reden in om over te slaan.");
  }
  const volgende: SpelleiderState = {
    ...state,
    actief: state.actief === id ? null : state.actief,
    draaiboek: {
      ...state.draaiboek,
      [id]: {
        ...stand,
        status: "overgeslagen",
        gestoptOp: nu,
        reden: reden.trim(),
      },
    },
  };
  return resultaat(
    voegLogToe(
      volgende,
      "opdracht",
      `Opdracht "${stand.naam}" overgeslagen: ${reden.trim()}.`,
      nu,
    ),
    "ok",
  );
}

export function zetNotitie(
  state: SpelleiderState,
  id: string,
  tekst: string,
): SpelleiderState {
  const stand = standVan(state, id);
  if (!stand || stand.notitie === tekst) return state;
  return voegLogToe(
    {
      ...state,
      draaiboek: { ...state.draaiboek, [id]: { ...stand, notitie: tekst } },
    },
    "opdracht",
    `Notitie bij "${stand.naam}" bewaard.`,
  );
}

export interface OpdrachtTijd {
  verstrekenMs: number;
  geplandMs: number | null;
  overschreden: boolean;
}

export function opdrachtTijd(
  item: DraaiboekItem,
  stand: DraaiboekStand,
  nu = Date.now(),
): OpdrachtTijd {
  const eind = stand.gestoptOp ?? nu;
  const verstrekenMs =
    stand.gestartOp === null ? 0 : Math.max(0, eind - stand.gestartOp);
  return {
    verstrekenMs,
    geplandMs: item.duurMs,
    overschreden:
      stand.status === "bezig" &&
      item.duurMs !== null &&
      verstrekenMs > item.duurMs,
  };
}
