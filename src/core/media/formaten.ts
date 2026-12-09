/**
 * De mediaregels. Import, editor, speler en tests gebruiken dezelfde grenzen.
 * Media blijft in het pakket of op het toestel en gaat nooit naar buiten.
 */
import { isVeiligPakketPad } from "../pakketten/beelden";
import type {
  FotomuurItem,
  MediaDefinitie,
  MediaPlaatsaanduiding,
  MediaSoort,
} from "./types";

export const MEDIA_MAX_BYTES = 50 * 1024 * 1024;
export const MEDIA_PAKKET_MAX_BYTES = 200 * 1024 * 1024;
export const MEDIA_LEESMIJ = "media/LEESMIJ.txt";

const MEDIA_MIME: Readonly<Record<string, string>> = {
  mp4: "video/mp4",
  webm: "video/webm",
  mp3: "audio/mpeg",
  ogg: "audio/ogg",
  wav: "audio/wav",
  vtt: "text/vtt",
  webp: "image/webp",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
};

const SOORTEN: Readonly<Record<string, MediaSoort>> = {
  mp4: "video",
  webm: "video",
  mp3: "audio",
  ogg: "audio",
  wav: "audio",
  vtt: "ondertitel",
  webp: "beeld",
  jpg: "beeld",
  jpeg: "beeld",
  png: "beeld",
};

const TOEGESTANE_TYPES = "MP4, WebM, MP3, OGG, WAV, WebVTT, WebP, JPEG of PNG";

