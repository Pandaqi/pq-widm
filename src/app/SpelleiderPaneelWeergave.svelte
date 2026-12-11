<script lang="ts">
  import { t } from "../core/i18n";
  import type {
    DraaiboekItem,
    DraaiboekStand,
    OpdrachtTijd,
    Planningsregel,
    SpelleiderCue,
    SpelleiderDefinitie,
    SpelleiderLogSoort,
    SpelleiderSessie,
    SpelleiderStand,
    SpelleiderState,
    SpelleiderUitslag,
  } from "../core/spelleider";
  import { formatteerDuur } from "../core/spelleider";
  import type { WidmSessieBestand } from "../core/formaten/sessie";
  import type { SpelleiderActie } from "./spelleider-sessie";
  import SpelleiderPaneelDraaiboek from "./SpelleiderPaneelDraaiboek.svelte";
  import SpelleiderPaneelRest from "./SpelleiderPaneelRest.svelte";
  import Paneel from "./Paneel.svelte";

  interface Props {
    sessie: WidmSessieBestand;
    definities: SpelleiderDefinitie[];
    spelleider: SpelleiderSessie | null;
    definitie: SpelleiderDefinitie | undefined;
    toestand: SpelleiderState | null;
    sessietijd: number;
    verbonden: boolean;
    preflight: { klaar: number; totaal: number };
    plan: Planningsregel[];
    actiefItem: DraaiboekItem | undefined;
    actiefStand: DraaiboekStand | undefined;
    actiefTijd: OpdrachtTijd | null;
    percent: number;
    stand: SpelleiderStand | null;
    mol: string | null;
    melding: string;
    meldingGoed: boolean;
    noodBevestig: boolean;
    notitie: string;
    overslaanVoor: string;
    overslaanReden: string;
    overslaanFout: string;
    corrigeerBedrag: number;
    corrigeerReden: string;
    corrigeerFout: string;
    doelInvoer: number;
    geluidWerkt: boolean;
    geluidMelding: string;
    logFilter: SpelleiderLogSoort | null;
    log: SpelleiderState["log"];
    recenteLog: SpelleiderState["log"];
    stopBevestig: boolean;
    onProjectieOpen: () => void;
    startSessie: () => void;
    stopSessie: () => void;
    startItem: (id: string) => void;
    stopItem: (id: string) => void;
    volgende: () => void;
    openOverslaan: (id: string) => void;
    bevestigOverslaan: (id: string) => void;
    bewaarNotitie: () => void;
    wijzigPot: (richting: 1 | -1) => void;
    corrigeer: () => void;
    bewaarDoel: () => void;
    toonPot: () => void;
    toonStand: () => void;
    meldUitslag: (uitkomst: {
      uitslag: SpelleiderUitslag;
      bericht?: string;
    }) => boolean;
    vraagNoodstop: () => void;
    activeerNoodstop: () => void;
    herstel: () => void;
    wisselGeluid: () => void;
    testGeluid: () => void;
    speelCue: (cue: SpelleiderCue) => void;
    stopAlles: () => void;
    exporteerLog: () => void;
    klokVoor: (item: DraaiboekItem) => string;
    duurVoor: (item: DraaiboekItem) => string;
    onActie: (actie: SpelleiderActie) => {
      uitslag: SpelleiderUitslag;
      bericht?: string;
    };
  }

  let {
    sessie,
    definities,
    spelleider,
    definitie,
    toestand,
    sessietijd,
    verbonden,
    preflight,
    plan,
    actiefItem,
    actiefStand,
    actiefTijd,
    percent,
    stand,
    mol,
    melding,
    meldingGoed,
    noodBevestig = $bindable(),
    notitie = $bindable(),
    overslaanVoor,
    overslaanReden = $bindable(),
    overslaanFout,
    corrigeerBedrag = $bindable(),
    corrigeerReden = $bindable(),
    corrigeerFout,
    doelInvoer = $bindable(),
    geluidWerkt,
    geluidMelding,
    logFilter = $bindable(),
    log,
    recenteLog,
    stopBevestig = $bindable(),
    onProjectieOpen,
    startSessie,
    stopSessie,
    startItem,
    stopItem,
    volgende,
    openOverslaan,
    bevestigOverslaan,
    bewaarNotitie,
    wijzigPot,
    corrigeer,
    bewaarDoel,
    toonPot,
    toonStand,
    meldUitslag,
    vraagNoodstop,
    activeerNoodstop,
    herstel,
    wisselGeluid,
    testGeluid,
    speelCue,
    stopAlles,
    exporteerLog,
    klokVoor,
    duurVoor,
    onActie,
  }: Props = $props();
</script>

