import {
  ALGEMEEN_KANAAL,
  berichtTekst,
  metRevisie,
  tijdTekst,
  vindKanaal,
} from "./kern-hulp";
import type {
  HoofdkwartierOpname,
  HoofdkwartierState,
  HoofdkwartierUitslag,
} from "./types";

export function startHoofdkwartierOpname(
  state: HoofdkwartierState,
  invoer: { kanaalId: string | null; door: string },
  nu = Date.now(),
): {
  state: HoofdkwartierState;
  uitslag: HoofdkwartierUitslag;
  opnameId?: string;
} {
  if (invoer.kanaalId === null) {
    if (!state.instellingen.opnemen) return { state, uitslag: "uit" };
  } else {
    const kanaal = vindKanaal(state, invoer.kanaalId);
    if (!kanaal) return { state, uitslag: "onbekend" };
    if (!kanaal.opnemen) return { state, uitslag: "uit" };
  }
  if (
    state.instellingen.maxOpnames > 0 &&
    state.opnames.length >= state.instellingen.maxOpnames
  ) {
    return { state, uitslag: "maximum" };
  }
  // Het hulpmiddel zit in het id, zodat twee controlekamers elkaars opname
  // nooit in de opslag overschrijven.
  const opnameId = `hq-opname-${state.toolId}-${nu.toString(36)}-${state.revisie + 1}`;
  const opname: HoofdkwartierOpname = {
    id: opnameId,
    kanaalId: invoer.kanaalId,
    door: invoer.door,
    gestartOp: nu,
    gestoptOp: null,
    duurMs: 0,
    bytes: 0,
    bestandsnaam: "",
    formaat: "webm",
  };
  return {
    state: metRevisie(state, { opnames: [...state.opnames, opname] }),
    uitslag: "ok",
    opnameId,
  };
}

export function stopHoofdkwartierOpname(
  state: HoofdkwartierState,
  opnameId: string,
  invoer: { bytes: number; bestandsnaam: string; formaat?: string },
  nu = Date.now(),
): {
  state: HoofdkwartierState;
  uitslag: HoofdkwartierUitslag;
  opname?: HoofdkwartierOpname;
} {
  const opname = state.opnames.find((item) => item.id === opnameId);
  if (!opname || opname.gestoptOp !== null) {
    return { state, uitslag: "onbekend" };
  }
  const gestopt: HoofdkwartierOpname = {
    ...opname,
    gestoptOp: nu,
    duurMs: Math.max(0, nu - opname.gestartOp),
    bytes: Math.max(0, Math.floor(invoer.bytes)),
    bestandsnaam: invoer.bestandsnaam,
    formaat: invoer.formaat ?? "webm",
  };
  return {
    state: metRevisie(state, {
      opnames: state.opnames.map((item) =>
        item.id === opnameId ? gestopt : item,
      ),
    }),
    uitslag: "ok",
    opname: gestopt,
  };
}

export function verwijderHoofdkwartierOpname(
  state: HoofdkwartierState,
  opnameId: string,
  _nu = Date.now(),
): HoofdkwartierState {
  if (!state.opnames.some((item) => item.id === opnameId)) return state;
  return metRevisie(state, {
    opnames: state.opnames.filter((item) => item.id !== opnameId),
  });
}

/**
 * Een opname die langer duurt dan `MaxDuur` moet stoppen. De hostinterface
 * controleert dit elke seconde, zodat er nooit stilletjes een eindeloos
 * bestand ontstaat.
 */
export function isHoofdkwartierOpnameVerlopen(
  state: HoofdkwartierState,
  opname: HoofdkwartierOpname,
  nu = Date.now(),
): boolean {
  if (opname.gestoptOp !== null) return false;
  if (state.instellingen.maxDuur <= 0) return false;
  return nu - opname.gestartOp >= state.instellingen.maxDuur;
}

export function hoofdkwartierTranscript(state: HoofdkwartierState): string {
  const regels = [
    `Hoofdkwartier: ${state.naam}`,
    `Status: ${state.status}`,
    "Kanalen:",
  ];
  for (const id of state.volgorde) {
    const kanaal = state.kanalen[id];
    if (!kanaal) continue;
    const status = kanaal.status ? ` · ${kanaal.status}` : "";
    regels.push(`- ${kanaal.naam}${status}`);
    if (kanaal.notitie) regels.push(`  ${kanaal.notitie}`);
  }

  const mededelingen = state.berichten.filter(
    (bericht) => bericht.kanaalId === ALGEMEEN_KANAAL,
  );
  if (mededelingen.length > 0) {
    regels.push("", "Mededelingen:");
    for (const bericht of mededelingen) regels.push(berichtTekst(bericht));
  }

  for (const id of state.volgorde) {
    const kanaal = state.kanalen[id];
    if (!kanaal) continue;
    const berichten = state.berichten.filter(
      (bericht) => bericht.kanaalId === id,
    );
    if (berichten.length === 0) continue;
    regels.push("", `${kanaal.naam}:`);
    for (const bericht of berichten) regels.push(berichtTekst(bericht));
  }

  if (state.opnames.length > 0) {
    regels.push("", "Opnames:");
    for (const opname of state.opnames) {
      const kanaal = opname.kanaalId
        ? (state.kanalen[opname.kanaalId]?.naam ?? opname.kanaalId)
        : "het hele raster";
      const duur = (opname.duurMs / 1000).toFixed(1);
      regels.push(
        `${tijdTekst(opname.gestartOp)} · ${kanaal} · ${opname.bestandsnaam || "nog bezig"} (${duur}s)`,
      );
    }
  }

  return `${regels.join("\n").trimEnd()}\n`;
}
