import { afstandMeters, type Coordinaat } from "./coordinaat";
import type {
  SpeurtochtCheckpoint,
  SpeurtochtDefinitie,
  SpeurtochtState,
  SpeurtochtUitkomst,
  SpeurtochtVia,
} from "./types";

function isGetal(waarde: unknown): waarde is number {
  return typeof waarde === "number" && Number.isFinite(waarde);
}

function isRecord(waarde: unknown): waarde is Record<string, unknown> {
  return Boolean(waarde) && typeof waarde === "object" && !Array.isArray(waarde);
}

function kopie<T>(waarde: T): T {
  return JSON.parse(JSON.stringify(waarde)) as T;
}

function logToe(state: SpeurtochtState, tekst: string, tijd: number): void {
  state.log.push({ tijd, tekst });
}

function fout(state: SpeurtochtState, bericht: string): SpeurtochtUitkomst {
  return { state, ok: false, bericht };
}

export interface SpeurtochtStateOpties {
  nu?: number;
}

export function maakSpeurtochtState(
  definitie: SpeurtochtDefinitie,
  opties: SpeurtochtStateOpties = {},
): SpeurtochtState {
  const nu = opties.nu ?? Date.now();
  return {
    versie: 1,
    gestart: nu,
    gehaald: {},
    hints: [],
    log: [
      {
        tijd: nu,
        tekst: `Speurtocht "${definitie.naam}" gestart met ${definitie.checkpoints.length} checkpoints.`,
      },
    ],
    revisie: 1,
  };
}

export function checkpointGehaald(
  state: SpeurtochtState,
  checkpointId: string,
): boolean {
  return Boolean(state.gehaald[checkpointId]);
}

export function volgendeCheckpoint(
  state: SpeurtochtState,
  definitie: SpeurtochtDefinitie,
): SpeurtochtCheckpoint | undefined {
  for (const id of definitie.volgorde) {
    if (state.gehaald[id]) continue;
    const checkpoint = definitie.checkpoints.find((item) => item.id === id);
    if (checkpoint) return checkpoint;
  }
  return definitie.checkpoints.find((item) => !state.gehaald[item.id]);
}

export interface SpeurtochtVoortgang {
  gehaald: number;
  totaal: number;
}

export function voortgang(
  state: SpeurtochtState,
  definitie: SpeurtochtDefinitie,
): SpeurtochtVoortgang {
  return {
    gehaald: definitie.checkpoints.filter((item) => state.gehaald[item.id])
      .length,
    totaal: definitie.checkpoints.length,
  };
}

export interface SpeurtochtInvoer {
  code?: string;
  locatie?: Coordinaat;
  foto?: string;
  via?: SpeurtochtVia;
  actor?: string;
}

function codeKlopt(verwacht: string, gegeven: string | undefined): boolean {
  if (!verwacht.trim()) return false;
  if (typeof gegeven !== "string") return false;
  return (
    verwacht.trim().toLowerCase() === gegeven.trim().toLowerCase()
  );
}

function kiesVia(
  definitie: SpeurtochtDefinitie,
  checkpoint: SpeurtochtCheckpoint,
  invoer: SpeurtochtInvoer,
): SpeurtochtVia {
  if (invoer.via) return invoer.via;
  if (invoer.locatie) return "gps";
  if (invoer.foto) return "foto";
  return definitie.modus === "QR" ? "qr" : "code";
}

/**
 * Keurt één checkpoint goed. De volgorde is leidend. Een locatie is een
 * gemak: wie geen toestemming geeft, haalt het checkpoint met de code. Geeft
 * de speler wel een locatie, dan moet die binnen de radius vallen.
 */
