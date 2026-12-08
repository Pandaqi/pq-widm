/**
 * De motor van de spelleider. Alles is data: het draaiboek, de pot, de
 * projectie, de preflight en het log. De UI roept deze functies aan en bewaart
 * de nieuwe stand in de sessie.
 */
import { maakCuePlan, type CueRuis, type CueToon } from "../schermen";
import type {
  DraaiboekItem,
  DraaiboekStand,
  NoodstopVorige,
  PotRegel,
  PotRegelSoort,
  PotStap,
  SpelleiderCue,
  SpelleiderDefinitie,
  SpelleiderLogSoort,
  SpelleiderProjectie,
  SpelleiderProjectieSoort,
  SpelleiderStand,
  SpelleiderState,
  SpelleiderUitkomst,
  SpelleiderUitslag,
} from "./types";

export const PREFLIGHT_IDS: readonly string[] = [
  "thema",
  "projectie",
  "geluid",
  "lobby",
  "mol",
  "timers",
  "backup",
  "stroom",
  "netwerk",
  "noodknop",
];

export interface SpelleiderCuePlan {
  cue: SpelleiderCue;
  duur: number;
  tonen: CueToon[];
  ruis?: CueRuis;
}

/** Zeven vaste cues. `tik` is een korte klik voor het aftellen. */
export function maakSpelleiderCuePlan(cue: SpelleiderCue): SpelleiderCuePlan {
  if (cue === "tik") {
    return {
      cue,
      duur: 0.1,
      tonen: [
        {
          start: 0,
          duur: 0.08,
          frequentie: 1200,
          type: "square",
          versterking: 0.1,
        },
      ],
    };
  }
  const plan = maakCuePlan(cue);
  return {
    cue,
    duur: plan.duur,
    tonen: plan.tonen.map((toon) => ({ ...toon })),
    ...(plan.ruis ? { ruis: { ...plan.ruis } } : {}),
  };
}

