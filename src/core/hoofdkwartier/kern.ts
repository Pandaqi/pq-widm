/**
 * De kern van het hoofdkwartier. Elke actie is een pure functie van de staat.
 * De host bewaart de staat in de sessie en stuurt per deelnemer een projectie.
 */
import { maakId, normaliseer, uniekId } from "../widm/normaliseer";
import {
  ALGEMEEN_KANAAL,
  hoofdkwartierKleur,
  instellingenVan,
  metRevisie,
  schoneTekst,
  vindKanaal,
} from "./kern-hulp";
import type {
  HoofdkwartierBericht,
  HoofdkwartierBerichtProjectie,
  HoofdkwartierDefinitie,
  HoofdkwartierKanaalStand,
  HoofdkwartierKanaalToevoer,
  HoofdkwartierProjectie,
  HoofdkwartierState,
  HoofdkwartierUitslag,
} from "./types";

export {
  ALGEMEEN_KANAAL,
  HOOFDKWARTIER_KLEUREN,
  hoofdkwartierKleur,
} from "./kern-hulp";
export * from "./kern-acties";
export * from "./kern-opnames";

export function maakHoofdkwartierState(
  definitie: HoofdkwartierDefinitie,
  nu = Date.now(),
): HoofdkwartierState {
  const kanalen: Record<string, HoofdkwartierKanaalStand> = {};
  const volgorde: string[] = [];
  definitie.kanalen.forEach((kanaal, index) => {
    kanalen[kanaal.id] = {
      id: kanaal.id,
      naam: kanaal.naam,
      bron: kanaal.bron,
      camera: kanaal.camera,
      audio: kanaal.audio,
      chat: kanaal.chat,
      notitie: kanaal.notitie,
      statussen: [...kanaal.statussen],
      spelers: [...kanaal.spelers],
      opnemen: kanaal.opnemen,
      kleur: kanaal.kleur || hoofdkwartierKleur(index),
      apparaten: kanaal.apparaten,
      status: "",
    };
    volgorde.push(kanaal.id);
  });
  return {
    versie: 1,
    toolId: definitie.toolId,
    status: "open",
    naam: definitie.naam,
    instellingen: { ...instellingenVan(definitie) },
    kanalen,
    volgorde,
    apparaten: {},
    berichten: [],
    opnames: [],
    gewistOp: null,
    gestartOp: nu,
    revisie: 0,
  };
}

export function voegHoofdkwartierKanaalToe(
  state: HoofdkwartierState,
  invoer: HoofdkwartierKanaalToevoer,
  _nu = Date.now(),
): { state: HoofdkwartierState; kanaalId: string } {
  const naam = schoneTekst(invoer.naam) || "Kanaal";
  const kanaalId = uniekId(maakId(naam), new Set(Object.keys(state.kanalen)));
  const kanaal: HoofdkwartierKanaalStand = {
    id: kanaalId,
    naam,
    bron: invoer.bron ?? "camera",
    camera: invoer.camera ?? state.instellingen.video,
    audio: invoer.audio ?? state.instellingen.audio,
    chat: invoer.chat ?? state.instellingen.chat,
    notitie: invoer.notitie ?? "",
    statussen: invoer.statussen?.length
      ? [...invoer.statussen]
      : ["Bezig", "Klaar"],
    spelers: [...(invoer.spelers ?? [])],
    opnemen: invoer.opnemen ?? state.instellingen.opnemen,
    kleur: invoer.kleur || hoofdkwartierKleur(state.volgorde.length),
    apparaten: invoer.apparaten ?? 0,
    status: invoer.status ?? "",
  };
  return {
    state: metRevisie(state, {
      kanalen: { ...state.kanalen, [kanaalId]: kanaal },
      volgorde: [...state.volgorde, kanaalId],
    }),
    kanaalId,
  };
}

