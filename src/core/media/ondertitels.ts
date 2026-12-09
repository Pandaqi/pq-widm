/**
 * WebVTT is het enige ondertitelformaat. De parser is klein en puur, zodat de
 * video, de projectie en de tests dezelfde regel zien.
 */
import type { MediaCue } from "./types";

function naarMs(tekst: string): number | null {
  const match = /^(?:(\d+):)?(\d{1,2}):(\d{2})(?:[.,](\d{1,3}))?$/.exec(
    tekst.trim(),
  );
  if (!match) return null;
  const uren = match[1] ? Number(match[1]) : 0;
  const minuten = Number(match[2]);
  const seconden = Number(match[3]);
  const millis = match[4] ? Number(match[4].padEnd(3, "0")) : 0;
  if (minuten > 59 || seconden > 59) return null;
  return ((uren * 60 + minuten) * 60 + seconden) * 1000 + millis;
}

function schoneTekst(tekst: string): string {
  return tekst
    .replace(/<[^>]+>/g, "")
    .replace(/\r/g, "")
    .trim();
}

export function leesVtt(tekst: string): {
  cues: MediaCue[];
  fouten: string[];
} {
  const fouten: string[] = [];
  const regels = tekst.replace(/\r\n?/g, "\n").split("\n");
  if (!/^WEBVTT/.test((regels[0] ?? "").trim())) {
    return { cues: [], fouten: ["Het ondertitelbestand mist de WEBVTT-kop."] };
  }

  const cues: MediaCue[] = [];
  let index = 1;
  while (index < regels.length) {
    const regel = regels[index] ?? "";
    const match = /^\s*(.+?)\s*-->\s*(.+?)(?:\s+.*)?$/.exec(regel);
    if (!match) {
      index += 1;
      continue;
    }

    const start = naarMs(match[1]!);
    const eind = naarMs(match[2]!);
    index += 1;
    const tekstRegels: string[] = [];
    while (index < regels.length && (regels[index] ?? "").trim() !== "") {
      tekstRegels.push(regels[index] ?? "");
      index += 1;
    }
    index += 1;

    if (start === null || eind === null || eind <= start) {
      fouten.push(`Ongeldige tijd bij regel ${index}: "${regel.trim()}".`);
      continue;
    }
    const inhoud = schoneTekst(tekstRegels.join("\n"));
    if (!inhoud) continue;
    cues.push({ start, eind, tekst: inhoud });
  }

  if (cues.length === 0 && fouten.length === 0) {
    fouten.push("Het ondertitelbestand heeft geen leesbare regels.");
  }
  return { cues, fouten };
}

export function ondertitelBij(
  cues: readonly MediaCue[],
  tijd: number,
): MediaCue | undefined {
  return cues.find((cue) => tijd >= cue.start && tijd < cue.eind);
}

/** De volledige tekst van de ondertitels, als tekstalternatief. */
export function vttTranscript(cues: readonly MediaCue[]): string {
  return cues.map((cue) => cue.tekst).join("\n");
}
