<script module lang="ts">
  import { koppelTaalSignaal } from "../core/i18n";

  /**
   * De actieve taal als rune. Elk scherm dat `t()` gebruikt leest dit signaal
   * en tekent daardoor opnieuw zonder dat de app opnieuw hoeft te mounten.
   * Dat laatste zou ingevulde formulieren wissen.
   */
  const taalStand = $state({ versie: 0 });

  koppelTaalSignaal(
    () => taalStand.versie,
    () => {
      taalStand.versie += 1;
    },
  );
</script>

<script lang="ts">
  import { onMount, tick, type Component } from "svelte";
  import { BRAND } from "../brand";
  import { pasPaginaMetaToe } from "./pagina";
  import { APP_VERSIE } from "../versie";
  import { bestandsnaamVoor } from "../core/bestandsnamen";
  import type { GeladenPakket } from "../core/package-runtime";
  import {
    beschikbareTalen,
    huidigeTaal,
    kiesStartTaal,
    laadTaal,
    t,
    type BerichtSleutel,
  } from "../core/i18n";
  import { ToolRegistry } from "../core/tool-registry";
  import { decodeerDeel } from "../core/widm/delen";
  import { parseWidm } from "../core/widm";
  import { VOORBEELD_WIDM } from "../core/widm/voorbeeld";
  import { maakKamerId } from "../core/verbinding";
  import {
    serialiseerSessieBestand,
    voegResultaatToe,
    type WidmSessieBestand,
  } from "../core/formaten";
  import {
    archiveerSessie,
    dupliceerSessie,
    hervatSessie,
    heropenSessie,
    maakSessie,
    opnieuwSpelen,
    pauzeerAndereActieve,
    pauzeerSessie,
    rondSessieAf,
    startSessie,
  } from "../core/sessie/cyclus";
  import { ingebouwdeTools } from "../tools";
  import {
    STANDAARD_THEMA_ID,
    huidigThema,
    kiesThema,
    themaStartMelding,
  } from "../core/thema";
  import Hub from "./Hub.svelte";
  import Dashboard from "./Dashboard.svelte";
  import Afterparty from "./Afterparty.svelte";
  import Icoon from "./Icoon.svelte";
  import ToolIcoon from "./ToolIcoon.svelte";
  import Placeholder from "./Placeholder.svelte";
  import TrustDialog from "./TrustDialog.svelte";
  import Instellingen from "./Instellingen.svelte";
  import RolGuard from "./RolGuard.svelte";
  import Spelleider from "./Spelleider.svelte";
  import Speler from "./Speler.svelte";
  import LosSpeler from "./LosSpeler.svelte";
  import Scherm from "./Scherm.svelte";
  import {
    bewaarSessieOpslag,
    leesSessieOpslag,
    legeSessieOpslag,
    sessieOpslagLaag,
    wisSessies,
    type SessieOpslag,
  } from "./sessie-opslag";
  import type { OpslagLaag } from "./opslag-lagen";
  import {
    bewaarInstellingen,
    heeftOnboardingGezien,
    leesInstellingen,
    markeerOnboardingGezien,
    pasInstellingenToe,
    STANDAARD_INSTELLINGEN,
    type AppInstellingen,
  } from "./instellingen";
  import { leesRol, rolHeeftToegang, rolUrl, type Rol } from "./rol";
  import { bepaalModus, verlaatModus, type Modus } from "../core/modus";
  import {
    bouwDeelLink,
    kamerOpslagMislukt,
    zorgKamerId,
  } from "./kamer-opslag";
  import {
    bewaarShowState,
    schermenSessieVanSessie,
    schermenVanSessie,
    startSchermenSessie,
    stopSchermenSessie,
  } from "./schermen-sessie";
  import type { ShowState } from "../core/schermen";
  import {
    bewaarExecutieState,
    executiesVanSessie,
    executieSessieVanSessie,
    rondExecutieAf,
    startExecutieSessie,
    stopExecutieSessie,
  } from "./executie-sessie";
  import type { ExecutiePlan, ExecutieState } from "../core/executie";
  import type { TimerState } from "../core/timer";
  import {
    bewaarTimerState,
    startTimerSessieDirect,
    stopTimerSessie,
    timersVanSessie,
    timerSessieVanSessie,
  } from "./timer-sessie";
  import {
    codeAntwoordSessie,
    codeMasterSessie,
    codeOntgrendelSessie,
    codeResetSessie,
    codeResetSlotSessie,
    codesVanSessie,
    codeSessieVanSessie,
    codeVolgendeSessie,
    startCodeSessie,
    stopCodeSessie,
  } from "./code-sessie";
  import { stopTimerNaCode } from "./code-timer";
  import {
    portofoonBerichtSessie,
    portofoonDempSessie,
    portofoonGezienSessie,
    portofoonHerinneringen,
    portofoonLidSessie,
    portofoonSluitSessie,
    portofoonSessieVanSessie,
    portofoonTranscriptSessie,
    portofoonVerwijderBerichtSessie,
    portofoonVerwijderLidSessie,
    portofoonWisSessie,
    portofoonsVanSessie,
    startPortofoonSessie,
    stopPortofoonSessie,
  } from "./portofoon-sessie";
  import { groepenKanalen } from "./groepen-sessie";
  import type { PortofoonBijlage, PortofoonUitslag } from "../core/portofoon";
  import { molTeller } from "../core/mol";
  import type { SpelleiderUitslag } from "../core/spelleider";
  import {
    spelleiderActieSessie,
    spelleiderDefinitiesVanSessie,
    spelleiderSessieVanSessie,
    type SpelleiderActie,
  } from "./spelleider-sessie";
  import type {
    MolGeheimStatus,
    MolTellerSoort,
    MolUitslag,
  } from "../core/mol";
  import {
    molAutomatischSessie,
    molDefinitiesVanSessie,
    molGeheimMeldenSessie,
    molGeheimOnthulSessie,
    molGeheimStatusSessie,
    molHintAccepteerSessie,
    molHintOverslaanSessie,
    molHintSessie,
    molJokerSessie,
    molOpdrachtSessie,
    molOpdrachtenVanSessie,
    molPostSessie,
    molPrintSessie,
    molRolBestandSessie,
    molRolcheckSessie,
    molSessieVanSessie,
    molTestJokerSessie,
    molpostAntwoordSessie,
    molpostVerwijderSessie,
    molVrijstellingSessie,
    startMolSessie,
    stopMolSessie,
    vernieuwMolCodesSessie,
  } from "./mol-sessie";
  import RolCheck from "./RolCheck.svelte";
  import {
    hoofdkwartierApparaatKanaalSessie,
    hoofdkwartierApparaatSessie,
    hoofdkwartierApparaatStatusSessie,
    hoofdkwartierBerichtSessie,
    hoofdkwartierChatsVanSessie,
    hoofdkwartierHartslagSessie,
    hoofdkwartierInstellingenSessie,
    hoofdkwartierKanaalNotitieSessie,
    hoofdkwartierKanaalStatusSessie,
    hoofdkwartierKanaalToevoegenSessie,
    hoofdkwartierKanaalVerwijderenSessie,
    hoofdkwartierKanaalWijzigenSessie,
    hoofdkwartierKanalenHerschikkenSessie,
    hoofdkwartierOpnameStartSessie,
    hoofdkwartierOpnameStopSessie,
    hoofdkwartierOpnameVerwijderenSessie,
    hoofdkwartierOpnamesVanSessie,
    hoofdkwartierSessiesVanSessie,
    hoofdkwartierTranscriptSessie,
    hoofdkwartierVerwijderBerichtSessie,
    hoofdkwartierWegSessie,
    hoofdkwartierWisSessie,
    hoofdkwartierenVanSessie,
    openHoofdkwartierSessie,
    sluitHoofdkwartierSessie,
    startHoofdkwartierSessie,
    stopHoofdkwartierSessie,
  } from "./hoofdkwartier-sessie";
  import type {
    HoofdkwartierInstellingen,
    HoofdkwartierKanaalStand,
    HoofdkwartierKanaalToevoer,
  } from "../core/hoofdkwartier";
  import {
    bewaarTestAntwoord,
    importeerTestResultaat,
    kiesTestAfvaller,
    kiesGeenTestAfvaller,
    nieuweTestSessie,
    onthulTestSessie,
    startTestExecutie,
    sluitTestSessie,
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
    spellenDefinitiesVanSessie,
    spellenSessieVanSessie,
    startSpellenSessie,
    teamgenotenVanSessie,
  } from "./spellen-sessie";
  import type { VrijstellingSoort } from "../core/spellen";
  import { berekenUitslag } from "../core/test";
  import { zetWakker } from "./wakker";
  import { leesConcept, wisConceptOpties } from "./editor-opslag";
  import { startPanelen } from "./panelen";
  import { koppelVerlatenWaarschuwing, moetWaarschuwen } from "./verlaten";
  import { toolNaam } from "../tools/meta-teksten";
  import { startTekst, voegToolToe } from "../core/pakketten/start";
  import { downloadTekst } from "./pakket-import";
  import { GEBUNDELDE_PAKKETTEN } from "../core/pakketten/pakketten.generated";
  import { pakketKaart } from "../core/pakketten/meta";
  import { groepeerGebundeld } from "../core/pakketten/galerij";
  import { schrijfWidmpakket } from "../core/widmpakket-schrijven";
    import { focusKop } from "./focus-kop";
  import {
    pakketBeeldDataUrl,
    sluitPakketAssets,
    verwijderPakketAssets,
  } from "./pakket-assets";
  import { sluitInzendingOpslag } from "./inzending-opslag";
  import { sluitThemaOpslag } from "../core/thema/opslag";
  import {
    bewaarPakketten,
    leesPakketten as leesBewaardePakketten,
  } from "./pakket-opslag";
  import { huidigeRoute, linkVoor, navigeer, volgLink } from "./router";
  import { groepeerPakketten, kiesPakketVoorTaal } from "./pakket-taal";
  import { routePad, type Route } from "./routes";
  import type { PakketRecord } from "./types";
  import type { SessieStartConfig } from "./sessie-start";
  import type { SessieActie } from "./sessie-acties";
  import "./teksten/sessie";
  import "./teksten/sessie-en-lader";
  import "./teksten/kern-ui";
  import "./teksten/kern-ui-en-lader";

  const registry = new ToolRegistry();
  for (const module of ingebouwdeTools()) registry.registerBuiltin(module);
  const builtins = registry.listBuiltins();

  const ROUTE_HUB: Route = { naam: "hub" };
  const ROUTE_EDITOR: Route = { naam: "editor" };
  const ROUTE_TIMER: Route = { naam: "tool", id: "timer" };
  const ROUTE_HELP: Route = { naam: "help" };
  const ROUTE_THEMA: Route = { naam: "thema" };
  const ROUTE_SETTINGS: Route = { naam: "instellingen" };

  let route = $state<Route>(huidigeRoute());
  let pakketten = $state.raw<PakketRecord[]>([]);
  let pakkettenGeladen = $state(false);
  let galerijKaarten = $derived(
    groepeerGebundeld(GEBUNDELDE_PAKKETTEN, huidigeTaal()).map(({ kaart }) =>
      pakketKaart(kaart.tekst, {
        id: kaart.id,
        groep: kaart.groep,
        heeftCode: Boolean(kaart.code),
        codeBestanden: kaart.code ? ["code/main.js"] : [],
        tags: kaart.tags,
        licentie: kaart.licentie,
        bron: "meegeleverd",
      }),
    ),
  );
  let galerijGeopend = $derived(
    new Set(
      pakketten
        .map((pakket) => pakket.galerijId)
        .filter((id): id is string => Boolean(id))
        .map(
          (id) => GEBUNDELDE_PAKKETTEN.find((item) => item.id === id)?.groep,
        )
        .filter((groep): groep is string => Boolean(groep)),
    ),
  );
  let sessies = $state.raw<WidmSessieBestand[]>([]);
  let actieveSessieId = $state<string | null>(null);
  let opslag = $state<SessieOpslag>(legeSessieOpslag());
  let opslagLaag = $state<OpslagLaag>("lokaal");
  let instellingen = $state<AppInstellingen>({ ...STANDAARD_INSTELLINGEN });
  let rol = $state<Rol>("spelleider");
  const ACTIEF_PAKKET_SLEUTEL = "pqwidm:v1:actief-pakket";
  let actiefPakketId = $state(leesActiefPakketId());
  let onboardingGezien = $state(true);
  let themaId = $state(STANDAARD_THEMA_ID);
  let online = $state(true);
  let wachtOpUpdate = $state(false);
  let toonOfflineTip = $state(false);
  let melding = $state("");
  let opslagFoutSessies = $state(false);
  let opslagFoutPakketten = $state(false);
  let importBezig = $state(false);
  let importFout = $state<{ naam: string; bericht: string } | null>(null);
  let mislukteFile = $state.raw<File | null>(null);
  let trustVraag = $state<string | null>(null);
  let trustResolver: ((antwoord: boolean) => void) | null = null;
  let menuOpen = $state(false);
  let meldingTimer: ReturnType<typeof setTimeout> | undefined;

  let Editor = $state<Component<{ startTekst?: string }> | null>(null);
  let PakketView = $state<
    Component<{
      record: PakketRecord;
      startDirect?: boolean;
      onVerwijder: (id: string) => void;
      onStartSessie: (config: SessieStartConfig) => void;
      onKopieer?: (record: PakketRecord) => void;
      onThema?: (id: string) => void;
    }> | null
  >(null);
  let Wizard = $state<
    Component<{ onStart: (tekst: string, naam: string) => void }> | null
  >(null);
  let Thema = $state<Component | null>(null);
  let Help = $state<Component | null>(null);
  let ToolRoute = $state<
    Component<{
      id: string;
      pakketten: PakketRecord[];
      builtins: typeof builtins;
      registry: ToolRegistry;
      heeftPakket?: boolean;
      sessieNaam?: string | null;
      conceptId?: string | null;
      onBeginPakket?: (id: string) => void;
      onBewaarPakket?: () => void;
      conceptTekst?: string;
      onWijzigPakket?: (tekst: string) => void;
    }> | null
  >(null);
  let laadFout = $state("");

  let actieveSessie = $derived(
    sessies.find((sessie) => sessie.id === actieveSessieId),
  );
  let hostSessie = $derived.by(() => {
    const actief = sessies.find((sessie) => sessie.id === actieveSessieId);
    if (actief) return actief;
    return (
      [...sessies]
        .filter((sessie) => sessie.status !== "gearchiveerd")
        .sort((a, b) => b.bijgewerkt.localeCompare(a.bijgewerkt))[0] ?? null
    );
  });
  let hostTesten = $derived(testenVanSessie(hostSessie));
  let hostTestSessie = $derived(testSessieVanSessie(hostSessie));
  let hostSpellen = $derived(spellenDefinitiesVanSessie(hostSessie));
  let hostSpellenSessie = $derived(spellenSessieVanSessie(hostSessie));
  let hostSchermen = $derived(schermenVanSessie(hostSessie));
  let hostSchermenSessie = $derived(schermenSessieVanSessie(hostSessie));
  let hostExecuties = $derived(executiesVanSessie(hostSessie));
  let hostExecutie = $derived(executieSessieVanSessie(hostSessie));
  let hostTimers = $derived(timersVanSessie(hostSessie));
  let hostTimer = $derived(timerSessieVanSessie(hostSessie));
  let hostCodes = $derived(codesVanSessie(hostSessie));
  let hostCode = $derived(codeSessieVanSessie(hostSessie));
  let hostPortofoons = $derived(portofoonsVanSessie(hostSessie));
  let hostPortofoon = $derived(portofoonSessieVanSessie(hostSessie));
  let hostPortofoonKanalen = $derived(groepenKanalen(hostSessie));
  let hostPortofoonHerinneringen = $derived(portofoonHerinneringen(hostSessie));
  let hostMollen = $derived(molDefinitiesVanSessie(hostSessie));
  let hostMol = $derived(molSessieVanSessie(hostSessie));
  let hostSpelleiders = $derived(spelleiderDefinitiesVanSessie(hostSessie));
  let hostSpelleider = $derived(spelleiderSessieVanSessie(hostSessie));
  let hostAfvallers = $derived.by(() => {
    const namen = new Set<string>();
    for (const naam of hostExecutie?.state.afvallers ?? []) namen.add(naam);
    if (hostTestSessie?.afvaller) namen.add(hostTestSessie.afvaller);
    return [...namen];
  });
  let hostMolOpdrachten = $derived(molOpdrachtenVanSessie(hostSessie));
  let hostVrijstellingen = $derived.by(() => {
    const mol = hostMol;
    const spellen = hostSpellenSessie;
    const namen =
      hostSessie?.spelers.map((speler) => speler.naam) ??
      mol?.state.spelers ??
      [];
    return Object.fromEntries(
      namen.map((naam) => {
        const uitMol = mol ? molTeller(mol.state, naam).vrijstellingen : 0;
        const bezit = spellen?.state.bezit[naam];
        const uitSpellen = bezit
          ? bezit.vrijstellingen.groen +
            bezit.vrijstellingen.zwart +
            bezit.vrijstellingen.groep
          : 0;
        return [naam, uitMol + uitSpellen];
      }),
    );
  });
  let hostHoofdkwartieren = $derived(hoofdkwartierenVanSessie(hostSessie));
  let hostHoofdkwartierSessies = $derived(hoofdkwartierSessiesVanSessie(hostSessie));
  let hostHoofdkwartierOpnames = $derived(hoofdkwartierOpnamesVanSessie(hostSessie));
  let hostHoofdkwartierChats = $derived(hoofdkwartierChatsVanSessie(hostSessie));
  // Eén kaart per avond, ook als er een Nederlands en een Engels bestand zijn.
  let hubPakketten = $derived(
    groepeerPakketten(pakketten, huidigeTaal()).map((groep) => groep.record),
  );
  let actiefPakket = $derived(
    hubPakketten.find((pakket) => pakket.id === actiefPakketId) ?? null,
  );
  let modus = $derived(
    bepaalModus({
      sessieStatus: actieveSessie?.status ?? null,
      heeftPakket: actiefPakket !== null,
    }),
  );
  let modusNaam = $derived(actieveSessie?.naam ?? actiefPakket?.naam ?? "");
  let actieveOpdracht = $derived.by(() => {
    const id = hostSpelleider?.state.actief;
    if (!id) return "";
    const definitie =
      hostSpelleiders.find(
        (item) => item.toolId === hostSpelleider?.toolId,
      ) ?? hostSpelleiders[0];
    return definitie?.draaiboek.find((item) => item.id === id)?.naam ?? "";
  });
  let sessiePakket = $derived.by(() => {
    const sessie = hostSessie;
    if (!sessie) return actiefPakket?.pakket ?? null;
    const installatieId = sessie.pakket.installatieId;
    const record = installatieId
      ? pakketten.find((pakket) => pakket.id === installatieId)
      : undefined;
    if (record) return record.pakket;
    try {
      return parseWidm(sessie.pakket.tekst).pakket;
    } catch {
      return null;
    }
  });
  const MODUS_TEKST: Record<Modus, BerichtSleutel> = {
    start: "modus.start",
    editen: "modus.editen",
    spelen: "modus.spelen",
    afterparty: "modus.afterparty",
  };
  const VERLAAT_TEKST: Record<Modus, BerichtSleutel> = {
    start: "modus.start",
    editen: "modus.verlaat.editen",
    spelen: "modus.verlaat.spelen",
    afterparty: "modus.verlaat.afterparty",
  };
  const KLAAR_TEKST: Record<Modus, BerichtSleutel> = {
    start: "modus.start",
    editen: "modus.klaar.editen",
    spelen: "modus.klaar.spelen",
    afterparty: "modus.klaar.afterparty",
  };
  const ROL_TEKST: Record<Rol, BerichtSleutel> = {
    spelleider: "rol.spelleider",
    speler: "rol.speler",
    scherm: "rol.scherm",
  };
  let schermLink = $state("");
  let toonOnboarding = $derived(!onboardingGezien && sessies.length === 0);
  let toegang = $derived(rolHeeftToegang(rol, route));
  let hubToolIds = $derived.by(() => {
    const ids = new Set<string>();
    for (const record of hubPakketten) {
      for (const opdracht of record.pakket.opdrachten) {
        for (const tool of opdracht.tools) ids.add(tool.type);
      }
    }
    return [...ids];
  });

  $effect(() => {
    if (__PQ_EDITOR__ && route.naam === "editor" && !Editor) {
      void import("./Editor.svelte")
        .then((module) => {
          Editor = module.default;
          focusKop();
        })
        .catch(() => (laadFout = t("app.laden.fout")));
    }
    if (route.naam === "pakket" && !PakketView) {
      void import("./PakketView.svelte")
        .then((module) => {
          PakketView = module.default;
          focusKop();
        })
        .catch(() => (laadFout = t("app.laden.fout")));
    }
    if (route.naam === "tool" && !ToolRoute) {
      void import("./ToolRoute.svelte")
        .then((module) => {
          ToolRoute = module.default;
          focusKop();
        })
        .catch(() => (laadFout = t("app.laden.fout")));
    }
    if (__PQ_WIZARD__ && route.naam === "nieuw" && !Wizard) {
      void import("./Wizard.svelte")
        .then((module) => {
          Wizard = module.default;
          focusKop();
        })
        .catch(() => (laadFout = t("app.laden.fout")));
    }
    if (__PQ_THEMA__ && route.naam === "thema" && !Thema) {
      void import("./Thema.svelte")
        .then((module) => {
          Thema = module.default;
          focusKop();
        })
        .catch(() => (laadFout = t("app.laden.fout")));
    }
    if (__PQ_HELP__ && route.naam === "help" && !Help) {
      void import("./Help.svelte")
        .then((module) => {
          Help = module.default;
          focusKop();
        })
        .catch(() => (laadFout = t("app.laden.fout")));
    }
  });

  $effect(() => {
    void zetWakker(
      instellingen.wakeLock && actieveSessie?.status === "actief",
    );
  });

  $effect(() => {
    pasPaginaMetaToe(route);
  });

  // Wie een pakket opent, gaat verder met dat ene pakket. De home pagina
  // toont daarna de editmodus voor precies dit pakket.
  $effect(() => {
    if (route.naam !== "pakket") return;
    if (actiefPakketId === route.id) return;
    zetActiefPakket(route.id);
  });

  $effect(() => {
    if (!pakkettenGeladen) return;
    if (route.naam !== "tool") return;
    maakConcept(route.id);
  });

  $effect(() =>
    koppelVerlatenWaarschuwing(() =>
      Boolean(
        actieveSessie &&
          moetWaarschuwen({
            sessieStatus: actieveSessie.status,
            conceptOpen: false,
          }),
      ),
    ),
  );

  $effect(() => {
    const sessie = hostSessie;
    if (!sessie) {
      schermLink = "";
      return;
    }
    const kamer = zorgKamerId(sessie.id, sessie.kamer);
    if (kamerOpslagMislukt()) opslagFoutSessies = true;
    schermLink = bouwDeelLink({ naam: "scherm" }, "scherm", kamer);
  });

  let vorigeRoute = $state("");
  $effect(() => {
    const huidig = routePad(route);
    if (vorigeRoute && vorigeRoute !== huidig) focusKop();
    vorigeRoute = huidig;
  });

  onMount(() => {
    const stopPanelen = startPanelen();
    const sync = () => {
      route = huidigeRoute();
    };
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    window.addEventListener("pq:navigatie", sync);
    opslag = leesSessieOpslag();
    opslagLaag = sessieOpslagLaag();
    sessies = opslag.sessies;
    actieveSessieId = opslag.actief;

    const herlaadSessies = () => {
      const opnieuw = leesSessieOpslag();
      sessies = opnieuw.sessies;
      actieveSessieId = opnieuw.actief;
    };
    window.addEventListener("pq:sessies-bijgewerkt", herlaadSessies);
    void leesBewaardePakketten().then((bewaard) => {
      if (bewaard.length === 0) {
        pakkettenGeladen = true;
        return;
      }
      const bekend = new Set(pakketten.map((pakket) => pakket.id));
      const nieuw: PakketRecord[] = [];
      for (const pakket of bewaard) {
        if (bekend.has(pakket.id)) continue;
        if (!pakket.geladen) {
          nieuw.push(pakket);
          continue;
        }
        try {
          registry.addPackage(pakket.geladen);
          voegCssToe(pakket.geladen);
          nieuw.push(pakket);
        } catch {
          const { geladen: _geladen, ...zonderCode } = pakket;
          nieuw.push(zonderCode);
        }
      }
      pakketten = [...nieuw, ...pakketten];
      pakkettenGeladen = true;
    }).catch(() => {
      pakkettenGeladen = true;
    });
    instellingen = leesInstellingen();
    pasInstellingenToe(instellingen);
    onboardingGezien = heeftOnboardingGezien();
    rol = leesRol();
    themaId = huidigThema()?.id ?? STANDAARD_THEMA_ID;
    online = navigator.onLine;
    try {
      toonOfflineTip =
        window.location.protocol === "file:" &&
        sessionStorage.getItem("pqwidm:v1:offline-tip") !== "1";
    } catch {
      toonOfflineTip = window.location.protocol === "file:";
    }

    const themaMelding = themaStartMelding();
    if (themaMelding) toonMelding(themaMelding);

    const stopDrag = (event: DragEvent) => event.preventDefault();
    window.addEventListener("paste", plak);
    window.addEventListener("dragover", stopDrag);
    window.addEventListener("drop", stopDrag);

    const opOnline = () => (online = true);
    const opOffline = () => (online = false);
    window.addEventListener("online", opOnline);
    window.addEventListener("offline", opOffline);

    // Hints met een tijd komen vanzelf vrij. De host is de klok, zodat elk
    // apparaat dezelfde releasedatum ziet.
    const molKlok = setInterval(() => {
      const huidig = hostSessie;
      if (!huidig) return;
      const volgende = molAutomatischSessie(huidig, Date.now());
      if (volgende === huidig) return;
      bewaarSessies(
        sessies.map((sessie) =>
          sessie.id === huidig.id ? volgende : sessie,
        ),
        actieveSessieId,
      );
    }, 3000);

    const appScript = document.querySelector<HTMLScriptElement>(
      'script[type="module"][src$="app.js"]',
    );
    const lokaleTest =
      (window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1") &&
      Boolean(appScript);
    if (
      "serviceWorker" in navigator &&
      (window.location.protocol === "https:" || lokaleTest)
    ) {
      navigator.serviceWorker
        .register(
          new URL("sw.js", appScript?.src ?? document.baseURI).href,
        )
        .then((nieuw) => {
          if (nieuw.waiting) wachtOpUpdate = true;
          nieuw.addEventListener("updatefound", () => {
            const werker = nieuw.installing;
            werker?.addEventListener("statechange", () => {
              if (werker.state === "installed" && navigator.serviceWorker.controller) {
                wachtOpUpdate = true;
              }
            });
          });
        })
        .catch(() => {
          // Zonder service worker werkt de site nog steeds online.
        });
    }

    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
      window.removeEventListener("pq:navigatie", sync);
      window.removeEventListener("pq:sessies-bijgewerkt", herlaadSessies);
      window.removeEventListener("paste", plak);
      window.removeEventListener("dragover", stopDrag);
      window.removeEventListener("drop", stopDrag);
      window.removeEventListener("online", opOnline);
      window.removeEventListener("offline", opOffline);
      clearInterval(molKlok);
      stopPanelen();
      void zetWakker(false);
    };
  });

  function toonMelding(tekst: string): void {
    melding = tekst;
    if (meldingTimer) clearTimeout(meldingTimer);
    meldingTimer = setTimeout(() => {
      melding = "";
    }, 8000);
  }

  function leesActiefPakketId(): string | null {
    try {
      return localStorage.getItem(ACTIEF_PAKKET_SLEUTEL);
    } catch {
      return null;
    }
  }

  function zetActiefPakket(id: string | null): void {
    if (actiefPakketId === id) return;
    actiefPakketId = id;
    try {
      if (id) localStorage.setItem(ACTIEF_PAKKET_SLEUTEL, id);
      else localStorage.removeItem(ACTIEF_PAKKET_SLEUTEL);
    } catch {
      // De keuze geldt dan alleen tot de volgende herlaad.
    }
  }

  /**
   * De knop in de header verlaat de huidige modus. Een avond wordt eerst
   * gepauzeerd, zodat er nooit iets verloren gaat.
   */
  function verlaatHuidigeModus(): void {
    const vorigeModus = modus;
    const stap = verlaatModus(modus);
    if (stap === "niets") return;
    if (!window.confirm(t(`modus.confirm.${modus}` as BerichtSleutel))) {
      return;
    }
    const nu = new Date().toISOString();
    if (stap === "pauzeer" && actieveSessie) {
      bewaarSessies(
        sessies.map((sessie) =>
          sessie.id === actieveSessie.id
            ? {
                ...pauzeerSessie(sessie, nu),
                log: [
                  ...sessie.log,
                  { tijd: nu, regel: t("sessie.log.gepauzeerd") },
                ],
              }
            : sessie,
        ),
        null,
      );
    } else if (stap === "archiveer" && actieveSessie) {
      bewaarSessies(
        sessies.map((sessie) =>
          sessie.id === actieveSessie.id
            ? {
                ...archiveerSessie(sessie, nu),
                log: [
                  ...sessie.log,
                  { tijd: nu, regel: t("sessie.log.gearchiveerd") },
                ],
              }
            : sessie,
        ),
        null,
      );
      zetActiefPakket(null);
    } else if (stap === "stop-editen") {
      zetActiefPakket(null);
    }
    navigeer({ naam: "hub" });
    toonMelding(t(KLAAR_TEKST[vorigeModus]));
  }

  function speelOpnieuw(): void {
    if (!actieveSessie) return;
    if (!window.confirm(t("afterparty.opnieuwConfirm"))) return;
    sessieActie("opnieuw", actieveSessie.id);
  }

  function rondAvondAf(): void {
    const sessie = actieveSessie;
    if (!sessie) return;
    if (!window.confirm(t("dashboard.afrondenConfirm"))) return;
    const nu = new Date().toISOString();
    const bijgewerkt = rondSessieAf(sessie, nu);
    bijgewerkt.log = [
      ...bijgewerkt.log,
      { tijd: nu, regel: t("sessie.log.afgerond") },
    ];
    bewaarSessies(
      sessies.map((item) => (item.id === sessie.id ? bijgewerkt : item)),
    );
    toonMelding(t("sessie.afgerond", { naam: sessie.naam }));
    navigeer({ naam: "hub" });
  }

  function bevestig(vraag: string): Promise<boolean> {
    trustResolver?.(false);
    trustVraag = vraag;
    return new Promise<boolean>((resolve) => {
      trustResolver = resolve;
    });
  }

  function antwoordTrust(antwoord: boolean): void {
    const resolver = trustResolver;
    trustResolver = null;
    trustVraag = null;
    resolver?.(antwoord);
  }


  function bewaarSessies(
    nieuw: WidmSessieBestand[],
    actief: string | null = actieveSessieId,
  ): boolean {
    sessies = nieuw;
    actieveSessieId = actief;
    opslag = { versie: 1, sessies: nieuw, actief };
    const gelukt = bewaarSessieOpslag(opslag);
    if (!gelukt) opslagFoutSessies = true;
    return gelukt;
  }

  function vindSessie(id: string | null): WidmSessieBestand | undefined {
    return sessies.find((sessie) => sessie.id === id);
  }

  function sessieCodeOntbreekt(sessie: WidmSessieBestand): boolean {
    const hash = sessie.pakket.codeHash;
    if (!hash) return false;
    return !pakketten.some(
      (pakket) => pakket.geladen?.codeHash === hash,
    );
  }

  function startSessieVoorRoute(config: SessieStartConfig): void {
    if (route.naam !== "pakket") return;
    const record = vindPakket(route.id);
    if (record) startSessieVanPakket(record, config);
  }

  function startSessieVanPakket(
    record: PakketRecord,
    config: SessieStartConfig,
  ): void {
    const loopt = sessies.some(
      (sessie) =>
        sessie.status === "actief" ||
        sessie.status === "gepauzeerd" ||
        sessie.status === "nieuw" ||
        sessie.status === "lobby",
    );
    if (loopt && !window.confirm(t("sessie.confirm.nieuw"))) return;

    const nu = new Date().toISOString();
    const sessie = maakSessie({
      pakketNaam: record.naam,
      pakketTekst: record.tekst,
      installatieId: record.id,
      codeHash: record.geladen?.codeHash,
      spelers: config.spelers,
      mol: config.mol,
      thema: config.thema,
      kamer: maakKamerId(),
      nu,
    });
    sessie.log.push({ tijd: nu, regel: t("sessie.log.gestart") });
    bewaarSessies(
      pauzeerAndereActieve([...sessies, sessie], sessie.id, nu),
      sessie.id,
    );
    themaId = config.thema;
    zetActiefPakket(record.id);
    toonMelding(t("sessie.gestart", { naam: sessie.naam }));
    navigeer({ naam: "hub" });
  }

  function openRol(
    soort: "speler" | "scherm",
    gedeeld = false,
    executie = false,
  ): boolean {
    const doel: Route = { naam: soort };
    let url = rolUrl(doel, soort);
    const sessie = hostSessie;
    if (sessie) {
      const kamer = zorgKamerId(sessie.id, sessie.kamer);
      if (kamerOpslagMislukt()) opslagFoutSessies = true;
      zetKamer(sessie.id, kamer);
      const metKamer = new URL(url);
      metKamer.searchParams.set("kamer", kamer);
      url = metKamer.href;
    }
    if (gedeeld || executie) {
      const metOpties = new URL(url);
      if (gedeeld) metOpties.searchParams.set("gedeeld", "1");
      if (executie) metOpties.searchParams.set("executie", "1");
      url = metOpties.href;
    }
    const venster = window.open(url, "_blank");
    if (venster) {
      // De nieuwe tab hoeft geen lijntje naar dit venster.
      venster.opener = null;
      return true;
    }
    toonMelding(t("rol.popup"));
    return false;
  }

  function zetKamer(sessieId: string, kamer: string): void {
    const sessie = vindSessie(sessieId);
    if (!sessie || sessie.kamer === kamer) return;
    const nu = new Date().toISOString();
    bewaarSessies(
      sessies.map((item) =>
        item.id === sessieId ? { ...item, kamer, bijgewerkt: nu } : item,
      ),
    );
  }

  function wijzigHostSessie(
    wijzig: (sessie: WidmSessieBestand) => WidmSessieBestand,
  ): void {
    const huidig = hostSessie;
    if (!huidig) return;
    bewaarSessies(
      sessies.map((sessie) =>
        sessie.id === huidig.id ? wijzig(sessie) : sessie,
      ),
      huidig.id,
    );
  }

  function startTest(definitie: import("../core/test").TestDefinitie): void {
    wijzigHostSessie((sessie) => {
      const metSpellen = hostSpellen[0]
        ? startSpellenSessie(sessie, hostSpellen[0])
        : sessie;
      return startTestSessie(metSpellen, definitie);
    });
  }

  async function startSchermen(toolId: string): Promise<void> {
    const sessie = hostSessie;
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
    wijzigHostSessie((huidig) =>
      startSchermenSessie(huidig, toolId, beelden),
    );
  }

  function schermenState(state: ShowState): void {
    wijzigHostSessie((sessie) => bewaarShowState(sessie, state));
  }

  function stopSchermen(): void {
    wijzigHostSessie(stopSchermenSessie);
  }

  function sluitTest(): void {
    wijzigHostSessie((sessie) => {
      const gesloten = sluitTestSessie(sessie);
      const test = testSessieVanSessie(gesloten);
      const definitie = test
        ? testenVanSessie(gesloten).find((item) => item.toolId === test.toolId)
        : undefined;
      if (!test || !definitie) return gesloten;
      return rekenSpellenInzettenAf(gesloten, test, definitie);
    });
  }

  function onthulTest(): void {
    const test = hostTestSessie;
    const definitie = test
      ? hostTesten.find((item) => item.toolId === test.toolId)
      : undefined;
    const uitslag =
      test && definitie && hostSessie
        ? berekenUitslag(definitie, test, hostSessie.spelers, hostSessie.mol)
        : undefined;
    if (uitslag?.gedeeld && !test?.afvaller && !test?.geenAfvaller) {
      toonMelding(t("test.afvaller.eerst"));
      return;
    }
    wijzigHostSessie(onthulTestSessie);
  }

  function kiesAfvaller(naam: string): void {
    wijzigHostSessie((sessie) => kiesTestAfvaller(sessie, naam));
  }

  function kiesGeenAfvaller(): void {
    wijzigHostSessie(kiesGeenTestAfvaller);
  }

  function startExecutie(schermOpen: boolean): void {
    wijzigHostSessie(startTestExecutie);
    if (!schermOpen) openRol("scherm");
  }

  type VrijstellingKeuze = {
    speler: string;
    soort?: VrijstellingSoort;
  };

  function startExecutieCeremonie(
    toolId: string,
    plan: ExecutiePlan,
    veilig: string[],
    vrijstellingen: VrijstellingKeuze[] = [],
  ): void {
    wijzigHostSessie((sessie) => {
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
            ? (spellen.state.afvaller ?? plan.afvallers[0] ?? plan.volgorde[0])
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
      if (!spellen || (!spellen.state.veilig.length && !spellen.state.afvaller)) {
        return gestart;
      }
      return bewaarSpellenState(gestart, {
        ...spellen.state,
        veilig: [],
        afvaller: null,
      });
    });
  }

  function executieState(state: ExecutieState): void {
    wijzigHostSessie((sessie) => bewaarExecutieState(sessie, state));
  }

  function afrondenExecutie(): void {
    wijzigHostSessie(rondExecutieAf);
  }

  function stopExecutieCeremonie(): void {
    wijzigHostSessie(stopExecutieSessie);
  }

  function startTimer(toolId: string): void {
    wijzigHostSessie((sessie) => startTimerSessieDirect(sessie, toolId));
  }

  function timerState(state: TimerState): void {
    wijzigHostSessie((sessie) => bewaarTimerState(sessie, state));
  }

  function stopTimer(): void {
    wijzigHostSessie(stopTimerSessie);
  }

  function startCode(toolId: string): void {
    wijzigHostSessie((sessie) => startCodeSessie(sessie, toolId));
  }

  function codeAntwoord(speler: string, invoer: string[]): void {
    wijzigHostSessie((sessie) =>
      stopTimerNaCode(codeAntwoordSessie(sessie, speler, invoer)),
    );
  }

  function codeVolgende(): void {
    wijzigHostSessie(codeVolgendeSessie);
  }

  function codeOntgrendel(): void {
    wijzigHostSessie((sessie) => stopTimerNaCode(codeOntgrendelSessie(sessie)));
  }

  function codeResetSlot(): void {
    wijzigHostSessie(codeResetSlotSessie);
  }

  function codeReset(): void {
    wijzigHostSessie(codeResetSessie);
  }

  function codeStop(): void {
    wijzigHostSessie(stopCodeSessie);
  }

  function startPortofoon(toolId: string): void {
    wijzigHostSessie((sessie) => startPortofoonSessie(sessie, toolId));
  }

  function stopPortofoon(): void {
    wijzigHostSessie(stopPortofoonSessie);
  }

  function portofoonBericht(
    speler: string,
    tekst: string,
    bijlage?: PortofoonBijlage,
  ): { uitslag: PortofoonUitslag; wachtMs?: number } {
    const huidig = hostSessie;
    if (!huidig) return { uitslag: "onbekend" };
    const uitkomst = portofoonBerichtSessie(
      huidig,
      speler,
      tekst,
      Date.now(),
      bijlage,
    );
    if (uitkomst.uitslag === "ok") {
      bewaarSessies(
        sessies.map((sessie) =>
          sessie.id === huidig.id ? uitkomst.sessie : sessie,
        ),
        huidig.id,
      );
    }
    return {
      uitslag: uitkomst.uitslag,
      ...(uitkomst.wachtMs !== undefined ? { wachtMs: uitkomst.wachtMs } : {}),
    };
  }

  function portofoonVerwijderBericht(speler: string, id: string): void {
    const huidig = hostSessie;
    if (!huidig) return;
    const uitkomst = portofoonVerwijderBerichtSessie(huidig, speler, id);
    if (uitkomst.uitslag === "ok") {
      bewaarSessies(
        sessies.map((sessie) =>
          sessie.id === huidig.id ? uitkomst.sessie : sessie,
        ),
        huidig.id,
      );
    }
  }

  function portofoonGezien(speler: string, id: string): void {
    const huidig = hostSessie;
    if (!huidig) return;
    const volgende = portofoonGezienSessie(huidig, speler, id);
    if (volgende !== huidig) {
      bewaarSessies(
        sessies.map((sessie) =>
          sessie.id === huidig.id ? volgende : sessie,
        ),
        huidig.id,
      );
    }
  }

  function portofoonDemp(naam: string, gedempt: boolean): void {
    wijzigHostSessie((sessie) =>
      portofoonDempSessie(sessie, naam, gedempt),
    );
  }

  function portofoonVerwijderLid(naam: string): void {
    const huidig = hostSessie;
    if (!huidig) return;
    const uitkomst = portofoonVerwijderLidSessie(huidig, naam);
    if (uitkomst.sessie !== huidig) {
      bewaarSessies(
        sessies.map((sessie) =>
          sessie.id === huidig.id ? uitkomst.sessie : sessie,
        ),
        huidig.id,
      );
    }
  }

  function portofoonLid(naam: string): void {
    wijzigHostSessie((sessie) => portofoonLidSessie(sessie, naam));
  }

  function portofoonWis(kanaal?: string): void {
    wijzigHostSessie((sessie) =>
      portofoonWisSessie(sessie, Date.now(), kanaal),
    );
  }

  function portofoonSluit(): void {
    wijzigHostSessie((sessie) => portofoonSluitSessie(sessie));
  }

  function portofoonExport(): void {
    const huidig = hostSessie;
    if (!huidig) return;
    const tekst = portofoonTranscriptSessie(huidig);
    if (!tekst) return;
    downloadTekst(tekst, `portofoon-${huidig.naam}`, "tekst");
    toonMelding(t("portofoon.paneel.exportKlaar"));
  }

  function spelleiderActie(actie: SpelleiderActie): {
    uitslag: SpelleiderUitslag;
    bericht?: string;
    volgende?: string | null;
  } {
    const huidig = hostSessie;
    if (!huidig) return { uitslag: "onbekend" };
    const uitkomst = spelleiderActieSessie(huidig, actie);
    if (uitkomst.sessie !== huidig) {
      bewaarSessies(
        sessies.map((sessie) =>
          sessie.id === huidig.id ? uitkomst.sessie : sessie,
        ),
        huidig.id,
      );
    }
    return {
      uitslag: uitkomst.uitslag,
      ...(uitkomst.bericht ? { bericht: uitkomst.bericht } : {}),
      ...(uitkomst.volgende !== undefined
        ? { volgende: uitkomst.volgende }
        : {}),
    };
  }

  function startOpdrachtVanafDashboard(id: string): void {
    const uitkomst = spelleiderActie({ soort: "startopdracht", id });
    if (uitkomst.bericht) toonMelding(uitkomst.bericht);
  }

  function stopOpdrachtVanafDashboard(id: string): void {
    const uitkomst = spelleiderActie({ soort: "stopopdracht", id });
    if (uitkomst.bericht) toonMelding(uitkomst.bericht);
  }

  function startMol(toolId: string): void {
    wijzigHostSessie((sessie) => startMolSessie(sessie, toolId));
  }

  function stopMol(): void {
    wijzigHostSessie(stopMolSessie);
  }

  function molCodes(): void {
    wijzigHostSessie(vernieuwMolCodesSessie);
  }

  function molOpdracht(opdracht: string): void {
    wijzigHostSessie((sessie) => molOpdrachtSessie(sessie, opdracht));
  }

  function molTestJoker(speler: string): boolean {
    const huidig = hostSessie;
    if (!huidig) return false;
    const uitkomst = molTestJokerSessie(huidig, speler);
    if (!uitkomst.ok) return false;
    bewaarSessies(
      sessies.map((sessie) =>
        sessie.id === huidig.id ? uitkomst.sessie : sessie,
      ),
      huidig.id,
    );
    return true;
  }

  function molVraag(
    speler: string,
    tekst: string,
  ): { uitslag: MolUitslag; bericht?: string } {
    const huidig = hostSessie;
    if (!huidig) return { uitslag: "onbekend" };
    const uitkomst = molPostSessie(huidig, speler, tekst);
    if (uitkomst.uitslag === "ok") {
      bewaarSessies(
        sessies.map((sessie) =>
          sessie.id === huidig.id ? uitkomst.sessie : sessie,
        ),
        huidig.id,
      );
    }
    return {
      uitslag: uitkomst.uitslag,
      ...(uitkomst.bericht ? { bericht: uitkomst.bericht } : {}),
    };
  }

  function molVraagAntwoord(vraagId: string, tekst: string): void {
    wijzigHostSessie((sessie) =>
      molpostAntwoordSessie(sessie, vraagId, tekst),
    );
  }

  function molVraagVerwijderen(vraagId: string): void {
    wijzigHostSessie((sessie) => molpostVerwijderSessie(sessie, vraagId));
  }

  function molHintVrij(
    hintId: string,
    betaler?: string,
  ): { uitslag: MolUitslag; bericht?: string } {
    const huidig = hostSessie;
    if (!huidig) return { uitslag: "onbekend" };
    const uitkomst = molHintSessie(huidig, hintId, betaler);
    if (uitkomst.uitslag === "ok") {
      bewaarSessies(
        sessies.map((sessie) =>
          sessie.id === huidig.id ? uitkomst.sessie : sessie,
        ),
        huidig.id,
      );
    }
    return {
      uitslag: uitkomst.uitslag,
      ...(uitkomst.bericht ? { bericht: uitkomst.bericht } : {}),
    };
  }

  function molHint(
    speler: string,
    hintId: string,
  ): { uitslag: MolUitslag; bericht?: string } {
    const huidig = hostSessie;
    if (!huidig) return { uitslag: "onbekend" };
    const uitkomst = molHintAccepteerSessie(huidig, speler, hintId);
    if (uitkomst.uitslag === "ok") {
      bewaarSessies(
        sessies.map((sessie) =>
          sessie.id === huidig.id ? uitkomst.sessie : sessie,
        ),
        huidig.id,
      );
    }
    return {
      uitslag: uitkomst.uitslag,
      ...(uitkomst.bericht ? { bericht: uitkomst.bericht } : {}),
    };
  }

  function molHintOverslaan(hintId: string): void {
    wijzigHostSessie((sessie) =>
      molHintOverslaanSessie(sessie, hintId),
    );
  }

  function molGeheimOnthul(geheimId: string): void {
    wijzigHostSessie((sessie) =>
      molGeheimOnthulSessie(sessie, geheimId),
    );
  }

  function molGeheimMelden(speler: string, geheimId: string): void {
    wijzigHostSessie((sessie) =>
      molGeheimMeldenSessie(sessie, speler, geheimId),
    );
  }

  function molGeheimStatus(
    geheimId: string,
    status: MolGeheimStatus,
  ): void {
    wijzigHostSessie((sessie) =>
      molGeheimStatusSessie(sessie, geheimId, status),
    );
  }

  function molJoker(
    speler: string,
    soort: MolTellerSoort,
    aantal: number,
    reden: string,
  ): void {
    wijzigHostSessie((sessie) =>
      molJokerSessie(sessie, speler, soort, aantal, reden),
    );
  }

  function molRolcheck(code: string): {
    ok: boolean;
    rol?: "mol" | "kandidaat";
    code?: string;
  } {
    const huidig = hostSessie;
    if (!huidig) return { ok: false, code: "uit" };
    const uitslag = molRolcheckSessie(huidig, code);
    return {
      ok: uitslag.ok,
      ...(uitslag.rol ? { rol: uitslag.rol } : {}),
      ...(uitslag.code ? { code: uitslag.code } : {}),
    };
  }

  function molRolBestand(speler: string): void {
    const huidig = hostSessie;
    if (!huidig) return;
    const bestand = molRolBestandSessie(huidig, speler);
    if (!bestand) return;
    downloadTekst(bestand.tekst, `${huidig.naam}-rol-${speler}`, "rol");
  }

  function molPrint(
    soort: "rol" | "join" | "joker" | "vrijstelling",
  ): void {
    const huidig = hostSessie;
    if (!huidig) return;
    const html = molPrintSessie(huidig, soort);
    if (!html) return;
    const venster = window.open("", "_blank");
    if (!venster) {
      toonMelding(t("rol.popup"));
      return;
    }
    venster.document.write(html);
    venster.document.close();
    venster.focus();
    venster.print();
  }

  function molExportGeheimen(): void {
    const huidig = hostSessie;
    if (!huidig) return;
    downloadTekst(
      serialiseerSessieBestand(huidig, { metGeheimen: true }),
      huidig.naam,
      "sessie",
    );
    toonMelding(t("mol.paneel.export.klaar"));
  }

  function herinneringenExport(tekst: string): void {
    const huidig = hostSessie;
    if (!huidig) return;
    downloadTekst(tekst, `herinneringen-${huidig.naam}`, "tekst");
    toonMelding(t("herinneringen.export.klaar"));
  }

  function hqStart(toolId: string): void {
    wijzigHostSessie((sessie) => startHoofdkwartierSessie(sessie, toolId));
  }

  function hqStop(toolId: string): void {
    wijzigHostSessie((sessie) => stopHoofdkwartierSessie(sessie, toolId));
  }

  function hqSluit(toolId: string): void {
    wijzigHostSessie((sessie) => sluitHoofdkwartierSessie(sessie, toolId));
  }

  function hqOpen(toolId: string): void {
    wijzigHostSessie((sessie) => openHoofdkwartierSessie(sessie, toolId));
  }

  function hqWis(toolId: string): void {
    wijzigHostSessie((sessie) => hoofdkwartierWisSessie(sessie, toolId));
  }

  function hqBericht(
    toolId: string,
    kanaalId: string,
    tekst: string,
    van = "Spelleider",
    soort: "host" | "speler" = "host",
  ): void {
    const huidig = hostSessie;
    if (!huidig) return;
    const uitkomst = hoofdkwartierBerichtSessie(
      huidig,
      toolId,
      kanaalId,
      tekst,
      Date.now(),
      van,
      soort,
    );
    if (uitkomst.uitslag === "ok") wijzigHostSessie(() => uitkomst.sessie);
  }

  function hqVerwijderBericht(toolId: string, berichtId: string): void {
    const huidig = hostSessie;
    if (!huidig) return;
    const uitkomst = hoofdkwartierVerwijderBerichtSessie(
      huidig,
      toolId,
      berichtId,
      "Spelleider",
      true,
    );
    if (uitkomst.uitslag === "ok") wijzigHostSessie(() => uitkomst.sessie);
  }

  function hqKanaalStatus(toolId: string, kanaalId: string, status: string): void {
    wijzigHostSessie((sessie) =>
      hoofdkwartierKanaalStatusSessie(sessie, toolId, kanaalId, status));
  }

  function hqKanaalNotitie(toolId: string, kanaalId: string, notitie: string): void {
    wijzigHostSessie((sessie) =>
      hoofdkwartierKanaalNotitieSessie(sessie, toolId, kanaalId, notitie));
  }

  function hqApparaatKanaal(
    toolId: string,
    apparaatId: string,
    kanaalId: string,
  ): void {
    wijzigHostSessie((sessie) =>
      hoofdkwartierApparaatKanaalSessie(sessie, toolId, apparaatId, kanaalId));
  }

  function hqApparaatStatus(toolId: string, apparaatId: string, status: string): void {
    wijzigHostSessie((sessie) =>
      hoofdkwartierApparaatStatusSessie(sessie, toolId, apparaatId, status));
  }

  function hqKanaalToevoegen(toolId: string, invoer: HoofdkwartierKanaalToevoer): void {
    const huidig = hostSessie;
    if (!huidig) return;
    const uitkomst = hoofdkwartierKanaalToevoegenSessie(huidig, toolId, invoer);
    if (uitkomst.kanaalId) wijzigHostSessie(() => uitkomst.sessie);
  }

  function hqKanaalWijzigen(
    toolId: string,
    kanaalId: string,
    wijziging: Partial<Omit<HoofdkwartierKanaalStand, "id">>,
  ): void {
    wijzigHostSessie((sessie) =>
      hoofdkwartierKanaalWijzigenSessie(sessie, toolId, kanaalId, wijziging));
  }

  function hqKanaalVerwijderen(toolId: string, kanaalId: string): void {
    wijzigHostSessie((sessie) =>
      hoofdkwartierKanaalVerwijderenSessie(sessie, toolId, kanaalId));
  }

  function hqKanalenHerschikken(toolId: string, volgorde: string[]): void {
    wijzigHostSessie((sessie) =>
      hoofdkwartierKanalenHerschikkenSessie(sessie, toolId, volgorde));
  }

  function hqInstellingen(
    toolId: string,
    wijziging: Partial<HoofdkwartierInstellingen>,
  ): void {
    wijzigHostSessie((sessie) =>
      hoofdkwartierInstellingenSessie(sessie, toolId, wijziging));
  }

  function hqApparaat(
    toolId: string,
    apparaatId: string,
    peerId: string,
    naam: string,
    kanaalId: string,
    bron: "camera" | "scherm",
    video: boolean,
    audio: boolean,
  ): void {
    const huidig = hostSessie;
    if (!huidig) return;
    const uitkomst = hoofdkwartierApparaatSessie(huidig, toolId, {
      apparaatId,
      peerId,
      naam,
      kanaalId,
      bron,
      video,
      audio,
    });
    if (uitkomst.uitslag === "ok") wijzigHostSessie(() => uitkomst.sessie);
  }

  function hqHartslag(toolId: string, apparaatId: string): void {
    wijzigHostSessie((sessie) =>
      hoofdkwartierHartslagSessie(sessie, toolId, apparaatId));
  }

  function hqWeg(toolId: string, apparaatId: string): void {
    wijzigHostSessie((sessie) => hoofdkwartierWegSessie(sessie, toolId, apparaatId));
  }

  function hqOpnameStart(
    toolId: string,
    kanaalId: string | null,
  ): string | undefined {
    const huidig = hostSessie;
    if (!huidig) return undefined;
    const uitkomst = hoofdkwartierOpnameStartSessie(
      huidig,
      toolId,
      kanaalId,
      "Spelleider",
    );
    if (!uitkomst.opnameId) return undefined;
    wijzigHostSessie(() => uitkomst.sessie);
    return uitkomst.opnameId;
  }

  function hqOpnameStop(
    toolId: string,
    opnameId: string,
    bytes: number,
    bestandsnaam: string,
  ): void {
    const huidig = hostSessie;
    if (!huidig) return;
    const uitkomst = hoofdkwartierOpnameStopSessie(
      huidig,
      toolId,
      opnameId,
      bytes,
      bestandsnaam,
    );
    if (uitkomst.uitslag === "ok") wijzigHostSessie(() => uitkomst.sessie);
  }

  function hqOpnameVerwijderen(toolId: string, opnameId: string): void {
    wijzigHostSessie((sessie) =>
      hoofdkwartierOpnameVerwijderenSessie(sessie, toolId, opnameId));
  }

  function hqExport(toolId: string): void {
    const huidig = hostSessie;
    if (!huidig) return;
    const tekst = hoofdkwartierTranscriptSessie(huidig, toolId);
    if (!tekst) return;
    downloadTekst(tekst, `hoofdkwartier-${huidig.naam}`, "tekst");
    toonMelding(t("hoofdkwartier.paneel.exportKlaar"));
  }

  function codeMaster(waarde: string): boolean {
    const huidig = hostSessie;
    if (!huidig) return false;
    const uitkomst = codeMasterSessie(huidig, waarde);
    if (!uitkomst.gelukt) return false;
    const volgende = stopTimerNaCode(uitkomst.sessie);
    bewaarSessies(
      sessies.map((sessie) =>
        sessie.id === huidig.id ? volgende : sessie,
      ),
      huidig.id,
    );
    return true;
  }

  function openScherm(): boolean {
    return openRol("scherm");
  }

  function nieuweTest(): void {
    wijzigHostSessie(nieuweTestSessie);
  }

  function importeerTest(
    resultaat: import("../core/formaten/resultaat").WidmResultaatBestand,
  ): import("../core/test").TestImportUitkomst {
    const huidig = hostSessie;
    if (!huidig) return { ok: false };
    const { sessie, uitkomst } = importeerTestResultaat(huidig, resultaat);
    if (uitkomst.ok) {
      bewaarSessies(
        sessies.map((item) => (item.id === huidig.id ? sessie : item)),
        huidig.id,
      );
    }
    return uitkomst;
  }

  function testAntwoord(
    speler: string,
    antwoorden: Record<string, unknown>,
    tijd: number,
    klaar: boolean,
  ): void {
    wijzigHostSessie((sessie) =>
      bewaarTestAntwoord(sessie, speler, antwoorden, tijd, klaar),
    );
  }

  function spellenTroef(
    speler: string,
    soort: "joker" | "pasvraag" | "verdubbelaar" | "inzet",
    vraagId: string,
  ): { ok: boolean; bericht?: string } {
    const sessie = hostSessie;
    if (!sessie) return { ok: false, bericht: t("app.geenSessie") };
    const metSpellen = hostSpellenSessie
      ? sessie
      : hostSpellen[0]
        ? startSpellenSessie(sessie, hostSpellen[0])
        : sessie;
    const uitkomst = pasTestTroefToe(metSpellen, speler, soort, vraagId);
    if (uitkomst.ok) {
      wijzigHostSessie(() => uitkomst.sessie);
    }
    return { ok: uitkomst.ok, ...(uitkomst.bericht ? { bericht: uitkomst.bericht } : {}) };
  }

  function sessieActie(actie: SessieActie, id: string): void {
    const sessie = vindSessie(id);
    if (!sessie) return;
    const nu = new Date().toISOString();

    switch (actie) {
      case "hervat": {
        let bijgewerkt = sessie;
        if (sessie.status === "nieuw" || sessie.status === "lobby") {
          bijgewerkt = startSessie(sessie, nu);
          bijgewerkt.log = [
            ...bijgewerkt.log,
            { tijd: nu, regel: t("sessie.log.gestart") },
          ];
        } else if (sessie.status === "gepauzeerd") {
          bijgewerkt = hervatSessie(sessie, nu);
          bijgewerkt.log = [
            ...bijgewerkt.log,
            { tijd: nu, regel: t("sessie.log.hervat") },
          ];
        }
        bewaarSessies(
          pauzeerAndereActieve(
            sessies.map((item) => (item.id === id ? bijgewerkt : item)),
            id,
            nu,
          ),
          id,
        );
        zetActiefPakket(sessie.pakket.installatieId ?? actiefPakketId);
        navigeer({ naam: "hub" });
        if (sessie.status === "gepauzeerd") {
          toonMelding(t("sessie.hervat", { naam: sessie.naam }));
        }
        break;
      }
      case "pauzeer": {
        const bijgewerkt = pauzeerSessie(sessie, nu);
        bijgewerkt.log = [
          ...bijgewerkt.log,
          { tijd: nu, regel: t("sessie.log.gepauzeerd") },
        ];
        bewaarSessies(
          sessies.map((item) => (item.id === id ? bijgewerkt : item)),
        );
        toonMelding(t("sessie.gepauzeerd", { naam: sessie.naam }));
        break;
      }
      case "afronden": {
        const bijgewerkt = rondSessieAf(sessie, nu);
        bijgewerkt.log = [
          ...bijgewerkt.log,
          { tijd: nu, regel: t("sessie.log.afgerond") },
        ];
        bewaarSessies(
          sessies.map((item) => (item.id === id ? bijgewerkt : item)),
        );
        toonMelding(t("sessie.afgerond", { naam: sessie.naam }));
        break;
      }
      case "heropen": {
        const bijgewerkt = heropenSessie(sessie, nu);
        bijgewerkt.log = [
          ...bijgewerkt.log,
          { tijd: nu, regel: t("sessie.log.hervat") },
        ];
        bewaarSessies(
          pauzeerAndereActieve(
            sessies.map((item) => (item.id === id ? bijgewerkt : item)),
            id,
            nu,
          ),
          id,
        );
        break;
      }
      case "archiveer": {
        if (!window.confirm(t("sessie.confirm.archief", { naam: sessie.naam }))) {
          return;
        }
        const bijgewerkt = archiveerSessie(sessie, nu);
        bijgewerkt.log = [
          ...bijgewerkt.log,
          { tijd: nu, regel: t("sessie.log.gearchiveerd") },
        ];
        bewaarSessies(
          sessies.map((item) => (item.id === id ? bijgewerkt : item)),
          actieveSessieId === id ? null : actieveSessieId,
        );
        toonMelding(t("sessie.gearchiveerd", { naam: sessie.naam }));
        break;
      }
      case "verwijder": {
        if (!window.confirm(t("sessie.confirm.verwijder", { naam: sessie.naam }))) {
          return;
        }
        bewaarSessies(
          sessies.filter((item) => item.id !== id),
          actieveSessieId === id ? null : actieveSessieId,
        );
        toonMelding(t("sessie.verwijderd", { naam: sessie.naam }));
        break;
      }
      case "exporteer": {
        downloadTekst(
          serialiseerSessieBestand(sessie),
          sessie.naam,
          "sessie",
        );
        break;
      }
      case "dupliceer": {
        const kopie = dupliceerSessie(sessie, nu);
        bewaarSessies([...sessies, kopie]);
        toonMelding(
          t("sessie.gedupliceerd", { naam: sessie.naam }),
        );
        break;
      }
      case "opnieuw": {
        const nieuw = opnieuwSpelen(sessie, nu);
        nieuw.log.push({ tijd: nu, regel: t("sessie.log.gestart") });
        bewaarSessies(
          pauzeerAndereActieve([...sessies, nieuw], nieuw.id, nu),
          nieuw.id,
        );
        toonMelding(t("sessie.opnieuw", { naam: sessie.naam }));
        navigeer({ naam: "hub" });
        break;
      }
      case "scherm":
        openRol("scherm");
        break;
      case "speler":
        openRol("speler");
        break;
    }
  }

  function openDemo(): void {
    markeerOnboardingGezien();
    onboardingGezien = true;
    void importeer(
      new File([VOORBEELD_WIDM], "demo.widm", { type: "text/plain" }),
    );
  }

  function sluitOnboarding(): void {
    markeerOnboardingGezien();
    onboardingGezien = true;
  }

  async function wisselThema(id: string): Promise<void> {
    try {
      await kiesThema(id);
      themaId = id;
    } catch {
      toonMelding(t("instellingen.themaFout"));
    }
  }

  function wijzigInstellingen(next: AppInstellingen): void {
    const taalWijziging = next.taal !== instellingen.taal;
    instellingen = next;
    bewaarInstellingen(next);
    pasInstellingenToe(next);
    if (!taalWijziging) return;
    const code = kiesStartTaal(next.taal);
    void laadTaal(code).then((gelukt) => {
      if (!gelukt) return;
      const naam =
        beschikbareTalen().find((taal) => taal.code === code)?.naam ?? code;
      toonMelding(t("instellingen.taalGewijzigd", { naam }));
    });
  }

  function kiesUiTaal(code: string): void {
    wijzigInstellingen({ ...instellingen, taal: code });
  }

  async function exporteerAlles(): Promise<void> {
    for (const [index, sessie] of sessies.entries()) {
      if (index > 0) {
        await new Promise((resolve) => setTimeout(resolve, 250));
      }
      downloadTekst(
        serialiseerSessieBestand(sessie),
        sessie.naam,
        "sessie",
      );
    }
  }

  function verwijderDatabase(naam: string): Promise<void> {
    if (typeof indexedDB === "undefined") return Promise.resolve();
    return new Promise<void>((resolve, reject) => {
      const verzoek = indexedDB.deleteDatabase(naam);
      verzoek.onsuccess = () => resolve();
      verzoek.onerror = () =>
        reject(new Error("De database kon niet worden gewist."));
      verzoek.onblocked = () =>
        reject(new Error("Een ander tabblad houdt de database open."));
    });
  }

  async function wisAlles(): Promise<void> {
    wisSessies();
    wisConceptOpties();
    try {
      for (const sleutel of Object.keys(localStorage)) {
        if (sleutel.startsWith("pqwidm:")) localStorage.removeItem(sleutel);
      }
      sessionStorage.clear();
    } catch {
      // De pagina herlaadt zo toch.
    }
    await Promise.all([
      sluitInzendingOpslag(),
      sluitPakketAssets(),
      sluitThemaOpslag(),
    ]);
    try {
      await Promise.all([
        verwijderDatabase("pqwidm:v1"),
        verwijderDatabase("pqwidm-inzendingen:v1"),
      ]);
    } catch {
      toonMelding(t("instellingen.wisAlles.geblokkeerd"));
      return;
    }
    toonMelding(t("instellingen.wisAlles.klaar"));
    setTimeout(() => window.location.reload(), 400);
  }

  function voegCssToe(geladen: GeladenPakket): void {
    for (const css of geladen.css) {
      if (
        document.querySelector(
          `style[data-pakket-hash="${geladen.codeHash}"]`,
        )
      ) {
        continue;
      }
      const stijl = document.createElement("style");
      stijl.dataset.pakketHash = geladen.codeHash;
      stijl.dataset.pakketId = geladen.packageId;
      stijl.textContent = css;
      document.head.append(stijl);
    }
  }

  function verwijderCss(id: string): void {
    for (const stijl of document.querySelectorAll(
      `style[data-pakket-id="${id}"]`,
    )) {
      stijl.remove();
    }
  }

  interface ImporteerAppOpties {
    start?: boolean;
    galerijId?: string;
    kopie?: boolean;
  }

  async function importeer(
    file: File,
    opties: ImporteerAppOpties = {},
  ): Promise<PakketRecord | undefined> {
    importBezig = true;
    try {
      importFout = null;
      mislukteFile = null;
      const { importeerBestand } = await import("./importer");
      const resultaat = await importeerBestand({
        file,
        toonMelding,
        bevestig,
      });
      if (!resultaat) return;

      const heeftFout =
        resultaat.diagnoses?.some((diagnose) => diagnose.ernst === "fout") ??
        false;

      if (resultaat.sessie && !heeftFout) {
        const geimporteerd = resultaat.sessie;
        const bestaand = sessies.find((sessie) => sessie.id === geimporteerd.id);
        if (
          bestaand &&
          !window.confirm(t("sessie.confirm.vervang"))
        ) {
          return;
        }
        if (
          !bestaand &&
          sessies.length > 0 &&
          !window.confirm(t("sessie.confirm.import"))
        ) {
          return;
        }
        const zonderDubbel = sessies.filter(
          (sessie) => sessie.id !== geimporteerd.id,
        );
        bewaarSessies(
          pauzeerAndereActieve(
            [...zonderDubbel, geimporteerd],
            geimporteerd.id,
            new Date().toISOString(),
          ),
          geimporteerd.id,
        );
        toonMelding(t("sessie.import.klaar", { naam: geimporteerd.naam }));
        navigeer({ naam: "hub" });
        return;
      }

      if (resultaat.resultaat && !heeftFout) {
        const geimporteerdResultaat = resultaat.resultaat;
        if (hostTestSessie) {
          const testUitkomst = importeerTest(geimporteerdResultaat);
          if (testUitkomst.ok && testUitkomst.speler) {
            toonMelding(t("test.import.klaar", { naam: testUitkomst.speler }));
            return;
          }
        }
        const doel = sessies.find(
          (sessie) => sessie.id === geimporteerdResultaat.sessieId,
        );
        if (!doel) {
          toonMelding(t("sessie.resultaat.geenSessie"));
          return;
        }
        const samen = voegResultaatToe(doel, geimporteerdResultaat);
        if (!samen.ok) {
          toonMelding(samen.bericht);
          return;
        }
        const nu = new Date().toISOString();
        const bijgewerkt: WidmSessieBestand = {
          ...samen.sessie,
          bijgewerkt: nu,
          log: [
            ...samen.sessie.log,
            {
              tijd: nu,
              regel: t("sessie.log.resultaat", {
                speler: resultaat.resultaat.speler,
              }),
            },
          ],
        };
        bewaarSessies(
          sessies.map((sessie) =>
            sessie.id === doel.id ? bijgewerkt : sessie,
          ),
          doel.id,
        );
        toonMelding(
          t("sessie.resultaat.toegevoegd", {
            speler: resultaat.resultaat.speler,
            tool: resultaat.resultaat.tool,
          }),
        );
        navigeer({ naam: "hub" });
        return;
      }

      if (resultaat.rol) {
        // Een rolbestand is voor één speler; het verandert de hostsessie nooit.
        toonMelding(resultaat.bericht ?? "");
        return;
      }

      if (!resultaat.record) return;

      if (resultaat.geladen) {
        const nieuweIds = new Set(resultaat.geladen.toolIds);
        const botsing = pakketten.find(
          (item) =>
            item.geladen &&
            item.geladen.toolIds.some((id) => nieuweIds.has(id)),
        );
        if (botsing?.geladen) {
          registry.removePackage(botsing.geladen.packageId);
          verwijderCss(botsing.geladen.packageId);
          pakketten = pakketten.filter((item) => item !== botsing);
          if (!bewaarPakketten(pakketten)) opslagFoutPakketten = true;
        }
        registry.addPackage(resultaat.geladen);
        voegCssToe(resultaat.geladen);
      }

      const record: PakketRecord = {
        ...resultaat.record,
        ...(opties.kopie
          ? {
              naam: `${resultaat.record.naam} (kopie)`,
              // Een kopie is een eigen avond, geen taalvariant van het origineel.
              groep: `${resultaat.record.groep ?? resultaat.record.naam} (kopie)`,
            }
          : {}),
        bron: opties.galerijId ? "meegeleverd" : "import",
        ...(opties.galerijId ? { galerijId: opties.galerijId } : {}),
      };
      pakketten = [...pakketten, record];
      zetActiefPakket(record.id);
      if (!bewaarPakketten(pakketten)) opslagFoutPakketten = true;
      navigeer({
        naam: "pakket",
        id: record.id,
        ...(opties.start ? { start: true } : {}),
      });
      return record;
    } catch (fout) {
      const bericht =
        fout instanceof Error ? fout.message : t("app.import.failed");
      importFout = { naam: file.name, bericht };
      mislukteFile = file;
      toonMelding(bericht);
    } finally {
      importBezig = false;
    }
  }

  function decodeBase64(waarde: string): Uint8Array {
    const binair = atob(waarde);
    const bytes = new Uint8Array(binair.length);
    for (let index = 0; index < binair.length; index += 1) {
      bytes[index] = binair.charCodeAt(index);
    }
    return bytes;
  }

  function gebundeldBytes(
    id: string,
  ): { bytes: Uint8Array; naam: string } | undefined {
    const data = GEBUNDELDE_PAKKETTEN.find((pakket) => pakket.id === id);
    if (!data) return undefined;
    const bestanden = Object.fromEntries(
      Object.entries(data.bestanden).map(([naam, waarde]) => [
        naam,
        decodeBase64(waarde),
      ]),
    );
    return {
      bytes: schrijfWidmpakket({
        tekst: data.tekst,
        ...(data.code !== undefined ? { code: data.code } : {}),
        bestanden,
      }),
      naam: `${data.id}.widm-pakket`,
    };
  }

  function openGalerij(id: string, start: boolean): void {
    const bestaand = pakketten.find(
      (pakket) =>
        pakket.galerijId === id && (!pakket.code || Boolean(pakket.geladen)),
    );
    const oudeCode = pakketten.find(
      (pakket) =>
        pakket.galerijId === id && Boolean(pakket.code) && !pakket.geladen,
    );
    if (bestaand) {
      zetActiefPakket(bestaand.id);
      navigeer({
        naam: "pakket",
        id: bestaand.id,
        ...(start ? { start: true } : {}),
      });
      return;
    }
    const data = gebundeldBytes(id);
    if (!data) return;
    void importeer(
      new File([new Uint8Array(data.bytes)], data.naam, {
        type: "application/zip",
      }),
      { start, galerijId: id },
    ).then((nieuw) => {
      // Pas opruimen als de nieuwe import gelukt is. Annuleren wist niets.
      if (nieuw && oudeCode) vergeetPakket(oudeCode);
    });
  }

  function kopieerGalerij(id: string): void {
    const data = gebundeldBytes(id);
    if (!data) return;
    const naam = data.naam.replace(/\.widm-pakket$/, "-kopie.widm-pakket");
    void importeer(
      new File([new Uint8Array(data.bytes)], naam, {
        type: "application/zip",
      }),
      { kopie: true },
    );
  }

  async function kopieerPakket(record: PakketRecord): Promise<void> {
    const bytes = record.bestanden
      ? schrijfWidmpakket({
          tekst: record.tekst,
          ...(record.code !== undefined ? { code: record.code } : {}),
          bestanden: record.bestanden,
        })
      : new TextEncoder().encode(record.tekst);
    const naam = bestandsnaamVoor(
      `${record.naam}-kopie`,
      record.bestanden ? "pakket" : "tekst",
    );
    const kopie = await importeer(
      new File([new Uint8Array(bytes)], naam, {
        type: record.bestanden ? "application/zip" : "text/plain",
      }),
      { kopie: true },
    );
    if (!kopie) return;
    toonMelding(t("pakket.kopie.klaar", { naam: record.naam }));
  }

  async function gebruikThema(id: string): Promise<void> {
    await wisselThema(id);
    toonMelding(t("pakket.thema.geactiveerd", { naam: id }));
  }

  /**
   * Een concept groeit terwijl iemand hulpmiddelen opent. Zo ontstaat een
   * pakket zonder dat de gebruiker eerst een bestand hoeft te maken.
   */
  function maakConcept(toolId: string): void {
    if (sessies.length > 0) return;
    const naam = toolNaam(toolId);
    const concept = pakketten.find((pakket) => pakket.bron === "concept");

    if (!concept) {
      if (pakketten.length > 0) return;
      const tekst = startTekst(toolId, naam);
      const resultaat = parseWidm(tekst);
      const record: PakketRecord = {
        id: `concept-${Date.now()}`,
        naam: resultaat.pakket.naam,
        bestand: bestandsnaamVoor("mijn-avond", "tekst"),
        tekst,
        pakket: resultaat.pakket,
        diagnoses: resultaat.diagnoses,
        bron: "concept",
      };
      pakketten = [...pakketten, record];
      zetActiefPakket(record.id);
      if (!bewaarPakketten(pakketten)) opslagFoutPakketten = true;
      return;
    }

    const tekst = voegToolToe(concept.tekst, toolId, naam);
    if (tekst === concept.tekst) return;
    const resultaat = parseWidm(tekst);
    pakketten = pakketten.map((pakket) =>
      pakket.id === concept.id
        ? {
            ...pakket,
            tekst,
            pakket: resultaat.pakket,
            diagnoses: resultaat.diagnoses,
          }
        : pakket,
    );
    if (!bewaarPakketten(pakketten)) opslagFoutPakketten = true;
  }

  function bewaarConcept(): void {
    const concept = pakketten.find((pakket) => pakket.bron === "concept");
    if (!concept) return;
    downloadTekst(concept.tekst, concept.naam, "tekst");
    toonMelding(t("tool.modus.bewaard"));
  }

  /** Een aanpassing in het directe instelpaneel hoort meteen in het concept. */
  function wijzigConcept(tekst: string): void {
    const concept = pakketten.find((pakket) => pakket.bron === "concept");
    if (!concept) return;
    const resultaat = parseWidm(tekst);
    pakketten = pakketten.map((pakket) =>
      pakket.id === concept.id
        ? {
            ...pakket,
            tekst,
            pakket: resultaat.pakket,
            diagnoses: resultaat.diagnoses,
          }
        : pakket,
    );
    if (!bewaarPakketten(pakketten)) opslagFoutPakketten = true;
  }

  function beginPakket(toolId: string): void {
    const naam = toolNaam(toolId);
    void importeer(
      new File([startTekst(toolId, naam)], bestandsnaamVoor("mijn-avond", "tekst"), {
        type: "text/plain",
      }),
    );
  }

  function startVanTekst(tekst: string, naam: string): void {
    void importeer(
      new File([tekst], bestandsnaamVoor(naam, "tekst"), {
        type: "text/plain",
      }),
    );
  }

  function plak(event: ClipboardEvent): void {
    const doel = event.target;
    if (
      doel instanceof HTMLElement &&
      doel.closest("input, textarea, select, [contenteditable='true']")
    ) {
      return;
    }
    const bestand = event.clipboardData?.files?.[0];
    if (bestand) {
      event.preventDefault();
      void importeer(bestand);
      return;
    }
    const tekst = event.clipboardData?.getData("text/plain");
    if (tekst && tekst.trim()) {
      event.preventDefault();
      void importeer(
        new File([tekst], "geplakt.widm", { type: "text/plain" }),
      );
    }
  }

  function vindPakket(id: string): PakketRecord | undefined {
    const record = pakketten.find((pakket) => pakket.id === id);
    return record
      ? kiesPakketVoorTaal(record, pakketten, huidigeTaal())
      : undefined;
  }

  function vergeetPakket(record: PakketRecord): void {
    if (record.geladen) registry.removePackage(record.geladen.packageId);
    verwijderCss(record.id);
    void verwijderPakketAssets(record.id);
    if (leesConcept() === record.tekst) wisConceptOpties();
    pakketten = pakketten.filter((item) => item.id !== record.id);
    if (!bewaarPakketten(pakketten)) opslagFoutPakketten = true;
  }

  function verwijderPakket(id: string): void {
    const record = vindPakket(id);
    if (!record) return;
    if (!window.confirm(t("app.delete.confirm", { naam: record.naam }))) {
      return;
    }
    vergeetPakket(record);
    if (actiefPakketId === id) zetActiefPakket(null);
    toonMelding(t("app.delete.done", { naam: record.naam }));
    navigeer({ naam: "hub" });
  }

  function herprobeerImport(): void {
    const bestand = mislukteFile;
    importFout = null;
    mislukteFile = null;
    if (bestand) void importeer(bestand);
  }

  function volgLinkEnSluit(event: MouseEvent, doel: Route): void {
    menuOpen = false;
    volgLink(event, doel);
  }

  $effect(() => {
    if (!menuOpen) return;
    const sluit = (event: KeyboardEvent): void => {
      if (event.key === "Escape") menuOpen = false;
    };
    window.addEventListener("keydown", sluit);
    return () => window.removeEventListener("keydown", sluit);
  });
