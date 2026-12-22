<script lang="ts">
  import { onMount, untrack } from "svelte";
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

  import type { SpelleiderProps } from "./spelleider-props";
  import { koppelPropsAanContext, type SpelleiderContext } from "./spelleider-context";
  import SpelleiderWeergave from "./SpelleiderWeergave.svelte";
  import {
    syncMedia,
    stopMediaProjectie,
    mediaSetVoor,
    stuurMediaBestandenNaarSchermen,
  } from "./spelleider-media";
  import { startKamer, stopKamer, maakQr, verzoekVan } from "./spelleider-kamer";
  import { verwerk } from "./spelleider-berichten";
  import { keurGoed, weiger, verwijder, koppelPeers } from "./spelleider-lobby";
  import { maakSnapshot, stuurStand, kopieer } from "./spelleider-snapshot";
  import {
    spelleiderTool,
    startSpelleiderTool,
    startExecutieTool,
    toonSpelleiderMelding,
    stopSpelleiderTool,
    spelleiderActie,
    spelleiderNoodstop,
    spelleiderHerstel,
    spelleiderLogExport,
    kopieerDiagnostiek,
    activiteitOpnieuw,
    kiesBestand,
  } from "./spelleider-acties";
  import "./styles/spelleider.css";

  const props: SpelleiderProps = $props();
  // svelte-ignore state_referenced_locally
  let {
    sessie, digitaal = true, alleenLokaal, onActie, onScherm, onSpeler, onSpelerGedeeld, onImport, onKamer,
testen, testSessie, spellenSessie, onSpellenTroef, onTestStart, onTestSluit, onTestOnthul, onTestKiesAfvaller,
onTestKiesGeen, onTestExecutie, onTestNieuwe, onTestImport, onTestAntwoord, schermen, schermenSessie, schermLink,
geluidVolume, onSchermenStart, onSchermenState, onSchermenStop, executies, executie, onExecutieStart, onExecutieState,
onExecutieAfronden, onExecutieStop, timers, timer, onTimerStart, onTimerState, onTimerStop, codes,
code, onCodeStart, onCodeAntwoord, onCodeVolgende, onCodeOntgrendel, onCodeResetSlot, onCodeReset, onCodeStop,
onCodeMaster, portofoons, portofoon, groepenKanalen, onPortofoonStart, onPortofoonStop, onPortofoonBericht, onPortofoonVerwijderBericht,
onPortofoonGezien, onPortofoonDemp, onPortofoonVerwijderLid, onPortofoonLid, onPortofoonWis, onPortofoonSluit, onPortofoonExport, portofoonHerinneringen,
onHerinneringenExport, hoofdkwartieren, hoofdkwartierSessies, hoofdkwartierOpnames, hoofdkwartierChats, onHoofdkwartierStart, onHoofdkwartierStop, onHoofdkwartierSluit,
onHoofdkwartierOpen, onHoofdkwartierWis, onHoofdkwartierExport, onHoofdkwartierBericht, onHoofdkwartierVerwijderBericht, onHoofdkwartierKanaalStatus, onHoofdkwartierKanaalNotitie, onHoofdkwartierApparaatStatus,
onHoofdkwartierApparaatKanaal, onHoofdkwartierKanaalToevoegen, onHoofdkwartierKanaalWijzigen, onHoofdkwartierKanaalVerwijderen, onHoofdkwartierKanalenHerschikken, onHoofdkwartierInstellingen, onHoofdkwartierApparaat, onHoofdkwartierHartslag,
onHoofdkwartierWeg, onHoofdkwartierOpnameStart, onHoofdkwartierOpnameStop, onHoofdkwartierOpnameVerwijderen, mollen, mol, onMolStart, onMolStop,
onMolCodes, opdrachten, onMolOpdracht, onMolTestJoker, vrijstellingen, onMolVraag, onMolVraagAntwoord, onMolVraagVerwijderen,
onMolHintVrij, onMolHintOverslaan, onMolHint, onMolGeheimOnthul, onMolGeheimMelden, onMolGeheimStatus, onMolJoker, onMolRolcheck,
onMolRolBestand, onMolPrint, onMolExportGeheimen, spelleiders, spelleider, afvallers, onSpelleiderActie,
  } = $derived(props);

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
  const mediaGestuurd = new Map<string, Set<string>>();
  let mediaSynchroniseert = false;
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

  // De actiemodules werken op deze context. Hij bestaat al voordat de
  // effecten hem gebruiken en krijgt hieronder zijn getters en functies.
  const ctx = {} as SpelleiderContext;
  // svelte-ignore state_referenced_locally
  koppelPropsAanContext(
    ctx,
    new Proxy(props, {
      get: (bron, sleutel) => {
        const waarde = Reflect.get(bron, sleutel);
        const opentScherm =
          sleutel === "onScherm" ||
          sleutel === "onSpeler" ||
          sleutel === "onSpelerGedeeld";
        if (!opentScherm || typeof waarde !== "function") return waarde;
        return (...args: unknown[]) => {
          zorgVoorKamer();
          return (waarde as (...invoer: unknown[]) => unknown)(...args);
        };
      },
    }),
  );

  // Een tweede venster op dit apparaat heeft ook een kamer nodig, ook als de
  // avond zonder telefoons is. Die kamer blijft dan op dit apparaat.
  let tweedeVenster = $state(false);
  function zorgVoorKamer(): void {
    const huidig = props.sessie;
    if (!huidig || props.digitaal !== false) return;
    const id = zorgKamerId(huidig.id, huidig.kamer);
    if (huidig.kamer !== id) props.onKamer(huidig.id, id);
    tweedeVenster = true;
  }

  $effect(() => {
    const huidig = sessie;
    if ((!digitaal && !tweedeVenster) || !huidig) {
      if (actieveId) {
        actieveId = "";
        ctx.stopKamer();
      }
      return;
    }
    const id = zorgKamerId(huidig.id, huidig.kamer);
    if (huidig.kamer !== id) onKamer(huidig.id, id);
    if (id !== actieveId) {
      actieveId = id;
      ctx.startKamer(id, !digitaal);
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
    ctx.stuurStand();
  });

  // Bij EigenScherm krijgt elke speler alleen zijn eigen uitslag. De kleur van
  // iemand anders gaat nooit naar dat apparaat. Een scherm houdt de projectie
  // bij via een momentopname. Een speler krijgt pas een bericht als zijn eigen
  // uitslag echt verandert, anders vult elk stapje de berichtlimiet.
  $effect(() => {
    const stand = executie;
    ctx.stuurStand(true);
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
    untrack(() => ctx.stuurStand());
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

  onMount(() => () => ctx.stopKamer());

  onMount(() => {
    const id = setInterval(() => void ctx.syncMedia(), 750);
    return () => clearInterval(id);
  });

  Object.defineProperties(ctx, {
    kamerId: { get: () => kamerId, set: (v) => (kamerId = v) }, mediaProjectie: { get: () => mediaProjectie, set: (v) => (mediaProjectie = v) }, actieveId: { get: () => actieveId, set: (v) => (actieveId = v) }, verbinding: { get: () => verbinding, set: (v) => (verbinding = v) }, opschonen: { get: () => opschonen, set: (v) => (opschonen = v) }, status: { get: () => status, set: (v) => (status = v) }, coreDeelnemers: { get: () => coreDeelnemers, set: (v) => (coreDeelnemers = v) }, toegelaten: { get: () => toegelaten, set: (v) => (toegelaten = v) },
    wachtrij: { get: () => wachtrij, set: (v) => (wachtrij = v) }, voorkeurPeers: { get: () => voorkeurPeers }, mediaGestuurd: { get: () => mediaGestuurd }, mediaSynchroniseert: { get: () => mediaSynchroniseert, set: (v) => (mediaSynchroniseert = v) }, diagnose: { get: () => diagnose, set: (v) => (diagnose = v) }, qr: { get: () => qr, set: (v) => (qr = v) }, testUitslag: { get: () => testUitslag }, uitslagProjectie: { get: () => uitslagProjectie }, spelleiderStand: { get: () => spelleiderStand }, spelleiderDefinitie: { get: () => spelleiderDefinitie },
    executieBeeld: { get: () => executieBeeld }, eigenVerstuurd: { get: () => eigenVerstuurd }, timerVerstuurd: { get: () => timerVerstuurd, set: (v) => (timerVerstuurd = v) }, testModus: { get: () => testModus }, spellenTeams: { get: () => spellenTeams }, spellenVrijstellingSoorten: { get: () => spellenVrijstellingSoorten }, losLink: { get: () => losLink }, deelLink: { get: () => deelLink, set: (v) => (deelLink = v) },
    gekopieerd: { get: () => gekopieerd, set: (v) => (gekopieerd = v) }, proef: { get: () => proef, set: (v) => (proef = v) }, spelleiderMelding: { get: () => spelleiderMelding, set: (v) => (spelleiderMelding = v) }, spelleiderMeldingTimer: { get: () => spelleiderMeldingTimer, set: (v) => (spelleiderMeldingTimer = v) }, bestandInvoer: { get: () => bestandInvoer, set: (v) => (bestandInvoer = v) }, feedbackVoor: { get: () => feedbackVoor, set: (v) => (feedbackVoor = v) }, sessieStatus: { get: () => sessieStatus }, statusLabel: { get: () => statusLabel },
    schermOpen: { get: () => schermOpen },
  });
  const functies = {
    syncMedia,
    stopMediaProjectie,
    mediaSetVoor,
    stuurMediaBestandenNaarSchermen,
    startKamer,
    stopKamer,
    maakQr,
    verzoekVan,
    verwerk,
    keurGoed,
    weiger,
    verwijder,
    koppelPeers,
    maakSnapshot,
    stuurStand,
    kopieer,
    spelleiderTool,
    startSpelleiderTool,
    startExecutieTool,
    toonSpelleiderMelding,
    stopSpelleiderTool,
    spelleiderActie,
    spelleiderNoodstop,
    spelleiderHerstel,
    spelleiderLogExport,
    kopieerDiagnostiek,
    activiteitOpnieuw,
    kiesBestand,
  } satisfies Record<string, (...args: never[]) => unknown>;
  for (const [naam, fn] of Object.entries(functies) as Array<
    [string, (this: SpelleiderContext, ...args: unknown[]) => unknown]
  >) {
    ctx[naam] = (...args: unknown[]) => fn.apply(ctx, args);
  }
</script>

<SpelleiderWeergave {ctx} {digitaal} />