function normaliseer(pad: string): string {
  return pad.replace(/\\/g, "/").replace(/^\.\//, "");
}

function extensie(pad: string): string {
  const schoon = normaliseer(pad).split("/").pop() ?? pad;
  const punt = schoon.lastIndexOf(".");
  return punt < 0 ? "" : schoon.slice(punt + 1).toLowerCase();
}

export function bestandsnaamVan(pad: string): string {
  return normaliseer(pad).split("/").pop() ?? pad;
}

export function isExterneMedia(pad: string): boolean {
  return /^https?:\/\//i.test(pad.trim());
}

export function isMediaPad(pad: string): boolean {
  return Boolean(MEDIA_MIME[extensie(pad)]);
}

export function mediaMime(pad: string): string | undefined {
  return MEDIA_MIME[extensie(pad)];
}

export function mediaSoort(pad: string): MediaSoort | undefined {
  return SOORTEN[extensie(pad)];
}

/** Een pad binnen het pakket, of een volledig webadres voor een losse video. */
export function isVeiligMediaPad(pad: string): boolean {
  if (!pad || typeof pad !== "string") return false;
  if (isExterneMedia(pad)) {
    try {
      const url = new URL(pad);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  }
  return isVeiligPakketPad(pad);
}

export function controleerMediaBestand(
  pad: string,
  bytes: Uint8Array,
): string | null {
  if (!isVeiligMediaPad(pad)) {
    return `Het pad "${pad}" is niet veilig en valt buiten het pakket.`;
  }
  if (!isMediaPad(pad)) {
    return `"${pad}" is geen mediabestand. Gebruik ${TOEGESTANE_TYPES}.`;
  }
  if (bytes.byteLength > MEDIA_MAX_BYTES) {
    return `"${pad}" is groter dan 50 MB. Verklein het bestand.`;
  }
  return null;
}

export interface GekozenMedia {
  media: Record<string, Uint8Array>;
  geweigerd: Array<{ pad: string; reden: string }>;
  totaal: number;
  fouten: string[];
}

/** Kiest de media uit alle pakketbestanden. Alleen de map `media/` telt. */
export function kiesMediaBestanden(
  bestanden: Readonly<Record<string, Uint8Array>>,
): GekozenMedia {
  const media: Record<string, Uint8Array> = {};
  const geweigerd: Array<{ pad: string; reden: string }> = [];
  const fouten: string[] = [];
  let totaal = 0;
  let ruwTotaal = 0;

  for (const [naam, bytes] of Object.entries(bestanden)) {
    const pad = normaliseer(naam);
    if (!pad.startsWith("media/")) continue;
    if (pad.toLowerCase() === MEDIA_LEESMIJ.toLowerCase()) continue;

    ruwTotaal += bytes.byteLength;
    const fout = controleerMediaBestand(pad, bytes);
    if (fout) {
      geweigerd.push({ pad, reden: fout });
      continue;
    }
    media[pad] = bytes;
    totaal += bytes.byteLength;
  }

  if (ruwTotaal > MEDIA_PAKKET_MAX_BYTES) {
    fouten.push(
      "Het pakket is groter dan 200 MB. Verklein de mediabestanden en probeer opnieuw.",
    );
  }

  return { media, geweigerd, totaal, fouten };
}

export interface MediaLicentie {
  bron: string;
  licentie: string;
}

/**
 * Leest `media/LEESMIJ.txt`. Elk blok begint met de bestandsnaam en heeft
 * daarna een regel `Bron:` en een regel `Licentie:`.
 */
export function leesMediaLeesmij(tekst: string): Map<string, MediaLicentie> {
  const uitkomst = new Map<string, MediaLicentie>();
  const blokken = tekst.replace(/\r\n?/g, "\n").split(/\n\s*\n/);
  for (const blok of blokken) {
    const regels = blok
      .split("\n")
      .map((regel) => regel.trim())
      .filter(Boolean);
    const eerste = regels[0];
    if (!eerste || !isMediaPad(eerste)) continue;
    let bron = "";
    let licentie = "";
    for (const regel of regels.slice(1)) {
      const match = /^(bron|licentie)\s*:\s*(.+)$/i.exec(regel);
      if (!match) continue;
      if (match[1]!.toLowerCase() === "bron") bron = match[2]!.trim();
      else licentie = match[2]!.trim();
    }
    uitkomst.set(bestandsnaamVan(eerste), { bron, licentie });
  }
  return uitkomst;
}

/**
 * Waarschuwt als een mediabestand geen bron of licentie heeft. De app levert
 * geen media mee; de maker blijft verantwoordelijk voor de rechten.
 */
export function mediaLicentieWaarschuwingen(
  paden: readonly string[],
  leesmij: Map<string, MediaLicentie> | undefined,
): string[] {
  if (paden.length === 0) return [];
  if (!leesmij) {
    return [
      `${MEDIA_LEESMIJ} ontbreekt. Zet per mediabestand de bron en de licentie erin.`,
    ];
  }

  const waarschuwingen: string[] = [];
  const gezien = new Set<string>();
  for (const pad of paden) {
    const naam = bestandsnaamVan(pad);
    if (gezien.has(naam)) continue;
    gezien.add(naam);
    if (!leesmij.has(naam)) {
      waarschuwingen.push(
        `"${pad}" staat niet in ${MEDIA_LEESMIJ}. Zet de bron en de licentie erin.`,
      );
    }
  }

  for (const [naam, licentie] of leesmij) {
    if (!licentie.bron) {
      waarschuwingen.push(`"${naam}" heeft geen Bron in ${MEDIA_LEESMIJ}.`);
    }
    if (!licentie.licentie) {
      waarschuwingen.push(`"${naam}" heeft geen Licentie in ${MEDIA_LEESMIJ}.`);
    }
  }

  return waarschuwingen;
}

/** Media die het pakket noemt maar niet bevat. */
export function mediaOntbreekt(
  definitie: MediaDefinitie,
  beschikbaar: readonly string[],
): MediaPlaatsaanduiding[] {
  const aanwezig = new Set(beschikbaar.map((pad) => normaliseer(pad)));
  const paden: string[] = [];
  const voeg = (pad: string): void => {
    if (!pad || paden.includes(pad)) return;
    paden.push(pad);
  };

  voeg(definitie.leader);
  voeg(definitie.muziek);
  voeg(definitie.geluid);
  voeg(definitie.ondertitels);
  for (const moment of definitie.momenten) {
    voeg(moment.beeld);
    voeg(moment.video);
  }

  const uitkomst: MediaPlaatsaanduiding[] = [];
  for (const pad of paden) {
    if (isExterneMedia(pad) || aanwezig.has(normaliseer(pad))) continue;
    uitkomst.push({
      pad,
      soort: mediaSoort(pad) ?? "onbekend",
      bestandsnaam: bestandsnaamVan(pad),
      melding: `Het bestand "${pad}" ontbreekt. De scène toont een plaatsaanduiding.`,
    });
  }
  return uitkomst;
}

/** Een leesbare beschrijving van alles wat de media laat horen en zien. */
export function mediaTekstAlternatief(
  definitie: MediaDefinitie,
  cues: readonly { start: number; eind: number; tekst: string }[] = [],
): string {
  const regels = [`Media: ${definitie.naam}`];
  if (definitie.leader) regels.push(`Leader: ${bestandsnaamVan(definitie.leader)}`);
  if (definitie.muziek) regels.push(`Muziek: ${bestandsnaamVan(definitie.muziek)}`);
  if (definitie.geluid) regels.push(`Geluid: ${bestandsnaamVan(definitie.geluid)}`);
  if (definitie.ondertitels) {
    regels.push(`Ondertitels: ${bestandsnaamVan(definitie.ondertitels)}`);
  }
  for (const moment of definitie.momenten) {
    regels.push(
      `${moment.soort}: ${moment.naam}${moment.tekst ? `, ${moment.tekst}` : ""}${moment.alt ? `, ${moment.alt}` : ""}`,
    );
  }
  for (const cue of cues) regels.push(cue.tekst);
  return regels.join("\n");
}

export interface FotomuurInzending {
  id: string;
  speler: string;
  bestandsnaam: string;
  type: string;
  alt?: string;
}

/**
 * De fotomuur toont pakketfoto's en inzendingen naast elkaar. Er gaat niets
 * naar buiten: de bytes blijven in het pakket of in de lokale opslag.
 */
export function fotomuurItems(
  inzendingen: readonly FotomuurInzending[],
  mediaPaden: readonly string[] = [],
): FotomuurItem[] {
  const items: FotomuurItem[] = [];

  for (const inzending of inzendingen) {
    const soort = inzending.type.startsWith("video/")
      ? "video"
      : inzending.type.startsWith("image/")
        ? "beeld"
        : undefined;
    if (!soort) continue;
    items.push({
      id: inzending.id,
      speler: inzending.speler,
      bestandsnaam: inzending.bestandsnaam,
      soort,
      alt:
        inzending.alt?.trim() ||
        `${soort === "video" ? "Video" : "Foto"} van ${
          typeof inzending.speler === "string"
            ? inzending.speler.trim() || "een speler"
            : "een speler"
        }: ${inzending.bestandsnaam}`,
      bron: "inzending",
    });
  }

  for (const pad of mediaPaden) {
    if (!normaliseer(pad).startsWith("media/foto/")) continue;
    const soort = mediaSoort(pad);
    if (soort !== "beeld" && soort !== "video") continue;
    if (items.some((item) => item.bron === pad)) continue;
    items.push({
      id: `media-${items.length + 1}`,
      speler: "",
      bestandsnaam: bestandsnaamVan(pad),
      soort,
      alt: `${soort === "video" ? "Video" : "Foto"} uit het pakket: ${bestandsnaamVan(pad)}`,
      bron: normaliseer(pad),
    });
  }

  return items;
}
