/*
 * De volledige set: alle ingebouwde thema's, in de vaste volgorde.
 *
 * Gegenereerd door scripts/genereer-themas.ts. Bewerk de map in examples/themas/ en
 * draai `bun run thema:genereer`; niet met de hand aanpassen.
 */
import { BASIS } from "./basis";
import { WIDM } from "./widm";
import { TROL_ONTWAAKT } from "./trol-ontwaakt";
import type { StandaardThemaData } from "./types";

/** De eerste is het standaardthema van deze set. */
export const STANDAARD_THEMAS: readonly StandaardThemaData[] = [
  BASIS,
  WIDM,
  TROL_ONTWAAKT,
];
