import type { PakketKaart } from "./meta";

export type DuurFilter = "kort" | "midden" | "lang";
export type SpelersFilter = "klein" | "normaal" | "groot";

export interface GalerijFilter {
  zoek?: string;
  duur?: DuurFilter;
  spelers?: SpelersFilter;
  tool?: string;
  tag?: string;
  alleenCode?: boolean;
}

const MINUUT = 60 * 1000;

function inDuur(duur: number | undefined, filter: DuurFilter): boolean {
  if (duur === undefined) return false;
  const minuten = duur / MINUUT;
  if (filter === "kort") return minuten < 60;
  if (filter === "midden") return minuten >= 60 && minuten <= 120;
  return minuten > 120;
}

function inSpelers(aantal: number, filter: SpelersFilter): boolean {
  if (filter === "klein") return aantal <= 4;
  if (filter === "normaal") return aantal >= 5 && aantal <= 8;
  return aantal >= 9;
}

/** Zoekt in alles wat een bezoeker op de kaart ziet. */
function pastZoek(kaart: PakketKaart, term: string): boolean {
  if (!term) return true;
  const hooiberg = [
    kaart.naam,
    kaart.beschrijving ?? "",
    kaart.thema,
    ...kaart.tools,
    ...kaart.toolNamen,
    ...kaart.tags,
  ]
    .join(" ")
    .toLowerCase();
  return hooiberg.includes(term);
}

export function filterPakketten(
  kaarten: readonly PakketKaart[],
  filter: GalerijFilter,
): PakketKaart[] {
  const term = filter.zoek?.trim().toLowerCase() ?? "";
  return kaarten.filter((kaart) => {
    if (!pastZoek(kaart, term)) return false;
    if (filter.duur && !inDuur(kaart.duur, filter.duur)) return false;
    if (filter.spelers && !inSpelers(kaart.spelers, filter.spelers)) return false;
    if (filter.tool && !kaart.tools.includes(filter.tool)) return false;
    if (
      filter.tag &&
      !kaart.tags.some((tag) => tag.toLowerCase() === filter.tag?.toLowerCase())
    ) {
      return false;
    }
    if (filter.alleenCode && !kaart.heeftCode) return false;
    return true;
  });
}

export function sorteerPakketten(
  kaarten: readonly PakketKaart[],
): PakketKaart[] {
  return [...kaarten].sort((a, b) =>
    a.naam.localeCompare(b.naam, "nl", { sensitivity: "base" }),
  );
}

export function uniekeTools(kaarten: readonly PakketKaart[]): string[] {
  return [...new Set(kaarten.flatMap((kaart) => kaart.tools))].sort((a, b) =>
    a.localeCompare(b, "nl"),
  );
}

export function uniekeTags(kaarten: readonly PakketKaart[]): string[] {
  return [...new Set(kaarten.flatMap((kaart) => kaart.tags))].sort((a, b) =>
    a.localeCompare(b, "nl"),
  );
}
