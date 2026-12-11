/**
 * De kern van het hoofdkwartier. Elke actie is een pure functie van de staat.
 * De host bewaart de staat in de sessie en stuurt per deelnemer een projectie.
 */
import { maakId, normaliseer, uniekId } from "../widm/normaliseer";
import type {
  HoofdkwartierApparaat,
  HoofdkwartierApparaatInvoer,
  HoofdkwartierBericht,
  HoofdkwartierBerichtProjectie,
  HoofdkwartierDefinitie,
  HoofdkwartierKanaalStand,
  HoofdkwartierKanaalToevoer,
  HoofdkwartierOpname,
  HoofdkwartierProjectie,
  HoofdkwartierState,
  HoofdkwartierUitslag,
} from "./types";

/** Kleuren zijn een aanvulling. De naam staat er altijd bij. */
export const HOOFDKWARTIER_KLEUREN = [
  "#e4572e",
  "#3b82f6",
  "#22a06b",
  "#a855f7",
  "#d97706",
  "#0891b2",
  "#db2777",
  "#65a30d",
] as const;

export const ALGEMEEN_KANAAL = "algemeen";

export function hoofdkwartierKleur(index: number): string {
  const veilig = Math.abs(Math.floor(index));
  return HOOFDKWARTIER_KLEUREN[veilig % HOOFDKWARTIER_KLEUREN.length]!;
}

function metRevisie(
  state: HoofdkwartierState,
  wijziging: Partial<HoofdkwartierState>,
): HoofdkwartierState {
  return { ...state, ...wijziging, revisie: state.revisie + 1 };
}

function schoneTekst(tekst: string): string {
  return tekst
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .trim();
}

function vindKanaal(
  state: HoofdkwartierState,
  kanaalId: string,
): HoofdkwartierKanaalStand | null {
  return state.kanalen[kanaalId] ?? null;
}

function zelfdeApparaat(
  a: HoofdkwartierApparaat,
  b: HoofdkwartierApparaatInvoer,
  naam: string,
): boolean {
  return (
    a.peerId === b.peerId &&
    a.naam === naam &&
    a.kanaalId === b.kanaalId &&
    a.bron === b.bron &&
    a.video === b.video &&
    a.audio === b.audio
  );
}

function instellingenVan(
  definitie: HoofdkwartierDefinitie,
): import("./types").HoofdkwartierInstellingen {
  const {
    toolId: _toolId,
    toolNaam: _toolNaam,
    naam: _naam,
    kanalen: _kanalen,
    problemen: _problemen,
    ...instellingen
  } = definitie;
  return instellingen;
}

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

function tijdTekst(waarde: number): string {
  const datum = new Date(waarde);
  return `${String(datum.getHours()).padStart(2, "0")}:${String(
    datum.getMinutes(),
  ).padStart(2, "0")}`;
}

function berichtTekst(bericht: HoofdkwartierBericht): string {
  return `${tijdTekst(bericht.tijd)} · ${bericht.van ?? "Systeem"}: ${bericht.tekst}`;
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
