/*
 * De minimale set: alleen het thema van de minimalistische build.
 *
 * Gegenereerd door scripts/genereer-themas.ts. Bewerk de map in examples/themas/ en
 * draai `bun run thema:genereer`; niet met de hand aanpassen.
 */
import { WIDM } from "./widm";
import type { StandaardThemaData } from "./types";

/** De eerste is het standaardthema van deze set. */
export const STANDAARD_THEMAS: readonly StandaardThemaData[] = [
  WIDM,
];
