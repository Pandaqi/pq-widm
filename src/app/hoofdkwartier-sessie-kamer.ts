import {
  maakHoofdkwartierState,
  openHoofdkwartier,
  sluitHoofdkwartier,
  wisHoofdkwartier,
} from "../core/hoofdkwartier";
import type { WidmSessieBestand } from "../core/formaten/sessie";
import type { HoofdkwartierSessie } from "../core/hoofdkwartier";
import {
  HOOFDKWARTIER_ARCHIEF_SLEUTEL,
  actieveMap,
  hoofdkwartierArchiefVanSessie,
} from "./hoofdkwartier-sessie-lezen";
import {
  definitieVoor,
  logRegel,
  metSessie,
  pasToe,
} from "./hoofdkwartier-sessie-hulp";

export function startHoofdkwartierSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  nu = Date.now(),
): WidmSessieBestand {
  const definitie = definitieVoor(sessie, toolId);
  if (!definitie) return sessie;
  const map = actieveMap(sessie);
  if (map[toolId]) return sessie;
  const volgende: HoofdkwartierSessie = {
    versie: 1,
    toolId,
    state: maakHoofdkwartierState(definitie, nu),
  };
  return logRegel(
    metSessie(sessie, { ...map, [toolId]: volgende }),
    `Hoofdkwartier "${definitie.naam}" gestart.`,
  );
}

export function stopHoofdkwartierSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  _nu = Date.now(),
): WidmSessieBestand {
  const map = actieveMap(sessie);
  const huidig = map[toolId];
  if (!huidig) return sessie;
  const { [toolId]: _kamer, ...rest } = map;
  const naam = definitieVoor(sessie, toolId)?.naam ?? huidig.state.naam;
  const archief = [...hoofdkwartierArchiefVanSessie(sessie), huidig];
  const zonder = metSessie(sessie, rest);
  return logRegel(
    {
      ...zonder,
      extra: {
        ...zonder.extra,
        [HOOFDKWARTIER_ARCHIEF_SLEUTEL]: archief,
      },
      bijgewerkt: new Date().toISOString(),
    },
    `Hoofdkwartier "${naam}" gestopt en bewaard als herinnering.`,
  );
}

export function sluitHoofdkwartierSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  nu = Date.now(),
): WidmSessieBestand {
  const { sessie: volgende, volgende: kamer } = pasToe(
    sessie,
    toolId,
    (item) => ({ ...item, state: sluitHoofdkwartier(item.state, nu) }),
  );
  if (!kamer) return sessie;
  return volgende;
}

export function openHoofdkwartierSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  nu = Date.now(),
): WidmSessieBestand {
  const { sessie: volgende, volgende: kamer } = pasToe(
    sessie,
    toolId,
    (item) => ({ ...item, state: openHoofdkwartier(item.state, nu) }),
  );
  if (!kamer) return sessie;
  return volgende;
}


export function hoofdkwartierWisSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  nu = Date.now(),
): WidmSessieBestand {
  const { sessie: volgende, volgende: kamer } = pasToe(
    sessie,
    toolId,
    (item) => ({ ...item, state: wisHoofdkwartier(item.state, nu) }),
  );
  if (!kamer) return sessie;
  return volgende;
}

export function hoofdkwartierInstellingenSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  wijziging: Partial<import("../core/hoofdkwartier").HoofdkwartierInstellingen>,
): WidmSessieBestand {
  return pasToe(sessie, toolId, (item) => ({
    ...item,
    state: {
      ...item.state,
      instellingen: { ...item.state.instellingen, ...wijziging },
      revisie: item.state.revisie + 1,
    },
  })).sessie;
}

