<script lang="ts">
  import type { SpelleiderContext } from "./spelleider-context";
  import SpelleiderPaneel from "./SpelleiderPaneel.svelte";
  import HoofdkwartierPaneel from "./HoofdkwartierPaneel.svelte";
  import SchermenPaneel from "./SchermenPaneel.svelte";
  import TestPaneel from "./TestPaneel.svelte";
  import CodePaneel from "./CodePaneel.svelte";
  import MolPaneel from "./MolPaneel.svelte";
  import PortofoonPaneel from "./PortofoonPaneel.svelte";
  import HerinneringenPaneel from "./HerinneringenPaneel.svelte";
  import TimerPaneel from "./TimerPaneel.svelte";
  import ExecutiePaneel from "./ExecutiePaneel.svelte";
  import { paneelDelen } from "./paneel-keuze";
  let { ctx }: { ctx: SpelleiderContext } = $props();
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
  spellenSessie,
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
  kamerId,
  mediaProjectie,
  actieveId,
  verbinding,
  opschonen,
  status,
  coreDeelnemers,
  toegelaten,
  wachtrij,
  voorkeurPeers,
  diagnose,
  qr,
  testUitslag,
  uitslagProjectie,
  spelleiderStand,
  spelleiderDefinitie,
  executieBeeld,
  eigenVerstuurd,
  timerVerstuurd,
  testModus,
  spellenTeams,
  spellenVrijstellingSoorten,
  losLink,
  deelLink,
  gekopieerd,
  proef,
  spelleiderMelding,
  spelleiderMeldingTimer,
  bestandInvoer,
  feedbackVoor,
  sessieStatus,
  statusLabel,
  schermOpen,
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
  } = $derived(ctx);
</script>

    {#if sessie && spelleiders.length > 0 && $paneelDelen.has("spelleider")}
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

    {#if sessie && hoofdkwartieren.length > 0 && $paneelDelen.has("hoofdkwartier")}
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

    {#if sessie && schermen.length > 0 && $paneelDelen.has("schermen")}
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

    {#if sessie && testen.length > 0 && $paneelDelen.has("test")}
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

    {#if sessie && codes.length > 0 && $paneelDelen.has("code")}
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

    {#if sessie && mollen.length > 0 && $paneelDelen.has("mol")}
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

    {#if sessie && portofoons.length > 0 && $paneelDelen.has("portofoon")}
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

    {#if sessie && timers.length > 0 && $paneelDelen.has("timer")}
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

    {#if sessie && executies.length > 0 && $paneelDelen.has("executie")}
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

    {#if $paneelDelen.has("herinneringen")}
    <HerinneringenPaneel
      {sessie}
      chats={portofoonHerinneringen}
      opnames={hoofdkwartierOpnames}
      hoofdkwartierChats={hoofdkwartierChats}
      onExport={onHerinneringenExport}
    />
    {/if}

