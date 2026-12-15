import type { WidmSessieBestand } from "../core/formaten/sessie";
import type { MolDefinitie, MolGeheimStatus, MolSessie, MolTellerSoort, MolUitslag } from "../core/mol";
import type { SpellenSessie, VrijstellingSoort } from "../core/spellen";
import type { PortofoonBijlage, PortofoonDefinitie, PortofoonProjectie, PortofoonSessie, PortofoonUitslag } from "../core/portofoon";
import type { TimerDefinitie, TimerSessie, TimerState } from "../core/timer";
import type { SessieActie } from "./sessie-acties";
import type { SchermenDefinitie, SchermenSessie, ShowState } from "../core/schermen";
import type { ExecutieDefinitie, ExecutiePlan, ExecutieSessie, ExecutieState } from "../core/executie";
import type { TestDefinitie, TestImportUitkomst, TestSessie, TestUitslag } from "../core/test";
import type { CodeDefinitie, CodeSessie } from "../core/code";
import type { HoofdkwartierDefinitie, HoofdkwartierInstellingen, HoofdkwartierKanaalStand, HoofdkwartierKanaalToevoer, HoofdkwartierSessie } from "../core/hoofdkwartier";
import type { HoofdkwartierOpnameHerinnering } from "./hoofdkwartier-sessie";
import type { HoofdkwartierChatHerinnering } from "../core/herinneringen";
import type { SpelleiderDefinitie, SpelleiderSessie, SpelleiderUitslag } from "../core/spelleider";
import type { SpelleiderActie } from "./spelleider-sessie";
  export interface SpelleiderProps {
    sessie: WidmSessieBestand | null;
    /** De lobby, deelnemerslijst en verbinding zijn aan. */
    digitaal: boolean;
    alleenLokaal: boolean;
    toonKamercode: boolean;
    onActie: (actie: SessieActie) => void;
    onScherm: () => boolean;
    onSpeler: () => void;
    onSpelerGedeeld: () => void;
    onImport: (file: File) => void;
    onKamer: (sessieId: string, kamer: string) => void;
    testen: TestDefinitie[];
    testSessie: TestSessie | null;
    spellenSessie?: SpellenSessie | null;
    onSpellenTroef?: (
      speler: string,
      soort: "joker" | "pasvraag" | "verdubbelaar" | "inzet",
      vraagId: string,
    ) => { ok: boolean; bericht?: string };
    onTestStart: (definitie: TestDefinitie) => void;
    onTestSluit: () => void;
    onTestOnthul: () => void;
    onTestKiesAfvaller: (naam: string) => void;
    onTestKiesGeen: () => void;
    onTestExecutie: (schermOpen: boolean) => void;
    onTestNieuwe: () => void;
    onTestImport: (resultaat: import("../core/formaten/resultaat").WidmResultaatBestand) => TestImportUitkomst;
    onTestAntwoord: (
      speler: string,
      antwoorden: Record<string, unknown>,
      tijd: number,
      klaar: boolean,
    ) => void;
    schermen: SchermenDefinitie[];
    schermenSessie: SchermenSessie | null;
    schermLink: string;
    geluidVolume: number;
    onSchermenStart: (toolId: string) => void;
    onSchermenState: (state: ShowState) => void;
    onSchermenStop: () => void;
    executies: ExecutieDefinitie[];
    executie: ExecutieSessie | null;
    onExecutieStart: (
      toolId: string,
      plan: ExecutiePlan,
      veilig: string[],
    ) => void;
    onExecutieState: (state: ExecutieState) => void;
    onExecutieAfronden: () => void;
    onExecutieStop: () => void;
    timers: TimerDefinitie[];
    timer: TimerSessie | null;
    onTimerStart: (toolId: string) => void;
    onTimerState: (state: TimerState) => void;
    onTimerStop: () => void;
    codes: CodeDefinitie[];
    code: CodeSessie | null;
    onCodeStart: (toolId: string) => void;
    onCodeAntwoord: (speler: string, invoer: string[]) => void;
    onCodeVolgende: () => void;
    onCodeOntgrendel: () => void;
    onCodeResetSlot: () => void;
    onCodeReset: () => void;
    onCodeStop: () => void;
    onCodeMaster: (waarde: string) => boolean;
    portofoons: PortofoonDefinitie[];
    portofoon: PortofoonSessie | null;
    groepenKanalen: Array<{ id: string; naam: string; kanaal: string }>;
    onPortofoonStart: (toolId: string) => void;
    onPortofoonStop: () => void;
    onPortofoonBericht: (
      speler: string,
      tekst: string,
      bijlage?: PortofoonBijlage,
    ) => { uitslag: PortofoonUitslag; wachtMs?: number };
    onPortofoonVerwijderBericht: (speler: string, id: string) => void;
    onPortofoonGezien: (speler: string, id: string) => void;
    onPortofoonDemp: (naam: string, gedempt: boolean) => void;
    onPortofoonVerwijderLid: (naam: string) => void;
    onPortofoonLid: (naam: string) => void;
    onPortofoonWis: (kanaal?: string) => void;
    onPortofoonSluit: () => void;
    onPortofoonExport: () => void;
    portofoonHerinneringen: PortofoonSessie[];
    onHerinneringenExport: (tekst: string) => void;
    hoofdkwartieren: HoofdkwartierDefinitie[];
    hoofdkwartierSessies: HoofdkwartierSessie[];
    hoofdkwartierOpnames: HoofdkwartierOpnameHerinnering[];
    hoofdkwartierChats: import("../core/herinneringen").HoofdkwartierChatHerinnering[];
    onHoofdkwartierStart: (toolId: string) => void;
    onHoofdkwartierStop: (toolId: string) => void;
    onHoofdkwartierSluit: (toolId: string) => void;
    onHoofdkwartierOpen: (toolId: string) => void;
    onHoofdkwartierWis: (toolId: string) => void;
    onHoofdkwartierExport: (toolId: string) => void;
    onHoofdkwartierBericht: (
      toolId: string,
      kanaalId: string,
      tekst: string,
      van?: string,
      soort?: "host" | "speler",
    ) => void;
    onHoofdkwartierVerwijderBericht: (toolId: string, berichtId: string) => void;
    onHoofdkwartierKanaalStatus: (
      toolId: string,
      kanaalId: string,
      status: string,
    ) => void;
    onHoofdkwartierKanaalNotitie: (
      toolId: string,
      kanaalId: string,
      notitie: string,
    ) => void;
    onHoofdkwartierApparaatStatus: (
      toolId: string,
      apparaatId: string,
      status: string,
    ) => void;
    onHoofdkwartierApparaatKanaal: (
      toolId: string,
      apparaatId: string,
      kanaalId: string,
    ) => void;
    onHoofdkwartierKanaalToevoegen: (
      toolId: string,
      invoer: HoofdkwartierKanaalToevoer,
    ) => void;
    onHoofdkwartierKanaalWijzigen: (
      toolId: string,
      kanaalId: string,
      wijziging: Partial<Omit<HoofdkwartierKanaalStand, "id">>,
    ) => void;
    onHoofdkwartierKanaalVerwijderen: (
      toolId: string,
      kanaalId: string,
    ) => void;
    onHoofdkwartierKanalenHerschikken: (
      toolId: string,
      volgorde: string[],
    ) => void;
    onHoofdkwartierInstellingen: (
      toolId: string,
      wijziging: Partial<HoofdkwartierInstellingen>,
    ) => void;
    onHoofdkwartierApparaat: (
      toolId: string,
      apparaatId: string,
      peerId: string,
      naam: string,
      kanaalId: string,
      bron: "camera" | "scherm",
      video: boolean,
      audio: boolean,
    ) => void;
    onHoofdkwartierHartslag: (toolId: string, apparaatId: string) => void;
    onHoofdkwartierWeg: (toolId: string, apparaatId: string) => void;
    onHoofdkwartierOpnameStart: (
      toolId: string,
      kanaalId: string | null,
    ) => string | undefined;
    onHoofdkwartierOpnameStop: (
      toolId: string,
      opnameId: string,
      bytes: number,
      bestandsnaam: string,
    ) => void;
    onHoofdkwartierOpnameVerwijderen: (
      toolId: string,
      opnameId: string,
    ) => void;
    mollen: MolDefinitie[];
    mol: MolSessie | null;
    onMolStart: (toolId: string) => void;
    onMolStop: () => void;
    onMolCodes: () => void;
    opdrachten: string[];
    onMolOpdracht: (opdracht: string) => void;
    onMolTestJoker: (speler: string) => boolean;
    vrijstellingen: Record<string, number>;
    onMolVraag: (
      speler: string,
      tekst: string,
    ) => { uitslag: MolUitslag; bericht?: string };
    onMolVraagAntwoord: (vraagId: string, tekst: string) => void;
    onMolVraagVerwijderen: (vraagId: string) => void;
    onMolHintVrij: (
      hintId: string,
      betaler?: string,
    ) => { uitslag: MolUitslag; bericht?: string };
    onMolHintOverslaan: (hintId: string) => void;
    onMolHint: (
      speler: string,
      hintId: string,
    ) => { uitslag: MolUitslag; bericht?: string };
    onMolGeheimOnthul: (geheimId: string) => void;
    onMolGeheimMelden: (speler: string, geheimId: string) => void;
    onMolGeheimStatus: (
      geheimId: string,
      status: MolGeheimStatus,
    ) => void;
    onMolJoker: (
      speler: string,
      soort: MolTellerSoort,
      aantal: number,
      reden: string,
    ) => void;
    onMolRolcheck: (code: string) => {
      ok: boolean;
      rol?: "mol" | "kandidaat";
      code?: string;
      molinfo?: string;
    };
    onMolRolBestand: (speler: string) => void;
    onMolPrint: (soort: "rol" | "join" | "joker" | "vrijstelling") => void;
    onMolExportGeheimen: () => void;
    spelleiders: SpelleiderDefinitie[];
    spelleider: SpelleiderSessie | null;
    afvallers: string[];
    onSpelleiderActie: (actie: SpelleiderActie) => {
      uitslag: SpelleiderUitslag;
      bericht?: string;
      volgende?: string | null;
    };
  }
