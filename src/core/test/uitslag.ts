import { scoreTest } from "./score";
import {
  legeTestStand,
  type TestDefinitie,
  type TestSessie,
  type TestUitslag,
  type TestUitslagRegel,
  type TestVraagAnalyse,
} from "./types";

function vergelijkRegel(
  a: TestUitslagRegel,
  b: TestUitslagRegel,
  winst: TestDefinitie["winst"],
): number {
  if (winst === "snelste") {
    const tijdA = a.tijd > 0 ? a.tijd : Number.POSITIVE_INFINITY;
    const tijdB = b.tijd > 0 ? b.tijd : Number.POSITIVE_INFINITY;
    if (tijdA !== tijdB) return tijdA - tijdB;
    if (a.goed !== b.goed) return b.goed - a.goed;
    if (a.fout !== b.fout) return a.fout - b.fout;
    return a.troeven - b.troeven;
  }

  if (winst === "minsteFouten") {
    if (a.fout !== b.fout) return a.fout - b.fout;
    if (a.goed !== b.goed) return b.goed - a.goed;
    if (a.tijd !== b.tijd) {
      return (
        (a.tijd > 0 ? a.tijd : Number.POSITIVE_INFINITY) -
        (b.tijd > 0 ? b.tijd : Number.POSITIVE_INFINITY)
      );
    }
    return a.troeven - b.troeven;
  }

  if (a.goed !== b.goed) return b.goed - a.goed;
  if (a.fout !== b.fout) return a.fout - b.fout;
  if (a.tijd !== b.tijd) {
    return (
      (a.tijd > 0 ? a.tijd : Number.POSITIVE_INFINITY) -
      (b.tijd > 0 ? b.tijd : Number.POSITIVE_INFINITY)
    );
  }
  return a.troeven - b.troeven;
}

function gelijk(a: TestUitslagRegel, b: TestUitslagRegel): boolean {
  return (
    a.score === b.score &&
    a.goed === b.goed &&
    a.fout === b.fout &&
    a.leeg === b.leeg &&
    a.tijd === b.tijd &&
    a.troeven === b.troeven
  );
}

function analysePerVraag(
  definitie: TestDefinitie,
  testSessie: TestSessie,
  spelers: readonly string[],
): TestVraagAnalyse[] {
  return definitie.vragen.map((vraag) => {
    let goed = 0;
    let fout = 0;
    let leeg = 0;
    const fouteAntwoorden = new Map<string, number>();

    for (const speler of spelers) {
      const stand = testSessie.antwoorden[speler] ?? legeTestStand();
      const score = scoreTest(definitie, stand);
      const antwoord = score.antwoorden.find(
        (item) => item.vraagId === vraag.id,
      );
      if (!antwoord) {
        leeg += 1;
        continue;
      }
      if (antwoord.correct) {
        goed += 1;
      } else if (!antwoord.antwoord) {
        leeg += 1;
      } else {
        fout += 1;
        const sleutel = antwoord.antwoord.trim();
        fouteAntwoorden.set(sleutel, (fouteAntwoorden.get(sleutel) ?? 0) + 1);
      }
    }

    let meestFout: string | undefined;
    let meeste = 0;
    for (const [antwoord, aantal] of fouteAntwoorden) {
      if (aantal > meeste) {
        meeste = aantal;
        meestFout = antwoord;
      }
    }

    const totaal = goed + fout + leeg;
    return {
      vraagId: vraag.id,
      nummer: vraag.nummer,
      vraag: vraag.tekst,
      scorebaar: vraag.scorebaar,
      goed,
      fout,
      leeg,
      percentage: totaal > 0 ? Math.round((goed / totaal) * 100) : 0,
      ...(meestFout ? { meestFout } : {}),
    };
  });
}

