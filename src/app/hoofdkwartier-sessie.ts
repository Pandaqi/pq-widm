/**
 * Het hoofdkwartier hoort bij de sessie. Meerdere controlekamers kunnen
 * tegelijk open zijn, elk met eigen kanalen, camera's, chat en opnames.
 * Stoppen verplaatst een kamer naar het archief, zodat de herinneringen
 * blijven bestaan.
 */
import {
  ALGEMEEN_KANAAL,
  hoofdkwartierDefinitieVanWaarden,
  hoofdkwartierProjectie,
  hoofdkwartierTranscript,
  hoofdkwartierenUitPakket,
  isHoofdkwartierSessie,
  maakHoofdkwartierState,
  meldHoofdkwartierApparaat,
  meldHoofdkwartierApparaatWeg,
  openHoofdkwartier,
  sluitHoofdkwartier,
  startHoofdkwartierOpname,
  stopHoofdkwartierOpname,
  stuurHoofdkwartierBericht,
  verwijderHoofdkwartierBericht,
  verwijderHoofdkwartierKanaal,
  verwijderHoofdkwartierOpname,
  verplaatsHoofdkwartierApparaat,
  voegHoofdkwartierKanaalToe,
  wijzigHoofdkwartierKanaal,
  wisHoofdkwartier,
  zetHoofdkwartierApparaatStatus,
  zetHoofdkwartierKanaalNotitie,
  zetHoofdkwartierKanaalStatus,
  herschikHoofdkwartierKanalen,
  type HoofdkwartierApparaatInvoer,
  type HoofdkwartierDefinitie,
  type HoofdkwartierKanaalStand,
  type HoofdkwartierKanaalToevoer,
  type HoofdkwartierOpname,
  type HoofdkwartierProjectie,
  type HoofdkwartierSessie,
  type HoofdkwartierUitslag,
} from "../core/hoofdkwartier";
import type { WidmSessieBestand } from "../core/formaten/sessie";
import type { HoofdkwartierChatHerinnering } from "../core/herinneringen";
import { normaliseer } from "../core/widm/normaliseer";
import { parseWidm } from "../core/widm";

const HOOFDKWARTIER_SLEUTEL = "hoofdkwartier";
const HOOFDKWARTIER_ARCHIEF_SLEUTEL = "hoofdkwartierArchief";

/** Alle controlekamers uit het pakket dat in de sessie bewaard is. */
export function hoofdkwartierenVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): HoofdkwartierDefinitie[] {
  if (!sessie) return [];
  try {
    return hoofdkwartierenUitPakket(parseWidm(sessie.pakket.tekst).pakket);
  } catch {
    return [];
  }
}

function actieveMap(
  sessie: WidmSessieBestand | null | undefined,
): Record<string, HoofdkwartierSessie> {
  const waarde = sessie?.extra[HOOFDKWARTIER_SLEUTEL];
  if (!waarde || typeof waarde !== "object") return {};
  if (Array.isArray(waarde)) {
    const map: Record<string, HoofdkwartierSessie> = {};
    for (const item of waarde.filter(isHoofdkwartierSessie)) {
      map[item.toolId] = item;
    }
    return map;
  }
  return Object.fromEntries(
    Object.entries(waarde).filter(
      ([, item]) => isHoofdkwartierSessie(item),
    ),
  ) as Record<string, HoofdkwartierSessie>;
}

export function hoofdkwartierSessiesVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): HoofdkwartierSessie[] {
  return Object.values(actieveMap(sessie)).sort(
    (a, b) => a.state.gestartOp - b.state.gestartOp,
  );
}

export function hoofdkwartierSessieVanSessie(
  sessie: WidmSessieBestand | null | undefined,
  toolId: string,
): HoofdkwartierSessie | undefined {
  return actieveMap(sessie)[toolId];
}

/** Gestopte controlekamers blijven bewaard als herinnering. */
export function hoofdkwartierArchiefVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): HoofdkwartierSessie[] {
  const waarde = sessie?.extra[HOOFDKWARTIER_ARCHIEF_SLEUTEL];
  return Array.isArray(waarde) ? waarde.filter(isHoofdkwartierSessie) : [];
}

export interface HoofdkwartierOpnameHerinnering {
  toolId: string;
  toolNaam: string;
  kanaalNaam: string | null;
  opname: HoofdkwartierOpname;
}

