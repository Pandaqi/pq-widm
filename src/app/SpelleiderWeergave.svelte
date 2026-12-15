<script lang="ts">
  import { t } from "../core/i18n";
  import { IMPORT_ACCEPT } from "../core/bestandsnamen";
  import { linkVoor, volgLink } from "./router";
  import { kamerRolLabel, transportLabel } from "./verbinding-weergave";
  import { sessieStatusLabel, verbindingsStatusLabel } from "./verbinding-weergave";
  import type { SpelleiderContext } from "./spelleider-context";
  import SpelleiderPanelen from "./SpelleiderPanelen.svelte";
  import Paneel from "./Paneel.svelte";
  import Icoon from "./Icoon.svelte";
  import { paneelDelen } from "./paneel-keuze";
  let {
    ctx,
    digitaal = true,
  }: { ctx: SpelleiderContext; digitaal?: boolean } = $props();
  let {
  sessie,
  alleenLokaal,
  toonKamercode,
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

<section
  class="spelleider-pagina"
  aria-labelledby={digitaal ? "lobby-kop" : undefined}
  aria-label={digitaal ? undefined : t("dashboard.paneel.spelleider")}
>
  {#if !sessie}
    {#if digitaal}
    <h2 id="lobby-kop" class="lobby-kop">
      <span class="kop-icoon" aria-hidden="true"
        ><Icoon naam="verbinding" maat={22} /></span
      >{t("verbinding.titel")}
    </h2>
    <section class="kaart" aria-labelledby="geen-sessie-kop">
      <h2 id="geen-sessie-kop">{t("verbinding.geenSessie.titel")}</h2>
      <p>{t("verbinding.geenSessie.tekst")}</p>
      <a
        class="knop"
        href={linkVoor({ naam: "hub" })}
        onclick={(event) => volgLink(event, { naam: "hub" })}
      >{t("verbinding.geenSessie.knop")}</a>
    </section>
    {/if}
  {:else}
    {#if digitaal && $paneelDelen.has("lobby")}
    <h2 id="lobby-kop" class="lobby-kop">
      <span class="kop-icoon" aria-hidden="true"
        ><Icoon naam="verbinding" maat={22} /></span
      >{t("verbinding.titel")}
    </h2>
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

    {#if toonKamercode && testModus !== "los"}
      <Paneel
        klasse="kaart kamer-paneel"
        id="kamer-kop"
        titel={t("verbinding.kamer.titel")}
        uitleg={t("verbinding.kamer.uitleg")}
        icoon="code"
      >
        <p class="kamer-code" aria-label={t("verbinding.kamer.label", { code: kamerId })}>
          {kamerId}
        </p>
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
      </Paneel>
    {/if}

    {#if testModus !== "los" && $paneelDelen.has("deelnemers")}
      <Paneel
        klasse="kaart deelnemers-paneel"
        id="deelnemers-kop"
        titel={t("verbinding.deelnemers.titel")}
        icoon="personen"
      >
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
      </Paneel>
    {/if}
    {/if}

    <SpelleiderPanelen {ctx} />

    {#if digitaal && $paneelDelen.has("fallback")}
      <Paneel
        klasse="kaart lobby-fallback"
        id="fallback-kop"
        titel={t("verbinding.fallback.titel")}
        icoon="verbinding"
      >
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
      </Paneel>
    {/if}

  {/if}
</section>

{#if sessie && digitaal}
  <Paneel
    klasse="verbinding-diagnose"
    id="verbinding-status-kop"
    titel={t("verbinding.diagnose.titel")}
    uitleg={t("verbinding.diagnose.uitleg")}
    icoon="verbinding"
    standaardDicht
  >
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
  </Paneel>
{/if}
