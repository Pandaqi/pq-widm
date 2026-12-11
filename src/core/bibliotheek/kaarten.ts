import type { BibliotheekKaart } from "./types";
import { DEEL_1 } from "./kaarten-delen/deel-1";
import { DEEL_2 } from "./kaarten-delen/deel-2";
import { DEEL_3 } from "./kaarten-delen/deel-3";
import { DEEL_4 } from "./kaarten-delen/deel-4";

export const BIBLIOTHEEK: BibliotheekKaart[] = [
  ...DEEL_1,
  ...DEEL_2,
  ...DEEL_3,
  ...DEEL_4,
];
