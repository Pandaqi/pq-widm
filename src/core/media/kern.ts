/**
 * De mediaklok. Elke actie is een pure functie van de definitie en de stand.
 * De klok telt alleen als de media loopt en niet op pauze staat.
 */
import { ondertitelBij } from "./ondertitels";
import type {
  MediaCue,
  MediaDefinitie,
  MediaKleuren,
  MediaMoment,
  MediaSamenvatting,
  MediaSfeer,
  MediaState,
  MediaUitkomst,
} from "./types";
import { isMediaSfeer } from "./types";

function isGetal(waarde: unknown): waarde is number {
  return typeof waarde === "number" && Number.isFinite(waarde);
}

function isRecord(waarde: unknown): waarde is Record<string, unknown> {
  return Boolean(waarde) && typeof waarde === "object" && !Array.isArray(waarde);
}

function kopie<T>(waarde: T): T {
  return JSON.parse(JSON.stringify(waarde)) as T;
}

function metRevisie(state: MediaState, wijziging: Partial<MediaState>): MediaState {
  return { ...state, ...wijziging, revisie: state.revisie + 1 };
}

function logToe(state: MediaState, tekst: string, tijd: number): void {
  state.log.push({ tijd, tekst });
  if (state.log.length > 60) state.log.splice(0, state.log.length - 60);
}

function fout(state: MediaState, bericht: string): MediaUitkomst {
  return { state, ok: false, bericht };
}

function looptijd(state: MediaState, nu: number): number {
  if (!state.bezig || state.gepauzeerd) return state.tijd;
  const sinds = state.lopendSinds ?? nu;
  return state.tijd + Math.max(0, nu - sinds);
}

export function maakMediaState(
  definitie: MediaDefinitie,
  nu = Date.now(),
): MediaState {
  return {
    versie: 1,
    toolId: definitie.toolId,
    bezig: false,
    gepauzeerd: false,
    zwart: false,
    actief: null,
    wachtOpStart: false,
    tijd: 0,
    lopendSinds: null,
    ondertitels: true,
    sfeer: definitie.sfeer,
    geopend: [],
    momentSinds: {},
    log: [
      {
        tijd: nu,
        tekst: `${definitie.naam} klaar. De media is nog niet gestart.`,
      },
    ],
    revisie: 1,
  };
}

export function startMedia(
  state: MediaState,
  definitie: MediaDefinitie,
  ontgrendeld = false,
  nu = Date.now(),
): MediaUitkomst {
  if (state.bezig) return fout(state, "De media loopt al.");

  if (definitie.automatisch && !ontgrendeld) {
    const wacht = metRevisie(state, {
      bezig: false,
      gepauzeerd: false,
      wachtOpStart: true,
      tijd: 0,
      lopendSinds: null,
      actief: null,
      geopend: [],
      zwart: false,
      sfeer: definitie.sfeer,
    });
    logToe(wacht, "De browser wacht op één klik voordat het geluid start.", nu);
    return {
      state: wacht,
      ok: true,
      bericht: "De browser wacht op één klik voordat het geluid start.",
    };
  }

  const volgende = metRevisie(state, {
    bezig: true,
    gepauzeerd: false,
    wachtOpStart: false,
    tijd: 0,
    lopendSinds: nu,
    actief: null,
    geopend: [],
    zwart: false,
    sfeer: definitie.sfeer,
  });
  logToe(volgende, `${definitie.naam} gestart.`, nu);
  return { state: volgende, ok: true };
}

/** Start na een echte klik of toets. Dat ontgrendelt ook het geluid. */
export function startMediaMetGebaar(
  state: MediaState,
  definitie: MediaDefinitie,
  nu = Date.now(),
): MediaUitkomst {
  return startMedia(state, definitie, true, nu);
}

export function pauzeerMedia(state: MediaState, nu = Date.now()): MediaUitkomst {
  if (!state.bezig) return fout(state, "De media loopt niet.");
  if (state.gepauzeerd) return fout(state, "De media staat al op pauze.");
  const tijd = looptijd(state, nu);
  const volgende = metRevisie(state, {
    gepauzeerd: true,
    tijd,
    lopendSinds: null,
  });
  logToe(volgende, "De media staat op pauze.", nu);
  return { state: volgende, ok: true };
}

