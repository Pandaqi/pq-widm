import type {
  MolboekjeDefinitie,
  MolboekjeFinale,
  MolboekjeNotitie,
  MolboekjeSamenvattingData,
  MolboekjeState,
  MolboekjeUitkomst,
  MolboekjeVerdachte,
  MolboekjeVrijeNotitie,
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

function logToe(state: MolboekjeState, tekst: string, tijd: number): void {
  state.log.push({ tijd, tekst });
}

function fout(state: MolboekjeState, bericht: string): MolboekjeUitkomst {
  return { state, ok: false, bericht };
}

export function maakMolboekjeState(
  definitie: MolboekjeDefinitie,
  spelers: string[],
  nu = Date.now(),
): MolboekjeState {
  const boekjes: Record<string, MolboekjeNotitie[]> = {};
  const notities: Record<string, MolboekjeVrijeNotitie[]> = {};
  for (const speler of spelers) {
    if (!speler.trim()) continue;
    boekjes[speler] = [];
    notities[speler] = [];
  }
  return {
    versie: 1,
    toolId: definitie.toolId,
    boekjes,
    notities,
    pins: {},
    log: [{ tijd: nu, tekst: `${definitie.naam} klaar.` }],
    revisie: 1,
  };
}

function pinKlopt(pin: string): boolean {
  return /^\d{4}$/.test(pin);
}

export function heeftMolboekjePin(
  state: MolboekjeState,
  speler: string,
): boolean {
  return Boolean(state.pins[speler.trim()]);
}

export function molboekjePinKlopt(
  state: MolboekjeState,
  speler: string,
  pin: string,
): boolean {
  const bewaard = state.pins[speler.trim()];
  return Boolean(bewaard) && bewaard === pin;
}

/** De speler kiest zelf een pincode voordat het boekje opengaat. */
export function stelMolboekjePinIn(
  state: MolboekjeState,
  speler: string,
  pin: string,
  nu = Date.now(),
): MolboekjeUitkomst {
  const naam = speler.trim();
  if (!naam || !(naam in state.boekjes)) {
    return fout(state, "Kies eerst een speler.");
  }
  if (!pinKlopt(pin)) {
    return fout(state, "Kies een pincode van precies vier cijfers.");
  }
  if (state.pins[naam]) {
    return fout(state, "Deze speler heeft al een pincode.");
  }
  const volgende = kopie(state);
  volgende.pins[naam] = pin;
  volgende.revisie += 1;
  logToe(volgende, `${naam} stelde een pincode in.`, nu);
  return { state: volgende, ok: true };
}

/** De host kan een vergeten pincode wissen. De notities blijven staan. */
export function resetMolboekjePin(
  state: MolboekjeState,
  speler: string,
  nu = Date.now(),
): MolboekjeUitkomst {
  const naam = speler.trim();
  if (!naam || !state.pins[naam]) {
    return fout(state, "Deze speler heeft geen pincode.");
  }
  const volgende = kopie(state);
  delete volgende.pins[naam];
  volgende.revisie += 1;
  logToe(volgende, `De spelleider wiste de pincode van ${naam}.`, nu);
  return { state: volgende, ok: true };
}

/** Alleen het boekje van deze speler. De host krijgt nooit een ander boekje. */
export function mijnBoekje(
  state: MolboekjeState,
  speler: string,
): MolboekjeNotitie[] {
  return kopie(state.boekjes[speler] ?? []);
}

function notitieTeller(state: MolboekjeState): number {
  return Object.values(state.boekjes).reduce(
    (som, notities) => som + notities.length,
    0,
  );
}

/** Het aantal vrije notities dat spelers zelf schreven. */
export function vrijeNotitieTelling(state: MolboekjeState): number {
  return Object.values(state.notities ?? {}).reduce(
    (som, notities) => som + notities.length,
    0,
  );
}

export interface MolboekjeNotitieInvoer {
  over?: string;
  tekst?: string;
  geld?: number;
  stem?: string;
}

/** Een speler voegt een vrije notitie toe: over iemand, met geld of een stem. */
export function voegVrijeNotitieToe(
  state: MolboekjeState,
  speler: string,
  invoer: MolboekjeNotitieInvoer,
  nu = Date.now(),
): MolboekjeUitkomst {
  const naam = speler.trim();
  if (!naam || !(naam in state.boekjes)) {
    return fout(state, "Kies eerst een speler.");
  }
  const over = (invoer.over ?? "").trim().slice(0, 120);
  const tekst = (invoer.tekst ?? "").trim().slice(0, 500);
  const stem = (invoer.stem ?? "").trim().slice(0, 120);
  const geld = Math.max(0, Math.trunc(invoer.geld ?? 0));
  if (!tekst && !stem && geld === 0) {
    return fout(state, "Vul een notitie, een bedrag of een stem in.");
  }
  const volgende = kopie(state);
  const notities = volgende.notities ?? {};
  const lijst = notities[naam] ?? [];
  lijst.push({
    id: `vrij-${nu.toString(36)}-${volgende.revisie + 1}`,
    over,
    tekst,
    geld,
    stem,
    tijd: nu,
  });
  notities[naam] = lijst;
  volgende.notities = notities;
  volgende.revisie += 1;
  logToe(
    volgende,
    `${naam} schreef een notitie${over ? ` over ${over}` : ""}.`,
    nu,
  );
  return { state: volgende, ok: true };
}

/** Alleen de eigen vrije notities. */
export function mijnVrijeNotities(
  state: MolboekjeState,
  speler: string,
): MolboekjeVrijeNotitie[] {
  return kopie(state.notities?.[speler] ?? []).sort(
    (a, b) => a.tijd - b.tijd,
  );
}

/** Verwijdert één vrije notitie van de eigen speler. */
export function verwijderVrijeNotitie(
  state: MolboekjeState,
  speler: string,
  notitieId: string,
  nu = Date.now(),
): MolboekjeUitkomst {
  const naam = speler.trim();
  const lijst = state.notities?.[naam];
  if (!naam || !lijst) return fout(state, "Kies eerst een speler.");
  if (!lijst.some((notitie) => notitie.id === notitieId)) {
    return fout(state, "Deze notitie bestaat niet meer.");
  }
  const volgende = kopie(state);
  const notities = volgende.notities ?? {};
  notities[naam] = (notities[naam] ?? []).filter(
    (notitie) => notitie.id !== notitieId,
  );
  volgende.notities = notities;
  volgende.revisie += 1;
  logToe(volgende, `${naam} verwijderde een notitie.`, nu);
  return { state: volgende, ok: true };
}

export function noteerVerdachte(
  state: MolboekjeState,
  definitie: MolboekjeDefinitie,
  speler: string,
  verdachte: string,
  ronde: number,
  reden: string,
  nu = Date.now(),
): MolboekjeUitkomst {
  const naam = speler.trim();
  const doelwit = verdachte.trim();
  if (!naam || !(naam in state.boekjes)) {
    return fout(state, "Kies eerst een speler.");
  }
  if (!doelwit) return fout(state, "Kies wie je verdenkt.");
  if (doelwit === naam) return fout(state, "Je kunt jezelf niet verdenken.");
  if (!(doelwit in state.boekjes)) {
    return fout(state, "Kies een speler uit dit spel.");
  }
  if (!Number.isInteger(ronde) || ronde < 1) {
    return fout(state, "Kies een ronde.");
  }
  if (definitie.rondes.length > 0 && ronde > definitie.rondes.length) {
    return fout(state, "Die ronde bestaat niet.");
  }
  const volgende = kopie(state);
  const boekje = volgende.boekjes[naam] ?? [];
  const bestaand = boekje.findIndex((notitie) => notitie.ronde === ronde);
  const schoon = (definitie.reden ? reden : "").trim().slice(0, 500);
  if (bestaand >= 0) {
    boekje[bestaand] = {
      ...boekje[bestaand]!,
      verdachte: doelwit,
      reden: schoon,
      tijd: nu,
    };
    volgende.revisie += 1;
    logToe(
      volgende,
      `${naam} wijzigde de notitie voor ronde ${ronde}.`,
      nu,
    );
  } else {
    boekje.push({
      id: `notitie-${notitieTeller(volgende) + 1}`,
      ronde,
      verdachte: doelwit,
      reden: schoon,
      tijd: nu,
    });
    volgende.revisie += 1;
    logToe(volgende, `${naam} noteerde een verdachte voor ronde ${ronde}.`, nu);
  }
  boekje.sort((a, b) => a.ronde - b.ronde);
  volgende.boekjes[naam] = boekje;
  return { state: volgende, ok: true };
}

function telVerdachten(
  notities: readonly MolboekjeNotitie[],
): MolboekjeVerdachte[] {
  const telling = new Map<string, number>();
  for (const notitie of notities) {
    telling.set(notitie.verdachte, (telling.get(notitie.verdachte) ?? 0) + 1);
  }
  return [...telling.entries()]
    .map(([naam, aantal]) => ({ naam, aantal }))
    .sort((a, b) => b.aantal - a.aantal || a.naam.localeCompare(b.naam));
}

/** Alleen aantallen. Nooit een reden, nooit een los boekje. */
export function molboekjeSamenvatting(
  state: MolboekjeState,
): MolboekjeSamenvattingData {
  const alle = Object.values(state.boekjes).flat();
  return {
    spelers: Object.keys(state.boekjes).length,
    notities: alle.length,
    verdachten: telVerdachten(alle),
  };
}

/**
 * De finale leest de laatste notitie per speler. Zo weegt een oude verdenking
 * niet zwaarder dan iemands laatste keuze. Redenen blijven thuis.
 */
export function finaleSamenvatting(state: MolboekjeState): MolboekjeFinale {
  const laatste: MolboekjeNotitie[] = [];
  for (const notities of Object.values(state.boekjes)) {
    if (notities.length === 0) continue;
    const sorted = [...notities].sort(
      (a, b) => a.ronde - b.ronde || a.tijd - b.tijd,
    );
    laatste.push(sorted[sorted.length - 1]!);
  }
  return {
    notities: laatste.length,
    verdachten: telVerdachten(laatste),
    klaar: laatste.length > 0,
  };
}

export function exporteerMolboekje(
  state: MolboekjeState,
  speler: string,
): string {
  const verdachtes = state.boekjes[speler] ?? [];
  const vrije = mijnVrijeNotities(state, speler);
  const regels = [`Molboekje van ${speler}`, ""];
  if (verdachtes.length === 0 && vrije.length === 0) {
    regels.push("Nog geen notities.");
    return regels.join("\n");
  }
  for (const notitie of [...verdachtes].sort((a, b) => a.ronde - b.ronde)) {
    regels.push(`Ronde ${notitie.ronde}: ${notitie.verdachte}`);
    if (notitie.reden) regels.push(`Waarom: ${notitie.reden}`);
    regels.push("");
  }
  if (vrije.length > 0) {
    regels.push("Notities per persoon", "");
    for (const notitie of vrije) {
      regels.push(notitie.over || "Hele avond");
      if (notitie.tekst) regels.push(notitie.tekst);
      if (notitie.geld > 0) regels.push(`Geld: ${notitie.geld}`);
      if (notitie.stem) regels.push(`Stem: ${notitie.stem}`);
      regels.push("");
    }
  }
  return regels.join("\n").trimEnd();
}

/** Alle boekjes achter elkaar, voor de afterparty of het archief. */
export function exporteerAlleMolboekjes(state: MolboekjeState): string {
  const namen = Object.keys(state.boekjes);
  if (namen.length === 0) return "Nog geen molboekjes.";
  return namen
    .map((naam) => exporteerMolboekje(state, naam))
    .join("\n\n---\n\n");
}

export function leesMolboekjeState(
  basis: MolboekjeState,
  waarde: unknown,
): MolboekjeState {
  if (!isRecord(waarde)) return kopie(basis);
  const state = kopie(basis);
  const nieuweNotities: Record<string, MolboekjeVrijeNotitie[]> = {};
  state.boekjes = {};
  state.pins = {};
  for (const speler of Object.keys(basis.boekjes)) {
    state.boekjes[speler] = [];
    nieuweNotities[speler] = [];
  }
  if (isRecord(waarde.boekjes)) {
    for (const speler of Object.keys(basis.boekjes)) {
      const notities = waarde.boekjes[speler];
      state.boekjes[speler] = Array.isArray(notities)
        ? notities
            .filter(
              (notitie): notitie is Record<string, unknown> =>
                Boolean(notitie) && typeof notitie === "object",
            )
            .filter(
              (notitie) =>
                typeof notitie.id === "string" &&
                typeof notitie.verdachte === "string" &&
                isGetal(notitie.ronde) &&
                isGetal(notitie.tijd),
            )
            .map((notitie) => ({
              id: notitie.id as string,
              ronde: Math.max(1, Math.trunc(notitie.ronde as number)),
              verdachte: notitie.verdachte as string,
              reden: typeof notitie.reden === "string" ? notitie.reden : "",
              tijd: notitie.tijd as number,
            }))
            .sort((a, b) => a.ronde - b.ronde)
        : [];
    }
  }
  if (isRecord(waarde.notities)) {
    for (const speler of Object.keys(state.boekjes)) {
      const notities = waarde.notities[speler];
      nieuweNotities[speler] = Array.isArray(notities)
        ? notities
            .filter(
              (notitie): notitie is Record<string, unknown> =>
                Boolean(notitie) && typeof notitie === "object",
            )
            .filter(
              (notitie) =>
                typeof notitie.id === "string" && isGetal(notitie.tijd),
            )
            .map((notitie) => ({
              id: notitie.id as string,
              over:
                typeof notitie.over === "string" ? notitie.over : "",
              tekst:
                typeof notitie.tekst === "string" ? notitie.tekst : "",
              geld: isGetal(notitie.geld) ? Math.max(0, notitie.geld) : 0,
              stem: typeof notitie.stem === "string" ? notitie.stem : "",
              tijd: notitie.tijd as number,
            }))
            .sort((a, b) => a.tijd - b.tijd)
        : [];
    }
  }
  state.notities = nieuweNotities;
  if (isRecord(waarde.pins)) {
    for (const speler of Object.keys(state.boekjes)) {
      const pin = waarde.pins[speler];
      if (typeof pin === "string" && pinKlopt(pin)) {
        state.pins[speler] = pin;
      }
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
  state.revisie = basis.revisie + 1;
  return state;
}
