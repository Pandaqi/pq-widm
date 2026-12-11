import { t } from "../core/i18n";
import type { TestTroef } from "../core/test";

export type TestSpelerFase = "intro" | "bezig" | "klaar";

export interface TestSpelerFeedbackRegel {
  vraagId: string;
  vraag: string;
  jouw: string;
  goed: boolean;
  correct?: string;
  uitleg?: string;
}

export type TestSpelerAntwoorden = Record<
  string,
  { waarde: string; troef?: TestTroef }
>;

export type TestSpelerTroeven = Record<TestTroef, number>;

export const TYPE_SLEUTEL = {
  meerkeuze: "test.type.meerkeuze",
  tekst: "test.type.tekst",
  getal: "test.type.getal",
  waarne: "test.type.waarne",
} as const;

export const TROEF_SLEUTEL = {
  joker: "test.speler.joker",
  antwoordweg: "test.speler.antwoordweg",
  tijd: "test.speler.tijd",
  overslaan: "test.speler.overslaan",
  pasvraag: "test.speler.pasvraag",
  verdubbelaar: "test.speler.verdubbelaar",
  inzet: "test.speler.inzet",
} as const;

export function standaardTroeven(): TestSpelerTroeven {
  return {
    joker: 0,
    antwoordweg: 0,
    tijd: 0,
    overslaan: 0,
    pasvraag: 0,
    verdubbelaar: 0,
    inzet: 0,
  };
}

export function klok(ms: number): string {
  const totaal = Math.max(0, Math.floor(ms / 1000));
  const minuten = Math.floor(totaal / 60);
  return `${minuten}:${String(totaal % 60).padStart(2, "0")}`;
}

export function labelVoorType(type: keyof typeof TYPE_SLEUTEL): string {
  return t(TYPE_SLEUTEL[type]);
}

export function troefLabel(troef: TestTroef): string {
  return t(TROEF_SLEUTEL[troef]);
}
