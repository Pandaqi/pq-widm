import { standaardOpslag } from "./opslag-lagen";
import {
  standaardTroeven,
  type TestSpelerAntwoorden,
  type TestSpelerFeedbackRegel,
  type TestSpelerFase,
  type TestSpelerTroeven,
} from "./test-speler-hulp";

export interface TestSpelerSnapshot {
  fase: TestSpelerFase;
  antwoorden: TestSpelerAntwoorden;
  troeven: TestSpelerTroeven;
  hints: Record<string, string>;
  weg: Record<string, string[]>;
  feedback: Record<string, boolean>;
  feedbackRegels: TestSpelerFeedbackRegel[];
  index: number;
  startTijd: number;
  tijd: number;
  ingediend?: string;
  nietVerstuurd: boolean;
  wachtOpAck: boolean;
  gesloten: boolean;
  onthuld: boolean;
}

export function leesTestSpelerSnapshot(
  sleutel: string,
): Partial<TestSpelerSnapshot> | null {
  try {
    const ruw = standaardOpslag().lees(sleutel);
    if (!ruw) return null;
    const waarde = JSON.parse(ruw) as unknown;
    return waarde && typeof waarde === "object"
      ? (waarde as Partial<TestSpelerSnapshot>)
      : null;
  } catch {
    return null;
  }
}

export function schrijfTestSpelerSnapshot(
  sleutel: string,
  snapshot: TestSpelerSnapshot,
): boolean {
  return standaardOpslag().schrijf(sleutel, JSON.stringify(snapshot));
}

export function normaliseerTroeven(waarde: unknown): TestSpelerTroeven {
  if (!waarde || typeof waarde !== "object") return standaardTroeven();
  return { ...standaardTroeven(), ...(waarde as Partial<TestSpelerTroeven>) };
}
