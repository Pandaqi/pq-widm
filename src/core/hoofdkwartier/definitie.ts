/**
 * Leest het `### Hoofdkwartier`-blok uit een pakket. De sleutels en
 * kanaalrecords worden hier een definitie met gewone namen. De definitie vult
 * bij de start de staat; daarna kan de host alles in de staat aanpassen.
 */
import { maakId, normaliseer, uniekId } from "../widm/normaliseer";
import type { WidmPakket, WidmRecord, WidmTool } from "../widm/types";
import type {
  HoofdkwartierBron,
  HoofdkwartierDefinitie,
  HoofdkwartierInstellingen,
  HoofdkwartierKanaalDefinitie,
} from "./types";

export interface HoofdkwartierBasis {
  toolId: string;
  toolNaam: string;
  naam: string;
}

const KWALITEITEN: Readonly<Record<string, { breedte: number; hoogte: number }>> =
  {
    "360p": { breedte: 640, hoogte: 360 },
    "480p": { breedte: 640, hoogte: 480 },
    "720p": { breedte: 1280, hoogte: 720 },
    "1080p": { breedte: 1920, hoogte: 1080 },
  };

export const STANDAARD_KANAAL_STATUSSEN = ["Bezig", "Klaar"] as const;

function tekst(waarde: unknown): string {
  return typeof waarde === "string" ? waarde.trim() : "";
}

function jaNee(waarde: unknown, standaard: boolean): boolean {
  return typeof waarde === "boolean" ? waarde : standaard;
}

function getal(waarde: unknown, standaard: number, min = 0): number {
  return typeof waarde === "number" && Number.isFinite(waarde) && waarde >= min
    ? Math.floor(waarde)
    : standaard;
}

