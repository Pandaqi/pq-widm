import type { WidmResultaatBestand } from "../core/formaten/resultaat";
import { voegResultaatToe } from "../core/formaten/resultaat";
import { spellenSessieVanSessie } from "./spellen-sessie";
import type { WidmSessieBestand } from "../core/formaten/sessie";
import { parseWidm } from "../core/widm";
import {
  berekenUitslag,
  isSpellenTroef,
  isTestSessie,
  legeTestStand,
  maakTestResultaat,
  scoreIngezondenResultaat,
  testenUitPakket,
  type TestDefinitie,
  type TestImportUitkomst,
  type TestSessie,
  type TestSpelerStand,
  type TestTroef,
} from "../core/test";

const TEST_SLEUTEL = "test";

/** De test uit het pakket dat in de sessie bewaard is. */
export function testenVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): TestDefinitie[] {
  if (!sessie) return [];
  try {
    return testenUitPakket(parseWidm(sessie.pakket.tekst).pakket);
  } catch {
    return [];
  }
}

export function testSessieVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): TestSessie | undefined {
  const waarde = sessie?.extra[TEST_SLEUTEL];
  return isTestSessie(waarde) ? waarde : undefined;
}

function metTest(
  sessie: WidmSessieBestand,
  test: TestSessie,
): WidmSessieBestand {
  return {
    ...sessie,
    extra: { ...sessie.extra, [TEST_SLEUTEL]: test },
    bijgewerkt: new Date().toISOString(),
  };
}

export function startTestSessie(
  sessie: WidmSessieBestand,
  definitie: TestDefinitie,
): WidmSessieBestand {
  const nu = new Date().toISOString();
  const test: TestSessie = {
    versie: 1,
    id: crypto.randomUUID(),
    toolId: definitie.toolId,
    toolNaam: definitie.toolNaam,
    naam: definitie.naam,
    status: "actief",
    gestartOp: nu,
    ...(definitie.modus === "gedeeld" ? { gedeeld: true } : {}),
    antwoorden: {},
  };
  return metTest(sessie, test);
}

export function sluitTestSessie(sessie: WidmSessieBestand): WidmSessieBestand {
  const test = testSessieVanSessie(sessie);
  const definitie = test
    ? testenVanSessie(sessie).find((item) => item.toolId === test.toolId)
    : undefined;
  if (!test || !definitie) return sessie;

  const nu = new Date().toISOString();
  const gesloten: TestSessie = { ...test, status: "gesloten" };
  let bijgewerkt = metTest(sessie, gesloten);

  for (const speler of sessie.spelers) {
    const resultaat = maakTestResultaat(definitie, gesloten, sessie, speler.naam);
    const samengevoegd = voegResultaatToe(bijgewerkt, resultaat, {
      vervang: true,
    });
    if (samengevoegd.ok) {
      bijgewerkt = { ...bijgewerkt, resultaten: samengevoegd.sessie.resultaten };
    }
  }

  return {
    ...bijgewerkt,
    log: [
      ...bijgewerkt.log,
      { tijd: nu, regel: `Test "${definitie.naam}" gesloten.` },
    ],
  };
}

export function onthulTestSessie(sessie: WidmSessieBestand): WidmSessieBestand {
  const test = testSessieVanSessie(sessie);
  const definitie = test
    ? testenVanSessie(sessie).find((item) => item.toolId === test.toolId)
    : undefined;
  if (!test || !definitie) return sessie;

  const uitslag = berekenUitslag(definitie, test, sessie.spelers, sessie.mol);
  const nu = new Date().toISOString();
  const onthuld: TestSessie = {
    ...test,
    status: "onthuld",
    onthuldOp: nu,
    ...(uitslag.afvaller ? { afvaller: uitslag.afvaller } : {}),
  };
  return {
    ...metTest(sessie, onthuld),
    log: [
      ...sessie.log,
      { tijd: nu, regel: `Uitslag van "${definitie.naam}" onthuld.` },
    ],
  };
}

export function startTestExecutie(sessie: WidmSessieBestand): WidmSessieBestand {
  const test = testSessieVanSessie(sessie);
  if (!test || test.status !== "onthuld") return sessie;
  return metTest(sessie, { ...test, executie: true });
}

export function kiesTestAfvaller(
  sessie: WidmSessieBestand,
  naam: string,
): WidmSessieBestand {
  const test = testSessieVanSessie(sessie);
  if (!test) return sessie;
  return metTest(sessie, { ...test, afvaller: naam, geenAfvaller: false });
}

export function kiesGeenTestAfvaller(
  sessie: WidmSessieBestand,
): WidmSessieBestand {
  const test = testSessieVanSessie(sessie);
  if (!test) return sessie;
  return metTest(sessie, { ...test, afvaller: undefined, geenAfvaller: true });
}

