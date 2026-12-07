import type {
  ResultaatAntwoord,
  WidmResultaatBestand,
} from "../formaten/resultaat";
import { normaliseer } from "../widm/normaliseer";
import type {
  TestDefinitie,
  TestImportUitkomst,
  TestProjectie,
  TestSessie,
  TestSpelerStand,
  TestTroef,
} from "./types";
import { legeTestStand } from "./types";
import { scoreTest } from "./score";

function testIdVan(resultaat: WidmResultaatBestand): string | undefined {
  return (
    resultaat.onderdeel?.trim() ||
    resultaat.extra.TestId?.trim() ||
    resultaat.extra.Test?.trim() ||
    undefined
  );
}

function antwoordVoor(
  resultaat: WidmResultaatBestand,
  vraag: TestDefinitie["vragen"][number],
  index: number,
): ResultaatAntwoord | undefined {
  const nummer = normaliseer(`vraag ${vraag.nummer}`);
  const gevonden = resultaat.antwoorden.find((antwoord) => {
    if (normaliseer(antwoord.nummer) === nummer) return true;
    if (antwoord.vraag && normaliseer(antwoord.vraag) === normaliseer(vraag.tekst)) {
      return true;
    }
    return normaliseer(antwoord.nummer) === normaliseer(String(vraag.nummer));
  });
  return gevonden ?? resultaat.antwoorden[index];
}

function troefVan(waarde: string | undefined): TestTroef | undefined {
  if (!waarde) return undefined;
  const schoon = normaliseer(waarde);
  if (schoon === "joker") return "joker";
  if (schoon === "antwoordweg") return "antwoordweg";
  if (schoon === "tijd") return "tijd";
  if (schoon === "overslaan") return "overslaan";
  return undefined;
}

function standVanResultaat(
  definitie: TestDefinitie,
  resultaat: WidmResultaatBestand,
): TestSpelerStand {
  const antwoorden: TestSpelerStand["antwoorden"] = {};
  const gebruikteTroeven: TestSpelerStand["troeven"] = {};
  let troefTotaal = 0;
  for (const [index, vraag] of definitie.vragen.entries()) {
    const antwoord = antwoordVoor(resultaat, vraag, index);
    const waarde = antwoord?.antwoord?.trim() ?? "";
    const troef = troefVan(antwoord?.troef);
    const magTroef =
      Boolean(troef) &&
      definitie.troeven.includes(troef as TestTroef) &&
      troefTotaal < definitie.troefPerSpeler;
    if (troef && magTroef) {
      gebruikteTroeven[troef] = (gebruikteTroeven[troef] ?? 0) + 1;
      troefTotaal += 1;
    }
    antwoorden[vraag.id] = {
      waarde,
      tijd: 0,
      ...(troef && magTroef ? { troef } : {}),
    };
  }

  return {
    antwoorden,
    klaar: true,
    ...(resultaat.ingediend ? { ingediend: resultaat.ingediend } : {}),
    ...(typeof resultaat.tijd === "number" && resultaat.tijd > 0
      ? { tijd: resultaat.tijd }
      : {}),
    troeven: gebruikteTroeven,
    hints: {},
  };
}

/** Het resultaat dat de host na het sluiten in de sessie bewaart. */
export function maakTestResultaat(
  definitie: TestDefinitie,
  testSessie: TestSessie,
  sessie: { id: string; pakket: { naam: string } },
  speler: string,
): WidmResultaatBestand {
  const stand = testSessie.antwoorden[speler] ?? legeTestStand();
  const score = scoreTest(definitie, stand);
  const antwoorden: ResultaatAntwoord[] = score.antwoorden.map((antwoord) => ({
    nummer: `Vraag ${antwoord.nummer}`,
    vraag: antwoord.vraag,
    ...(antwoord.antwoord ? { antwoord: antwoord.antwoord } : {}),
    correct: antwoord.correct,
    punten: antwoord.punten,
    ...(antwoord.troef ? { troef: antwoord.troef } : {}),
    extra: {},
  }));

  return {
    versie: 1,
    sessieId: sessie.id,
    pakketNaam: sessie.pakket.naam,
    speler,
    tool: definitie.toolNaam,
    onderdeel: testSessie.id,
    ingediend: stand.ingediend ?? new Date().toISOString(),
    ...(score.tijd > 0 ? { tijd: score.tijd } : {}),
    score: score.score,
    antwoorden,
    extra: { Test: testSessie.naam, TestId: testSessie.id },
    extraSecties: [],
  };
}

/**
 * Een speler die offline klaar is, downloadt dit bestand. De correcte
 * antwoorden zitten er niet in. De host rekent pas bij de import.
 */
export function maakOfflineResultaat(
  test: TestProjectie,
  sessieId: string,
  pakketNaam: string,
  speler: string,
  stand: TestSpelerStand,
): WidmResultaatBestand {
  const antwoorden: ResultaatAntwoord[] = test.vragen.map((vraag) => {
    const gegeven = stand.antwoorden[vraag.id];
    return {
      nummer: `Vraag ${vraag.nummer}`,
      vraag: vraag.tekst,
      ...(gegeven?.waarde?.trim() ? { antwoord: gegeven.waarde.trim() } : {}),
      ...(gegeven?.troef ? { troef: gegeven.troef } : {}),
      extra: {},
    };
  });

  return {
    versie: 1,
    sessieId,
    pakketNaam,
    speler,
    tool: test.toolNaam,
    onderdeel: test.id,
    ingediend: new Date().toISOString(),
    ...(stand.tijd && stand.tijd > 0 ? { tijd: stand.tijd } : {}),
    antwoorden,
    extra: { Test: test.naam, TestId: test.id },
    extraSecties: [],
  };
}

/** Leest een ingeleverd bestand en zet het om naar de hoststand. */
export function scoreIngezondenResultaat(
  definitie: TestDefinitie,
  testSessie: TestSessie,
  resultaat: WidmResultaatBestand,
  spelers: readonly { naam: string }[],
): TestImportUitkomst {
  const speler = spelers.find(
    (item) => normaliseer(item.naam) === normaliseer(resultaat.speler),
  )?.naam;
  if (!speler) {
    return { ok: false, probleem: "Deze speler hoort niet bij deze sessie." };
  }

  const testId = testIdVan(resultaat);
  const eigenNamen = [testSessie.id, testSessie.naam, testSessie.toolId]
    .filter(Boolean)
    .map(normaliseer);
  if (testId && !eigenNamen.includes(normaliseer(testId))) {
    return {
      ok: false,
      speler,
      probleem: "Dit resultaat hoort bij een andere test.",
    };
  }

  const stand = standVanResultaat(definitie, resultaat);
  return { ok: true, speler, stand };
}