export function wijzigHoofdkwartierKanaal(
  state: HoofdkwartierState,
  kanaalId: string,
  wijziging: Partial<Omit<HoofdkwartierKanaalStand, "id">>,
  _nu = Date.now(),
): { state: HoofdkwartierState; uitslag: HoofdkwartierUitslag } {
  const kanaal = vindKanaal(state, kanaalId);
  if (!kanaal) return { state, uitslag: "onbekend" };
  const volgende: HoofdkwartierKanaalStand = {
    ...kanaal,
    ...wijziging,
    id: kanaal.id,
    naam:
      wijziging.naam === undefined
        ? kanaal.naam
        : schoneTekst(wijziging.naam) || kanaal.naam,
    statussen:
      wijziging.statussen === undefined
        ? kanaal.statussen
        : [...wijziging.statussen],
    spelers:
      wijziging.spelers === undefined ? kanaal.spelers : [...wijziging.spelers],
    apparaten:
      wijziging.apparaten === undefined
        ? kanaal.apparaten
        : Math.max(0, Math.floor(wijziging.apparaten)),
  };
  if (JSON.stringify(volgende) === JSON.stringify(kanaal)) {
    return { state, uitslag: "ok" };
  }
  return {
    state: metRevisie(state, {
      kanalen: { ...state.kanalen, [kanaalId]: volgende },
    }),
    uitslag: "ok",
  };
}

export function verwijderHoofdkwartierKanaal(
  state: HoofdkwartierState,
  kanaalId: string,
  _nu = Date.now(),
): { state: HoofdkwartierState; uitslag: HoofdkwartierUitslag } {
  if (!vindKanaal(state, kanaalId)) return { state, uitslag: "onbekend" };
  const { [kanaalId]: _kanaal, ...kanalen } = state.kanalen;
  const apparaten = Object.fromEntries(
    Object.entries(state.apparaten).filter(
      ([, apparaat]) => apparaat.kanaalId !== kanaalId,
    ),
  );
  return {
    state: metRevisie(state, {
      kanalen,
      volgorde: state.volgorde.filter((id) => id !== kanaalId),
      apparaten,
      berichten: state.berichten.filter(
        (bericht) => bericht.kanaalId !== kanaalId,
      ),
    }),
    uitslag: "ok",
  };
}

export function herschikHoofdkwartierKanalen(
  state: HoofdkwartierState,
  volgorde: readonly string[],
  _nu = Date.now(),
): HoofdkwartierState {
  const gekozen: string[] = [];
  for (const id of volgorde) {
    if (state.kanalen[id] && !gekozen.includes(id)) gekozen.push(id);
  }
  const volgende = [
    ...gekozen,
    ...state.volgorde.filter(
      (id) => state.kanalen[id] && !gekozen.includes(id),
    ),
  ];
  if (
    volgende.length === state.volgorde.length &&
    volgende.every((id, index) => id === state.volgorde[index])
  ) {
    return state;
  }
  return metRevisie(state, { volgorde: volgende });
}


export function zetHoofdkwartierKanaalStatus(
  state: HoofdkwartierState,
  kanaalId: string,
  status: string,
  _nu = Date.now(),
): { state: HoofdkwartierState; uitslag: HoofdkwartierUitslag } {
  const kanaal = vindKanaal(state, kanaalId);
  if (!kanaal) return { state, uitslag: "onbekend" };
  if (kanaal.status === status) return { state, uitslag: "ok" };
  return {
    state: metRevisie(state, {
      kanalen: { ...state.kanalen, [kanaalId]: { ...kanaal, status } },
    }),
    uitslag: "ok",
  };
}

export function zetHoofdkwartierKanaalNotitie(
  state: HoofdkwartierState,
  kanaalId: string,
  notitie: string,
  _nu = Date.now(),
): { state: HoofdkwartierState; uitslag: HoofdkwartierUitslag } {
  const kanaal = vindKanaal(state, kanaalId);
  if (!kanaal) return { state, uitslag: "onbekend" };
  if (kanaal.notitie === notitie) return { state, uitslag: "ok" };
  return {
    state: metRevisie(state, {
      kanalen: { ...state.kanalen, [kanaalId]: { ...kanaal, notitie } },
    }),
    uitslag: "ok",
  };
}



/** Het algemene kanaal is geen echt kanaal, maar wel een vaste plek. */
export function isHoofdkwartierKanaal(
  state: HoofdkwartierState,
  kanaalId: string,
): boolean {
  return state.kanalen[kanaalId] !== undefined;
}

