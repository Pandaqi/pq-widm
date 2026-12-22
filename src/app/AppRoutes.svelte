<script lang="ts">
  import { t } from "../core/i18n";
  import { decodeerDeel } from "../core/widm/delen";
  import { routePad } from "./routes";
  import { app } from "./app-context";
  import { builtins, registry } from "./app-registry";
  import * as acties from "./app-acties";
  import AppHeader from "./AppHeader.svelte";
  import AppFooter from "./AppFooter.svelte";
  import AppMeldingen from "./AppMeldingen.svelte";
  import Placeholder from "./Placeholder.svelte";
  import TrustDialog from "./TrustDialog.svelte";
  import Instellingen from "./Instellingen.svelte";
  import RolGuard from "./RolGuard.svelte";
  import Hub from "./Hub.svelte";
  import Dashboard from "./Dashboard.svelte";
  import Afterparty from "./Afterparty.svelte";
  import Spelleider from "./Spelleider.svelte";
  import Speler from "./Speler.svelte";
  import LosSpeler from "./LosSpeler.svelte";
  import Scherm from "./Scherm.svelte";
  import RolCheck from "./RolCheck.svelte";
  import PanelenDebug from "./PanelenDebug.svelte";

  let ToolRoute = $derived(app.ToolRoute);
  let PakketView = $derived(app.PakketView);
  let Editor = $derived(app.Editor);
  let Wizard = $derived(app.Wizard);
  let Thema = $derived(app.Thema);
  let Help = $derived(app.Help);
</script>

<a class="skip-link" href="#main">{t("app.skip")}</a>

<div
  class="app-shell"
  class:is-projectie={(app.rol === "scherm" &&
    app.route.naam === "scherm") ||
    (app.route.naam === "tool" &&
      app.route.id === "media" &&
      new URLSearchParams(window.location.search).get("scherm") === "1")}