</script>

<a class="skip-link" href="#main">{t("app.skip")}</a>

<div
  class="app-shell"
  class:is-projectie={(rol === "scherm" && route.naam === "scherm") ||
    (route.naam === "tool" &&
      route.id === "media" &&
      new URLSearchParams(window.location.search).get("scherm") === "1")}
>
  <header class="site-header">
    <a
      class="merk"
      href={linkVoor(ROUTE_HUB)}
      onclick={(event) => volgLinkEnSluit(event, ROUTE_HUB)}
      aria-label={t("app.home", { naam: BRAND.name })}
    >
      <span class="merk-teken" aria-hidden="true"><ToolIcoon id="mol" maat={22} /></span>
      <span class="merk-tekst">PQ <span>WIDM</span></span>
    </a>
    <span
      class="modus-chip modus-chip--{modus}"
      title={t("modus.context", {
        modus: t(MODUS_TEKST[modus]),
        naam: modusNaam,
      })}
    >
      <span class="modus-rol">{t(ROL_TEKST[rol])}</span>
      <span class="modus-label">{t(MODUS_TEKST[modus])}</span>
      {#if modus === "spelen" && actieveOpdracht}
        <span class="modus-opdracht">· {actieveOpdracht}</span>
      {/if}
    </span>
    <span class="taal-kiezer">
      <select
        aria-label={t("app.nav.taal")}
        value={huidigeTaal()}
        onchange={(event) =>
          kiesUiTaal((event.currentTarget as HTMLSelectElement).value)}
      >
        {#each beschikbareTalen() as taal (taal.code)}
          <option value={taal.code}>{taal.naam}</option>
        {/each}
      </select>
    </span>
    <button
      class="menu-knop"
      type="button"
      aria-expanded={menuOpen}
      aria-controls="hoofdmenu"
      onclick={() => (menuOpen = !menuOpen)}
    >
      <Icoon naam={menuOpen ? "kruis" : "menu"} maat={18} />
      {t("app.menu")}
    </button>
    {#if rol === "spelleider"}
      <nav
        id="hoofdmenu"
        class="site-nav"
        class:open={menuOpen}
        aria-label={t("app.nav.label")}
      >
        <a
          href={linkVoor(ROUTE_HUB)}
          onclick={(event) => volgLinkEnSluit(event, ROUTE_HUB)}
          aria-current={route.naam === "hub" ? "page" : undefined}
        ><Icoon naam="thuis" maat={16} />{t("app.nav.hub")}</a>
        {#if modus !== "start"}
          <button
            class="nav-verlaat"
            type="button"
            onclick={() => {
              menuOpen = false;
              verlaatHuidigeModus();
            }}
          ><Icoon naam="kruis" maat={16} />{t(VERLAAT_TEKST[modus])}</button>
        {/if}
        {#if __PQ_EDITOR__ && modus !== "spelen" && modus !== "afterparty"}
          <a
            href={linkVoor(ROUTE_EDITOR)}
            onclick={(event) => volgLinkEnSluit(event, ROUTE_EDITOR)}
            aria-current={route.naam === "editor" ? "page" : undefined}
          ><Icoon naam="potlood" maat={16} />{t("app.nav.editor")}</a>
        {/if}
        {#each instellingen.quickAccess as id (id)}
          {@const snel = builtins.find((tool) => tool.id === id)}
          {#if snel}
            <a
              href={linkVoor({ naam: "tool", id })}
              onclick={(event) => volgLinkEnSluit(event, { naam: "tool", id })}
              aria-current={route.naam === "tool" && route.id === id ? "page" : undefined}
            ><ToolIcoon id={id} maat={16} />{toolNaam(id)}</a>
          {/if}
        {/each}
        <a
          class="extern"
          href={BRAND.docs}
          target="_blank"
          rel="noreferrer"
          aria-current={route.naam === "help" ? "page" : undefined}
        ><Icoon naam="help" maat={16} />{t("app.nav.help")}</a>
        {#if __PQ_THEMA__}
          <a
            href={linkVoor(ROUTE_THEMA)}
            onclick={(event) => volgLinkEnSluit(event, ROUTE_THEMA)}
            aria-current={route.naam === "thema" ? "page" : undefined}
          ><Icoon naam="palet" maat={16} />{t("app.nav.thema")}</a>
        {/if}
        <a
          href={linkVoor(ROUTE_SETTINGS)}
          onclick={(event) => volgLinkEnSluit(event, ROUTE_SETTINGS)}
          aria-current={route.naam === "instellingen" ? "page" : undefined}
        ><Icoon naam="instellingen" maat={16} />{t("app.nav.settings")}</a>
      </nav>
    {:else}
      <nav
        id="hoofdmenu"
        class="site-nav"
        class:open={menuOpen}
        aria-label={t("rol.label")}
      >
        <span class="rol-badge">
          {rol === "speler" ? t("rol.speler") : t("rol.scherm")}
        </span>
        <a
          href={rolUrl(
            rol === "speler" ? { naam: "speler" } : { naam: "scherm" },
            rol,
          )}
          onclick={() => (menuOpen = false)}
        ><Icoon naam={rol === "speler" ? "play" : "oog"} maat={16} />{rol === "speler"
            ? t("rol.naarSpeler")
            : t("rol.naarScherm")}</a>
        <a
          href={BRAND.docs}
          target="_blank"
          rel="noreferrer"
        ><Icoon naam="help" maat={16} />{t("app.nav.help")}</a>
      </nav>
    {/if}
  </header>

  <main id="main" tabindex="-1">
    {#if opslagFoutSessies || opslagFoutPakketten}
      <section class="melding opslag-fout" role="alert">
        <strong>{t("sessie.opslag.fout")}</strong>
        {#if sessies.length > 0}
          <button class="knop" type="button" onclick={exporteerAlles}>
            {t("opslag.tip.export")}
          </button>
        {/if}
      </section>
    {/if}

    {#if opslagLaag !== "lokaal"}
      <section
        class="melding opslag-tip"
        role="status"
        aria-labelledby="opslag-tip-kop"
      >
        <strong id="opslag-tip-kop">{t("opslag.tip.titel")}</strong>
        <span>
          {opslagLaag === "tabblad"
            ? t("opslag.tip.tabblad")
            : t("opslag.tip.geheugen")}
        </span>
        {#if sessies.length > 0}
          <button class="knop" type="button" onclick={exporteerAlles}>
            {t("opslag.tip.export")}
          </button>
        {/if}
      </section>
    {/if}

    {#if melding}
      <p class="melding" role="status">{melding}</p>
    {/if}

    {#if toonOfflineTip}
      <section class="melding offline-tip" role="status">
        <strong>{t("pwa.offline.titel")}</strong>
        <span>{t("pwa.offline.tekst")}</span>
        <button
          class="knop"
          type="button"
          onclick={() => {
            toonOfflineTip = false;
            try {
              sessionStorage.setItem("pqwidm:v1:offline-tip", "1");
            } catch {
              // De tip komt dan bij een volgend bezoek terug.
            }
          }}
        >{t("pwa.offline.sluit")}</button>
      </section>
    {/if}

    {#if wachtOpUpdate}
      <section class="melding pwa-update" role="status">
        <strong>{t("pwa.update.titel")}</strong>
        <span>{t("pwa.update.tekst")}</span>
        <button class="knop" type="button" onclick={() => window.location.reload()}>
          {t("pwa.update.knop")}
        </button>
      </section>
    {/if}

    {#if importFout}
      <section class="diagnoseblok" aria-labelledby="importfout-kop">
        <h2 id="importfout-kop">{t("app.import.errorTitle")}</h2>
        <p><strong>{importFout.naam}</strong>: {importFout.bericht}</p>
        <div class="acties">
          {#if mislukteFile}
            <button class="knop" type="button" onclick={herprobeerImport}>
              {t("app.import.retry")}
            </button>
          {/if}
          <button
            class="knop"
            type="button"
            onclick={() => {
              importFout = null;
              mislukteFile = null;
            }}
          >
            {t("app.import.close")}
          </button>
        </div>
      </section>
    {/if}

    {#if !toegang && rol === "speler"}
      <RolGuard rol="speler" />
    {:else if !toegang && rol === "scherm"}
      <RolGuard rol="scherm" />
    {:else if route.naam === "hub" && modus !== "spelen" && modus !== "afterparty"}
      <Hub
        pakketten={hubPakketten}
        {builtins}
        pakketToolIds={hubToolIds}
        sessieNaam={actieveSessie?.naam ?? null}
        {sessies}
        {actieveSessieId}
        {importBezig}
        {toonOnboarding}
        {galerijKaarten}
        galerijGeopend={galerijGeopend}
        codeOntbreekt={sessieCodeOntbreekt}
        onImport={importeer}
        onSessieActie={sessieActie}
        onDemo={openDemo}
        onOnboardingSluit={sluitOnboarding}
        onGalerijBekijk={(id) => openGalerij(id, false)}
        onGalerijStart={(id) => openGalerij(id, true)}
        onGalerijKopieer={kopieerGalerij}
        {modus}
        {actiefPakket}
        onStopEditen={verlaatHuidigeModus}
      />
    {:else if route.naam === "tool"}
      {#if ToolRoute}
        <ToolRoute
          id={route.id}
          {pakketten}
          {builtins}
          {registry}
          heeftPakket={hubPakketten.length > 0}
          sessieNaam={actieveSessie?.naam ?? null}
          conceptId={hubPakketten.find((pakket) => pakket.bron === "concept")?.id ?? null}
          conceptTekst={hubPakketten.find((pakket) => pakket.bron === "concept")?.tekst ?? ""}
          onBeginPakket={beginPakket}
          onBewaarPakket={bewaarConcept}
          onWijzigPakket={wijzigConcept}
        />
      {:else}
        <p>{laadFout || t("app.laden")}</p>
      {/if}
    {:else if route.naam === "pakket"}
      {#if !vindPakket(route.id)}
        <Placeholder
          titel={t("app.pakket.nietGevonden.titel")}
          tekst={t("app.pakket.nietGevonden.tekst")}
        />
      {:else if PakketView}
        {#key `${route.id}|${route.start ? "start" : "detail"}`}
          <PakketView
            record={vindPakket(route.id)!}
            startDirect={route.start === true}
            onVerwijder={verwijderPakket}
            onStartSessie={startSessieVoorRoute}
            onKopieer={kopieerPakket}
            onThema={gebruikThema}
          />
        {/key}
      {:else}
        <p>{laadFout || t("app.laden")}</p>
      {/if}
    {:else if route.naam === "editor" && __PQ_EDITOR__}
      {#if Editor}
        {#key route.deel ?? "leeg"}
          <Editor startTekst={route.deel ? (decodeerDeel(route.deel) ?? "") : ""} />
        {/key}
      {:else}
        <p>{laadFout || t("app.laden")}</p>
      {/if}
    {:else if route.naam === "nieuw" && __PQ_WIZARD__}
      {#if Wizard}
        <Wizard onStart={startVanTekst} />
      {:else}
        <p>{laadFout || t("app.laden")}</p>
      {/if}
    {:else if route.naam === "thema" && __PQ_THEMA__}
      {#if Thema}
        <Thema />
      {:else}
        <p>{laadFout || t("app.laden")}</p>
      {/if}
    {:else if route.naam === "help" && __PQ_HELP__}
      {#if Help}
        <Help />
      {:else}
        <p>{laadFout || t("app.laden")}</p>
      {/if}
    {:else if route.naam === "instellingen"}
      <Instellingen
        {sessies}
        {themaId}
        {instellingen}
        {builtins}
        onThema={wisselThema}
        onInstellingen={wijzigInstellingen}
        onExportAlles={exporteerAlles}
        onWisAlles={wisAlles}
      />
    {:else if route.naam === "hub" && modus === "afterparty" && hostSessie}
      <Afterparty
        sessie={hostSessie}
        pakket={sessiePakket}
        afvallers={hostAfvallers}
        chats={hostPortofoonHerinneringen}
        opnames={hostHoofdkwartierOpnames}
        hoofdkwartierChats={hostHoofdkwartierChats}
        onExport={herinneringenExport}
        onOpnieuw={speelOpnieuw}
        onStop={verlaatHuidigeModus}
      />
    {:else if route.naam === "hub" && modus === "spelen" && hostSessie}
      <Dashboard
        sessie={hostSessie}
        pakket={sessiePakket}
        definitie={hostSpelleiders.find(
          (definitie) => definitie.toolId === hostSpelleider?.toolId,
        ) ?? hostSpelleiders[0] ?? null}
        state={hostSpelleider?.state ?? null}
        afvallers={hostAfvallers}
        onStop={verlaatHuidigeModus}
        onAfronden={rondAvondAf}
        onStartOpdracht={startOpdrachtVanafDashboard}
        onStopOpdracht={stopOpdrachtVanafDashboard}
      />
      <Spelleider
        sessie={hostSessie}
        alleenLokaal={instellingen.alleenLokaal}
        testen={hostTesten}
        testSessie={hostTestSessie ?? null}
        spellenSessie={hostSpellenSessie ?? null}
        onSpellenTroef={spellenTroef}
        schermen={hostSchermen}
        schermenSessie={hostSchermenSessie ?? null}
        schermLink={schermLink}
        geluidVolume={instellingen.volume}
        onSchermenStart={startSchermen}
        onSchermenState={schermenState}
        onSchermenStop={stopSchermen}
        onActie={(actie) => hostSessie && sessieActie(actie, hostSessie.id)}
        onScherm={openScherm}
        onSpeler={() => openRol("speler")}
        onSpelerGedeeld={() => openRol("speler", true)}
        onImport={importeer}
        onKamer={zetKamer}
        onTestStart={startTest}
        onTestSluit={sluitTest}
        onTestOnthul={onthulTest}
        onTestKiesAfvaller={kiesAfvaller}
        onTestKiesGeen={kiesGeenAfvaller}
        onTestExecutie={startExecutie}
        onTestNieuwe={nieuweTest}
        onTestImport={importeerTest}
        onTestAntwoord={testAntwoord}
        executies={hostExecuties}
        executie={hostExecutie ?? null}
        onExecutieStart={startExecutieCeremonie}
        onExecutieState={executieState}
        onExecutieAfronden={afrondenExecutie}
        onExecutieStop={stopExecutieCeremonie}
        timers={hostTimers}
        timer={hostTimer ?? null}
        onTimerStart={startTimer}
        onTimerState={timerState}
        onTimerStop={stopTimer}
        codes={hostCodes}
        code={hostCode ?? null}
        onCodeStart={startCode}
        onCodeAntwoord={codeAntwoord}
        onCodeVolgende={codeVolgende}
        onCodeOntgrendel={codeOntgrendel}
        onCodeResetSlot={codeResetSlot}
        onCodeReset={codeReset}
        onCodeStop={codeStop}
        onCodeMaster={codeMaster}
        portofoons={hostPortofoons}
        portofoon={hostPortofoon ?? null}
        groepenKanalen={hostPortofoonKanalen}
        onPortofoonStart={startPortofoon}
        onPortofoonStop={stopPortofoon}
        onPortofoonBericht={portofoonBericht}
        onPortofoonVerwijderBericht={portofoonVerwijderBericht}
        onPortofoonGezien={portofoonGezien}
        onPortofoonDemp={portofoonDemp}
        onPortofoonVerwijderLid={portofoonVerwijderLid}
        onPortofoonLid={portofoonLid}
        onPortofoonWis={portofoonWis}
        onPortofoonSluit={portofoonSluit}
        onPortofoonExport={portofoonExport}
        portofoonHerinneringen={hostPortofoonHerinneringen}
        onHerinneringenExport={herinneringenExport}
        mollen={hostMollen}
        mol={hostMol ?? null}
        onMolStart={startMol}
        onMolStop={stopMol}
        onMolCodes={molCodes}
        opdrachten={hostMolOpdrachten}
        onMolOpdracht={molOpdracht}
        onMolTestJoker={molTestJoker}
        vrijstellingen={hostVrijstellingen}
        onMolVraag={molVraag}
        onMolVraagAntwoord={molVraagAntwoord}
        onMolVraagVerwijderen={molVraagVerwijderen}
        onMolHintVrij={molHintVrij}
        onMolHintOverslaan={molHintOverslaan}
        onMolHint={molHint}
        onMolGeheimOnthul={molGeheimOnthul}
        onMolGeheimMelden={molGeheimMelden}
        onMolGeheimStatus={molGeheimStatus}
        onMolJoker={molJoker}
        onMolRolcheck={molRolcheck}
        onMolRolBestand={molRolBestand}
        onMolPrint={molPrint}
        onMolExportGeheimen={molExportGeheimen}
        spelleiders={hostSpelleiders}
        spelleider={hostSpelleider ?? null}
        afvallers={hostAfvallers}
        onSpelleiderActie={spelleiderActie}
        hoofdkwartieren={hostHoofdkwartieren}
        hoofdkwartierSessies={hostHoofdkwartierSessies}
        hoofdkwartierOpnames={hostHoofdkwartierOpnames}
        hoofdkwartierChats={hostHoofdkwartierChats}
        onHoofdkwartierStart={hqStart}
        onHoofdkwartierStop={hqStop}
        onHoofdkwartierSluit={hqSluit}
        onHoofdkwartierOpen={hqOpen}
        onHoofdkwartierWis={hqWis}
        onHoofdkwartierExport={hqExport}
        onHoofdkwartierBericht={hqBericht}
        onHoofdkwartierVerwijderBericht={hqVerwijderBericht}
        onHoofdkwartierKanaalStatus={hqKanaalStatus}
        onHoofdkwartierKanaalNotitie={hqKanaalNotitie}
        onHoofdkwartierApparaatStatus={hqApparaatStatus}
        onHoofdkwartierApparaatKanaal={hqApparaatKanaal}
        onHoofdkwartierKanaalToevoegen={hqKanaalToevoegen}
        onHoofdkwartierKanaalWijzigen={hqKanaalWijzigen}
        onHoofdkwartierKanaalVerwijderen={hqKanaalVerwijderen}
        onHoofdkwartierKanalenHerschikken={hqKanalenHerschikken}
        onHoofdkwartierInstellingen={hqInstellingen}
        onHoofdkwartierApparaat={hqApparaat}
        onHoofdkwartierHartslag={hqHartslag}
        onHoofdkwartierWeg={hqWeg}
        onHoofdkwartierOpnameStart={hqOpnameStart}
        onHoofdkwartierOpnameStop={hqOpnameStop}
        onHoofdkwartierOpnameVerwijderen={hqOpnameVerwijderen}
      />
    {:else if route.naam === "speler"}
      {#if new URLSearchParams(window.location.search).has("los")}
        <LosSpeler />
      {:else}
        <Speler alleenLokaal={instellingen.alleenLokaal} />
      {/if}
    {:else if route.naam === "scherm"}
      <Scherm
        alleenLokaal={instellingen.alleenLokaal}
        mediaVanSpelers={instellingen.mediaVanSpelers}
        {pakketten}
      />
    {:else if route.naam === "rol"}
      <RolCheck alleenLokaal={instellingen.alleenLokaal} />
    {:else}
      <Placeholder
        titel={t("app.onbekend.titel")}
        tekst={t("app.onbekend.tekst", { pad: routePad(route) })}
      />
    {/if}
  </main>

  <footer class="site-footer">
    <span>{t("app.footer.version", { naam: BRAND.name, versie: APP_VERSIE })}</span>
    <span>
      <span class="offline-badge" class:is-offline={!online}>
        {online ? t("hub.status.online") : t("hub.status.offline")}
      </span>
      ·
      <a href={BRAND.docs} target="_blank" rel="noreferrer">{t("app.footer.help")}</a>
      ·
      <a href="https://github.com/pandaqi/pq-widm">{t("app.footer.source")}</a>
    </span>
  </footer>
</div>

{#if trustVraag}
  <TrustDialog vraag={trustVraag} onAntwoord={antwoordTrust} />
{/if}
