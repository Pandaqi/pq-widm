import { t } from "../core/i18n";
import { berekenUitslag } from "../core/test";
import type {
  TestDefinitie,
  TestImportUitkomst,
} from "../core/test";
import type { WidmResultaatBestand } from "../core/formaten/resultaat";
import {
  bewaarTestAntwoord,
  importeerTestResultaat,
  kiesGeenTestAfvaller,
  kiesTestAfvaller,
  nieuweTestSessie,
  onthulTestSessie,
  sluitTestSessie,
  startTestExecutie,
  startTestSessie,
  testSessieVanSessie,
  testenVanSessie,
} from "./test-sessie";
import {
  beschermdeSpelers,
  bewaarSpellenState,
  gebruikSpellenVrijstelling,
  pasSpellenToe,
  pasTestTroefToe,
  rekenSpellenInzettenAf,
  spellenSessieVanSessie,
  startSpellenSessie,
  teamgenotenVanSessie,
} from "./spellen-sessie";
import type { VrijstellingSoort } from "../core/spellen";
import {
  bewaarShowState,
  schermenVanSessie,
  startSchermenSessie,
  stopSchermenSessie,
} from "./schermen-sessie";
import type { ShowState } from "../core/schermen";
import {
  bewaarExecutieState,
  rondExecutieAf,
  startExecutieSessie,
  stopExecutieSessie,
} from "./executie-sessie";
import type { ExecutiePlan, ExecutieState } from "../core/executie";
import {
  bewaarTimerState,
  startTimerSessieDirect,
  stopTimerSessie,
} from "./timer-sessie";
import type { TimerState } from "../core/timer";
import {
  codeAntwoordSessie,
  codeMasterSessie,
  codeOntgrendelSessie,
  codeResetSessie,
  codeResetSlotSessie,
  codeVolgendeSessie,
  startCodeSessie,
  stopCodeSessie,
} from "./code-sessie";
import { stopTimerNaCode } from "./code-timer";
import { molVrijstellingSessie } from "./mol-sessie";
import { pakketBeeldDataUrl } from "./pakket-assets";
import { app } from "./app-context";
import { openRol } from "./app-sessie-acties";

export function startTest(definitie: TestDefinitie): void {
  app.wijzigHostSessie((sessie) => {
    const metSpellen = app.hostSpellen[0]
      ? startSpellenSessie(sessie, app.hostSpellen[0])
      : sessie;
    return startTestSessie(metSpellen, definitie);
  });
}

export async function startSchermen(toolId: string): Promise<void> {
  const sessie = app.hostSessie;
  if (!sessie) return;
  const definitie = schermenVanSessie(sessie).find(
    (item) => item.toolId === toolId,
  );
  const installatieId = sessie.pakket.installatieId;
  const beelden: Record<string, string> = {};
  if (installatieId && definitie) {
    for (const scène of definitie.scenes) {
      if (!scène.beeld) continue;
      const url = await pakketBeeldDataUrl(installatieId, scène.beeld);
      if (url) beelden[scène.beeld] = url;
    }
  }
  app.wijzigHostSessie((huidig) =>
    startSchermenSessie(huidig, toolId, beelden),
  );
}

export function schermenState(state: ShowState): void {
  app.wijzigHostSessie((sessie) => bewaarShowState(sessie, state));
}

export function stopSchermen(): void {
  app.wijzigHostSessie(stopSchermenSessie);
}

export function sluitTest(): void {
  app.wijzigHostSessie((sessie) => {
    const gesloten = sluitTestSessie(sessie);
    const test = testSessieVanSessie(gesloten);
    const definitie = test
      ? testenVanSessie(gesloten).find(
          (item) => item.toolId === test.toolId,
        )
      : undefined;
    if (!test || !definitie) return gesloten;
    return rekenSpellenInzettenAf(gesloten, test, definitie);
  });
}

