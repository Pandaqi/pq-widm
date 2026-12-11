<script lang="ts">
  import { onMount, untrack } from "svelte";
  import { IMPORT_ACCEPT } from "../core/bestandsnamen";
  import type { WidmSessieBestand } from "../core/formaten/sessie";
  import { t } from "../core/i18n";
  import {
    beoordeelJoin,
    kamerSnapshot,
    bytesVan,
    koppelPeer,
    maakKamer,
    MAX_BERICHT_BYTES,
    type Bericht,
    type Deelnemer,
    type JoinVerzoek,
    type Kamer,
    type KamerDiagnose,
    type KamerRol,
    type KamerSnapshot,
    type LobbyDeelnemer,
    type Verbindingsstatus,
  } from "../core/verbinding";
  import {
    apparaatId,
    bewaarToegelaten,
    bouwDeelLink,
    leesToegelaten,
    zorgKamerId,
  } from "./kamer-opslag";
  import { linkVoor, volgLink } from "./router";
  import type { SessieActie } from "./sessie-acties";
  import {
    showSnapshot,
    type SchermenDefinitie,
    type SchermenSessie,
    type ShowSnapshot,
    type ShowState,
  } from "../core/schermen";
  import {
    eigenUitslag,
    executieProjectie,
    type ExecutieDefinitie,
    type ExecutiePlan,
    type ExecutieSessie,
    type ExecutieState,
  } from "../core/executie";
  import { schermenSessieVanSessie } from "./schermen-sessie";
  import {
    begrensMediaProjectie,
    isMediaState,
    leesMediaState,
    maakMediaProjectie,
    maakMediaState,
    MEDIA_PROJECTIE_MAX_BYTES,
    mediaDefinitieVanWaarden,
    type MediaProjectie,
  } from "../core/media";
  import { actieveSessie, toolUitSessie } from "./opdrachten-hulp";
  import { leesOpdrachtSessie } from "./opdrachten-sessie";
  import { bouwMediaPayload, stuurMediaBestanden } from "./media-kamer";
  import {
    berekenUitslag,
    codeerLosTest,
    isTestAntwoordGoed,
    juisteAntwoordTekst,
    maakLosTest,
    maakTestProjectie,
    maakUitslagProjectie,
    scoreTest,
    type TestDefinitie,
    type TestImportUitkomst,
    type TestSessie,
    type TestUitslag,
  } from "../core/test";
  import { normaliseer } from "../core/widm/normaliseer";
  import { rolUrl } from "./rol";
  import TestPaneel from "./TestPaneel.svelte";
  import SchermenPaneel from "./SchermenPaneel.svelte";
  import ExecutiePaneel from "./ExecutiePaneel.svelte";
  import TimerPaneel from "./TimerPaneel.svelte";
  import CodePaneel from "./CodePaneel.svelte";
  import PortofoonPaneel from "./PortofoonPaneel.svelte";
  import MolPaneel from "./MolPaneel.svelte";
  import HerinneringenPaneel from "./HerinneringenPaneel.svelte";
  import HoofdkwartierPaneel from "./HoofdkwartierPaneel.svelte";
  import SpelleiderPaneel from "./SpelleiderPaneel.svelte";
  import { stopGeluid } from "./geluid";
  import { downloadTekst } from "./pakket-import";
  import {
    spelleiderExecutieStart,
    spelleiderProjectieVanSessie,
    spelleiderToolplan,
    standVanUitslag,
    type SpelleiderActie,
  } from "./spelleider-sessie";
  import type {
    NoodstopVorige,
    SpelleiderDefinitie,
    SpelleiderSessie,
    SpelleiderStand,
    SpelleiderTool,
    SpelleiderUitslag,
  } from "../core/spelleider";
  import {
    hoofdkwartierProjectiesVoorSessie,
    type HoofdkwartierOpnameHerinnering,
  } from "./hoofdkwartier-sessie";
  import type {
    HoofdkwartierDefinitie,
    HoofdkwartierInstellingen,
    HoofdkwartierKanaalStand,
    HoofdkwartierKanaalToevoer,
    HoofdkwartierSessie,
  } from "../core/hoofdkwartier";
  import { codeSchermVan } from "./code-scherm";
  import {
    codeProjectie,
    type CodeDefinitie,
    type CodeProjectie,
    type CodeSessie,
  } from "../core/code";
  import type {
    MolDefinitie,
    MolGeheimStatus,
    MolSessie,
    MolTellerSoort,
    MolUitslag,
  } from "../core/mol";
  import { molVoorKijker } from "./mol-sessie";
  import { portofoonVoorKijker } from "./portofoon-sessie";
  import type { SpellenSessie, VrijstellingSoort } from "../core/spellen";
  import { spellenProjectieVoorSpeler } from "./spellen-sessie";
  import {
    isPortofoonBijlage,
    type PortofoonBijlage,
    type PortofoonDefinitie,
    type PortofoonProjectie,
    type PortofoonSessie,
    type PortofoonUitslag,
  } from "../core/portofoon";
  import {
    bedienTimer,
    isTimerActie,
    magBedienen,
    timerProjectie,
    type TimerActie,
    type TimerDefinitie,
    type TimerProjectie,
    type TimerSessie,
    type TimerState,
  } from "../core/timer";
  import {
    berichtData,
    kamerRolLabel,
    sessieStatusLabel,
    transportLabel,
    verbindingsStatusLabel,
  } from "./verbinding-weergave";
  import "./teksten/sessie";
  import "./teksten/sessie-en-lader";
  import "./teksten/verbinding";
  import "./teksten/verbinding-en-lader";

  interface Props {
    sessie: WidmSessieBestand | null;
    alleenLokaal: boolean;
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
    onMolRolcheck: (
      code: string,
    ) => { ok: boolean; rol?: "mol" | "kandidaat"; code?: string };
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

  let {
    sessie,
    alleenLokaal,
    onActie,
    onScherm,
    onSpeler,
    onSpelerGedeeld,
    onImport,
    onKamer,
    testen,
    testSessie,
    spellenSessie = null,
    onSpellenTroef,
    onTestStart,
    onTestSluit,
    onTestOnthul,
    onTestKiesAfvaller,
    onTestKiesGeen,
    onTestExecutie,
    onTestNieuwe,
    onTestImport,
    onTestAntwoord,
    schermen,
    schermenSessie,
    schermLink,
    geluidVolume,
    onSchermenStart,
    onSchermenState,
    onSchermenStop,
    executies,
    executie,
    onExecutieStart,
    onExecutieState,
    onExecutieAfronden,
    onExecutieStop,
    timers,
    timer,
    onTimerStart,
    onTimerState,
    onTimerStop,
    codes,
    code,
    onCodeStart,
    onCodeAntwoord,
    onCodeVolgende,
    onCodeOntgrendel,
    onCodeResetSlot,
    onCodeReset,
    onCodeStop,
    onCodeMaster,
    portofoons,
    portofoon,
    groepenKanalen,
    onPortofoonStart,
    onPortofoonStop,
    onPortofoonBericht,
    onPortofoonVerwijderBericht,
    onPortofoonGezien,
    onPortofoonDemp,
    onPortofoonVerwijderLid,
    onPortofoonLid,
    onPortofoonWis,
    onPortofoonSluit,
    onPortofoonExport,
    portofoonHerinneringen,
    onHerinneringenExport,
    hoofdkwartieren,
    hoofdkwartierSessies,
    hoofdkwartierOpnames,
    hoofdkwartierChats,
    onHoofdkwartierStart,
    onHoofdkwartierStop,
    onHoofdkwartierSluit,
    onHoofdkwartierOpen,
    onHoofdkwartierWis,
    onHoofdkwartierExport,
    onHoofdkwartierBericht,
    onHoofdkwartierVerwijderBericht,
    onHoofdkwartierKanaalStatus,
    onHoofdkwartierKanaalNotitie,
    onHoofdkwartierApparaatStatus,
    onHoofdkwartierApparaatKanaal,
    onHoofdkwartierKanaalToevoegen,
    onHoofdkwartierKanaalWijzigen,
    onHoofdkwartierKanaalVerwijderen,
    onHoofdkwartierKanalenHerschikken,
    onHoofdkwartierInstellingen,
    onHoofdkwartierApparaat,
    onHoofdkwartierHartslag,
    onHoofdkwartierWeg,
    onHoofdkwartierOpnameStart,
    onHoofdkwartierOpnameStop,
    onHoofdkwartierOpnameVerwijderen,
    mollen,
    mol,
    onMolStart,
    onMolStop,
    onMolCodes,
    opdrachten,
    onMolOpdracht,
    onMolTestJoker,
    vrijstellingen,
    onMolVraag,
    onMolVraagAntwoord,
    onMolVraagVerwijderen,
    onMolHintVrij,
    onMolHintOverslaan,
    onMolHint,
    onMolGeheimOnthul,
    onMolGeheimMelden,
    onMolGeheimStatus,
    onMolJoker,
    onMolRolcheck,
    onMolRolBestand,
    onMolPrint,
    onMolExportGeheimen,
    spelleiders,
    spelleider,
    afvallers,
    onSpelleiderActie,
  }: Props = $props();

  let kamerId = $state("");
  let mediaProjectie = $state.raw<MediaProjectie | undefined>(undefined);
  let actieveId = "";
  let verbinding = $state.raw<Kamer | null>(null);
  let opschonen: Array<() => void> = [];
  let status = $state<Verbindingsstatus>("offline");
  let coreDeelnemers = $state<Deelnemer[]>([]);
  let toegelaten = $state<LobbyDeelnemer[]>([]);
  let wachtrij = $state<JoinVerzoek[]>([]);
  const voorkeurPeers = new Map<string, string>();
  let diagnose = $state<KamerDiagnose | null>(null);
  let qr = $state("");
  const testUitslag = $derived.by((): TestUitslag | undefined => {
    if (!sessie || !testSessie || testSessie.status !== "onthuld") {
      return undefined;
    }
    const definitie = testen.find(
      (test) => test.toolId === testSessie.toolId,
    );
    if (!definitie) return undefined;
    return berekenUitslag(definitie, testSessie, sessie.spelers, sessie.mol);
  });
  const uitslagProjectie = $derived(
    testUitslag ? maakUitslagProjectie(testUitslag) : undefined,
  );
  const spelleiderStand = $derived(
    testUitslag ? standVanUitslag(testUitslag, afvallers) : undefined,
  );
  const spelleiderDefinitie = $derived(
    spelleiders.find((item) => item.toolId === spelleider?.toolId) ??
      spelleiders[0],
  );
  const executieBeeld = $derived.by(() => {
    if (!executie) return undefined;
    const definitie = executies.find(
      (item) => item.toolId === executie.toolId,
    );
    if (!definitie) return undefined;
    return executieProjectie(definitie, executie.state);
  });
  const eigenVerstuurd = new Map<string, string>();
  let timerVerstuurd = -1;
  const testModus = $derived(
    testSessie
      ? testen.find((test) => test.toolId === testSessie.toolId)?.modus
      : null,
  );
  const spellenTeams = $derived.by(() => {
    const teams: Record<string, string[]> = {};
    if (!sessie) return teams;
    for (const speler of sessie.spelers) {
      if (!speler.team) continue;
      teams[speler.naam] = sessie.spelers
        .filter((item) => item.team === speler.team && item.naam !== speler.naam)
        .map((item) => item.naam);
    }
    return teams;
  });
  const spellenVrijstellingSoorten = $derived.by(() => {
    const soorten: Record<string, VrijstellingSoort[]> = {};
    for (const [naam, bezit] of Object.entries(
      spellenSessie?.state.bezit ?? {},
    )) {
      const lijst = (["groen", "zwart", "groep"] as const).filter(
        (soort) => bezit.vrijstellingen[soort] > 0,
      );
      if (lijst.length) soorten[naam] = [...lijst];
    }
    return soorten;
  });
  const losLink = $derived.by(() => {
    if (!sessie || !testSessie || testSessie.status !== "actief") return "";
    const definitie = testen.find((item) => item.toolId === testSessie.toolId);
    if (!definitie) return "";
    const url = new URL(
      rolUrl({ naam: "speler" }, "speler"),
      window.location.href,
    );
    url.searchParams.set(
      "los",
      codeerLosTest(
        maakLosTest(
          sessie.id,
          sessie.pakket.naam,
          sessie.spelers.map((speler) => speler.naam),
          maakTestProjectie(definitie, testSessie),
        ),
      ),
    );
    return url.href;
  });
  let deelLink = $state("");
  let gekopieerd = $state("");
  let proef = $state("");
  let spelleiderMelding = $state("");
  let spelleiderMeldingTimer: ReturnType<typeof setTimeout> | undefined;
  let bestandInvoer = $state<HTMLInputElement | null>(null);
  let feedbackVoor = "";

  let sessieStatus = $derived(sessie ? sessieStatusLabel(sessie.status) : "");
  let statusLabel = $derived(verbindingsStatusLabel(status));
  let schermOpen = $derived(
    toegelaten.some(
      (deelnemer) =>
        deelnemer.rol === "scherm" && deelnemer.status === "toegelaten",
    ),
  );

  $effect(() => {
    const huidig = sessie;
    if (!huidig) {
      if (actieveId) {
        actieveId = "";
        stopKamer();
      }
      return;
    }
    const id = zorgKamerId(huidig.id, huidig.kamer);
    if (huidig.kamer !== id) onKamer(huidig.id, id);
    if (id !== actieveId) {
      actieveId = id;
      startKamer(id);
    }
  });

  $effect(() => {
    if (!sessie || !verbinding) return;
    // Deze velden bepalen wanneer een nieuwe momentopname nodig is.
    void [
      sessie.naam,
      sessie.status,
      sessie.thema,
      sessie.spelers.length,
      sessie.resultaten.length,
      testSessie,
      testen,
      spellenSessie,
      schermenSessie,
      schermen,
      geluidVolume,
      code,
      codes,
      spelleider,
      portofoon,
      portofoons,
      hoofdkwartierSessies
        .map((item) => `${item.toolId}:${item.state.revisie}`)
        .join("|"),
    ];
    stuurStand();
  });

  // Bij EigenScherm krijgt elke speler alleen zijn eigen uitslag. De kleur van
  // iemand anders gaat nooit naar dat apparaat. Een scherm houdt de projectie
  // bij via een momentopname. Een speler krijgt pas een bericht als zijn eigen
  // uitslag echt verandert, anders vult elk stapje de berichtlimiet.
  $effect(() => {
    const stand = executie;
    stuurStand(true);
    if (!stand) {
      eigenVerstuurd.clear();
      return;
    }
    const definitie = executies.find((item) => item.toolId === stand.toolId);
    if (!definitie || definitie.weergave !== "eigenScherm") return;
    for (const deelnemer of toegelaten) {
      if (deelnemer.rol !== "speler" || !deelnemer.naam) continue;
      const uitslag = eigenUitslag(definitie, stand.state, deelnemer.naam);
      const sleutel = `${stand.toolId}:${uitslag}`;
      if (eigenVerstuurd.get(deelnemer.peerId) === sleutel) continue;
      const gelukt = verbinding?.stuur(
        "gebeurtenis",
        {
          actie: "executie:uitslag",
          speler: deelnemer.naam,
          uitslag,
        },
        deelnemer.peerId,
      );
      if (gelukt) eigenVerstuurd.set(deelnemer.peerId, sleutel);
    }
  });

  // De timer verandert alleen bij een start, pauze of noodgreep. Bij elke
  // wijziging krijgen schermen en spelers meteen de nieuwe stand.
  $effect(() => {
    const stand = timer;
    const sleutel = stand ? stand.state.revisie : -1;
    if (sleutel === timerVerstuurd) return;
    timerVerstuurd = sleutel;
    untrack(() => stuurStand());
  });

  $effect(() => {
    const test = testSessie;
    const huidig = sessie;
    if (!test || test.status !== "onthuld" || !huidig) return;
    if (feedbackVoor === test.id) return;
    const definitie = testen.find((item) => item.toolId === test.toolId);
    if (!definitie?.feedback || definitie.onthul === "nooit") return;
    feedbackVoor = test.id;
    for (const deelnemer of toegelaten) {
      if (deelnemer.rol !== "speler" || !deelnemer.naam) continue;
      const stand = test.antwoorden[deelnemer.naam];
      if (!stand) continue;
      const score = scoreTest(definitie, stand);
      const antwoorden = score.antwoorden.map((antwoord) => {
        const vraag = definitie.vragen.find(
          (item) => item.id === antwoord.vraagId,
        );
        return {
          vraagId: antwoord.vraagId,
          vraag: antwoord.vraag,
          jouw: antwoord.antwoord,
          goed: antwoord.correct,
          ...(vraag
            ? {
                correct: juisteAntwoordTekst(vraag),
                ...(vraag.uitleg ? { uitleg: vraag.uitleg } : {}),
              }
            : {}),
        };
      });
      verbinding?.stuur(
        "gebeurtenis",
        { actie: "test:feedback", speler: deelnemer.naam, antwoorden },
        deelnemer.peerId,
      );
    }
  });

  onMount(() => {
    // Een telefoon die in slaap valt of wegvalt, verdwijnt na 30 seconden.
    const id = setInterval(() => {
      const nu = Date.now();
      for (const item of hoofdkwartierSessies) {
        for (const apparaat of Object.values(item.state.apparaten)) {
          if (nu - apparaat.laatste > 30000) {
            onHoofdkwartierWeg(item.toolId, apparaat.apparaatId);
          }
        }
      }
    }, 10000);
    return () => clearInterval(id);
  });

  onMount(() => () => stopKamer());

  onMount(() => {
    const id = setInterval(() => void syncMedia(), 750);
    return () => clearInterval(id);
  });

  let mediaSynchroniseert = false;
  const mediaGestuurd = new Map<string, Set<string>>();

  async function syncMedia(): Promise<void> {
    if (mediaSynchroniseert) return;
    if (!sessie || !verbinding) return;
    mediaSynchroniseert = true;
    try {
      const vers = actieveSessie();
      if (!vers || vers.id !== sessie.id) return;
      const bron = toolUitSessie(vers, "media");
      const bewaard = leesOpdrachtSessie(vers, "media", isMediaState);
      if (!bron || !bewaard) {
        stopMediaProjectie();
        return;
      }
      const definitie = mediaDefinitieVanWaarden(bron.waarden, bron.records, {
        toolId: "media",
        naam: "Media",
      });
      const stand = leesMediaState(maakMediaState(definitie), bewaard.state);
      const toon =
        stand.wachtOpStart ||
        stand.bezig ||
        stand.zwart ||
        stand.actief !== null;
      if (!toon) {
        stopMediaProjectie();
        return;
      }
      if (mediaProjectie?.stand.revisie === stand.revisie) return;

      const installatieId = vers.pakket.installatieId;
      const { fotomuur, bestanden } = await bouwMediaPayload(vers, definitie);
      mediaProjectie = begrensMediaProjectie(
        maakMediaProjectie(definitie, stand, {
          ...(installatieId ? { installatieId } : {}),
          ...(vers.pakket.codeHash
            ? { pakketId: vers.pakket.codeHash }
            : {}),
          fotomuur,
          bestanden,
        }),
      );
      stuurStand(true);
      stuurMediaBestandenNaarSchermen();
    } finally {
      mediaSynchroniseert = false;
    }
  }

  function stopMediaProjectie(): void {
    if (!mediaProjectie) return;
    mediaProjectie = undefined;
    mediaGestuurd.clear();
    stuurStand(true);
  }

  function mediaSetVoor(peerId: string): Set<string> {
    let gedaan = mediaGestuurd.get(peerId);
    if (!gedaan) {
      gedaan = new Set<string>();
      mediaGestuurd.set(peerId, gedaan);
    }
    return gedaan;
  }

  function stuurMediaBestandenNaarSchermen(): void {
    const projectie = mediaProjectie;
    const kamer = verbinding;
    if (!projectie || !kamer) return;
    for (const deelnemer of toegelaten) {
      if (deelnemer.rol !== "scherm") continue;
      void stuurMediaBestanden(
        kamer,
        projectie,
        deelnemer.peerId,
        mediaSetVoor(deelnemer.peerId),
      );
    }
  }

  function startKamer(id: string): void {
    stopKamer();
    kamerId = id;
    deelLink = bouwDeelLink({ naam: "speler" }, "speler", id);
    const kamer = maakKamer({
      id,
      rol: "spelleider",
      apparaat: apparaatId(),
      alleenLokaal,
    });
    verbinding = kamer;
    status = kamer.status();
    diagnose = kamer.diagnose();
    toegelaten = sessie ? leesToegelaten(sessie.id) : [];
    opschonen.push(
      kamer.opStatus((nieuw) => {
        status = nieuw;
        diagnose = kamer.diagnose();
        if (nieuw === "verbonden") setTimeout(stuurStand, 50);
      }),
    );
    opschonen.push(
      kamer.opDeelnemers((lijst) => {
        coreDeelnemers = lijst;
        koppelPeers(lijst);
      }),
    );
    opschonen.push(kamer.opBericht(verwerk));
    void maakQr(id);
  }

  function stopKamer(): void {
    for (const fn of opschonen) fn();
    opschonen = [];
    verbinding?.sluit();
    verbinding = null;
    coreDeelnemers = [];
    toegelaten = [];
    wachtrij = [];
    voorkeurPeers.clear();
    status = "offline";
    diagnose = null;
    qr = "";
  }

  async function maakQr(id: string): Promise<void> {
    try {
      const { default: QRCode } = await import("qrcode");
      const beeld = await QRCode.toDataURL(deelLink, {
        margin: 1,
        width: 240,
        color: { dark: "#111411", light: "#ffffff" },
      });
      if (kamerId === id) qr = beeld;
    } catch {
      if (kamerId === id) qr = "";
    }
  }

  function verzoekVan(bericht: Bericht): JoinVerzoek | null {
    const data = berichtData(bericht);
    if (data.rol !== "speler" && data.rol !== "scherm") return null;
    const rol: KamerRol = data.rol;
    const apparaat =
      typeof data.apparaat === "string" && data.apparaat
        ? data.apparaat
        : bericht.van;
    const transport =
      coreDeelnemers.find((deelnemer) => deelnemer.peerId === bericht.van)
        ?.transport ?? "broadcast";
    return {
      apparaat,
      peerId: bericht.van,
      rol,
      ...(typeof data.naam === "string" && data.naam.trim()
        ? { naam: data.naam.trim() }
        : {}),
      transport,
      tijd: bericht.tijd,
    };
  }

  function verwerk(bericht: Bericht): void {
    const data = berichtData(bericht);
    if (bericht.soort === "hallo") {
      const verzoek = verzoekVan(bericht);
      const huidig = sessie;
      if (!verzoek || !huidig) return;

      if (verzoek.rol === "speler" && !verzoek.naam) {
        verbinding?.stuur(
          "welkom",
          {
            ok: true,
            vraag: "naam",
            namen: huidig.spelers.map((speler) => speler.naam),
            sessie: maakSnapshot(huidig, verzoek.rol === "speler"),
          },
          verzoek.peerId,
        );
        return;
      }

      const besluit = beoordeelJoin(verzoek, huidig, [
        ...toegelaten,
        ...wachtrij.map((item) => ({
          ...item,
          status: "wacht" as const,
        })),
      ]);
      if (besluit.status === "toegelaten") {
        keurGoed(verzoek, besluit.speler);
        return;
      }
      if (besluit.status === "wacht") {
        if (!wachtrij.some((item) => item.apparaat === verzoek.apparaat)) {
          wachtrij = [...wachtrij, verzoek];
        }
        verbinding?.stuur(
          "welkom",
          {
            ok: true,
            wacht: true,
            sessie: maakSnapshot(huidig, verzoek.rol === "speler"),
          },
          verzoek.peerId,
        );
        return;
      }
      verbinding?.stuur(
        "welkom",
        { ok: false, reden: besluit.reden ?? "onbekend" },
        verzoek.peerId,
      );
      return;
    }

    if (bericht.soort === "gebeurtenis" && data.actie === "timer:bedien") {
      const deelnemer = toegelaten.find(
        (item) => item.peerId === bericht.van,
      );
      const huidig = timer;
      if (!deelnemer || deelnemer.rol !== "speler" || !huidig) return;
      const definitie = timers.find(
        (item) => item.toolId === huidig.toolId,
      );
      const actie = data.bedien;
      if (!definitie || !isTimerActie(actie)) return;
      if (!magBedienen(definitie, "speler", actie, huidig.state)) return;
      onTimerState(
        bedienTimer(
          definitie,
          huidig.state,
          actie,
          Date.now(),
          deelnemer.naam ?? "",
        ),
      );
      return;
    }

    if (bericht.soort === "intentie") {
      const deelnemer = toegelaten.find(
        (item) => item.peerId === bericht.van,
      );
      // Een rolcheck hoeft geen goedgekeurde speler te zijn: de code zelf is
      // de toegang. Het antwoord gaat alleen naar de vrager en noemt geen naam.
      if (data.actie === "mol:rolcheck") {
        const code =
          typeof data.code === "string" ? data.code.slice(0, 64) : "";
        const uitslag = onMolRolcheck(code);
        // `rol` is al gereserveerd door het transport voor de afzender.
        verbinding?.stuur(
          "gebeurtenis",
          uitslag.ok
            ? { actie: "mol:rol", molRol: uitslag.rol }
            : { actie: "mol:rol", fout: uitslag.code ?? "verkeerd" },
          bericht.van,
        );
        return;
      }
      if (!deelnemer) return;
      if (deelnemer.rol === "speler" && data.actie === "code:antwoord") {
        const invoer = Array.isArray(data.invoer)
          ? data.invoer
              .filter((waarde): waarde is string => typeof waarde === "string")
              .slice(0, 20)
          : [];
        onCodeAntwoord(deelnemer.naam ?? "", invoer);
        return;
      }
      if (deelnemer.rol === "speler" && data.actie === "code:verder") {
        onCodeVolgende();
        return;
      }
      if (data.actie === "hoofdkwartier:apparaat") {
        const toolId = typeof data.toolId === "string" ? data.toolId : "";
        const kanaalId = typeof data.kanaalId === "string" ? data.kanaalId : "";
        if (!toolId || !kanaalId) return;
        const apparaat = deelnemer.apparaat;
        onHoofdkwartierApparaat(
          toolId,
          apparaat,
          bericht.van,
          deelnemer.naam ?? "",
          kanaalId,
          data.bron === "scherm" ? "scherm" : "camera",
          data.video !== false,
          data.audio === true,
        );
        return;
      }
      if (data.actie === "hoofdkwartier:hartslag") {
        const toolId = typeof data.toolId === "string" ? data.toolId : "";
        const apparaat = deelnemer.apparaat;
        if (toolId) onHoofdkwartierHartslag(toolId, apparaat);
        return;
      }
      if (data.actie === "hoofdkwartier:weg") {
        const toolId = typeof data.toolId === "string" ? data.toolId : "";
        const apparaat = deelnemer.apparaat;
        if (toolId) onHoofdkwartierWeg(toolId, apparaat);
        return;
      }
      if (data.actie === "hoofdkwartier:bericht" && deelnemer.naam) {
        const toolId = typeof data.toolId === "string" ? data.toolId : "";
        const kanaalId = typeof data.kanaalId === "string" ? data.kanaalId : "";
        const tekst = typeof data.tekst === "string" ? data.tekst.slice(0, 4000) : "";
        if (toolId && kanaalId) {
          onHoofdkwartierBericht(
            toolId,
            kanaalId,
            tekst,
            deelnemer.naam ?? "",
            "speler",
          );
        }
        return;
      }
      if (data.actie === "hoofdkwartier:status") {
        const toolId = typeof data.toolId === "string" ? data.toolId : "";
        const apparaat = deelnemer.apparaat;
        const status = typeof data.status === "string" ? data.status.slice(0, 80) : "";
        if (toolId) onHoofdkwartierApparaatStatus(toolId, apparaat, status);
        return;
      }
      if (deelnemer.rol === "speler" && data.actie === "portofoon:bericht") {
        const tekst =
          typeof data.tekst === "string" ? data.tekst.slice(0, 600) : "";
        const bijlage = isPortofoonBijlage(data.bijlage)
          ? data.bijlage
          : undefined;
        const uitkomst = onPortofoonBericht(
          deelnemer.naam ?? "",
          tekst,
          bijlage,
        );
        if (uitkomst.uitslag !== "ok") {
          verbinding?.stuur(
            "gebeurtenis",
            {
              actie: "portofoon:uitslag",
              uitslag: uitkomst.uitslag,
              ...(uitkomst.wachtMs !== undefined
                ? { wachtMs: uitkomst.wachtMs }
                : {}),
            },
            bericht.van,
          );
        }
        return;
      }
      if (deelnemer.rol === "speler" && data.actie === "portofoon:verwijder") {
        const id = typeof data.berichtId === "string" ? data.berichtId : "";
        onPortofoonVerwijderBericht(deelnemer.naam ?? "", id);
        return;
      }
      if (deelnemer.rol === "speler" && data.actie === "portofoon:gezien") {
        const id = typeof data.berichtId === "string" ? data.berichtId : "";
        onPortofoonGezien(deelnemer.naam ?? "", id);
        return;
      }
      if (deelnemer.rol === "speler" && data.actie === "mol:vraag") {
        const tekst =
          typeof data.tekst === "string" ? data.tekst.slice(0, 600) : "";
        const uitkomst = onMolVraag(deelnemer.naam ?? "", tekst);
        if (uitkomst.uitslag !== "ok") {
          verbinding?.stuur(
            "gebeurtenis",
            { actie: "mol:uitslag", uitslag: uitkomst.uitslag },
            bericht.van,
          );
        }
        return;
      }
      if (deelnemer.rol === "speler" && data.actie === "mol:hint") {
        const hintId = typeof data.hintId === "string" ? data.hintId : "";
        const uitkomst = onMolHint(deelnemer.naam ?? "", hintId);
        if (uitkomst.uitslag !== "ok") {
          verbinding?.stuur(
            "gebeurtenis",
            { actie: "mol:uitslag", uitslag: uitkomst.uitslag },
            bericht.van,
          );
        }
        return;
      }
      if (deelnemer.rol === "speler" && data.actie === "mol:geheim") {
        const geheimId =
          typeof data.geheimId === "string" ? data.geheimId : "";
        onMolGeheimMelden(deelnemer.naam ?? "", geheimId);
        return;
      }
      if (data.actie === "test:antwoord" && deelnemer.naam) {
        const antwoorden =
          data.antwoorden &&
          typeof data.antwoorden === "object" &&
          !Array.isArray(data.antwoorden)
            ? (data.antwoorden as Record<string, unknown>)
            : {};
        const tijd = typeof data.tijd === "number" ? data.tijd : 0;
        const klaar = data.klaar === true;
        onTestAntwoord(deelnemer.naam, antwoorden, tijd, klaar);
        if (klaar) {
          verbinding?.stuur(
            "gebeurtenis",
            {
              actie: "test:ack",
              speler: deelnemer.naam,
              ingediend: new Date().toISOString(),
            },
            bericht.van,
          );
        }
        if (testSessie && testSessie.status === "actief") {
          const definitie = testen.find(
            (test) => test.toolId === testSessie.toolId,
          );
          if (definitie?.feedback && definitie.onthul === "naElkeVraag") {
            for (const vraag of definitie.vragen) {
              const gegeven = antwoorden[vraag.id] as
                | { waarde?: unknown }
                | undefined;
              if (!gegeven || typeof gegeven.waarde !== "string") continue;
              verbinding?.stuur(
                "gebeurtenis",
                {
                  actie: "test:stand",
                  speler: deelnemer.naam,
                  vraagId: vraag.id,
                  goed: isTestAntwoordGoed(vraag, gegeven.waarde),
                },
                bericht.van,
              );
            }
          }
        }
        return;
      }
      if (data.actie === "test:troef" && deelnemer.naam) {
        const testActief = testSessie?.status === "actief";
        const jokerMetGrootboek =
          data.troef === "joker" &&
          Boolean(
            mollen.find((item) => item.toolId === mol?.toolId)?.hulpmiddelen,
          );
        if (!testActief) {
          if (jokerMetGrootboek) {
            verbinding?.stuur(
              "gebeurtenis",
              { actie: "test:joker", speler: deelnemer.naam, ok: false },
              bericht.van,
            );
          }
          return;
        }
        const vraagId = typeof data.vraagId === "string" ? data.vraagId : "";
        const troef = typeof data.troef === "string" ? data.troef : "";
        const uitSpellen =
          troef === "pasvraag" ||
          troef === "verdubbelaar" ||
          troef === "inzet" ||
          (troef === "joker" && !jokerMetGrootboek);
        if (uitSpellen) {
          const uitslag = onSpellenTroef?.(
            deelnemer.naam,
            troef as "joker" | "pasvraag" | "verdubbelaar" | "inzet",
            vraagId,
          );
          if (!uitslag?.ok) {
            verbinding?.stuur(
              "gebeurtenis",
              {
                actie: "test:spellen",
                speler: deelnemer.naam,
                soort: troef,
                ok: false,
                bericht:
                  uitslag?.bericht ?? t("kernui.spelleider.troefNietBeschikbaar"),
              },
              bericht.van,
            );
          }
          return;
        }
        if (jokerMetGrootboek && !onMolTestJoker(deelnemer.naam)) {
          verbinding?.stuur(
            "gebeurtenis",
            { actie: "test:joker", speler: deelnemer.naam, ok: false },
            bericht.van,
          );
          return;
        }
        if (data.troef === "antwoordweg" && testSessie) {
          const definitie = testen.find(
            (test) => test.toolId === testSessie.toolId,
          );
          const vraag = definitie?.vragen.find((item) => item.id === vraagId);
          const optie = vraag?.type === "meerkeuze" && vraag.opties.length >= 3
            ? vraag.opties.find(
            (item) =>
              !vraag.correct.some(
                (correct) => normaliseer(correct) === normaliseer(item),
              ),
              )
            : undefined;
          if (optie) {
            verbinding?.stuur(
              "gebeurtenis",
              {
                actie: "test:hint",
                speler: deelnemer.naam,
                vraagId,
                optie,
              },
              bericht.van,
            );
          }
        }
        return;
      }
      if (data.actie === "proef") {
        const naam = deelnemer.naam ?? t("verbinding.deelnemer.speler");
        proef = t("verbinding.proef.ontvangen", { naam });
        verbinding?.stuur("gebeurtenis", { actie: "proef" }, bericht.van);
      }
      return;
    }

    if (bericht.soort === "weg") {
      // Een herlaad stuurt ook een afscheid. Goedgekeurde deelnemers blijven
      // daarom bewaard. De spelleider kan ze zelf verwijderen. Alleen een
      // openstaand verzoek verdwijnt uit de wachtrij.
      wachtrij = wachtrij.filter((item) => item.peerId !== bericht.van);
    }
  }

  function keurGoed(verzoek: JoinVerzoek, speler?: string): void {
    const deelnemer: LobbyDeelnemer = {
      ...verzoek,
      status: "toegelaten",
      ...(speler ? { naam: speler } : {}),
    };
    toegelaten = [
      ...toegelaten.filter(
        (item) => item.apparaat !== verzoek.apparaat,
      ),
      deelnemer,
    ];
    wachtrij = wachtrij.filter(
      (item) => item.apparaat !== verzoek.apparaat,
    );
    voorkeurPeers.set(verzoek.apparaat, verzoek.peerId);
    if (sessie && !bewaarToegelaten(sessie.id, toegelaten)) {
      toonSpelleiderMelding(
        t("kernui.spelleider.lobbyNietBewaard"),
      );
    }
    verbinding?.stuur(
      "welkom",
      {
        ok: true,
        speler: speler ?? null,
        sessie: sessie ? maakSnapshot(sessie, deelnemer.rol === "speler") : null,
      },
      verzoek.peerId,
    );
    if (speler) onPortofoonLid(speler);
    if (sessie) stuurStand();
    if (deelnemer.rol === "scherm" && verbinding && mediaProjectie) {
      void stuurMediaBestanden(
        verbinding,
        mediaProjectie,
        verzoek.peerId,
        mediaSetVoor(verzoek.peerId),
      );
    }
  }

  function weiger(verzoek: JoinVerzoek): void {
    verbinding?.stuur(
      "welkom",
      { ok: false, reden: "geweigerd" },
      verzoek.peerId,
    );
    wachtrij = wachtrij.filter(
      (item) => item.apparaat !== verzoek.apparaat,
    );
  }

  function verwijder(deelnemer: LobbyDeelnemer): void {
    if (deelnemer.naam) onPortofoonVerwijderLid(deelnemer.naam);
    mediaGestuurd.delete(deelnemer.peerId);
    verbinding?.stuur("weg", {}, deelnemer.peerId);
    toegelaten = toegelaten.filter(
      (item) => item.apparaat !== deelnemer.apparaat,
    );
    voorkeurPeers.delete(deelnemer.apparaat);
    if (sessie && !bewaarToegelaten(sessie.id, toegelaten)) {
      toonSpelleiderMelding(
        t("kernui.spelleider.lobbyWijzigingNietBewaard"),
      );
    }
  }

  function koppelPeers(lijst: Deelnemer[]): void {
    // Een herlaad laat de oude peer nog even staan. De goedgekeurde peer
    // houdt voorrang, ook als hij nog niet in de lijst staat. Zo kaapt de
    // oude peer de stand niet en gaat hij nooit naar een dode verbinding.
    toegelaten = toegelaten.map((deelnemer) => {
      const match = koppelPeer(
        lijst,
        deelnemer.apparaat,
        deelnemer.peerId,
        voorkeurPeers.get(deelnemer.apparaat) ?? "",
      );
      if (match && match.peerId !== deelnemer.peerId) {
        voorkeurPeers.set(deelnemer.apparaat, match.peerId);
      }
      return match ? { ...deelnemer, ...match } : deelnemer;
    });
    wachtrij = wachtrij.map((verzoek) => {
      const match = koppelPeer(lijst, verzoek.apparaat, verzoek.peerId);
      return match ? { ...verzoek, ...match } : verzoek;
    });
  }

  function maakSnapshot(
    huidig: WidmSessieBestand,
    voorSpeler = false,
    kijker = "",
    apparaat = "",
  ): KamerSnapshot {
    const test = testSessie
      ? testen.find((item) => item.toolId === testSessie.toolId)
      : undefined;
    const projectie =
      testSessie && test
        ? maakTestProjectie(
            test,
            testSessie,
            kijker ? spellenProjectieVoorSpeler(huidig, kijker) : undefined,
          )
        : undefined;
    const klaar = testSessie
      ? huidig.spelers.filter(
          (speler) => testSessie.antwoorden[speler.naam]?.klaar,
        ).length
      : undefined;
    const uitslag = uitslagProjectie;
    const schermenStand = schermenSessieVanSessie(huidig);
    const schermenDefinitie = schermenStand
      ? schermen.find((item) => item.toolId === schermenStand.toolId)
      : undefined;
    const show =
      schermenStand && schermenDefinitie
        ? showSnapshot(
            schermenDefinitie,
            schermenStand.state,
            geluidVolume,
          )
        : undefined;
    const timerDefinitie = timer
      ? timers.find((item) => item.toolId === timer.toolId)
      : undefined;
    const timerBeeld: TimerProjectie | undefined =
      timer && timerDefinitie
        ? timerProjectie(timerDefinitie, timer.state, Date.now(), {
            voorSpeler,
          })
        : undefined;
    const codeDefinitie = code
      ? codes.find((item) => item.toolId === code.toolId)
      : undefined;
    const codeBeeld: CodeProjectie | undefined =
      code && codeDefinitie ? codeProjectie(codeDefinitie, code.state) : undefined;
    const chatDefinitie = portofoon
      ? portofoons.find((item) => item.toolId === portofoon.toolId)
      : undefined;
    const portofoonBeeld: PortofoonProjectie | undefined =
      voorSpeler && kijker ? portofoonVoorKijker(huidig, kijker) : undefined;
    const codeScène = voorSpeler
      ? undefined
      : codeSchermVan(codes, code, schermen);
    const codeScherm: ShowSnapshot | undefined =
      code && codeScène
        ? {
            versie: 1,
            id: `code:${code.toolId}`,
            naam: codeScène.scène.naam,
            scene: codeScène.scène,
            volgende: null,
            zwart: false,
            pauze: false,
            automatisch: false,
            sinds: 0,
            wachtTot: null,
            revisie: codeScène.nummer,
            geluidAan: true,
            volume: geluidVolume,
          }
        : undefined;
    const hqProjecties =
      voorSpeler && apparaat
        ? hoofdkwartierProjectiesVoorSessie(huidig, apparaat)
        : [];
    const molBeeld =
      voorSpeler && kijker ? molVoorKijker(huidig, kijker) : undefined;
    const media = voorSpeler ? undefined : mediaProjectie;
    const bouw = (gekozen: MediaProjectie | undefined): KamerSnapshot =>
      kamerSnapshot(huidig, {
        test: projectie,
        uitslag,
        testKlaar: klaar,
        testExecutie: Boolean(testSessie?.executie),
        show,
        executie: executieBeeld,
        timer: timerBeeld,
        code: codeBeeld,
        codeScherm,
        portofoon: portofoonBeeld,
        hoofdkwartier: hqProjecties,
        mol: molBeeld ?? undefined,
        spelleider:
          spelleiderProjectieVanSessie(huidig, spelleiderStand) ?? undefined,
        media: gekozen,
      });

    let snapshot = bouw(media);
    if (media) {
      let budget = MEDIA_PROJECTIE_MAX_BYTES;
      while (
        bytesVan(snapshot) > MAX_BERICHT_BYTES - 2048 &&
        budget > 4096
      ) {
        budget = Math.floor(budget / 2);
        snapshot = bouw(begrensMediaProjectie(media, budget));
      }
    }
    return snapshot;
  }

  function stuurStand(alleenScherm = false): void {
    if (!sessie || !verbinding) return;
    for (const deelnemer of toegelaten) {
      if (alleenScherm && deelnemer.rol !== "scherm") continue;
      const snapshot = maakSnapshot(
        sessie,
        deelnemer.rol === "speler",
        deelnemer.naam ?? "",
        deelnemer.apparaat,
      );
      verbinding.stuur("stand", snapshot, deelnemer.peerId);
    }
  }

  async function kopieer(tekst: string, soort: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(tekst);
      gekopieerd = soort;
      setTimeout(() => {
        if (gekopieerd === soort) gekopieerd = "";
      }, 3000);
    } catch {
      gekopieerd = "fout";
    }
  }

  /** De tool achter een id, uit het draaiboek van deze spelleider. */
  function spelleiderTool(toolId: string): SpelleiderTool | undefined {
    for (const item of spelleiderDefinitie?.draaiboek ?? []) {
      const tool = item.tools.find((kandidaat) => kandidaat.id === toolId);
      if (tool) return tool;
    }
    return undefined;
  }

  /**
   * Start de eerste tool van een opdracht. De executie doet niet mee: die
   * vraagt eerst om een afvaller en een plan in het eigen paneel.
   */
  function startSpelleiderTool(toolId: string): void {
    const tool = spelleiderTool(toolId);
    if (!tool) return;
    switch (tool.type) {
      case "timer":
        if (timer?.toolId !== toolId) onTimerStart(toolId);
        break;
      case "code":
        if (code?.toolId !== toolId) onCodeStart(toolId);
        break;
      case "schermen":
        if (schermenSessie?.toolId !== toolId) onSchermenStart(toolId);
        break;
      case "test": {
        if (testSessie?.toolId !== toolId) {
          const testDefinitie = testen.find((item) => item.toolId === toolId);
          if (testDefinitie) onTestStart(testDefinitie);
        }
        break;
      }
      case "mol":
        if (mol?.toolId !== toolId) onMolStart(toolId);
        break;
      case "portofoon":
        if (portofoon?.toolId !== toolId) onPortofoonStart(toolId);
        break;
      case "hoofdkwartier":
        if (!hoofdkwartierSessies.some((sessie) => sessie.toolId === toolId)) {
          onHoofdkwartierStart(toolId);
        }
        break;
      case "executie":
        startExecutieTool(toolId);
        break;
    }
  }

  /**
   * De executie start alleen met een veilig plan. Bij een gedeelde stand of
   * een handmatige bron wijst de melding naar het executiepaneel, zodat Start
   * nooit stil niets doet.
   */
  function startExecutieTool(toolId: string): void {
    const definitie = executies.find((item) => item.toolId === toolId);
    if (!definitie) return;
    const start = spelleiderExecutieStart(
      definitie,
      testUitslag,
      sessie?.spelers.map((speler) => speler.naam) ?? [],
      sessie?.mol,
      vrijstellingen,
    );
    if (!start) {
      toonSpelleiderMelding(t("spelleider.paneel.executieKies"));
      document
        .querySelector(".executie-paneel")
        ?.scrollIntoView({ block: "start" });
      return;
    }
    onExecutieStart(toolId, start.plan, start.veilig);
  }

  function toonSpelleiderMelding(tekst: string): void {
    spelleiderMelding = tekst;
    if (spelleiderMeldingTimer) clearTimeout(spelleiderMeldingTimer);
    spelleiderMeldingTimer = setTimeout(() => {
      spelleiderMelding = "";
    }, 8000);
  }

  /** Sluit de tool van een opdracht, maar alleen als die ook echt loopt. */
  function stopSpelleiderTool(toolId: string): void {
    const tool = spelleiderTool(toolId);
    if (!tool) return;
    switch (tool.type) {
      case "timer":
        if (timer?.toolId === toolId) onTimerStop();
        break;
      case "code":
        if (code?.toolId === toolId) onCodeStop();
        break;
      case "schermen":
        if (schermenSessie?.toolId === toolId) onSchermenStop();
        break;
      case "test":
        if (testSessie?.toolId === toolId) onTestSluit();
        break;
      case "mol":
        if (mol?.toolId === toolId) onMolStop();
        break;
      case "portofoon":
        if (portofoon?.toolId === toolId) onPortofoonStop();
        break;
      case "hoofdkwartier":
        onHoofdkwartierStop(toolId);
        break;
      case "executie":
        if (executie?.toolId === toolId) onExecutieStop();
        break;
    }
  }

  /** Het draaiboek bedient niet alleen de stand, maar ook de tools erachter. */
  function spelleiderActie(actie: SpelleiderActie): {
    uitslag: SpelleiderUitslag;
    bericht?: string;
    volgende?: string | null;
  } {
    const vorige = spelleider?.state.actief ?? null;
    const uitkomst = onSpelleiderActie(actie);
    if (uitkomst.uitslag !== "ok") return uitkomst;
    const plan = spelleiderToolplan(
      spelleiderDefinitie,
      vorige,
      actie,
      uitkomst.volgende ?? null,
    );
    for (const toolId of plan.stoppen) stopSpelleiderTool(toolId);
    if (plan.starten) startSpelleiderTool(plan.starten);
    return uitkomst;
  }

  /** De noodknop zet scherm, timer en geluid in één keer stil. */
  function spelleiderNoodstop(): void {
    const vorige: NoodstopVorige = {
      zwart: schermenSessie?.state.zwart ?? false,
      pauze: schermenSessie?.state.pauze ?? false,
      geluidAan: spelleider?.state.geluidAan ?? true,
      timerLoopt: timer?.state.status === "loopt",
      projectie: spelleider?.state.projectie ?? null,
    };
    if (schermenSessie) {
      onSchermenState({
        ...schermenSessie.state,
        zwart: true,
        revisie: schermenSessie.state.revisie + 1,
      });
    }
    const actieveTimer = timer;
    if (actieveTimer && vorige.timerLoopt) {
      const definitie = timers.find(
        (item) => item.toolId === actieveTimer.toolId,
      );
      if (definitie) {
        onTimerState(
          bedienTimer(
            definitie,
            actieveTimer.state,
            "pauze",
            Date.now(),
            "spelleider",
          ),
        );
      }
    }
    stopGeluid();
    onSpelleiderActie({ soort: "noodstop", vorige });
  }

  function spelleiderHerstel(): void {
    const vorige = spelleider?.state.noodstop?.vorige;
    const uitkomst = onSpelleiderActie({ soort: "herstel" });
    if (uitkomst.uitslag !== "ok" || !vorige) return;
    if (schermenSessie) {
      onSchermenState({
        ...schermenSessie.state,
        zwart: vorige.zwart,
        pauze: vorige.pauze,
        revisie: schermenSessie.state.revisie + 1,
      });
    }
    const actieveTimer = timer;
    if (actieveTimer && vorige.timerLoopt) {
      const definitie = timers.find(
        (item) => item.toolId === actieveTimer.toolId,
      );
      if (definitie) {
        onTimerState(
          bedienTimer(
            definitie,
            actieveTimer.state,
            "start",
            Date.now(),
            "spelleider",
          ),
        );
      }
    }
  }

  function spelleiderLogExport(tekst: string): void {
    if (!sessie) return;
    downloadTekst(tekst, `log-${sessie.naam}`, "tekst");
  }

  function kopieerDiagnostiek(): void {
    const d = diagnose;
    if (!d) return;
    const tekst =
      `transport=${d.transport.join(",")} status=${d.status} ` +
      `peers=${d.peers} verzonden=${d.verzonden} ` +
      `ontvangen=${d.ontvangen} geweigerd=${d.geweigerd}`;
    void kopieer(tekst, "diagnose");
  }

  function activiteitOpnieuw(): void {
    if (!sessie) return;
    startKamer(zorgKamerId(sessie.id, sessie.kamer));
  }

  function kiesBestand(event: Event): void {
    const invoer = event.currentTarget as HTMLInputElement;
    const bestand = invoer.files?.[0];
    if (bestand) onImport(bestand);
    invoer.value = "";
  }
