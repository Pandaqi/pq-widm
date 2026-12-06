/**
 * Eén ingebouwd thema zoals de generator het schrijft. Dit type staat bewust
 * buiten de gegenereerde bestanden, zodat de generator geen types hoeft te
 * herhalen.
 */
export interface StandaardThemaData {
  id: string;
  naam: string;
  tekst: string;
  css?: string;
  licentie?: string;
  /** Pad binnen het thema naar base64. */
  bestanden: Record<string, string>;
}
