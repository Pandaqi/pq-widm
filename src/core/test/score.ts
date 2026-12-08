import { isTestAntwoordGoed } from "./antwoord";
import type {
  TestAntwoordUitslag,
  TestDefinitie,
  TestScore,
  TestSpelerStand,
  TestTroef,
} from "./types";

/**
 * De scoreformule is bewust één pure functie. De host gebruikt hem voor de
 * live-uitslag en voor een bestand dat een speler offline heeft ingeleverd.
 *
 * score = goede punten - fout × straf + jokerbonus
 */
export function scoreTest(
  definitie: TestDefinitie,
  stand: TestSpelerStand,
): TestScore {
  const antwoorden: TestAntwoordUitslag[] = [];
  let score = 0;
  let goed = 0;
  let fout = 0;
  let leeg = 0;
  let troeven = 0;

  for (const vraag of definitie.vragen) {
    const gegeven = stand.antwoorden[vraag.id];
    const waarde = gegeven?.waarde?.trim() ?? "";
    const overgeslagen =
      gegeven?.troef === "overslaan" || gegeven?.troef === "pasvraag";
    const isLeeg = !waarde || overgeslagen;
    const correct = !isLeeg && isTestAntwoordGoed(vraag, waarde);
    let punten = 0;

    if (correct) {
      punten = vraag.punten;
      goed += 1;
    } else if (isLeeg) {
      leeg += 1;
    } else if (vraag.scorebaar) {
      punten = -definitie.straf;
      fout += 1;
    } else {
      leeg += 1;
    }

    if (gegeven?.troef) {
      troeven += 1;
      if (gegeven.troef === "joker") punten += definitie.jokerPunten;
      if (gegeven.troef === "verdubbelaar" && correct) punten *= 2;
    }

    score += punten;
    antwoorden.push({
      vraagId: vraag.id,
      nummer: vraag.nummer,
      vraag: vraag.tekst,
      antwoord: isLeeg ? "" : waarde,
      correct,
      punten,
      ...(gegeven?.troef ? { troef: gegeven.troef } : {}),
      scorebaar: vraag.scorebaar,
    });
  }

  return {
    score,
    goed,
    fout,
    leeg,
    tijd: typeof stand.tijd === "number" && stand.tijd > 0 ? stand.tijd : 0,
    troeven,
    antwoorden,
  };
}

/** Telt hoeveel troeven een speler al gebruikte. */
export function gebruiktTroeven(stand: TestSpelerStand): number {
  return (Object.keys(stand.troeven) as TestTroef[]).reduce(
    (totaal, troef) => totaal + (stand.troeven[troef] ?? 0),
    0,
  );
}

/** Mag deze speler deze troef nog gebruiken? */
export function magTroef(
  definitie: TestDefinitie,
  stand: TestSpelerStand,
  troef: TestTroef,
): boolean {
  return (
    definitie.troeven.includes(troef) &&
    gebruiktTroeven(stand) < definitie.troefPerSpeler
  );
}