export function hoofdkwartierProjectie(
  state: HoofdkwartierState,
  apparaatId: string,
): HoofdkwartierProjectie {
  const apparaat = state.apparaten[apparaatId] ?? null;
  const geschiedenis = state.instellingen.geschiedenis;

  // Een live-snapshot moet door het netwerk passen. Het archief bewaart alles.
  const beperk = (
    berichten: HoofdkwartierBericht[],
    budget: number,
  ): HoofdkwartierBericht[] => {
    const passend: HoofdkwartierBericht[] = [];
    for (let index = berichten.length - 1; index >= 0 && budget > 0; index -= 1) {
      const bericht = berichten[index]!;
      const kosten = bericht.tekst.length + 120;
      if (kosten > budget) break;
      passend.unshift(bericht);
      budget -= kosten;
    }
    return passend;
  };
  const deelbudget = Math.floor(
    40000 / Math.max(1, state.volgorde.length),
  );

  const projecteerBerichten = (
    berichten: HoofdkwartierBericht[],
  ): HoofdkwartierBerichtProjectie[] =>
    berichten.map((bericht) => ({
      id: bericht.id,
      kanaalId: bericht.kanaalId,
      soort: bericht.soort,
      van: bericht.van,
      tekst: bericht.tekst,
      tijd: bericht.tijd,
      eigen:
        apparaat !== null &&
        bericht.soort === "speler" &&
        bericht.van !== null &&
        normaliseer(bericht.van) === normaliseer(apparaat.naam),
    }));

  const kanalen = state.volgorde.flatMap((id) => {
    const kanaal = state.kanalen[id];
    if (!kanaal) return [];
    let berichten = state.berichten.filter(
      (bericht) => bericht.kanaalId === id,
    );
    if (geschiedenis > 0) berichten = berichten.slice(-geschiedenis);
    berichten = beperk(berichten, deelbudget);
    const apparaten = Object.values(state.apparaten)
      .filter((item) => item.kanaalId === id)
      .map((item) => ({
        apparaatId: item.apparaatId,
        naam: item.naam,
        bron: item.bron,
        video: item.video,
        audio: item.audio,
        status: item.status,
      }));
    return [
      {
        id: kanaal.id,
        naam: kanaal.naam,
        bron: kanaal.bron,
        camera: kanaal.camera,
        audio: kanaal.audio,
        chat: kanaal.chat,
        notitie: kanaal.notitie,
        statussen: [...kanaal.statussen],
        spelers: [...kanaal.spelers],
        opnemen: kanaal.opnemen,
        kleur: kanaal.kleur,
        status: kanaal.status,
        apparaten,
        berichten: projecteerBerichten(berichten),
      },
    ];
  });

  const mededelingen = projecteerBerichten(
    beperk(
      state.berichten.filter(
        (bericht) => bericht.kanaalId === ALGEMEEN_KANAAL,
      ),
      8000,
    ),
  );

  return {
    versie: 1,
    id: state.toolId,
    naam: state.naam,
    status: state.status,
    kanalen,
    mededelingen,
    jij: apparaat
      ? {
          apparaatId: apparaat.apparaatId,
          kanaalId: apparaat.kanaalId,
          naam: apparaat.naam,
          bron: apparaat.bron,
          video: apparaat.video,
          audio: apparaat.audio,
          status: apparaat.status,
        }
      : null,
    zelfkiezen: state.instellingen.zelfkiezen,
    chat: state.instellingen.chat,
    notities: state.instellingen.notities,
    video: state.instellingen.video,
    audio: state.instellingen.audio,
    opnemen: state.instellingen.opnemen,
    opslag: state.instellingen.opslag,
    welkom: state.instellingen.welkom,
    kolommen: state.instellingen.kolommen,
    tegel: state.instellingen.tegel,
    toonLabels: state.instellingen.toonLabels,
    toonKlok: state.instellingen.toonKlok,
    toonStatus: state.instellingen.toonStatus,
    indicator: state.instellingen.indicator,
    raster: state.instellingen.raster,
    kwaliteit: state.instellingen.kwaliteit,
    breedte: state.instellingen.breedte,
    hoogte: state.instellingen.hoogte,
    fps: state.instellingen.fps,
    maxTekens: state.instellingen.maxTekens,
    maxDuur: state.instellingen.maxDuur,
    opnamesActief: state.opnames
      .filter((opname) => opname.gestoptOp === null)
      .map((opname) => opname.kanaalId),
    revisie: state.revisie,
  };
}
