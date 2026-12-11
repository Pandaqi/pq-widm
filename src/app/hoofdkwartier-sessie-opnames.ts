import {
  startHoofdkwartierOpname,
  stopHoofdkwartierOpname,
  verwijderHoofdkwartierOpname,
  type HoofdkwartierOpname,
  type HoofdkwartierUitslag,
} from "../core/hoofdkwartier";
import type { WidmSessieBestand } from "../core/formaten/sessie";
import {
  HOOFDKWARTIER_ARCHIEF_SLEUTEL,
  actieveMap,
  hoofdkwartierArchiefVanSessie,
} from "./hoofdkwartier-sessie-lezen";
import { logRegel, metSessie, pasToe } from "./hoofdkwartier-sessie-hulp";

export function hoofdkwartierOpnameStartSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  kanaalId: string | null,
  door: string,
  nu = Date.now(),
): {
  sessie: WidmSessieBestand;
  uitslag: HoofdkwartierUitslag;
  opnameId?: string;
} {
  const huidig = actieveMap(sessie)[toolId];
  if (!huidig) return { sessie, uitslag: "onbekend" };
  const uitkomst = startHoofdkwartierOpname(
    huidig.state,
    { kanaalId, door },
    nu,
  );
  if (uitkomst.uitslag !== "ok") {
    return { sessie, uitslag: uitkomst.uitslag };
  }
  return {
    sessie: metSessie(sessie, {
      ...actieveMap(sessie),
      [toolId]: { ...huidig, state: uitkomst.state },
    }),
    uitslag: "ok",
    ...(uitkomst.opnameId ? { opnameId: uitkomst.opnameId } : {}),
  };
}

export function hoofdkwartierOpnameStopSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  opnameId: string,
  bytes: number,
  bestandsnaam: string,
  nu = Date.now(),
  formaat?: string,
): {
  sessie: WidmSessieBestand;
  uitslag: HoofdkwartierUitslag;
  opname?: HoofdkwartierOpname;
} {
  const huidig = actieveMap(sessie)[toolId];
  const archief = hoofdkwartierArchiefVanSessie(sessie);
  const archiefIndex = archief.findIndex(
    (item) =>
      item.toolId === toolId &&
      item.state.opnames.some((opname) => opname.id === opnameId),
  );
  const doel = huidig ?? archief[archiefIndex];
  if (!doel) return { sessie, uitslag: "onbekend" };
  const uitkomst = stopHoofdkwartierOpname(
    doel.state,
    opnameId,
    { bytes, bestandsnaam, ...(formaat ? { formaat } : {}) },
    nu,
  );
  if (uitkomst.uitslag !== "ok") {
    return { sessie, uitslag: uitkomst.uitslag };
  }
  let volgende = huidig
    ? metSessie(sessie, {
        ...actieveMap(sessie),
        [toolId]: { ...huidig, state: uitkomst.state },
      })
    : {
        ...sessie,
        extra: {
          ...sessie.extra,
          [HOOFDKWARTIER_ARCHIEF_SLEUTEL]: archief.map((item, index) =>
            index === archiefIndex ? { ...item, state: uitkomst.state } : item,
          ),
        },
        bijgewerkt: new Date().toISOString(),
      };
  if (uitkomst.opname?.bestandsnaam) {
    volgende = logRegel(
      volgende,
      `Hoofdkwartier: opname ${uitkomst.opname.bestandsnaam} bewaard.`,
    );
  }
  return {
    sessie: volgende,
    uitslag: "ok",
    ...(uitkomst.opname ? { opname: uitkomst.opname } : {}),
  };
}

export function hoofdkwartierOpnameVerwijderenSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  opnameId: string,
  nu = Date.now(),
): WidmSessieBestand {
  return pasToe(sessie, toolId, (item) => ({
    ...item,
    state: verwijderHoofdkwartierOpname(item.state, opnameId, nu),
  })).sessie;
}

/** Alle chatberichten van alle controlekamers, ook de gestopte. */