export function keurCheckpointGoed(
  state: SpeurtochtState,
  definitie: SpeurtochtDefinitie,
  checkpointId: string,
  invoer: SpeurtochtInvoer = {},
  nu = Date.now(),
): SpeurtochtUitkomst {
  const checkpoint = definitie.checkpoints.find(
    (item) => item.id === checkpointId,
  );
  if (!checkpoint) return fout(state, "Onbekend checkpoint.");
  if (state.gehaald[checkpointId]) {
    return {
      state,
      ok: true,
      bericht: `${checkpoint.naam} is al gehaald.`,
    };
  }

  const volgende = volgendeCheckpoint(state, definitie);
  if (volgende && volgende.id !== checkpointId) {
    return fout(
      state,
      `${checkpoint.naam} is nog niet aan de beurt. Ga eerst naar ${volgende.naam}.`,
    );
  }

  const via = kiesVia(definitie, checkpoint, invoer);
  if (via === "host") {
    return pasToe(
      state,
      checkpoint,
      via,
      nu,
      invoer.actor ?? "Spelleider",
    );
  }

  if (invoer.locatie) {
    if (!checkpoint.locatie) {
      return fout(
        state,
        `${checkpoint.naam} heeft geen locatie. Gebruik de code.`,
      );
    }
    const afstand = afstandMeters(invoer.locatie, checkpoint.locatie);
    if (afstand > definitie.radius) {
      return fout(
        state,
        `De afstand tot ${checkpoint.naam} is ${afstand} meter. Je moet binnen ${definitie.radius} meter zijn.`,
      );
    }
  }

  const fotoNodig = checkpoint.foto || definitie.modus === "Foto";
  if (fotoNodig && !invoer.foto) {
    return fout(
      state,
      `Voor ${checkpoint.naam} is een foto als bewijs nodig.`,
    );
  }
  if (via === "foto" && !invoer.foto) {
    return fout(state, "Kies eerst een foto als bewijs.");
  }

  if (!codeKlopt(checkpoint.code, invoer.code)) {
    if (!checkpoint.code.trim()) {
      return fout(
        state,
        `${checkpoint.naam} heeft geen code. De spelleider kan het checkpoint vrijgeven.`,
      );
    }
    return fout(
      state,
      `De code voor ${checkpoint.naam} klopt niet.`,
    );
  }

  return pasToe(
    state,
    checkpoint,
    via,
    nu,
    invoer.actor ?? "Speler",
    invoer.foto,
  );
}

function pasToe(
  state: SpeurtochtState,
  checkpoint: SpeurtochtCheckpoint,
  via: SpeurtochtVia,
  nu: number,
  actor: string,
  foto?: string,
): SpeurtochtUitkomst {
  const volgende = kopie(state);
  volgende.gehaald[checkpoint.id] = {
    tijd: nu,
    via,
    ...(foto ? { foto } : {}),
  };
  volgende.revisie += 1;
  logToe(
    volgende,
    `${actor}: checkpoint "${checkpoint.naam}" gehaald via ${via}.`,
    nu,
  );
  return { state: volgende, ok: true };
}

export function gebruikSpeurtochtHint(
  state: SpeurtochtState,
  definitie: SpeurtochtDefinitie,
  checkpointId: string,
  speler: string,
  nu = Date.now(),
): SpeurtochtUitkomst {
  const checkpoint = definitie.checkpoints.find(
    (item) => item.id === checkpointId,
  );
  if (!checkpoint) return fout(state, "Onbekend checkpoint.");
  if (!checkpoint.hint.trim()) {
    return fout(state, `Voor ${checkpoint.naam} is geen hint.`);
  }
  if (state.hints.some((hint) => hint.checkpointId === checkpointId)) {
    return fout(state, "Deze hint is al gekocht.");
  }
  const volgende = kopie(state);
  const prijs = Math.max(0, checkpoint.hintKosten);
  volgende.hints.push({
    checkpointId,
    tijd: nu,
    speler: speler.trim() || "Speler",
    betaald: prijs,
  });
  volgende.revisie += 1;
  logToe(
    volgende,
    `${speler.trim() || "Speler"} kocht de hint voor "${checkpoint.naam}"${prijs > 0 ? ` voor ${prijs}` : ""}.`,
    nu,
  );
  return { state: volgende, ok: true, bericht: checkpoint.hint };
}

/** Leest een bewaarde stand zonder ooit te gooien. */
export function leesSpeurtochtState(
  basis: SpeurtochtState,
  waarde: unknown,
): SpeurtochtState {
  if (!isRecord(waarde)) return kopie(basis);
  const state = kopie(basis);
  if (isGetal(waarde.gestart)) state.gestart = waarde.gestart;
  state.gehaald = {};
  if (isRecord(waarde.gehaald)) {
    for (const [id, gehaald] of Object.entries(waarde.gehaald)) {
      if (!isRecord(gehaald)) continue;
      const via = gehaald.via;
      if (
        via !== "qr" &&
        via !== "gps" &&
        via !== "code" &&
        via !== "foto" &&
        via !== "host"
      ) {
        continue;
      }
      if (!isGetal(gehaald.tijd)) continue;
      state.gehaald[id] = {
        tijd: gehaald.tijd,
        via,
        ...(typeof gehaald.foto === "string" && gehaald.foto.trim()
          ? { foto: gehaald.foto }
          : {}),
      };
    }
  }
  state.hints = Array.isArray(waarde.hints)
    ? waarde.hints
        .filter(
          (hint): hint is Record<string, unknown> =>
            Boolean(hint) && typeof hint === "object",
        )
        .filter(
          (hint) =>
            typeof hint.checkpointId === "string" &&
            isGetal(hint.tijd) &&
            typeof hint.speler === "string",
        )
        .map((hint) => ({
          checkpointId: hint.checkpointId as string,
          tijd: hint.tijd as number,
          speler: hint.speler as string,
          betaald: isGetal(hint.betaald) ? Math.max(0, hint.betaald) : 0,
        }))
    : [];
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
  state.revisie = basis.revisie + 1;
  return state;
}