export function bewaarTestAntwoord(
  sessie: WidmSessieBestand,
  speler: string,
  antwoorden: Record<string, unknown>,
  tijd: number,
  klaar: boolean,
): WidmSessieBestand {
  const test = testSessieVanSessie(sessie);
  const definitie = test
    ? testenVanSessie(sessie).find((item) => item.toolId === test.toolId)
    : undefined;
  if (!test || !definitie || test.status !== "actief") return sessie;

  const canoniek = sessie.spelers.find(
    (item) => item.naam.trim().toLowerCase() === speler.trim().toLowerCase(),
  )?.naam;
  if (!canoniek) return sessie;

  const schoon: TestSpelerStand["antwoorden"] = {};
  const gebruikteTroeven: Partial<Record<TestTroef, number>> = {};
  const spellen = spellenSessieVanSessie(sessie);
  let troefTotaal = 0;
  for (const vraag of definitie.vragen) {
    const waarde = antwoorden[vraag.id];
    if (!waarde || typeof waarde !== "object" || Array.isArray(waarde)) continue;
    const invoer = waarde as Record<string, unknown>;
    const tekst = typeof invoer.waarde === "string" ? invoer.waarde.slice(0, 500) : "";
    const gevraagd =
      typeof invoer.troef === "string"
        ? (invoer.troef as TestTroef)
        : undefined;
    const troef =
      gevraagd &&
      (definitie.troeven.includes(gevraagd) || isSpellenTroef(gevraagd))
        ? gevraagd
        : undefined;
    const spellenOk =
      troef && spellen
        ? troef === "pasvraag"
          ? spellen.state.pasvragenGebruikt.includes(vraag.id)
          : troef === "verdubbelaar"
            ? spellen.state.verdubbelaarsIngezet.includes(vraag.id)
            : troef === "inzet"
              ? spellen.state.inzetten.some(
                  (inzet) =>
                    inzet.speler === canoniek && inzet.vraagId === vraag.id,
                )
              : troef === "joker"
                ? spellen.state.testJokersGebruikt.includes(vraag.id)
                : true
        : false;
    const uitSpellen =
      Boolean(troef) &&
      (isSpellenTroef(troef!) || (troef === "joker" && spellenOk));
    const magTroef =
      Boolean(troef) &&
      (uitSpellen ? spellenOk : troefTotaal < definitie.troefPerSpeler);
    if (troef && magTroef && !uitSpellen) {
      gebruikteTroeven[troef] = (gebruikteTroeven[troef] ?? 0) + 1;
      troefTotaal += 1;
    }
    schoon[vraag.id] = {
      waarde: tekst,
      tijd: 0,
      ...(troef && magTroef ? { troef } : {}),
    };
  }

  const oud = test.antwoorden[canoniek] ?? legeTestStand();
  const stand: TestSpelerStand = {
    ...oud,
    antwoorden: schoon,
    troeven: gebruikteTroeven,
    tijd: Number.isFinite(tijd) && tijd > 0 ? tijd : 0,
    klaar,
    ...(klaar ? { ingediend: new Date().toISOString() } : {}),
  };
  return metTest(sessie, {
    ...test,
    antwoorden: { ...test.antwoorden, [canoniek]: stand },
  });
}

export function nieuweTestSessie(sessie: WidmSessieBestand): WidmSessieBestand {
  const { [TEST_SLEUTEL]: _test, ...rest } = sessie.extra;
  return {
    ...sessie,
    extra: rest,
    bijgewerkt: new Date().toISOString(),
  };
}

export function importeerTestResultaat(
  sessie: WidmSessieBestand,
  resultaat: WidmResultaatBestand,
): { sessie: WidmSessieBestand; uitkomst: TestImportUitkomst } {
  const test = testSessieVanSessie(sessie);
  const definitie = test
    ? testenVanSessie(sessie).find((item) => item.toolId === test.toolId)
    : undefined;
  if (!test || !definitie) {
    return {
      sessie,
      uitkomst: { ok: false, probleem: "Er loopt geen test in deze sessie." },
    };
  }

  if (resultaat.sessieId !== sessie.id) {
    return {
      sessie,
      uitkomst: { ok: false, probleem: "Dit resultaat hoort bij een andere sessie." },
    };
  }

  if (test.status === "onthuld") {
    return {
      sessie,
      uitkomst: {
        ok: false,
        probleem: "De uitslag is al onthuld. Nieuwe resultaten kunnen niet meer.",
      },
    };
  }

  const uitkomst = scoreIngezondenResultaat(
    definitie,
    test,
    resultaat,
    sessie.spelers,
  );
  if (!uitkomst.ok || !uitkomst.speler || !uitkomst.stand) {
    return { sessie, uitkomst };
  }

  const samengevoegd = voegResultaatToe(
    sessie,
    { ...resultaat, speler: uitkomst.speler },
    { vervang: true },
  );
  if (!samengevoegd.ok) {
    return {
      sessie,
      uitkomst: { ok: false, speler: uitkomst.speler, probleem: samengevoegd.bericht },
    };
  }

  const antwoorden = {
    ...test.antwoorden,
    [uitkomst.speler]: uitkomst.stand,
  };
  const bijgewerkt = metTest(samengevoegd.sessie, { ...test, antwoorden });
  return { sessie: bijgewerkt, uitkomst };
}