{#snippet spelleiderActies()}
  {#if toestand}
    <div class="kop-status">
      <span class="chip">{t("spelleider.paneel.sessietijd")}: {formatteerDuur(sessietijd)}</span>
      <span class="chip" class:is-warn={!verbonden}>
        {verbonden
          ? t("spelleider.paneel.verbonden")
          : t("spelleider.paneel.geenVerbinding")}
      </span>
      <button class="knop" type="button" onclick={onProjectieOpen}>
        {t("spelleider.paneel.projectie.open")}
      </button>
    </div>
  {/if}
{/snippet}

<Paneel
  klasse="spelleider-paneel"
  id="spelleider-paneel-kop"
  titel={t("spelleider.paneel.titel")}
  boven={t("spelleider.meta")}
  uitleg={t("spelleider.paneel.legUit")}
  acties={spelleiderActies}
>
  {#if definities.length === 0}
    <section class="kaart" aria-labelledby="spelleider-leeg-kop">
      <h3 id="spelleider-leeg-kop">{t("spelleider.paneel.geenBlok.titel")}</h3>
      <p>{t("spelleider.paneel.geenBlok.tekst")}</p>
    </section>
  {:else if !spelleider || !definitie || !toestand}
    <div class="startlijst">
      {#each definities as item (item.toolId)}
        <section class="kaart" aria-labelledby={`spelleider-start-${item.toolId}`}>
          <span class="meta">{t("spelleider.meta")}</span>
          <h3 id={`spelleider-start-${item.toolId}`}>{item.naam}</h3>
          <p>
            {t("spelleider.paneel.start.uitleg", {
              aantal: item.draaiboek.length,
            })}
          </p>
          {#if item.problemen.length > 0}
            <ul class="problemen">
              {#each item.problemen as probleem}
                <li>{probleem}</li>
              {/each}
            </ul>
          {/if}
          <div class="acties">
            <button class="knop knop--primair" type="button" onclick={startSessie}>
              {t("spelleider.paneel.start")}
            </button>
          </div>
        </section>
      {/each}
    </div>
  {:else}
    {#if melding}
      <p class="melding" class:is-goed={meldingGoed} role="status">{melding}</p>
    {/if}

    {#if toestand.noodstop?.actief}
      <section class="kaart nood-banner" aria-labelledby="nood-banner-kop">
        <span class="meta">{t("spelleider.nood.titel")}</span>
        <h3 id="nood-banner-kop">{t("spelleider.nood.actief")}</h3>
        <div class="acties">
          <button class="knop knop--primair" type="button" onclick={herstel}>
            {t("spelleider.nood.herstel")}
          </button>
        </div>
      </section>
    {/if}

    <section class="nood-blok" aria-label={t("spelleider.nood.titel")}>
      <div class="nood-tekst">
        <span class="meta">{t("spelleider.nood.titel")}</span>
        <p>{t("spelleider.nood.uitleg")}</p>
        <p class="meta">{t("spelleider.nood.sneltoets")}</p>
      </div>
      {#if noodBevestig}
        <div class="nood-vraag">
          <p>{t("spelleider.nood.vraag")}</p>
          <div class="acties">
            <button class="knop knop--gevaar" type="button" onclick={activeerNoodstop}>
              {t("spelleider.nood.bevestig")}
            </button>
            <button class="knop" type="button" onclick={() => (noodBevestig = false)}>
              {t("spelleider.paneel.annuleer")}
            </button>
          </div>
        </div>
      {:else}
        <button class="knop knop--gevaar" type="button" onclick={vraagNoodstop}>
          {t("spelleider.nood.knop")}
        </button>
      {/if}
    </section>

    <div class="regie-grid">
      <div class="regie-kolom">
        <SpelleiderPaneelDraaiboek
          {definitie}
          {toestand}
          {preflight}
          {plan}
          {overslaanVoor}
          bind:overslaanReden
          {overslaanFout}
          {onActie}
          {startItem}
          {stopItem}
          {openOverslaan}
          {bevestigOverslaan}
          {klokVoor}
          {duurVoor}
        />
      </div>

      <SpelleiderPaneelRest
        {definitie}
        {toestand}
        {actiefItem}
        {actiefStand}
        {actiefTijd}
        {percent}
        bind:notitie
        bind:corrigeerBedrag
        bind:corrigeerReden
        {corrigeerFout}
        bind:doelInvoer
        {stand}
        {mol}
        {geluidWerkt}
        {geluidMelding}
        bind:logFilter
        {log}
        {recenteLog}
        bind:stopBevestig
        {onActie}
        {stopItem}
        {volgende}
        {bewaarNotitie}
        {wijzigPot}
        {corrigeer}
        {bewaarDoel}
        {toonPot}
        {toonStand}
        {meldUitslag}
        {wisselGeluid}
        {testGeluid}
        {speelCue}
        {stopAlles}
        {exporteerLog}
        {stopSessie}
      />
    </div>
  {/if}
</Paneel>
