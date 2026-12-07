/**
 * De onderdelen die een build aan of uit kan zetten. Eén lijst, zodat de
 * build, de routes en de documentatie dezelfde namen gebruiken.
 *
 * Een tool is ook een onderdeel: zijn code, teksten en data horen bij de
 * toolmap, niet bij de kern.
 */
export const ONDERDELEN = [
  "editor",
  "thema",
  "wizard",
  "help",
  "timer",
  "executie",
] as const;

export type Onderdeel = (typeof ONDERDELEN)[number];

export const ALLE_ONDERDELEN: Readonly<Record<Onderdeel, boolean>> = {
  editor: true,
  thema: true,
  wizard: true,
  help: true,
  timer: true,
  executie: true,
};
