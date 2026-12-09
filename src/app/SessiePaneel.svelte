<script lang="ts">
  import type { WidmSessieBestand } from "../core/formaten/sessie";
  import { t } from "../core/i18n";
  import type { SessieActie } from "./sessie-acties";
  import "./teksten/sessie";
  import "./teksten/sessie-en-lader";

  interface Props {
    sessie: WidmSessieBestand;
    codeOntbreekt?: boolean;
    compact?: boolean;
    onActie: (actie: SessieActie) => void;
  }

  let {
    sessie,
    codeOntbreekt = false,
    compact = false,
    onActie,
  }: Props = $props();

  const STATUS_LABEL = {
    nieuw: "sessie.status.nieuw",
    lobby: "sessie.status.lobby",
    actief: "sessie.status.actief",
    gepauzeerd: "sessie.status.gepauzeerd",
    afgerond: "sessie.status.afgerond",
    gearchiveerd: "sessie.status.gearchiveerd",
  } as const;

  let statusLabel = $derived(t(STATUS_LABEL[sessie.status]));
  let bijgewerkt = $derived.by(() => {
    const datum = new Date(sessie.bijgewerkt);
    if (Number.isNaN(datum.getTime())) return sessie.bijgewerkt;
    return new Intl.DateTimeFormat("nl-NL", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(datum);
  });
  let afgerond = $derived(
    sessie.status === "afgerond" || sessie.status === "gearchiveerd",
  );
</script>

<section
  class="sessie-paneel"
  class:is-compact={compact}
  aria-labelledby={`sessie-${sessie.id}-kop`}
>
  <div class="sessie-kop">
    <span class="meta">{t("sessie.paneel.meta")} · {statusLabel}</span>
    <h3 id={`sessie-${sessie.id}-kop`}>{sessie.naam}</h3>
    <p class="sessie-pakket">{sessie.pakket.naam}</p>
  </div>

  <p class="sessie-meta">
    {t("sessie.paneel.spelers", { aantal: sessie.spelers.length })} ·
    {t("sessie.paneel.resultaten", { aantal: sessie.resultaten.length })} ·
    {t("sessie.paneel.bijgewerkt", { tijd: bijgewerkt })}
  </p>

  {#if codeOntbreekt}
    <p class="sessie-waarschuwing" role="status">{t("sessie.paneel.codeOntbreekt")}</p>
  {/if}

  <div class="acties">
    {#if sessie.status === "gepauzeerd" || sessie.status === "lobby"}
      <button class="knop knop--primair" type="button" onclick={() => onActie("hervat")}>
        {t("sessie.paneel.hervat")}
      </button>
    {:else if sessie.status === "actief"}
      <button class="knop knop--primair" type="button" onclick={() => onActie("hervat")}>
        {t("sessie.paneel.open")}
      </button>
      <button class="knop" type="button" onclick={() => onActie("pauzeer")}>
        {t("sessie.paneel.pauzeer")}
      </button>
    {:else if sessie.status === "afgerond"}
      <button class="knop" type="button" onclick={() => onActie("heropen")}>
        {t("sessie.paneel.heropen")}
      </button>
    {:else if sessie.status === "nieuw"}
      <button class="knop knop--primair" type="button" onclick={() => onActie("hervat")}>
        {t("sessie.paneel.hervat")}
      </button>
    {/if}

    {#if sessie.status === "actief"}
      <button class="knop" type="button" onclick={() => onActie("afronden")}>
        {t("sessie.paneel.afronden")}
      </button>
    {/if}

    {#if !afgerond}
      <button class="knop" type="button" onclick={() => onActie("scherm")}>
        {t("sessie.paneel.scherm")}
      </button>
      <button class="knop" type="button" onclick={() => onActie("speler")}>
        {t("sessie.paneel.speler")}
      </button>
    {/if}
  </div>

  {#if !compact}
    <div class="acties sessie-acties">
      <button class="knop" type="button" onclick={() => onActie("dupliceer")}>
        {t("sessie.paneel.dupliceer")}
      </button>
      <button class="knop" type="button" onclick={() => onActie("opnieuw")}>
        {t("sessie.paneel.opnieuw")}
      </button>
      <button class="knop" type="button" onclick={() => onActie("exporteer")}>
        {t("sessie.paneel.exporteer")}
      </button>
      {#if sessie.status !== "gearchiveerd"}
        <button class="knop" type="button" onclick={() => onActie("archiveer")}>
          {t("sessie.paneel.archiveer")}
        </button>
      {/if}
      <button class="knop knop--gevaar" type="button" onclick={() => onActie("verwijder")}>
        {t("sessie.paneel.verwijder")}
      </button>
    </div>
  {/if}
</section>

<style>
  .sessie-paneel {
    display: grid;
    gap: 0.8rem;
    min-width: 0;
    padding: 1.25rem;
    border: 1px solid var(--thema-accent);
    border-radius: 0.85rem;
    background: var(--thema-paneel);
  }

  .sessie-kop h3 {
    margin: 0.3rem 0 0;
    overflow-wrap: anywhere;
    font-size: 1.35rem;
  }

  .sessie-pakket {
    margin: 0.2rem 0 0;
    color: var(--thema-tekst-zwak);
    overflow-wrap: anywhere;
  }

  .sessie-meta {
    margin: 0;
    color: var(--thema-tekst-zwak);
    font-size: 0.88rem;
    line-height: 1.5;
  }

  .sessie-waarschuwing {
    margin: 0;
    padding: 0.7rem 0.85rem;
    border-left: 3px solid var(--thema-waarschuwing);
    background: var(--thema-paneel-2);
    line-height: 1.5;
  }

  .sessie-acties {
    margin-top: 0;
  }

  .knop--gevaar {
    border-color: var(--thema-gevaar);
    color: var(--thema-gevaar);
  }

  .is-compact {
    gap: 0.65rem;
  }
</style>