function lijst(waarde: unknown): string[] {
  if (!Array.isArray(waarde)) return [];
  return waarde
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

function bron(waarde: unknown): HoofdkwartierBron {
  const schoon = normaliseer(tekst(waarde));
  if (schoon === "scherm") return "scherm";
  if (schoon === "beide") return "beide";
  return "camera";
}

/** De pixelmaat bij een kwaliteit. Onbekend valt terug op 480p. */
export function kwaliteitAfmetingen(
  kwaliteit: string,
  breedte: number,
  hoogte: number,
): { width: number; height: number } {
  if (kwaliteit === "eigen") {
    return {
      width: breedte > 0 ? Math.floor(breedte) : 640,
      height: hoogte > 0 ? Math.floor(hoogte) : 480,
    };
  }
  const maat = KWALITEITEN[kwaliteit] ?? KWALITEITEN["480p"]!;
  return { width: maat.breedte, height: maat.hoogte };
}

export type HoofdkwartierContext =
  | "ok"
  | "geenMedia"
  | "geenBeveiligdeContext";

/**
 * Camera's werken alleen in een beveiligde context. Dit is een technische
 * controle, geen preek: de app zegt gewoon wat wel en niet werkt.
 */
export function hoofdkwartierContext(invoer: {
  protocol: string;
  hostname: string;
  heeftMediaDevices: boolean;
}): HoofdkwartierContext {
  if (!invoer.heeftMediaDevices) return "geenMedia";
  const lokaal =
    invoer.hostname === "localhost" ||
    invoer.hostname === "127.0.0.1" ||
    invoer.hostname === "[::1]";
  if (invoer.protocol === "https:" || (invoer.protocol === "http:" && lokaal)) {
    return "ok";
  }
  return "geenBeveiligdeContext";
}

function kanaalVanRecord(
  record: WidmRecord,
  index: number,
  bestaande: Set<string>,
  standaard: HoofdkwartierInstellingen,
): HoofdkwartierKanaalDefinitie {
  const waarden = record.waarden;
  const naam = tekst(record.naam) || `Camera ${index + 1}`;
  const id = uniekId(maakId(naam), bestaande);
  bestaande.add(id);
  const statussen = lijst(waarden.status);
  return {
    id,
    naam,
    bron: bron(waarden.bron),
    camera: jaNee(waarden.camera, standaard.video),
    audio: jaNee(waarden.audio, standaard.audio),
    chat: jaNee(waarden.chat, standaard.chat),
    notitie: tekst(waarden.notitie),
    statussen: statussen.length > 0 ? statussen : [...STANDAARD_KANAAL_STATUSSEN],
    spelers: lijst(waarden.spelers),
    opnemen: jaNee(waarden.opnemen, standaard.opnemen),
    kleur: tekst(waarden.kleur),
    apparaten: getal(waarden.apparaten, 0, 0),
  };
}

function kanaalRecords(toolRecords: readonly WidmRecord[]): WidmRecord[] {
  return toolRecords.filter(
    (record) => normaliseer(record.soort) === "kanaal",
  );
}

/**
 * De volgorde uit `Volgorde` gaat voor. Onbekende namen worden overgeslagen en
 * kanalen die niet genoemd zijn komen daarna in de volgorde van het bestand.
 */
function sorteerKanalen(
  kanalen: HoofdkwartierKanaalDefinitie[],
  volgorde: string[],
): HoofdkwartierKanaalDefinitie[] {
  if (volgorde.length === 0) return kanalen;
  const gekozen: HoofdkwartierKanaalDefinitie[] = [];
  for (const naam of volgorde) {
    const kanaal = kanalen.find(
      (item) => normaliseer(item.naam) === normaliseer(naam),
    );
    if (kanaal && !gekozen.includes(kanaal)) gekozen.push(kanaal);
  }
  return [...gekozen, ...kanalen.filter((kanaal) => !gekozen.includes(kanaal))];
}

export function hoofdkwartierDefinitieVanWaarden(
  waarden: Record<string, unknown>,
  basis: HoofdkwartierBasis,
): HoofdkwartierDefinitie {
  const problemen: string[] = [];
  const kwaliteit = tekst(waarden.kwaliteit) || "480p";
  const eigenBreedte = getal(waarden.breedte, 640, 1);
  const eigenHoogte = getal(waarden.hoogte, 480, 1);
  const maat = kwaliteitAfmetingen(
    kwaliteit,
    eigenBreedte,
    eigenHoogte,
  );
  if (kwaliteit === "eigen" && (eigenBreedte <= 0 || eigenHoogte <= 0)) {
    problemen.push(
      "Kwaliteit staat op eigen, maar Breedte of Hoogte is ongeldig. De app gebruikt 640 bij 480.",
    );
  }

  const instellingen: HoofdkwartierInstellingen = {
    video: jaNee(waarden.video, true),
    audio: jaNee(waarden.audio, true),
    opnemen: jaNee(waarden.opnemen, true),
    indicator: jaNee(waarden.indicator, false),
    maxDuur: getal(waarden.maxduur, 0, 0),
    kwaliteit,
    breedte: maat.width,
    hoogte: maat.height,
    fps: getal(waarden.fps, 15, 1),
    kolommen: getal(waarden.kolommen, 0, 0),
    tegel: tekst(waarden.tegel) || "normaal",
    toonLabels: jaNee(waarden.toonlabels, true),
    toonKlok: jaNee(waarden.toonklok, true),
    toonStatus: jaNee(waarden.toonstatus, true),
    chat: jaNee(waarden.chat, true),
    notities: jaNee(waarden.notities, true),
    zelfkiezen: jaNee(waarden.zelfkiezen, true),
    opslag: jaNee(waarden.opslag, true),
    raster: jaNee(waarden.raster, true),
    maxTekens: getal(waarden.maxtekens, 500, 0),
    geschiedenis: getal(waarden.geschiedenis, 0, 0),
    maxOpnames: getal(waarden.maxopnames, 0, 0),
    welkom: tekst(waarden.welkom),
  };

  const aantal = getal(waarden.kanalen, 4, 0);
  const bestaande = new Set<string>();
  const kanalen = Array.from({ length: aantal }, (_, index) => {
    const naam = `Camera ${index + 1}`;
    const id = uniekId(maakId(naam), bestaande);
    bestaande.add(id);
    return {
      id,
      naam,
      bron: "camera" as const,
      camera: instellingen.video,
      audio: instellingen.audio,
      chat: instellingen.chat,
      notitie: "",
      statussen: [...STANDAARD_KANAAL_STATUSSEN],
      spelers: [],
      opnemen: instellingen.opnemen,
      kleur: "",
      apparaten: 0,
    };
  });

  return {
    toolId: basis.toolId,
    toolNaam: basis.toolNaam,
    naam: tekst(waarden.naam) || basis.naam || basis.toolNaam || "Hoofdkwartier",
    ...instellingen,
    kanalen: sorteerKanalen(kanalen, lijst(waarden.volgorde)),
    problemen,
  };
}

/** De kanaaldefinities horen bij een tool, dus die lezen we apart. */
export function hoofdkwartierDefinitieVanTool(
  tool: WidmTool,
): HoofdkwartierDefinitie {
  const basis = hoofdkwartierDefinitieVanWaarden(tool.waarden, {
    toolId: tool.id,
    toolNaam: tool.typeNaam || "Hoofdkwartier",
    naam: tool.naam,
  });
  const records = kanaalRecords(tool.records);
  if (records.length === 0) return basis;
  const bestaande = new Set<string>();
  const kanalen = records.map((record, index) =>
    kanaalVanRecord(record, index, bestaande, basis),
  );
  return {
    ...basis,
    kanalen: sorteerKanalen(kanalen, lijst(tool.waarden.volgorde)),
  };
}

/** Alle controlekamers in een pakket, in de volgorde van het bestand. */
export function hoofdkwartierenUitPakket(
  pakket: WidmPakket,
): HoofdkwartierDefinitie[] {
  const lijst: HoofdkwartierDefinitie[] = [];
  for (const opdracht of pakket.opdrachten) {
    for (const tool of opdracht.tools) {
      if (tool.type === "hoofdkwartier") {
        lijst.push(hoofdkwartierDefinitieVanTool(tool));
      }
    }
  }
  return lijst;
}

export function vindHoofdkwartier(
  pakket: WidmPakket,
  toolId: string,
): HoofdkwartierDefinitie | undefined {
  return hoofdkwartierenUitPakket(pakket).find((hq) => hq.toolId === toolId);
}