export function hervatMedia(state: MediaState, nu = Date.now()): MediaUitkomst {
  if (!state.bezig) return fout(state, "De media loopt niet.");
  if (!state.gepauzeerd) return fout(state, "De media staat niet op pauze.");
  const volgende = metRevisie(state, {
    gepauzeerd: false,
    lopendSinds: nu,
  });
  logToe(volgende, "De media loopt weer.", nu);
  return { state: volgende, ok: true };
}

export function stopMedia(state: MediaState, nu = Date.now()): MediaUitkomst {
  if (!state.bezig) return { state, ok: true };
  const volgende = metRevisie(state, {
    bezig: false,
    gepauzeerd: false,
    lopendSinds: null,
    tijd: looptijd(state, nu),
  });
  logToe(volgende, "De media is gestopt.", nu);
  return { state: volgende, ok: true };
}

/**
 * Opent elk moment waarvan de tijd voorbij is. De laatste wint, zodat een
 * gemist moment niet kort flitst voordat het volgende komt.
 */
function openVerlopenMomenten(
  state: MediaState,
  definitie: MediaDefinitie,
  nu: number,
): void {
  const verlopen = definitie.momenten.filter(
    (moment) =>
      moment.op >= 0 && moment.op <= state.tijd && !state.geopend.includes(moment.id),
  );
  for (const moment of verlopen) {
    state.geopend.push(moment.id);
    state.momentSinds[moment.id] = nu;
    state.actief = moment.id;
    logToe(state, `Moment "${moment.naam}" opent.`, nu);
  }
}

/**
 * Sluit het actieve moment als zijn duur voorbij is. De host kan een moment
 * ook eerder sluiten. Een moment zonder duur blijft staan.
 */
function sluitVerlopenMomenten(
  state: MediaState,
  definitie: MediaDefinitie,
  nu: number,
): void {
  if (!state.actief) return;
  const moment = definitie.momenten.find((item) => item.id === state.actief);
  if (!moment || moment.duur <= 0) return;
  const sinds = state.momentSinds[moment.id];
  if (sinds === undefined || nu - sinds < moment.duur) return;
  delete state.momentSinds[moment.id];
  state.actief = null;
  state.revisie += 1;
  logToe(state, `Moment "${moment.naam}" is klaar.`, nu);
}

export function tickMedia(
  state: MediaState,
  definitie: MediaDefinitie,
  nu = Date.now(),
): MediaState {
  if (!state.bezig || state.gepauzeerd) {
    if (!state.actief) return state;
    const stil = kopie(state);
    sluitVerlopenMomenten(stil, definitie, nu);
    return stil.revisie === state.revisie ? state : stil;
  }

  let volgende = kopie(state);
  let tijd = looptijd(volgende, nu);

  if (definitie.duur > 0 && tijd >= definitie.duur) {
    if (definitie.loop) {
      tijd = tijd % definitie.duur;
      volgende = metRevisie(volgende, {
        tijd,
        lopendSinds: nu,
        actief: null,
        geopend: [],
        momentSinds: {},
        zwart: false,
        sfeer: definitie.sfeer,
      });
      logToe(volgende, "De media herhaalt.", nu);
    } else {
      volgende = metRevisie(volgende, {
        bezig: false,
        gepauzeerd: false,
        tijd: definitie.duur,
        lopendSinds: null,
      });
      logToe(volgende, "De media is klaar.", nu);
      openVerlopenMomenten(volgende, definitie, nu);
      sluitVerlopenMomenten(volgende, definitie, nu);
      return volgende;
    }
  }

    volgende.tijd = tijd;
  volgende.lopendSinds = nu;
  volgende.revisie += 1;
  openVerlopenMomenten(volgende, definitie, nu);
  sluitVerlopenMomenten(volgende, definitie, nu);

  return volgende;
}