export function formatteerBedrag(waarde: number): string {
  const bedrag = Math.round(Math.abs(waarde));
  const tekst = String(bedrag).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${waarde < 0 ? "-" : ""}€ ${tekst}`;
}

export function formatteerDuur(ms: number): string {
  const minuten = Math.max(0, Math.round(ms / 60_000));
  if (minuten < 1) return "0 min";
  const uren = Math.floor(minuten / 60);
  const rest = minuten % 60;
  if (uren > 0) return rest > 0 ? `${uren} u ${rest} min` : `${uren} u`;
  return `${minuten} min`;
}

/** De klok op het spelleiderscherm, bijvoorbeeld 18:30. */
export function formatteerKlok(ms: number): string {
  const datum = new Date(ms);
  return `${String(datum.getHours()).padStart(2, "0")}:${String(
    datum.getMinutes(),
  ).padStart(2, "0")}`;
}

function nieuweStand(naam: string): DraaiboekStand {
  return {
    naam,
    status: "teDoen",
    gestartOp: null,
    gestoptOp: null,
    notitie: "",
    reden: "",
  };
}

export interface SpelleiderStateOpties {
  sessieId: string;
  pot?: number;
  nu?: number;
}

export function maakSpelleiderState(
  definitie: SpelleiderDefinitie,
  opties: SpelleiderStateOpties,
): SpelleiderState {
  const nu = opties.nu ?? Date.now();
  const pot = Math.max(0, Math.floor(opties.pot ?? 0));
  const draaiboek: Record<string, DraaiboekStand> = {};
  for (const item of definitie.draaiboek) {
    draaiboek[item.id] = nieuweStand(item.naam);
  }
  return {
    versie: 1,
    toolId: definitie.toolId,
    sessieId: opties.sessieId,
    gestartOp: nu,
    pot,
    potDoel: definitie.potDoel,
    potStap: definitie.potStap,
    overDeTop: false,
    potRegels:
      pot > 0
        ? [
            {
              id: "pot-1",
              tijd: nu,
              bedrag: pot,
              stand: pot,
              reden: "Beginsaldo",
              soort: "start",
              ongedaan: false,
            },
          ]
        : [],
    avondGestartOp: null,
    actief: null,
    draaiboek,
    geluidAan: definitie.geluid,
    noodstop: null,
    preflight: [],
    projectie: null,
    log: [],
    revisie: 1,
  };
}

export function voegLogToe(
  state: SpelleiderState,
  soort: SpelleiderLogSoort,
  tekst: string,
  nu = Date.now(),
): SpelleiderState {
  return {
    ...state,
    log: [
      ...state.log,
      {
        id: `log-${state.log.length + 1}`,
        tijd: nu,
        soort,
        tekst,
      },
    ],
    revisie: state.revisie + 1,
  };
}

function resultaat(
  state: SpelleiderState,
  uitslag: SpelleiderUitslag,
  bericht?: string,
): SpelleiderUitkomst {
  return {
    state,
    uitslag,
    ...(bericht ? { bericht } : {}),
  };
}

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

function standVan(
  state: SpelleiderState,
  id: string,
): DraaiboekStand | undefined {
  return state.draaiboek[id];
}

function naamVan(state: SpelleiderState, id: string): string {
  return state.draaiboek[id]?.naam || id;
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

export interface Planningsregel {
  id: string;
  start: number | null;
  duurMs: number | null;
}

/** De geplande kloktijd per opdracht, vanaf de start van de avond. */
export function planning(
  definitie: SpelleiderDefinitie,
  state: SpelleiderState,
): Planningsregel[] {
  const anker = state.avondGestartOp;
  let cursor = anker;
  const rijen: Planningsregel[] = [];
  for (const item of definitie.draaiboek) {
    rijen.push({ id: item.id, start: cursor, duurMs: item.duurMs });
    if (cursor !== null) cursor += item.duurMs ?? 0;
  }
  return rijen;
}

export function startAvond(
  state: SpelleiderState,
  nu = Date.now(),
): SpelleiderState {
  if (state.avondGestartOp !== null) return state;
  return voegLogToe(
    { ...state, avondGestartOp: nu },
    "sessie",
    "De avond is gestart.",
    nu,
  );
}

export function zetPreflight(
  state: SpelleiderState,
  id: string,
  aan: boolean,
): SpelleiderState {
  if (!PREFLIGHT_IDS.includes(id)) return state;
  const heeft = state.preflight.includes(id);
  if (heeft === aan) return state;
  const preflight = aan
    ? [...state.preflight, id]
    : state.preflight.filter((item) => item !== id);
  return voegLogToe(
    { ...state, preflight },
    "preflight",
    `Checklist: ${id} ${aan ? "afgevinkt" : "weer open"}.`,
  );
}

export function preflightSamenvatting(state: SpelleiderState): {
  klaar: number;
  totaal: number;
} {
  return {
    klaar: state.preflight.filter((id) => PREFLIGHT_IDS.includes(id)).length,
    totaal: PREFLIGHT_IDS.length,
  };
}

export function activeerNoodstop(
  state: SpelleiderState,
  vorige: NoodstopVorige,
  nu = Date.now(),
): SpelleiderUitkomst {
  if (state.noodstop?.actief) return resultaat(state, "alActief");
  const noodstop: SpelleiderState["noodstop"] = {
    actief: true,
    sinds: nu,
    hersteldOp: null,
    vorige,
  };
  return resultaat(
    voegLogToe(
      { ...state, noodstop, geluidAan: false },
      "nood",
      "Noodknop: scherm, timers en geluid staan stil.",
      nu,
    ),
    "ok",
  );
}

export function herstelNoodstop(
  state: SpelleiderState,
  nu = Date.now(),
): SpelleiderUitkomst {
  const noodstop = state.noodstop;
  if (!noodstop?.actief) return resultaat(state, "nietActief");
  const hersteld: SpelleiderState = {
    ...state,
    noodstop: { ...noodstop, actief: false, hersteldOp: nu },
    geluidAan: noodstop.vorige.geluidAan,
    projectie: noodstop.vorige.projectie,
  };
  return resultaat(
    voegLogToe(hersteld, "nood", "Noodknop hersteld.", nu),
    "ok",
  );
}

export function zetProjectie(
  state: SpelleiderState,
  soort: SpelleiderProjectieSoort | null,
): SpelleiderState {
  if (state.projectie === soort) return state;
  const tekst =
    soort === "pot"
      ? "De pot staat op het scherm."
      : soort === "stand"
        ? "De stand staat op het scherm."
        : "De projectie is verborgen.";
  return voegLogToe({ ...state, projectie: soort }, "projectie", tekst);
}

export function zetGeluidAan(
  state: SpelleiderState,
  aan: boolean,
): SpelleiderState {
  if (state.geluidAan === aan) return state;
  return voegLogToe(
    { ...state, geluidAan: aan },
    "geluid",
    aan ? "Geluid staat aan." : "Geluid staat uit.",
  );
}

function schoneStand(stand: SpelleiderStand | undefined): SpelleiderStand {
  const regels = (stand?.regels ?? []).map((regel) => ({
    speler: regel.speler,
    rang: regel.rang,
    score: regel.score,
    fout: regel.fout,
    tijd: regel.tijd,
  }));
  return {
    naam: stand?.naam?.trim() || "De stand",
    regels,
    afvallers: [...(stand?.afvallers ?? [])],
  };
}

/**
 * Wat er nu op de projector hoort. De noodknop gaat voor alles. De stand
 * bevat nooit de mol of een rol.
 */
export function maakSpelleiderProjectie(
  definitie: SpelleiderDefinitie,
  state: SpelleiderState,
  stand?: SpelleiderStand,
): SpelleiderProjectie | null {
  void definitie;
  if (state.noodstop?.actief) {
    return { versie: 1, soort: "pauze", revisie: state.revisie };
  }
  if (state.projectie === "pot") {
    return {
      versie: 1,
      soort: "pot",
      pot: { bedrag: state.pot, doel: state.potDoel },
      revisie: state.revisie,
    };
  }
  if (state.projectie === "stand") {
    return {
      versie: 1,
      soort: "stand",
      stand: schoneStand(stand),
      revisie: state.revisie,
    };
  }
  return null;
}

export function filterLog(
  state: SpelleiderState,
  soort: SpelleiderLogSoort | null,
): SpelleiderState["log"] {
  return soort === null
    ? state.log
    : state.log.filter((regel) => regel.soort === soort);
}

export function logTekst(
  state: SpelleiderState,
  soort: SpelleiderLogSoort | null = null,
): string {
  return filterLog(state, soort)
    .map((regel) => `${formatteerKlok(regel.tijd)}  ${regel.tekst}`)
    .join("\n");
}