export function onthulTest(): void {
  const test = app.hostTestSessie;
  const definitie = test
    ? app.hostTesten.find((item) => item.toolId === test.toolId)
    : undefined;
  const uitslag =
    test && definitie && app.hostSessie
      ? berekenUitslag(
          definitie,
          test,
          app.hostSessie.spelers,
          app.hostSessie.mol,
        )
      : undefined;
  if (uitslag?.gedeeld && !test?.afvaller && !test?.geenAfvaller) {
    app.toonMelding(t("test.afvaller.eerst"));
    return;
  }
  app.wijzigHostSessie(onthulTestSessie);
}

export function kiesAfvaller(naam: string): void {
  app.wijzigHostSessie((sessie) => kiesTestAfvaller(sessie, naam));
}

export function kiesGeenAfvaller(): void {
  app.wijzigHostSessie(kiesGeenTestAfvaller);
}

export function startExecutie(schermOpen: boolean): void {
  app.wijzigHostSessie(startTestExecutie);
  if (!schermOpen) openRol("scherm");
}

type VrijstellingKeuze = {
  speler: string;
  soort?: VrijstellingSoort;
};

export function startExecutieCeremonie(
  toolId: string,
  plan: ExecutiePlan,
  veilig: string[],
  vrijstellingen: VrijstellingKeuze[] = [],
): void {
  app.wijzigHostSessie((sessie) => {
    let volgende = sessie;
    const beschermd = new Set(beschermdeSpelers(volgende, veilig));
    const verwerkt = new Set<string>();
    for (const keuze of vrijstellingen) {
      if (!keuze.soort) continue;
      const doelwit =
        keuze.soort === "zwart"
          ? (plan.afvallers[0] ?? plan.volgorde[0])
          : keuze.soort === "groep"
            ? keuze.speler
            : undefined;
      const vrij = gebruikSpellenVrijstelling(
        volgende,
        keuze.speler,
        keuze.soort,
        doelwit,
      );
      if (!vrij?.ok) continue;
      volgende = pasSpellenToe(volgende, vrij);
      verwerkt.add(keuze.speler);
      if (keuze.soort === "groep") {
        for (const teamgenoot of teamgenotenVanSessie(
          volgende,
          keuze.speler,
        )) {
          beschermd.add(teamgenoot);
        }
      }
    }
    for (const speler of veilig) {
      if (verwerkt.has(speler)) continue;
      const uitkomst = molVrijstellingSessie(volgende, speler);
      if (uitkomst.ok) {
        volgende = uitkomst.sessie;
        continue;
      }
      const spellen = spellenSessieVanSessie(volgende);
      const bezit = spellen?.state.bezit[speler];
      if (!spellen || !bezit) continue;
      const soort =
        bezit.vrijstellingen.groen > 0
          ? "groen"
          : bezit.vrijstellingen.groep > 0
            ? "groep"
            : bezit.vrijstellingen.zwart > 0
              ? "zwart"
              : null;
      if (!soort) continue;
      const doelwit =
        soort === "zwart"
          ? (spellen.state.afvaller ??
            plan.afvallers[0] ??
            plan.volgorde[0])
          : soort === "groep"
            ? speler
            : undefined;
      const vrij = gebruikSpellenVrijstelling(
        volgende,
        speler,
        soort,
        doelwit,
      );
      if (!vrij?.ok) continue;
      volgende = pasSpellenToe(volgende, vrij);
      verwerkt.add(speler);
      if (soort === "groep") {
        for (const teamgenoot of teamgenotenVanSessie(volgende, speler)) {
          beschermd.add(teamgenoot);
        }
      }
    }
    const afvallers = plan.afvallers;
    const gestart = startExecutieSessie(volgende, toolId, {
      ...plan,
      afvallers,
      volgorde: [...new Set([...plan.volgorde, ...beschermd, ...afvallers])],
    });
    const spellen = spellenSessieVanSessie(gestart);
    if (
      !spellen ||
      (!spellen.state.veilig.length && !spellen.state.afvaller)
    ) {
      return gestart;
    }
    return bewaarSpellenState(gestart, {
      ...spellen.state,
      veilig: [],
      afvaller: null,
    });
  });
}