function openMomentIntern(
  state: MediaState,
  moment: MediaMoment,
  nu: number,
): MediaUitkomst {
  const volgende = kopie(state);
  if (!volgende.geopend.includes(moment.id)) volgende.geopend.push(moment.id);
  volgende.momentSinds[moment.id] = nu;
  volgende.actief = moment.id;
  volgende.revisie += 1;
  logToe(volgende, `Moment "${moment.naam}" opent.`, nu);
  return { state: volgende, ok: true };
}

export function openMoment(
  state: MediaState,
  definitie: MediaDefinitie,
  id: string,
  nu = Date.now(),
  forceren = false,
): MediaUitkomst {
  const moment = definitie.momenten.find((item) => item.id === id);
  if (!moment) return fout(state, "Onbekend moment.");
  if (!forceren && moment.op >= 0 && state.tijd < moment.op) {
    const seconden = Math.max(1, Math.round(moment.op / 1000));
    return fout(
      state,
      `Dit moment opent pas na ${seconden} seconden.`,
    );
  }
  return openMomentIntern(state, moment, nu);
}

export function sluitMoment(state: MediaState, nu = Date.now()): MediaUitkomst {
  const id = state.actief;
  if (!id) return { state, ok: true };
  const volgende = kopie(state);
  delete volgende.momentSinds[id];
  volgende.actief = null;
  volgende.revisie += 1;
  logToe(volgende, "Het moment is gesloten.", nu);
  return { state: volgende, ok: true };
}

export function volgendeMoment(
  state: MediaState,
  definitie: MediaDefinitie,
  nu = Date.now(),
): MediaUitkomst {
  if (definitie.momenten.length === 0) {
    return fout(state, "Dit pakket heeft geen momenten.");
  }
  const index = definitie.momenten.findIndex((item) => item.id === state.actief);
  const volgende =
    definitie.momenten[index + 1] ??
    definitie.momenten.find((item) => !state.geopend.includes(item.id)) ??
    definitie.momenten[0];
  return openMomentIntern(state, volgende!, nu);
}

export function herhaalMedia(
  state: MediaState,
  _definitie: MediaDefinitie,
  nu = Date.now(),
): MediaUitkomst {
  if (!state.bezig) return fout(state, "De media loopt niet.");
  const volgende = metRevisie(state, {
    tijd: 0,
    lopendSinds: nu,
    gepauzeerd: false,
    zwart: false,
    actief: null,
    geopend: [],
    momentSinds: {},
  });
  logToe(volgende, "De media begint opnieuw.", nu);
  return { state: volgende, ok: true };
}

export function zetZwart(state: MediaState, aan: boolean): MediaUitkomst {
  if (state.zwart === aan) return { state, ok: true };
  return { state: metRevisie(state, { zwart: aan }), ok: true };
}

export function zetOndertitels(state: MediaState, aan: boolean): MediaUitkomst {
  if (state.ondertitels === aan) return { state, ok: true };
  return { state: metRevisie(state, { ondertitels: aan }), ok: true };
}

export function zetSfeer(state: MediaState, sfeer: MediaSfeer): MediaUitkomst {
  if (!isMediaSfeer(sfeer)) return fout(state, "Onbekende sfeer.");
  if (state.sfeer === sfeer) return { state, ok: true };
  return { state: metRevisie(state, { sfeer }), ok: true };
}

const KLEUREN: Readonly<Record<MediaSfeer, MediaKleuren>> = {
  donker: { achtergrond: "#111411", tekst: "#f7f3ea", accent: "#e4572e" },
  neutraal: { achtergrond: "#f5f1e8", tekst: "#1f2a24", accent: "#1f5c40" },
  fel: { achtergrond: "#facc15", tekst: "#1f1a05", accent: "#b91c1c" },
  rood: { achtergrond: "#7f1d1d", tekst: "#fff7ed", accent: "#fca5a5" },
  groen: { achtergrond: "#14532d", tekst: "#f0fdf4", accent: "#86efac" },
};

