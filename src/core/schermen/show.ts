/**
 * De showmotor. Alles is een pure functie van de definitie, de stand en de
 * klok. Daardoor kan de presentator elke knop indrukken zonder dat het scherm
 * uit de pas loopt, en kan een test de hele avond naspelen.
 */
import {
  legeShowState,
  type SchermProjectie,
  type SchermScène,
  type SchermenDefinitie,
  type ShowSnapshot,
  type ShowState,
} from "./types";

function scèneMetId(
  definitie: SchermenDefinitie,
  id: string | null,
): SchermScène | undefined {
  if (!id) return undefined;
  return definitie.scenes.find((scène) => scène.id === id);
}

/** Is dit een scène die op de presentator wacht? */
export function isWachtScène(scène: SchermScène): boolean {
  return scène.soort === "executie" || scène.soort === "testuitslag";
}

function wachtTotVoor(scène: SchermScène, nu: number): number | null {
  return scène.tijdvertraging > 0 ? nu + scène.tijdvertraging : null;
}

function metRevisie(state: ShowState, wijziging: Partial<ShowState>): ShowState {
  return { ...state, ...wijziging, revisie: state.revisie + 1 };
}

export function beginShow(
  definitie: SchermenDefinitie,
  nu: number,
): ShowState {
  const eerste = scèneMetId(definitie, definitie.volgorde[0] ?? null);
  return {
    ...legeShowState(),
    actief: eerste?.id ?? null,
    sinds: nu,
    wachtTot: eerste ? wachtTotVoor(eerste, nu) : null,
    automatischDoor: definitie.automatischDoor,
    revisie: eerste ? 1 : 0,
  };
}

export function huidigScherm(
  definitie: SchermenDefinitie,
  state: ShowState,
): SchermScène | undefined {
  return scèneMetId(definitie, state.actief);
}

export function volgendScherm(
  definitie: SchermenDefinitie,
  state: ShowState,
): SchermScène | undefined {
  const volgorde = definitie.volgorde;
  if (volgorde.length === 0) return undefined;
  const positie = state.actief ? volgorde.indexOf(state.actief) : -1;
  if (positie < 0) return scèneMetId(definitie, volgorde[0] ?? null);
  const volgende = volgorde[positie + 1];
  if (volgende) return scèneMetId(definitie, volgende);
  return definitie.loop
    ? scèneMetId(definitie, volgorde[0] ?? null)
    : undefined;
}

export function kiesScherm(
  definitie: SchermenDefinitie,
  state: ShowState,
  id: string,
  nu: number,
): ShowState {
  const scène = scèneMetId(definitie, id);
  if (!scène) return state;
  return metRevisie(state, {
    actief: scène.id,
    sinds: nu,
    wachtTot: wachtTotVoor(scène, nu),
    zwart: false,
  });
}

export function volgendeScherm(
  definitie: SchermenDefinitie,
  state: ShowState,
  nu: number,
): ShowState {
  const volgende = volgendScherm(definitie, state);
  if (volgende) return kiesScherm(definitie, state, volgende.id, nu);
  // Aan het einde van de show herstelt dezelfde knop een zwart beeld.
  if (state.zwart) return metRevisie(state, { zwart: false });
  return state;
}

export function vorigeScherm(
  definitie: SchermenDefinitie,
  state: ShowState,
  nu: number,
): ShowState {
  const volgorde = definitie.volgorde;
  if (volgorde.length === 0) return state;
  const positie = state.actief ? volgorde.indexOf(state.actief) : -1;
  const doel =
    positie > 0
      ? volgorde[positie - 1]
      : positie === 0
        ? volgorde[0]
        : volgorde[0];
  if (!doel) return state;
  return kiesScherm(definitie, state, doel, nu);
}

export function schakelZwart(
  _definitie: SchermenDefinitie,
  state: ShowState,
  _nu: number,
): ShowState {
  return metRevisie(state, { zwart: !state.zwart });
}

export function schakelPauze(
  _definitie: SchermenDefinitie,
  state: ShowState,
  _nu: number,
): ShowState {
  return metRevisie(state, { pauze: !state.pauze });
}

export function zetGeluid(state: ShowState, aan: boolean): ShowState {
  if (state.geluidAan === aan) return state;
  return metRevisie(state, { geluidAan: aan });
}

export function zetAutomatischDoor(
  state: ShowState,
  aan: boolean,
): ShowState {
  if (state.automatischDoor === aan) return state;
  return metRevisie(state, { automatischDoor: aan });
}

/**
 * Eén tik van de klok. Geeft dezelfde stand terug als er niets verandert,
 * zodat de aanroeper geen onnodige opslag of hertekening doet.
 */
export function tik(
  definitie: SchermenDefinitie,
  state: ShowState,
  nu: number,
): ShowState {
  if (!definitie.automatisch || state.pauze || state.zwart) return state;
  const scène = huidigScherm(definitie, state);
  if (!scène) return state;

  const start = state.wachtTot ?? state.sinds;
  if (nu < start) return state;
  if (isWachtScène(scène) && !state.automatischDoor) return state;
  if (nu - start < scène.tijdzichtbaar) return state;

  const volgende = volgendScherm(definitie, state);
  if (!volgende) return state;
  return kiesScherm(definitie, state, volgende.id, nu);
}

export function scèneProjectie(scène: SchermScène): SchermProjectie {
  return {
    id: scène.id,
    naam: scène.naam,
    soort: scène.soort,
    ...(scène.kleur ? { kleur: scène.kleur } : {}),
    ...(scène.boodschap ? { boodschap: scène.boodschap } : {}),
    ...(scène.beeld ? { beeld: scène.beeld } : {}),
    ...(scène.alt ? { alt: scène.alt } : {}),
    overgang: scène.overgang,
    ...(scène.geluid ? { geluid: scène.geluid } : {}),
  };
}

/** Alleen wat het projectievenster nodig heeft, zonder notities. */
export function showSnapshot(
  definitie: SchermenDefinitie,
  state: ShowState,
  volume: number,
): ShowSnapshot {
  const scène = huidigScherm(definitie, state);
  const volgende = volgendScherm(definitie, state);
  return {
    versie: 1,
    id: definitie.toolId,
    naam: definitie.naam,
    scene: scène ? scèneProjectie(scène) : null,
    volgende: volgende?.naam ?? null,
    zwart: state.zwart,
    pauze: state.pauze,
    automatisch: definitie.automatisch,
    sinds: state.sinds,
    wachtTot: state.wachtTot,
    revisie: state.revisie,
    geluidAan: state.geluidAan,
    volume: Math.min(1, Math.max(0, Number.isFinite(volume) ? volume : 0)),
  };
}