/** Alle opnames van alle controlekamers, ook de gestopte. */
export function hoofdkwartierOpnamesVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): HoofdkwartierOpnameHerinnering[] {
  const definities = new Map(
    hoofdkwartierenVanSessie(sessie).map((def) => [def.toolId, def]),
  );
  const alle = [
    ...hoofdkwartierSessiesVanSessie(sessie),
    ...hoofdkwartierArchiefVanSessie(sessie),
  ];
  const resultaat: HoofdkwartierOpnameHerinnering[] = [];
  for (const item of alle) {
    const definitie = definities.get(item.toolId);
    for (const opname of item.state.opnames) {
      resultaat.push({
        toolId: item.toolId,
        toolNaam: definitie?.naam ?? item.state.naam,
        kanaalNaam: opname.kanaalId
          ? (item.state.kanalen[opname.kanaalId]?.naam ?? opname.kanaalId)
          : null,
        opname,
      });
    }
  }
  return resultaat.sort(
    (a, b) => a.opname.gestartOp - b.opname.gestartOp,
  );
}

function metSessie(
  sessie: WidmSessieBestand,
  map: Record<string, HoofdkwartierSessie>,
): WidmSessieBestand {
  return {
    ...sessie,
    extra: { ...sessie.extra, [HOOFDKWARTIER_SLEUTEL]: map },
    bijgewerkt: new Date().toISOString(),
  };
}

function logRegel(
  sessie: WidmSessieBestand,
  regel: string,
): WidmSessieBestand {
  return {
    ...sessie,
    log: [...sessie.log, { tijd: new Date().toISOString(), regel }],
  };
}

function definitieVoor(
  sessie: WidmSessieBestand,
  toolId: string,
): HoofdkwartierDefinitie | undefined {
  return hoofdkwartierenVanSessie(sessie).find((def) => def.toolId === toolId);
}

function canoniekeNaam(
  sessie: WidmSessieBestand,
  naam: string,
): string {
  const schoon = naam.trim();
  if (!schoon) return "";
  return (
    sessie.spelers.find(
      (speler) => normaliseer(speler.naam) === normaliseer(schoon),
    )?.naam ?? schoon
  );
}

function pasToe(
  sessie: WidmSessieBestand,
  toolId: string,
  wijzig: (item: HoofdkwartierSessie) => HoofdkwartierSessie | null,
): { sessie: WidmSessieBestand; volgende: HoofdkwartierSessie | null } {
  const map = actieveMap(sessie);
  const huidig = map[toolId];
  if (!huidig) return { sessie, volgende: null };
  const volgende = wijzig(huidig);
  if (!volgende) return { sessie, volgende: null };
  if (volgende === huidig) return { sessie, volgende: huidig };
  return {
    sessie: metSessie(sessie, { ...map, [toolId]: volgende }),
    volgende,
  };
}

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

export interface HoofdkwartierApparaatUitkomst {
  sessie: WidmSessieBestand;
  uitslag: HoofdkwartierUitslag;
}

export function hoofdkwartierApparaatSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  invoer: HoofdkwartierApparaatInvoer,
  nu = Date.now(),
): HoofdkwartierApparaatUitkomst {
  const huidig = actieveMap(sessie)[toolId];
  if (!huidig) return { sessie, uitslag: "onbekend" };
  const naam = canoniekeNaam(sessie, invoer.naam) || "Camera";
  const uitkomst = meldHoofdkwartierApparaat(
    huidig.state,
    { ...invoer, naam },
    nu,
  );
  if (uitkomst.uitslag !== "ok") {
    return { sessie, uitslag: uitkomst.uitslag };
  }
  const bestond = huidig.state.apparaten[invoer.apparaatId];
  const volgende: HoofdkwartierSessie = {
    ...huidig,
    state: uitkomst.state,
  };
  let bijgewerkt = metSessie(sessie, {
    ...actieveMap(sessie),
    [toolId]: volgende,
  });
  if (!bestond) {
    const kanaal = uitkomst.state.kanalen[invoer.kanaalId]?.naam ?? invoer.kanaalId;
    bijgewerkt = logRegel(
      bijgewerkt,
      `Hoofdkwartier: ${naam} meldt zich op ${kanaal}.`,
    );
  } else if (bestond.kanaalId !== invoer.kanaalId) {
    const kanaal = uitkomst.state.kanalen[invoer.kanaalId]?.naam ?? invoer.kanaalId;
    bijgewerkt = logRegel(
      bijgewerkt,
      `Hoofdkwartier: ${naam} gaat naar ${kanaal}.`,
    );
  }
  return { sessie: bijgewerkt, uitslag: "ok" };
}

export function hoofdkwartierHartslagSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  apparaatId: string,
  nu = Date.now(),
): WidmSessieBestand {
  const huidig = actieveMap(sessie)[toolId];
  if (!huidig) return sessie;
  const apparaat = huidig.state.apparaten[apparaatId];
  if (!apparaat) return sessie;
  const volgende: HoofdkwartierSessie = {
    ...huidig,
    state: {
      ...huidig.state,
      apparaten: {
        ...huidig.state.apparaten,
        [apparaatId]: { ...apparaat, laatste: nu },
      },
    },
  };
  return metSessie(sessie, { ...actieveMap(sessie), [toolId]: volgende });
}

export function hoofdkwartierWegSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  apparaatId: string,
  nu = Date.now(),
): WidmSessieBestand {
  const huidig = actieveMap(sessie)[toolId];
  if (!huidig) return sessie;
  const state = meldHoofdkwartierApparaatWeg(huidig.state, apparaatId, nu);
  if (state === huidig.state) return sessie;
  const naam = huidig.state.apparaten[apparaatId]?.naam;
  let volgende = metSessie(sessie, {
    ...actieveMap(sessie),
    [toolId]: { ...huidig, state },
  });
  if (naam) {
    volgende = logRegel(
      volgende,
      `Hoofdkwartier: ${naam} is weg.`,
    );
  }
  return volgende;
}

export interface HoofdkwartierBerichtUitkomst {
  sessie: WidmSessieBestand;
  uitslag: HoofdkwartierUitslag;
}

export function hoofdkwartierBerichtSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  kanaalId: string,
  tekst: string,
  nu = Date.now(),
  van = "",
  soort: "speler" | "host" | "systeem" = "speler",
): HoofdkwartierBerichtUitkomst {
  const huidig = actieveMap(sessie)[toolId];
  if (!huidig) return { sessie, uitslag: "onbekend" };
  let afzender = van.trim();
  if (soort === "host") {
    afzender = afzender || "Spelleider";
  } else {
    const speler = sessie.spelers.find(
      (item) => normaliseer(item.naam) === normaliseer(afzender),
    );
    if (!speler) return { sessie, uitslag: "onbekend" };
    afzender = speler.naam;
  }
  const uitkomst = stuurHoofdkwartierBericht(
    huidig.state,
    { kanaalId, van: afzender, tekst, soort },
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
  };
}

export function hoofdkwartierVerwijderBerichtSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  berichtId: string,
  van: string,
  host = false,
  nu = Date.now(),
): HoofdkwartierBerichtUitkomst {
  const huidig = actieveMap(sessie)[toolId];
  if (!huidig) return { sessie, uitslag: "onbekend" };
  const afzender = host ? van : canoniekeNaam(sessie, van);
  if (!afzender) return { sessie, uitslag: "onbekend" };
  const uitkomst = verwijderHoofdkwartierBericht(
    huidig.state,
    berichtId,
    afzender,
    host,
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
  };
}

export function hoofdkwartierKanaalStatusSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  kanaalId: string,
  status: string,
  nu = Date.now(),
): WidmSessieBestand {
  return pasToe(sessie, toolId, (item) => ({
    ...item,
    state: zetHoofdkwartierKanaalStatus(item.state, kanaalId, status, nu).state,
  })).sessie;
}

export function hoofdkwartierKanaalNotitieSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  kanaalId: string,
  notitie: string,
  nu = Date.now(),
): WidmSessieBestand {
  return pasToe(sessie, toolId, (item) => ({
    ...item,
    state: zetHoofdkwartierKanaalNotitie(item.state, kanaalId, notitie, nu)
      .state,
  })).sessie;
}

export function hoofdkwartierApparaatKanaalSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  apparaatId: string,
  kanaalId: string,
  nu = Date.now(),
): WidmSessieBestand {
  const huidig = actieveMap(sessie)[toolId];
  if (!huidig) return sessie;
  const uitkomst = verplaatsHoofdkwartierApparaat(
    huidig.state,
    apparaatId,
    kanaalId,
    nu,
  );
  if (uitkomst.uitslag !== "ok") return sessie;
  return metSessie(sessie, {
    ...actieveMap(sessie),
    [toolId]: { ...huidig, state: uitkomst.state },
  });
}

export function hoofdkwartierApparaatStatusSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  apparaatId: string,
  status: string,
  nu = Date.now(),
): WidmSessieBestand {
  return pasToe(sessie, toolId, (item) => ({
    ...item,
    state: zetHoofdkwartierApparaatStatus(
      item.state,
      apparaatId,
      status,
      nu,
    ).state,
  })).sessie;
}

export function hoofdkwartierKanaalToevoegenSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  invoer: HoofdkwartierKanaalToevoer,
  nu = Date.now(),
): { sessie: WidmSessieBestand; kanaalId: string } {
  const huidig = actieveMap(sessie)[toolId];
  if (!huidig) return { sessie, kanaalId: "" };
  const uitkomst = voegHoofdkwartierKanaalToe(huidig.state, invoer, nu);
  return {
    sessie: metSessie(sessie, {
      ...actieveMap(sessie),
      [toolId]: { ...huidig, state: uitkomst.state },
    }),
    kanaalId: uitkomst.kanaalId,
  };
}

export function hoofdkwartierKanaalWijzigenSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  kanaalId: string,
  wijziging: Partial<Omit<HoofdkwartierKanaalStand, "id">>,
  nu = Date.now(),
): WidmSessieBestand {
  return pasToe(sessie, toolId, (item) => ({
    ...item,
    state: wijzigHoofdkwartierKanaal(item.state, kanaalId, wijziging, nu).state,
  })).sessie;
}

export function hoofdkwartierKanaalVerwijderenSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  kanaalId: string,
  nu = Date.now(),
): WidmSessieBestand {
  return pasToe(sessie, toolId, (item) => ({
    ...item,
    state: verwijderHoofdkwartierKanaal(item.state, kanaalId, nu).state,
  })).sessie;
}

export function hoofdkwartierKanalenHerschikkenSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  volgorde: readonly string[],
  nu = Date.now(),
): WidmSessieBestand {
  return pasToe(sessie, toolId, (item) => ({
    ...item,
    state: herschikHoofdkwartierKanalen(item.state, volgorde, nu),
  })).sessie;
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
export function hoofdkwartierChatsVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): HoofdkwartierChatHerinnering[] {
  const definities = new Map(
    hoofdkwartierenVanSessie(sessie).map((def) => [def.toolId, def]),
  );
  const alle = [
    ...hoofdkwartierSessiesVanSessie(sessie),
    ...hoofdkwartierArchiefVanSessie(sessie),
  ];
  const resultaat: HoofdkwartierChatHerinnering[] = [];
  for (const item of alle) {
    const toolNaam = definities.get(item.toolId)?.naam ?? "Hoofdkwartier";
    for (const bericht of item.state.berichten) {
      const kanaal = item.state.kanalen[bericht.kanaalId];
      resultaat.push({
        toolId: item.toolId,
        toolNaam,
        kanaalNaam:
          bericht.kanaalId === ALGEMEEN_KANAAL
            ? "Mededeling"
            : (kanaal?.naam ?? bericht.kanaalId),
        bericht,
      });
    }
  }
  return resultaat;
}

export function hoofdkwartierTranscriptSessie(
  sessie: WidmSessieBestand,
  toolId: string,
): string | undefined {
  const kamer =
    actieveMap(sessie)[toolId] ??
    hoofdkwartierArchiefVanSessie(sessie)
      .filter((item) => item.toolId === toolId)
      .at(-1);
  return kamer ? hoofdkwartierTranscript(kamer.state) : undefined;
}

/** De projecties voor één camera-apparaat, over alle open kamers. */
export function hoofdkwartierProjectiesVoorSessie(
  sessie: WidmSessieBestand,
  apparaatId: string,
): HoofdkwartierProjectie[] {
  return hoofdkwartierSessiesVanSessie(sessie).map((kamer) =>
    hoofdkwartierProjectie(kamer.state, apparaatId),
  );
}

/**
 * Een controlekamer die niet in het pakket staat kan toch in de sessie
 * belanden. Deze helper maakt dan een lege definitie, zodat de host hem kan
 * openen of exporteren.
 */
export function legeHoofdkwartierDefinitie(
  toolId: string,
): HoofdkwartierDefinitie {
  return hoofdkwartierDefinitieVanWaarden(
    { kanalen: 0 },
    { toolId, toolNaam: "Hoofdkwartier", naam: "Hoofdkwartier" },
  );
}
