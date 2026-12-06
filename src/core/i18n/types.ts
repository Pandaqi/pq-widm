import type { BerichtSleutel } from "./nl";

/** Eén meervoudsvorm per taalregel; `other` is verplicht als val terug. */
export type Meervoud = { other: string } & Partial<
  Record<Intl.LDMLPluralRule, string>
>;

export type Bericht = string | Meervoud;

/** Elke taal moet alle sleutels uit het Nederlandse basisbestand hebben. */
export type Catalogus = Record<BerichtSleutel, Bericht>;

export interface TaalInfo {
  naam: string;
  richting?: "ltr" | "rtl";
}

export type TaalLader = () => Promise<{ default: Catalogus }>;