import type {
  Inzending,
  InzendingDefinitie,
  InzendingOpdracht,
  InzendingSoort,
  InzendingState,
  InzendingUitkomst,
} from "./types";

/** Welk medium een bestandstype is. Onbekend telt als foto. */
export function soortVanType(type: string): InzendingSoort {
  const schoon = type.toLowerCase();
  if (schoon.startsWith("audio/")) return "audio";
  if (schoon.startsWith("video/")) return "video";
  return "foto";
}

/** Het Nederlandse woord bij een soort. */
export function soortLabel(soort: InzendingSoort): string {
  switch (soort) {
    case "foto":
      return "foto";
    case "video":
      return "video";
    case "audio":
      return "audio";
  }
}

function isGetal(waarde: unknown): waarde is number {
  return typeof waarde === "number" && Number.isFinite(waarde);
}

function isRecord(waarde: unknown): waarde is Record<string, unknown> {
  return Boolean(waarde) && typeof waarde === "object" && !Array.isArray(waarde);
}

function kopie<T>(waarde: T): T {
  return JSON.parse(JSON.stringify(waarde)) as T;
}

function logToe(state: InzendingState, tekst: string, tijd: number): void {
  state.log.push({ tijd, tekst });
}

function fout(state: InzendingState, bericht: string): InzendingUitkomst {
  return { state, ok: false, bericht };
}

export function maakInzendingState(
  definitie: InzendingDefinitie,
  nu = Date.now(),
): InzendingState {
  return {
    versie: 1,
    toolId: definitie.toolId,
    inzendingen: [],
    log: [
      {
        tijd: nu,
        tekst: `${definitie.naam} gestart met maximaal ${definitie.maxInzendingen} inzendingen van ${Math.round(definitie.maxBytes / 1024 / 1024)} MB.`,
      },
    ],
    revisie: 1,
  };
}

export interface InzendingInvoer {
  speler: string;
  opdrachtId?: string;
  bestandsnaam: string;
  type: string;
  bytes: number;
  duur?: number;
}

function typeKlopt(soorten: readonly InzendingSoort[], type: string): boolean {
  const schoon = type.toLowerCase();
  if (schoon.startsWith("image/")) return soorten.includes("foto");
  if (schoon.startsWith("video/")) return soorten.includes("video");
  if (schoon.startsWith("audio/")) return soorten.includes("audio");
  return false;
}

function typeFout(soorten: readonly InzendingSoort[]): string {
  const namen = soorten.map((soort) => soortLabel(soort));
  if (namen.length === 1) return `Kies een ${namen[0]}, geen ander bestand.`;
  return `Kies een ${namen.slice(0, -1).join(", ")} of ${namen.at(-1)}, geen ander bestand.`;
}

function opdrachtVoorSpeler(
  definitie: InzendingDefinitie,
  speler: string,
  opdrachtId?: string,
): { opdracht?: InzendingOpdracht; bericht?: string } {
  const norm = (waarde: string): string => waarde.trim().toLowerCase();
  const past = (opdracht: InzendingOpdracht): boolean => {
    const voor = opdracht.voor.trim();
    return !voor || norm(voor) === "iedereen" || norm(voor) === norm(speler);
  };
  if (opdrachtId) {
    const gevonden = definitie.opdrachten.find(
      (item) => item.id === opdrachtId,
    );
    if (!gevonden) return { bericht: "Kies een bestaande opdracht." };
    if (!past(gevonden)) {
      return {
        bericht: `Deze opdracht is alleen voor ${gevonden.voor.trim()}.`,
      };
    }
    return { opdracht: gevonden };
  }
  const gevonden = definitie.opdrachten.find(past);
  if (!gevonden && definitie.opdrachten.length > 0) {
    return { bericht: "Er is geen opdracht voor jou. Vraag de spelleider om hulp." };
  }
  return { opdracht: gevonden };
}

export function voegInzendingToe(
  state: InzendingState,
  definitie: InzendingDefinitie,
  invoer: InzendingInvoer,
  nu = Date.now(),
): InzendingUitkomst {
  const speler = invoer.speler.trim();
  if (!speler) return fout(state, "Kies eerst een speler.");
  if (state.inzendingen.length >= definitie.maxInzendingen) {
    return fout(
      state,
      `De galerij is vol. Er mogen maximaal ${definitie.maxInzendingen} inzendingen in.`,
    );
  }
  const soorten = definitie.soorten ?? [definitie.soort];
  if (!typeKlopt(soorten, invoer.type)) {
    return fout(state, typeFout(soorten));
  }
  if (!isGetal(invoer.bytes) || invoer.bytes <= 0) {
    return fout(state, "Dit bestand is leeg.");
  }
  if (invoer.bytes > definitie.maxBytes) {
    const mb = Math.round(definitie.maxBytes / 1024 / 1024);
    return fout(
      state,
      `Dit bestand is groter dan ${mb} MB. Verklein het bestand en probeer opnieuw.`,
    );
  }
  const soort = soortVanType(invoer.type);
  if (
    (soort === "video" || soort === "audio") &&
    isGetal(invoer.duur) &&
    invoer.duur > definitie.maxDuur
  ) {
    return fout(
      state,
      `Deze ${soortLabel(soort)} is langer dan ${Math.round(
        definitie.maxDuur / 1000,
      )} seconden.`,
    );
  }

  const gekozen = opdrachtVoorSpeler(definitie, speler, invoer.opdrachtId);
  if (gekozen.bericht) return fout(state, gekozen.bericht);
  const opdracht = gekozen.opdracht;

  const volgende = kopie(state);
  // Foto, video en audio hebben elk een eigen opslag. Zonder het hulpmiddel
  // in het id zouden twee inzendingen elkaars bytes overschrijven.
  const voorvoegsel = `inzending-${definitie.toolId
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-") || "media"}`;
  let nummer = volgende.inzendingen.length + 1;
  while (
    volgende.inzendingen.some(
      (item) => item.id === `${voorvoegsel}-${nummer}`,
    )
  ) {
    nummer += 1;
  }
  const inzending: Inzending = {
    id: `${voorvoegsel}-${nummer}`,
    opdrachtId: opdracht?.id ?? "",
    speler,
    bestandsnaam: invoer.bestandsnaam.trim() || "inzending",
    type: invoer.type.trim(),
    bytes: Math.trunc(invoer.bytes),
    ...(isGetal(invoer.duur) ? { duur: Math.max(0, Math.trunc(invoer.duur)) } : {}),
    tijd: nu,
    cijfer: null,
    winnaar: false,
    notitie: "",
  };
  volgende.inzendingen.push(inzending);
  volgende.revisie += 1;
  logToe(
    volgende,
    `${speler} stuurde een ${soortLabel(soort)} in${
      opdracht ? ` voor "${opdracht.naam}"` : ""
    }.`,
    nu,
  );
  return { state: volgende, ok: true };
}

