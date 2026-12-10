/**
 * Eén bron voor de naam en de publieke kenmerken van het project.
 * Schermtitels, documentatie en exports lezen deze waarden; een latere
 * naamswijziging is daardoor één commit in plaats van een zoektocht.
 */
export const BRAND = {
  name: "PQ WIDM",
  slug: "pq-widm",
  tagline: "Een gratis, offline avond voor wie zelf de mol wil zoeken.",
  description:
    "Een gratis, open source hulpmiddel voor het organiseren van een Wie is de Mol?-achtige avond.",
  domain: "widm.pandaqi.com",
  /** De volledige handleiding. De hulpknop verwijst hier rechtstreeks naartoe. */
  docs: "https://pandaqi.github.io/pq-widm/",
  disclaimer:
    "PQ WIDM is niet verbonden aan AVROTROS, NPO, Woestijnvis of het televisieprogramma. Alle namen, logo's en beelden van derden zijn eigendom van hun rechthebbenden.",
} as const;

export type Brand = typeof BRAND;
