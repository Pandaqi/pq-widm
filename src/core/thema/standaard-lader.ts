import {
  parseThema,
  type WidmThemaBestand,
} from "../formaten/thema";
import { STANDAARD_THEMAS, type StandaardThemaData } from "./standaard";

/**
 * De ingebouwde thema's staan als tekst en base64 in `standaard.ts`. Deze
 * lader maakt daar hetzelfde model van als een geïmporteerd `.widm-thema`.
 */

export class ThemaOnbekendFout extends Error {
  constructor(id: string) {
    super(`Het thema "${id}" is niet ingebouwd.`);
    this.name = "ThemaOnbekendFout";
  }
}

export const STANDAARD_IDS: readonly string[] = STANDAARD_THEMAS.map(
  (thema) => thema.id,
);

/**
 * Het eerste thema van de set is de standaard: `basis` in de volledige build,
 * `widm` (Klassiek) in de minimale. Zo bepaalt de buildset ook waar de app op
 * terugvalt.
 */
export const STANDAARD_THEMA_ID: string = STANDAARD_IDS[0] ?? "basis";

const cache = new Map<string, WidmThemaBestand>();

function decodeerBase64(data: string): Uint8Array {
  const binair = atob(data);
  const bytes = new Uint8Array(binair.length);
  for (let index = 0; index < binair.length; index += 1) {
    bytes[index] = binair.charCodeAt(index);
  }
  return bytes;
}

export function standaardThemaData(
  id: string,
): StandaardThemaData | undefined {
  return STANDAARD_THEMAS.find((thema) => thema.id === id);
}

export function isStandaardThema(id: string): boolean {
  return STANDAARD_THEMAS.some((thema) => thema.id === id);
}

export function laadStandaardThema(
  id = STANDAARD_THEMA_ID,
): WidmThemaBestand {
  const bekend = cache.get(id);
  if (bekend) return bekend;

  const data = standaardThemaData(id);
  if (!data) throw new ThemaOnbekendFout(id);

  const paden = Object.keys(data.bestanden);
  const { thema } = parseThema(data.tekst, { bestanden: paden });
  thema.bestanden = Object.fromEntries(
    paden.map((pad) => [pad, decodeerBase64(data.bestanden[pad] as string)]),
  );
  if (data.css !== undefined) thema.css = data.css;
  if (data.licentie !== undefined) thema.licentie = data.licentie;

  cache.set(id, thema);
  return thema;
}

/**
 * Een thema vermeldt in zijn licentie of het een vervangend font gebruikt.
 * De editor toont die regel, zodat niemand denkt dat het origineel meegaat.
 */
export function gebruiktVervangendFont(thema: WidmThemaBestand): boolean {
  return /vervangend font/i.test(thema.licentie ?? "");
}