export function beoordeelInzending(
  state: InzendingState,
  id: string,
  cijfer: number,
  nu = Date.now(),
): InzendingUitkomst {
  const doel = state.inzendingen.find((item) => item.id === id);
  if (!doel) return fout(state, "Onbekende inzending.");
  if (!isGetal(cijfer) || cijfer < 1 || cijfer > 5) {
    return fout(state, "Geef een cijfer van 1 tot 5.");
  }
  const volgende = kopie(state);
  const inzending = volgende.inzendingen.find((item) => item.id === id)!;
  inzending.cijfer = Math.trunc(cijfer);
  volgende.revisie += 1;
  logToe(
    volgende,
    `${inzending.speler} kreeg een ${inzending.cijfer} voor de ${inzending.bestandsnaam}.`,
    nu,
  );
  return { state: volgende, ok: true };
}

export function kiesInzendingWinnaar(
  state: InzendingState,
  id: string,
  nu = Date.now(),
): InzendingUitkomst {
  const doel = state.inzendingen.find((item) => item.id === id);
  if (!doel) return fout(state, "Onbekende inzending.");
  const volgende = kopie(state);
  for (const inzending of volgende.inzendingen) {
    inzending.winnaar = inzending.id === id;
  }
  volgende.revisie += 1;
  logToe(volgende, `${doel.speler} won de opdracht.`, nu);
  return { state: volgende, ok: true };
}

export function verwijderInzending(
  state: InzendingState,
  id: string,
  nu = Date.now(),
): InzendingUitkomst {
  const doel = state.inzendingen.find((item) => item.id === id);
  if (!doel) return fout(state, "Onbekende inzending.");
  const volgende = kopie(state);
  volgende.inzendingen = volgende.inzendingen.filter((item) => item.id !== id);
  volgende.revisie += 1;
  logToe(volgende, `${doel.speler} verwijderde een inzending.`, nu);
  return { state: volgende, ok: true };
}

export function inzendingenVoor(
  state: InzendingState,
  speler: string,
): Inzending[] {
  return state.inzendingen.filter((item) => item.speler === speler);
}

export function gemiddeldeCijfer(
  state: InzendingState,
  id: string,
): number | null {
  const inzending = state.inzendingen.find((item) => item.id === id);
  return inzending?.cijfer ?? null;
}

export interface InzendingSamenvatting {
  aantal: number;
  perSpeler: Record<string, number>;
  winnaar: string | null;
  gemiddelde: number | null;
}

export function inzendingSamenvatting(
  state: InzendingState,
): InzendingSamenvatting {
  const perSpeler: Record<string, number> = {};
  let som = 0;
  let cijfers = 0;
  let winnaar: string | null = null;
  for (const inzending of state.inzendingen) {
    perSpeler[inzending.speler] = (perSpeler[inzending.speler] ?? 0) + 1;
    if (inzending.cijfer !== null) {
      som += inzending.cijfer;
      cijfers += 1;
    }
    if (inzending.winnaar) winnaar = inzending.speler;
  }
  return {
    aantal: state.inzendingen.length,
    perSpeler,
    winnaar,
    gemiddelde: cijfers > 0 ? Math.round((som / cijfers) * 10) / 10 : null,
  };
}

export function leesInzendingState(
  basis: InzendingState,
  waarde: unknown,
): InzendingState {
  if (!isRecord(waarde)) return kopie(basis);
  const state = kopie(basis);
  state.inzendingen = Array.isArray(waarde.inzendingen)
    ? waarde.inzendingen
        .filter(
          (item): item is Record<string, unknown> =>
            Boolean(item) && typeof item === "object",
        )
        .filter(
          (item) =>
            typeof item.id === "string" &&
            typeof item.speler === "string" &&
            typeof item.bestandsnaam === "string" &&
            isGetal(item.bytes) &&
            isGetal(item.tijd),
        )
        .map((item) => ({
          id: item.id as string,
          opdrachtId:
            typeof item.opdrachtId === "string" ? item.opdrachtId : "",
          speler: item.speler as string,
          bestandsnaam: item.bestandsnaam as string,
          type: typeof item.type === "string" ? item.type : "",
          bytes: Math.max(0, item.bytes as number),
          ...(isGetal(item.duur) ? { duur: Math.max(0, item.duur) } : {}),
          tijd: item.tijd as number,
          cijfer:
            isGetal(item.cijfer) && item.cijfer >= 1 && item.cijfer <= 5
              ? Math.trunc(item.cijfer)
              : null,
          winnaar: item.winnaar === true,
          notitie: typeof item.notitie === "string" ? item.notitie : "",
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