>
  <AppHeader
    rol={app.rol}
    modus={app.modus}
    modusNaam={app.modusNaam}
    actieveOpdracht={app.actieveOpdracht}
    route={app.route}
    quickAccess={app.modus === "spelen" ? app.quickAccess : []}
    {builtins}
    onVerlaat={acties.verlaatHuidigeModus}
  />

  <main id="main" tabindex="-1">
    <AppMeldingen
      opslagFout={app.opslagFoutSessies || app.opslagFoutPakketten}
      opslagLaag={app.opslagLaag}
      aantalSessies={app.sessies.length}
      melding={app.melding}
      notificaties={app.instellingen.notificaties}
      offlineTip={app.toonOfflineTip}
      wachtOpUpdate={app.wachtOpUpdate}
      importFout={app.importFout}
      heeftMislukteFile={app.mislukteFile !== null}
      onExportAlles={acties.exporteerAlles}
      onSluitMelding={app.sluitMelding}
      onSluitOfflineTip={() => {
        app.toonOfflineTip = false;
        try {
          sessionStorage.setItem("pqwidm:v1:offline-tip", "1");
        } catch {
          // De tip komt dan bij een volgend bezoek terug.
        }
      }}
      onHerlaad={() => window.location.reload()}
      onHerprobeerImport={acties.herprobeerImport}
      onSluitImportFout={() => {
        app.importFout = null;
        app.mislukteFile = null;
      }}
    />

    {#if !app.toegang && app.rol === "speler"}
      <RolGuard rol="speler" />
    {:else if !app.toegang && app.rol === "scherm"}
      <RolGuard rol="scherm" />
    {:else if app.route.naam === "hub" &&
      app.modus !== "spelen" &&
      app.modus !== "afterparty"}
      <Hub
        pakketten={app.hubPakketten}
        {builtins}
        pakketToolIds={app.hubToolIds}
        sessieNaam={app.actieveSessie?.naam ?? null}
        sessies={app.sessies}
        actieveSessieId={app.actieveSessieId}
        importBezig={app.importBezig}
        toonOnboarding={app.toonOnboarding}
        galerijKaarten={app.galerijKaarten}
        galerijGeopend={app.galerijGeopend}
        codeOntbreekt={app.sessieCodeOntbreekt.bind(app)}
        onImport={acties.importeer}
        onSessieActie={acties.sessieActie}
        onDemo={acties.openDemo}
        onOnboardingSluit={acties.sluitOnboarding}
        onGalerijBekijk={(id) => acties.openGalerij(id, false)}
        onGalerijStart={(id) => acties.openGalerij(id, true)}
        onGalerijKopieer={acties.kopieerGalerij}
        modus={app.modus}
        actiefPakket={app.actiefPakket}
        onStopEditen={acties.verlaatHuidigeModus}
      />
    {:else if app.route.naam === "tool"}
      {#if ToolRoute}
        <ToolRoute
          id={app.route.id}
          pakketten={app.actiefPakket ? [app.actiefPakket] : []}
          {builtins}
          {registry}
          heeftPakket={app.actiefPakket !== null}
          sessieNaam={app.actieveSessie?.naam ?? null}
          conceptId={app.actiefPakket?.bron === "concept"
            ? app.actiefPakket.id
            : null}
          conceptTekst={app.actiefPakket?.bron === "concept"
            ? app.actiefPakket.tekst
            : ""}
          onBeginPakket={acties.beginPakket}
          onBewaarPakket={acties.bewaarConcept}
          onWijzigPakket={acties.wijzigConcept}
          onBewerkConcept={acties.bewerkConceptInEditor}
        />
      {:else}
        <p>{app.laadFout || t("app.laden")}</p>
      {/if}
    {:else if app.route.naam === "pakket"}
      {#if !app.vindPakket(app.route.id)}
        <Placeholder
          titel={t("app.pakket.nietGevonden.titel")}
          tekst={t("app.pakket.nietGevonden.tekst")}
        />
      {:else if PakketView}
        {#key `${app.route.id}|${app.route.start ? "start" : "detail"}`}
          <PakketView
            record={app.vindPakket(app.route.id)!}
            startDirect={app.route.start === true}
            onVerwijder={acties.verwijderPakket}
            onStartSessie={acties.startSessieVoorRoute}
            onKopieer={acties.kopieerPakket}
            onThema={acties.gebruikThema}
            onDigitaleTools={acties.zetDigitaleTools}
          />
        {/key}
      {:else}
        <p>{app.laadFout || t("app.laden")}</p>
      {/if}
    {:else if app.route.naam === "editor" && __PQ_EDITOR__}
      {#if Editor}
        {#key app.route.deel ?? "leeg"}
          <Editor
            startTekst={app.route.deel
              ? (decodeerDeel(app.route.deel) ?? "")
              : ""}
          />
        {/key}
      {:else}
        <p>{app.laadFout || t("app.laden")}</p>
      {/if}
    {:else if app.route.naam === "nieuw" && __PQ_WIZARD__}
      {#if Wizard}
        <Wizard onStart={acties.startVanTekst} />
      {:else}
        <p>{app.laadFout || t("app.laden")}</p>
      {/if}
    {:else if app.route.naam === "thema" && __PQ_THEMA__}
      {#if Thema}
        <Thema />
      {:else}
        <p>{app.laadFout || t("app.laden")}</p>
      {/if}
    {:else if app.route.naam === "help" && __PQ_HELP__}
      {#if Help}
        <Help />
      {:else}
        <p>{app.laadFout || t("app.laden")}</p>
      {/if}
    {:else if app.route.naam === "instellingen"}
      <Instellingen
        sessies={app.sessies}
        themaId={app.themaId}
        instellingen={app.instellingen}
        {builtins}
        onThema={acties.wisselThema}
        onInstellingen={acties.wijzigInstellingen}
        onExportAlles={acties.exporteerAlles}
        onWisAlles={acties.wisAlles}
      />
    {:else if app.route.naam === "hub" &&
      app.modus === "afterparty" &&
      app.hostSessie}
      <Afterparty
        sessie={app.hostSessie}
        pakket={app.sessiePakket}
        afvallers={app.hostAfvallers}
        chats={app.hostPortofoonHerinneringen}
        opnames={app.hostHoofdkwartierOpnames}
        hoofdkwartierChats={app.hostHoofdkwartierChats}
        onExport={acties.herinneringenExport}
        onOpnieuw={acties.speelOpnieuw}
        onStop={acties.verlaatHuidigeModus}
      />
    {:else if app.route.naam === "hub" &&
      app.modus === "spelen" &&
      app.hostSessie}
      <Dashboard
        sessie={app.hostSessie}
        pakket={app.sessiePakket}
        definitie={app.hostSpelleiders.find(
          (definitie) => definitie.toolId === app.hostSpelleider?.toolId,
        ) ?? app.hostSpelleiders[0] ?? null}
        state={app.hostSpelleider?.state ?? null}
        voortgang={app.hostVoortgang}
        afvallers={app.hostAfvallers}
        avondTimer={app.hostAvondTimer}
        digitaal={app.sessieDigitaal}
        onStop={acties.verlaatHuidigeModus}
        onBewerk={acties.bewerkTijdensSpelen}
        onAfronden={acties.rondAvondAf}
        onStartOpdracht={acties.startOpdrachtVanafDashboard}
        onStopOpdracht={acties.stopOpdrachtVanafDashboard}
        onAvondTimerKies={acties.kiesAvondTimer}
        onAvondTimerStart={acties.startAvondTimerOpnieuw}
        onAvondTimerPauze={acties.pauzeerAvondTimerOpnieuw}
        onAvondTimerReset={acties.resetAvondTimerOpnieuw}
      >
      <Spelleider
        sessie={app.hostSessie}
        digitaal={app.sessieDigitaal}
        alleenLokaal={app.instellingen.alleenLokaal}
        toonKamercode={app.instellingen.toonKamercode}
        testen={app.hostTesten}
        testSessie={app.hostTestSessie ?? null}
        spellenSessie={app.hostSpellenSessie ?? null}
        onSpellenTroef={acties.spellenTroef}
        schermen={app.hostSchermen}
        schermenSessie={app.hostSchermenSessie ?? null}
        schermLink={app.schermLink}
        geluidVolume={app.instellingen.volume}
        onSchermenStart={acties.startSchermen}
        onSchermenState={acties.schermenState}
        onSchermenStop={acties.stopSchermen}
        onActie={(actie) =>
          app.hostSessie && acties.sessieActie(actie, app.hostSessie.id)}
        onScherm={acties.openScherm}
        onSpeler={() => acties.openRol("speler")}
        onSpelerGedeeld={() => acties.openRol("speler", true)}
        onImport={acties.importeer}
        onKamer={acties.zetKamer}
        onTestStart={acties.startTest}
        onTestSluit={acties.sluitTest}
        onTestOnthul={acties.onthulTest}
        onTestKiesAfvaller={acties.kiesAfvaller}
        onTestKiesGeen={acties.kiesGeenAfvaller}
        onTestExecutie={acties.startExecutie}
        onTestNieuwe={acties.nieuweTest}
        onTestImport={acties.importeerTest}
        onTestAntwoord={acties.testAntwoord}
        executies={app.hostExecuties}
        executie={app.hostExecutie ?? null}
        onExecutieStart={acties.startExecutieCeremonie}
        onExecutieState={acties.executieState}
        onExecutieAfronden={acties.afrondenExecutie}
        onExecutieStop={acties.stopExecutieCeremonie}
        timers={app.hostTimers}
        timer={app.hostTimer ?? null}
        onTimerStart={acties.startTimer}
        onTimerState={acties.timerState}
        onTimerStop={acties.stopTimer}
        codes={app.hostCodes}
        code={app.hostCode ?? null}
        onCodeStart={acties.startCode}
        onCodeAntwoord={acties.codeAntwoord}
        onCodeVolgende={acties.codeVolgende}
        onCodeOntgrendel={acties.codeOntgrendel}
        onCodeResetSlot={acties.codeResetSlot}
        onCodeReset={acties.codeReset}
        onCodeStop={acties.codeStop}
        onCodeMaster={acties.codeMaster}
        portofoons={app.hostPortofoons}
        portofoon={app.hostPortofoon ?? null}
        groepenKanalen={app.hostPortofoonKanalen}
        onPortofoonStart={acties.startPortofoon}
        onPortofoonStop={acties.stopPortofoon}
        onPortofoonBericht={acties.portofoonBericht}
        onPortofoonVerwijderBericht={acties.portofoonVerwijderBericht}
        onPortofoonGezien={acties.portofoonGezien}
        onPortofoonDemp={acties.portofoonDemp}
        onPortofoonVerwijderLid={acties.portofoonVerwijderLid}
        onPortofoonLid={acties.portofoonLid}
        onPortofoonWis={acties.portofoonWis}
        onPortofoonSluit={acties.portofoonSluit}
        onPortofoonExport={acties.portofoonExport}
        portofoonHerinneringen={app.hostPortofoonHerinneringen}
        onHerinneringenExport={acties.herinneringenExport}
        mollen={app.hostMollen}
        mol={app.hostMol ?? null}
        onMolStart={acties.startMol}
        onMolStop={acties.stopMol}
        onMolCodes={acties.molCodes}
        opdrachten={app.hostMolOpdrachten}
        onMolOpdracht={acties.molOpdracht}
        onMolTestJoker={acties.molTestJoker}
        vrijstellingen={app.hostVrijstellingen}
        onMolVraag={acties.molVraag}
        onMolVraagAntwoord={acties.molVraagAntwoord}
        onMolVraagVerwijderen={acties.molVraagVerwijderen}
        onMolHintVrij={acties.molHintVrij}
        onMolHintOverslaan={acties.molHintOverslaan}
        onMolHint={acties.molHint}
        onMolGeheimOnthul={acties.molGeheimOnthul}
        onMolGeheimMelden={acties.molGeheimMelden}
        onMolGeheimStatus={acties.molGeheimStatus}
        onMolJoker={acties.molJoker}
        onMolRolcheck={acties.molRolcheck}
        onMolRolBestand={acties.molRolBestand}
        onMolPrint={acties.molPrint}
        onMolExportGeheimen={acties.molExportGeheimen}
        spelleiders={app.hostSpelleiders}
        spelleider={app.hostSpelleider ?? null}
        afvallers={app.hostAfvallers}
        onSpelleiderActie={acties.spelleiderActie}
        hoofdkwartieren={app.hostHoofdkwartieren}
        hoofdkwartierSessies={app.hostHoofdkwartierSessies}
        hoofdkwartierOpnames={app.hostHoofdkwartierOpnames}
        hoofdkwartierChats={app.hostHoofdkwartierChats}
        onHoofdkwartierStart={acties.hqStart}
        onHoofdkwartierStop={acties.hqStop}
        onHoofdkwartierSluit={acties.hqSluit}
        onHoofdkwartierOpen={acties.hqOpen}
        onHoofdkwartierWis={acties.hqWis}
        onHoofdkwartierExport={acties.hqExport}
        onHoofdkwartierBericht={acties.hqBericht}
        onHoofdkwartierVerwijderBericht={acties.hqVerwijderBericht}
        onHoofdkwartierKanaalStatus={acties.hqKanaalStatus}
        onHoofdkwartierKanaalNotitie={acties.hqKanaalNotitie}
        onHoofdkwartierApparaatStatus={acties.hqApparaatStatus}
        onHoofdkwartierApparaatKanaal={acties.hqApparaatKanaal}
        onHoofdkwartierKanaalToevoegen={acties.hqKanaalToevoegen}
        onHoofdkwartierKanaalWijzigen={acties.hqKanaalWijzigen}
        onHoofdkwartierKanaalVerwijderen={acties.hqKanaalVerwijderen}
        onHoofdkwartierKanalenHerschikken={acties.hqKanalenHerschikken}
        onHoofdkwartierInstellingen={acties.hqInstellingen}
        onHoofdkwartierApparaat={acties.hqApparaat}
        onHoofdkwartierHartslag={acties.hqHartslag}
        onHoofdkwartierWeg={acties.hqWeg}
        onHoofdkwartierOpnameStart={acties.hqOpnameStart}
        onHoofdkwartierOpnameStop={acties.hqOpnameStop}
        onHoofdkwartierOpnameVerwijderen={acties.hqOpnameVerwijderen}
      />
      </Dashboard>
    {:else if app.route.naam === "speler"}
      {#if new URLSearchParams(window.location.search).has("los")}
        <LosSpeler />
      {:else}
        <Speler alleenLokaal={app.instellingen.alleenLokaal} />
      {/if}
    {:else if app.route.naam === "scherm"}
      <Scherm
        alleenLokaal={app.instellingen.alleenLokaal}
        mediaVanSpelers={app.instellingen.mediaVanSpelers}
        pakketten={app.pakketten}
      />
    {:else if app.route.naam === "rol"}
      <RolCheck alleenLokaal={app.instellingen.alleenLokaal} />
    {:else}
      <Placeholder
        titel={t("app.onbekend.titel")}
        tekst={t("app.onbekend.tekst", { pad: routePad(app.route) })}
      />
    {/if}
  </main>

  <AppFooter online={app.online} onTaal={acties.kiesUiTaal} />
</div>

{#if new URLSearchParams(window.location.search).has("panelen-debug")}
  <PanelenDebug />
{/if}

{#if app.trustVraag}
  <TrustDialog
    vraag={app.trustVraag}
    onAntwoord={app.antwoordTrust.bind(app)}
  />
{/if}