export function mediaKleuren(sfeer: MediaSfeer): MediaKleuren {
  return KLEUREN[sfeer] ?? KLEUREN.donker;
}

function kanaal(waarde: number): number {
  const deel = waarde / 255;
  return deel <= 0.03928 ? deel / 12.92 : ((deel + 0.055) / 1.055) ** 2.4;
}

function luminantie(hex: string): number {
  const schoon = hex.replace("#", "");
  const volledig =
    schoon.length === 3
      ? schoon
          .split("")
          .map((teken) => `${teken}${teken}`)
          .join("")
      : schoon;
  const rood = Number.parseInt(volledig.slice(0, 2), 16);
  const groen = Number.parseInt(volledig.slice(2, 4), 16);
  const blauw = Number.parseInt(volledig.slice(4, 6), 16);
  return (
    0.2126 * kanaal(rood) + 0.7152 * kanaal(groen) + 0.0722 * kanaal(blauw)
  );
}

/** De WCAG-contrastverhouding tussen twee hexkleuren. */
export function contrastVerhouding(a: string, b: string): number {
  const hoogste = Math.max(luminantie(a), luminantie(b));
  const laagste = Math.min(luminantie(a), luminantie(b));
  return (hoogste + 0.05) / (laagste + 0.05);
}

export function mediaSamenvatting(
  state: MediaState,
  definitie: MediaDefinitie,
  cues: readonly MediaCue[] = [],
): MediaSamenvatting {
  const moment =
    definitie.momenten.find((item) => item.id === state.actief) ?? null;
  const voortgang =
    definitie.duur > 0
      ? Math.min(1, Math.max(0, state.tijd / definitie.duur))
      : 0;
  return {
    tijd: state.tijd,
    bezig: state.bezig,
    gepauzeerd: state.gepauzeerd,
    zwart: state.zwart,
    wachtOpStart: state.wachtOpStart,
    sfeer: state.sfeer,
    kleuren: mediaKleuren(state.sfeer),
    moment,
    voortgang,
    ondertitel: state.ondertitels ? (ondertitelBij(cues, state.tijd)?.tekst ?? "") : "",
  };
}

export function leesMediaState(basis: MediaState, waarde: unknown): MediaState {
  if (!isRecord(waarde)) return kopie(basis);
  const state = kopie(basis);
  state.bezig = waarde.bezig === true;
  state.gepauzeerd = waarde.gepauzeerd === true;
  state.zwart = waarde.zwart === true;
  state.wachtOpStart = waarde.wachtOpStart === true;
  state.ondertitels = typeof waarde.ondertitels === "boolean" ? waarde.ondertitels : true;
  state.tijd = isGetal(waarde.tijd) ? Math.max(0, waarde.tijd) : 0;
  state.lopendSinds = isGetal(waarde.lopendSinds) ? waarde.lopendSinds : null;
  state.sfeer = isMediaSfeer(waarde.sfeer) ? waarde.sfeer : basis.sfeer;
  state.actief = typeof waarde.actief === "string" ? waarde.actief : null;
  state.geopend = Array.isArray(waarde.geopend)
    ? waarde.geopend.filter((item): item is string => typeof item === "string")
    : [];
  state.momentSinds = {};
  if (isRecord(waarde.momentSinds)) {
    for (const [id, tijd] of Object.entries(waarde.momentSinds)) {
      if (isGetal(tijd)) state.momentSinds[id] = tijd;
    }
  }
  state.log = Array.isArray(waarde.log)
    ? waarde.log
        .filter(
          (regel): regel is Record<string, unknown> =>
            Boolean(regel) && typeof regel === "object",
        )
        .filter(
          (regel) => typeof regel.tekst === "string" && isGetal(regel.tijd),
        )
        .map((regel) => ({
          tekst: regel.tekst as string,
          tijd: regel.tijd as number,
        }))
    : [];
  state.revisie = isGetal(waarde.revisie)
    ? Math.max(1, Math.floor(waarde.revisie))
    : basis.revisie + 1;
  return state;
}
