/** Eén meervoudsvorm per taalregel; `other` is verplicht als val terug. */
export type Meervoud = { other: string } & Partial<
  Record<Intl.LDMLPluralRule, string>
>;

export type Bericht = string | Meervoud;

/**
 * Een taalcatalogus. Een volledige taal vult de kern aan; onderdelen en tools
 * dragen hun eigen sleutels bij via `registreerTeksten`.
 */
export type Catalogus = Record<string, Bericht>;

export interface TaalInfo {
  naam: string;
  richting?: "ltr" | "rtl";
}

export type TaalLader = () => Promise<{ default: Catalogus }>;