</script>

<section class="spelleider-pagina" aria-labelledby="lobby-kop">
  <span class="meta">{t("verbinding.meta")}</span>
  <h2 id="lobby-kop">{t("verbinding.titel")}</h2>
  <p class="tool-intro">{t("verbinding.intro")}</p>

  {#if !sessie}
    <section class="kaart" aria-labelledby="geen-sessie-kop">
      <h2 id="geen-sessie-kop">{t("verbinding.geenSessie.titel")}</h2>
      <p>{t("verbinding.geenSessie.tekst")}</p>
      <a
        class="knop"
        href={linkVoor({ naam: "hub" })}
        onclick={(event) => volgLink(event, { naam: "hub" })}
      >{t("verbinding.geenSessie.knop")}</a>
    </section>
  {:else}
    <div class="lobby-status">
      <span class="chip">{t("verbinding.sessie.status", { status: sessieStatus })}</span>
      <span class="chip" class:is-warn={status === "verzwakt" || status === "verbroken"}>
        {statusLabel}
      </span>
      <span class="chip">{sessie.naam}</span>
    </div>

    {#if spelleiderMelding}
      <p class="spelleider-melding" role="status">{spelleiderMelding}</p>
    {/if}

    {#if spelleiders.length > 0}
    <SpelleiderPaneel
      {sessie}
      definities={spelleiders}
      {spelleider}
      uitslag={testUitslag ?? null}
      {afvallers}
      mol={sessie.mol ?? null}
      verbonden={status === "verbonden" || status === "verzwakt"}
      volume={geluidVolume}
      onActie={spelleiderActie}
      onNoodstop={spelleiderNoodstop}
      onHerstel={spelleiderHerstel}
      onProjectieOpen={onScherm}
      onLogExport={spelleiderLogExport}
    />
    {/if}

    {#if hoofdkwartieren.length > 0}
    <HoofdkwartierPaneel
      definities={hoofdkwartieren}
      sessies={hoofdkwartierSessies}
      {verbinding}
      verbonden={verbinding !== null}
      onStart={onHoofdkwartierStart}
      onStop={onHoofdkwartierStop}
      onSluit={onHoofdkwartierSluit}
      onOpen={onHoofdkwartierOpen}
      onWis={onHoofdkwartierWis}
      onExport={onHoofdkwartierExport}
      onBericht={onHoofdkwartierBericht}
      onVerwijderBericht={onHoofdkwartierVerwijderBericht}
      onKanaalStatus={onHoofdkwartierKanaalStatus}
      onKanaalNotitie={onHoofdkwartierKanaalNotitie}
      onApparaatStatus={onHoofdkwartierApparaatStatus}
      onApparaatKanaal={onHoofdkwartierApparaatKanaal}
      onKanaalToevoegen={onHoofdkwartierKanaalToevoegen}
      onKanaalWijzigen={onHoofdkwartierKanaalWijzigen}
      onKanaalVerwijderen={onHoofdkwartierKanaalVerwijderen}
      onKanalenHerschikken={onHoofdkwartierKanalenHerschikken}
      onInstellingen={onHoofdkwartierInstellingen}
      onOpnameStart={onHoofdkwartierOpnameStart}
      onOpnameStop={onHoofdkwartierOpnameStop}
      onOpnameVerwijderen={onHoofdkwartierOpnameVerwijderen}
    />
    {/if}

    {#if schermen.length > 0}
    <SchermenPaneel
      {schermen}
      show={schermenSessie}
      {schermLink}
      {geluidVolume}
      verbonden={schermOpen}
      uitslag={uitslagProjectie}
      onStart={onSchermenStart}
      onState={onSchermenState}
      onStop={onSchermenStop}
      onOpenScherm={onScherm}
    />
    {/if}

    {#if testen.length > 0}
    <TestPaneel
      {testen}
      {testSessie}
      {sessie}
      onStart={onTestStart}
      onSluit={onTestSluit}
      onOnthul={onTestOnthul}
      onKiesAfvaller={onTestKiesAfvaller}
      onKiesGeen={onTestKiesGeen}
      onExecutie={() => onTestExecutie(schermOpen)}
      onNieuwe={onTestNieuwe}
      onImport={onTestImport}
      onOpenSpeler={(gedeeld) => (gedeeld ? onSpelerGedeeld() : onSpeler())}
      onOpenScherm={onScherm}
      {losLink}
    />
    {/if}

    {#if codes.length > 0}
    <CodePaneel
      {codes}
      {code}
      log={sessie.log}
      verbonden={schermOpen}
      {geluidVolume}
      onStart={onCodeStart}
      onVolgende={onCodeVolgende}
      onOntgrendel={onCodeOntgrendel}
      onResetSlot={onCodeResetSlot}
      onReset={onCodeReset}
      onStop={onCodeStop}
      onMaster={onCodeMaster}
      onOpenScherm={onScherm}
    />
    {/if}

    {#if mollen.length > 0}
    <MolPaneel
      definities={mollen}
      {mol}
      spelers={sessie.spelers.map((speler) => speler.naam)}
      verbonden={status === "verbonden" || status === "verzwakt"}
      onStart={onMolStart}
      onStop={onMolStop}
      onCodes={onMolCodes}
      {opdrachten}
      onOpdracht={onMolOpdracht}
      onVraagAntwoord={onMolVraagAntwoord}
      onVraagVerwijderen={onMolVraagVerwijderen}
      onHintVrij={onMolHintVrij}
      onHintOverslaan={onMolHintOverslaan}
      onGeheimOnthul={onMolGeheimOnthul}
      onGeheimStatus={onMolGeheimStatus}
      onJoker={onMolJoker}
      onRolBestand={onMolRolBestand}
      onPrint={onMolPrint}
      onExportGeheimen={onMolExportGeheimen}
    />
    {/if}

    {#if portofoons.length > 0}
    <PortofoonPaneel
      {portofoons}
      {portofoon}
      kanalen={groepenKanalen}
      verbonden={status === "verbonden" || status === "verzwakt"}
      onStart={onPortofoonStart}
      onStop={onPortofoonStop}
      onDemp={onPortofoonDemp}
      onVerwijderLid={onPortofoonVerwijderLid}
      onWis={onPortofoonWis}
      onSluit={onPortofoonSluit}
      onExport={onPortofoonExport}
    />
    {/if}

    <HerinneringenPaneel
      {sessie}
      chats={portofoonHerinneringen}
      opnames={hoofdkwartierOpnames}
      hoofdkwartierChats={hoofdkwartierChats}
      onExport={onHerinneringenExport}
    />

    {#if timers.length > 0}
    <TimerPaneel
      {timers}
      {timer}
      projectieLink={schermLink}
      verbonden={schermOpen}
      {geluidVolume}
      onStart={onTimerStart}
      onState={onTimerState}
      onStop={onTimerStop}
      onOpenScherm={onScherm}
    />
    {/if}

    {#if executies.length > 0}
    <ExecutiePaneel
      {executies}
      {executie}
      spelers={sessie.spelers.map((speler) => speler.naam)}
      mol={sessie.mol}
      {testUitslag}
      projectieLink={schermLink}
      verbonden={schermOpen}
      onStart={onExecutieStart}
      onState={onExecutieState}
      onAfronden={onExecutieAfronden}
      onStop={onExecutieStop}
      onOpenScherm={onScherm}
      {vrijstellingen}
      teams={spellenTeams}
      vrijstellingSoorten={spellenVrijstellingSoorten}
      gedwongenAfvaller={spellenSessie?.state.afvaller ??
        testSessie?.afvaller ??
        undefined}
    />
    {/if}

    {#if testModus !== "los"}
      <div class="lobby-grid">
      <section class="kaart lobby-kamer" aria-labelledby="kamer-kop">
        <span class="meta">{t("verbinding.kamer.titel")}</span>
        <h2 id="kamer-kop">{t("verbinding.kamer.titel")}</h2>
        <p class="kamer-code" aria-label={t("verbinding.kamer.label", { code: kamerId })}>
          {kamerId}
        </p>
        <p>{t("verbinding.kamer.uitleg")}</p>
        {#if qr}
          <img class="qr" src={qr} alt={t("verbinding.qr.alt")} width="240" height="240" />
        {:else}
          <p class="meta">{t("verbinding.qr.fout")}</p>
        {/if}
        <p class="deel-link"><code>{deelLink}</code></p>
        <div class="acties">
          <button class="knop" type="button" onclick={() => kopieer(deelLink, "link")}>
            {t("verbinding.kamer.kopieer")}
          </button>
          <button class="knop" type="button" onclick={onScherm}>
            {t("verbinding.scherm.open")}
          </button>
          <button class="knop" type="button" onclick={onSpeler}>
            {t("verbinding.speler.open")}
          </button>
        </div>
        {#if gekopieerd === "link"}
          <p class="goed" role="status">{t("verbinding.kamer.gekopieerd")}</p>
        {:else if gekopieerd === "fout"}
          <p class="waarschuwing" role="status">{t("verbinding.kamer.kopieerFout")}</p>
        {/if}
      </section>

      <section class="kaart" aria-labelledby="deelnemers-kop">
        <span class="meta">{t("verbinding.deelnemers.titel")}</span>
        <h2 id="deelnemers-kop">{t("verbinding.deelnemers.titel")}</h2>

        {#if wachtrij.length > 0}
          <h3>{t("verbinding.deelnemers.wacht")}</h3>
          <ul class="deelnemers">
            {#each wachtrij as verzoek (verzoek.apparaat)}
              <li class="is-wacht">
                <span class="naam">{verzoek.naam ?? kamerRolLabel(verzoek.rol)}</span>
                <span class="meta">
                  {kamerRolLabel(verzoek.rol)} · {transportLabel(verzoek.transport)}
                </span>
                <span class="deelnemer-acties">
                  <button class="knop knop--primair" type="button" onclick={() => keurGoed(verzoek)}>
                    {t("verbinding.deelnemer.goedkeuren")}
                  </button>
                  <button class="knop" type="button" onclick={() => weiger(verzoek)}>
                    {t("verbinding.deelnemer.weigeren")}
                  </button>
                </span>
              </li>
            {/each}
          </ul>
        {/if}

        {#if toegelaten.length > 0}
          <ul class="deelnemers">
            {#each toegelaten as deelnemer (deelnemer.apparaat)}
              <li>
                <span class="naam">{deelnemer.naam ?? kamerRolLabel(deelnemer.rol)}</span>
                <span class="meta">
                  {kamerRolLabel(deelnemer.rol)} · {transportLabel(deelnemer.transport)}
                </span>
                <span class="deelnemer-acties">
                  <button class="knop" type="button" onclick={() => verwijder(deelnemer)}>
                    {t("verbinding.deelnemer.verwijderen")}
                  </button>
                </span>
              </li>
            {/each}
          </ul>
        {:else}
          <p>{t("verbinding.deelnemers.leeg")}</p>
        {/if}

        {#if proef}
          <p class="goed" role="status">{proef}</p>
        {:else}
          <p class="meta">{t("verbinding.proef.leeg")}</p>
        {/if}
      </section>
      </div>
    {/if}

    <section class="kaart lobby-fallback" aria-labelledby="fallback-kop">
      <span class="meta">{t("verbinding.fallback.titel")}</span>
      <h2 id="fallback-kop">{t("verbinding.fallback.titel")}</h2>
      <p>{t("verbinding.fallback.tekst")}</p>
      <div class="acties">
        <button class="knop" type="button" onclick={() => bestandInvoer?.click()}>
          {t("verbinding.fallback.knop")}
        </button>
        <input
          bind:this={bestandInvoer}
          class="bestand-invoer"
          type="file"
          accept={IMPORT_ACCEPT}
          tabindex="-1"
          aria-hidden="true"
          onchange={kiesBestand}
        />
        {#if sessie.status === "actief"}
          <button class="knop" type="button" onclick={() => onActie("pauzeer")}>
            {t("sessie.paneel.pauzeer")}
          </button>
        {:else if sessie.status === "gepauzeerd"}
          <button class="knop" type="button" onclick={() => onActie("hervat")}>
            {t("sessie.paneel.hervat")}
          </button>
        {/if}
      </div>
    </section>

    <details class="kaart lobby-diagnose">
      <summary>{t("verbinding.diagnose.titel")}</summary>
      {#if diagnose}
        <p>
          {t("verbinding.diagnose.transport", {
            transport:
              diagnose.transport.length > 0
                ? diagnose.transport.map(transportLabel).join(", ")
                : t("verbinding.transport.geen"),
          })}
        </p>
        <p>{t("verbinding.diagnose.peers", { aantal: diagnose.peers })}</p>
        <p>
          {t("verbinding.diagnose.berichten", {
            verzonden: diagnose.verzonden,
            ontvangen: diagnose.ontvangen,
            geweigerd: diagnose.geweigerd,
          })}
        </p>
        {#if diagnose.fouten.length > 0}
          <p class="waarschuwing">
            {t("verbinding.diagnose.fout", { fout: diagnose.fouten.at(-1) ?? "" })}
          </p>
        {/if}
        <div class="acties">
          <button class="knop" type="button" onclick={kopieerDiagnostiek}>
            {t("verbinding.diagnose.kopieer")}
          </button>
          <button class="knop" type="button" onclick={() => activiteitOpnieuw()}>
            {t("verbinding.opnieuw")}
          </button>
        </div>
        {#if gekopieerd === "diagnose"}
          <p class="goed" role="status">{t("verbinding.diagnose.gekopieerd")}</p>
        {/if}
      {:else}
        <p>{t("verbinding.status.offline")}</p>
      {/if}
    </details>
  {/if}
</section>


<style>
  .spelleider-pagina {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 1rem;
    max-inline-size: 68rem;
    min-width: 0;
  }

  .spelleider-pagina > * {
    min-width: 0;
  }

  .spelleider-pagina h2 {
    margin: 0;
    font-size: clamp(1.8rem, 5vw, 2.8rem);
  }

  .lobby-status {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .chip {
    padding: 0.3rem 0.65rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 999px;
    color: var(--thema-tekst-zwak);
    font-size: 0.82rem;
  }

  .chip.is-warn {
    border-color: var(--thema-waarschuwing);
    color: var(--thema-waarschuwing);
  }

  .lobby-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 21rem), 1fr));
    gap: 1rem;
    align-items: start;
  }

  .lobby-kamer .kamer-code {
    margin: 0;
    font-family: var(--thema-font-cijfers);
    font-size: clamp(2.4rem, 8vw, 4rem);
    letter-spacing: 0.18em;
    line-height: 1.1;
  }

  .qr {
    display: block;
    inline-size: min(240px, 100%);
    block-size: auto;
    padding: 0.5rem;
    border-radius: 0.5rem;
    background: #ffffff;
  }

  .deel-link {
    overflow-wrap: anywhere;
    font-size: 0.78rem;
    color: var(--thema-tekst-zwak);
  }

  .deel-link code {
    font-family: var(--thema-font-cijfers);
  }

  .deelnemers {
    display: grid;
    gap: 0.5rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .deelnemers li {
    display: grid;
    gap: 0.25rem;
    padding: 0.65rem 0.75rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.5rem;
    background: var(--thema-paneel-2);
  }

  .deelnemers li.is-wacht {
    border-color: var(--thema-waarschuwing);
  }

  .deelnemers .naam {
    font-weight: 700;
    overflow-wrap: anywhere;
  }

  .deelnemer-acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .lobby-fallback {
    border-style: dashed;
  }

  .goed {
    margin: 0;
    color: var(--thema-succes);
  }

  .waarschuwing {
    margin: 0;
    color: var(--thema-waarschuwing);
  }

  .lobby-diagnose summary {
    cursor: pointer;
    font-weight: 700;
  }

  .spelleider-melding {
    margin: 1.75rem 0 0;
    padding: 0.9rem 1.1rem;
    border-left: 3px solid var(--thema-waarschuwing);
    border-radius: 0.5rem;
    background: var(--thema-paneel);
    color: var(--thema-tekst);
    font-weight: 700;
    line-height: 1.45;
  }

  @media (max-width: 420px) {
    .lobby-kamer .kamer-code {
      letter-spacing: 0.1em;
    }
  }
</style>