function bepaalAfvaller(
  regels: readonly TestUitslagRegel[],
  gekozen: string | undefined,
  geenAfvaller: boolean,
): { afvaller?: string; kandidaten: string[]; gedeeld: boolean } {
  if (regels.length < 2) {
    return { kandidaten: [], gedeeld: false };
  }

  const laagsteRang = Math.max(...regels.map((regel) => regel.rang));
  const laagsteGroep = regels.filter((regel) => regel.rang === laagsteRang);
  const kandidaten = laagsteGroep
    .filter((regel) => !regel.mol)
    .map((regel) => regel.speler);

  if (geenAfvaller) {
    return { kandidaten, gedeeld: false };
  }

  if (kandidaten.length === 1) {
    return { afvaller: kandidaten[0], kandidaten, gedeeld: false };
  }

  if (kandidaten.length > 1) {
    if (gekozen && kandidaten.includes(gekozen)) {
      return { afvaller: gekozen, kandidaten, gedeeld: false };
    }
    return { kandidaten, gedeeld: true };
  }

  // De mol staat onderaan. De afvaller is dan de eerstvolgende speler.
  const rangen = [...new Set(regels.map((regel) => regel.rang))].sort(
    (a, b) => a - b,
  );
  for (let index = rangen.length - 2; index >= 0; index -= 1) {
    const groep = regels.filter((regel) => regel.rang === rangen[index]);
    const volgende = groep
      .filter((regel) => !regel.mol)
      .map((regel) => regel.speler);
    if (volgende.length === 1) {
      return { afvaller: volgende[0], kandidaten: volgende, gedeeld: false };
    }
    if (volgende.length > 1) {
      if (gekozen && volgende.includes(gekozen)) {
        return { afvaller: gekozen, kandidaten: volgende, gedeeld: false };
      }
      return { kandidaten: volgende, gedeeld: true };
    }
  }

  return { kandidaten: [], gedeeld: false };
}

export function berekenUitslag(
  definitie: TestDefinitie,
  testSessie: TestSessie,
  spelers: readonly { naam: string }[],
  mol?: string,
): TestUitslag {
  const regels: TestUitslagRegel[] = spelers.map((speler) => {
    const stand = testSessie.antwoorden[speler.naam] ?? legeTestStand();
    const score = scoreTest(definitie, stand);
    return {
      speler: speler.naam,
      rang: 0,
      score: score.score,
      goed: score.goed,
      fout: score.fout,
      leeg: score.leeg,
      tijd: score.tijd,
      troeven: score.troeven,
      klaar: stand.klaar,
      mol: Boolean(mol) && speler.naam === mol,
    };
  });

  regels.sort((a, b) => vergelijkRegel(a, b, definitie.winst));

  let vorige: TestUitslagRegel | undefined;
  for (const [index, regel] of regels.entries()) {
    if (vorige && gelijk(vorige, regel)) {
      regel.rang = vorige.rang;
    } else {
      regel.rang = index + 1;
    }
    vorige = regel;
  }

  const afvaller = bepaalAfvaller(
    regels,
    testSessie.afvaller,
    Boolean(testSessie.geenAfvaller),
  );
  return {
    testId: testSessie.id,
    naam: definitie.naam,
    regels,
    perVraag: analysePerVraag(
      definitie,
      testSessie,
      spelers.map((speler) => speler.naam),
    ),
    ...(afvaller.afvaller ? { afvaller: afvaller.afvaller } : {}),
    kandidaten: afvaller.kandidaten,
    gedeeld: afvaller.gedeeld,
    onthuld: testSessie.status === "onthuld",
  };
}

/** Alleen de ranglijst en de afvaller gaan naar het scherm of de spelers. */
export function maakUitslagProjectie(uitslag: TestUitslag) {
  return {
    testId: uitslag.testId,
    naam: uitslag.naam,
    regels: uitslag.regels.map((regel) => ({
      speler: regel.speler,
      rang: regel.rang,
      score: regel.score,
      goed: regel.goed,
      fout: regel.fout,
      leeg: regel.leeg,
      tijd: regel.tijd,
      troeven: regel.troeven,
      klaar: regel.klaar,
    })),
    ...(uitslag.afvaller ? { afvaller: uitslag.afvaller } : {}),
  };
}