export function executieState(state: ExecutieState): void {
  app.wijzigHostSessie((sessie) => bewaarExecutieState(sessie, state));
}

export function afrondenExecutie(): void {
  app.wijzigHostSessie(rondExecutieAf);
}

export function stopExecutieCeremonie(): void {
  app.wijzigHostSessie(stopExecutieSessie);
}

export function startTimer(toolId: string): void {
  app.wijzigHostSessie((sessie) =>
    startTimerSessieDirect(sessie, toolId),
  );
}

export function timerState(state: TimerState): void {
  app.wijzigHostSessie((sessie) => bewaarTimerState(sessie, state));
}

export function stopTimer(): void {
  app.wijzigHostSessie(stopTimerSessie);
}

export function startCode(toolId: string): void {
  app.wijzigHostSessie((sessie) => startCodeSessie(sessie, toolId));
}

export function codeAntwoord(speler: string, invoer: string[]): void {
  app.wijzigHostSessie((sessie) =>
    stopTimerNaCode(codeAntwoordSessie(sessie, speler, invoer)),
  );
}

export function codeVolgende(): void {
  app.wijzigHostSessie(codeVolgendeSessie);
}

export function codeOntgrendel(): void {
  app.wijzigHostSessie((sessie) =>
    stopTimerNaCode(codeOntgrendelSessie(sessie)),
  );
}

export function codeResetSlot(): void {
  app.wijzigHostSessie(codeResetSlotSessie);
}

export function codeReset(): void {
  app.wijzigHostSessie(codeResetSessie);
}

export function codeStop(): void {
  app.wijzigHostSessie(stopCodeSessie);
}

export function codeMaster(waarde: string): boolean {
  const huidig = app.hostSessie;
  if (!huidig) return false;
  const uitkomst = codeMasterSessie(huidig, waarde);
  if (!uitkomst.gelukt) return false;
  const volgende = stopTimerNaCode(uitkomst.sessie);
  app.bewaarSessies(
    app.sessies.map((sessie) =>
      sessie.id === huidig.id ? volgende : sessie,
    ),
    huidig.id,
  );
  return true;
}

export function nieuweTest(): void {
  app.wijzigHostSessie(nieuweTestSessie);
}

export function importeerTest(
  resultaat: WidmResultaatBestand,
): TestImportUitkomst {
  const huidig = app.hostSessie;
  if (!huidig) return { ok: false };
  const { sessie, uitkomst } = importeerTestResultaat(huidig, resultaat);
  if (uitkomst.ok) {
    app.bewaarSessies(
      app.sessies.map((item) =>
        item.id === huidig.id ? sessie : item,
      ),
      huidig.id,
    );
  }
  return uitkomst;
}

export function testAntwoord(
  speler: string,
  antwoorden: Record<string, unknown>,
  tijd: number,
  klaar: boolean,
): void {
  app.wijzigHostSessie((sessie) =>
    bewaarTestAntwoord(sessie, speler, antwoorden, tijd, klaar),
  );
}

export function spellenTroef(
  speler: string,
  soort: "joker" | "pasvraag" | "verdubbelaar" | "inzet",
  vraagId: string,
): { ok: boolean; bericht?: string } {
  const sessie = app.hostSessie;
  if (!sessie) return { ok: false, bericht: t("app.geenSessie") };
  const metSpellen = app.hostSpellenSessie
    ? sessie
    : app.hostSpellen[0]
      ? startSpellenSessie(sessie, app.hostSpellen[0])
      : sessie;
  const uitkomst = pasTestTroefToe(metSpellen, speler, soort, vraagId);
  if (uitkomst.ok) {
    app.wijzigHostSessie(() => uitkomst.sessie);
  }
  return {
    ok: uitkomst.ok,
    ...(uitkomst.bericht ? { bericht: uitkomst.bericht } : {}),
  };
}
