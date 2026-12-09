<script lang="ts">
  import "./teksten/media-ui-lader";
  import type { MediaDefinitie, MediaState, MediaSfeer } from "../core/media";
  import { t, type BerichtSleutel } from "../core/i18n";

  interface Props {
    stand: MediaState;
    definitie: MediaDefinitie;
    vensterOpen: boolean;
    videoGeblokkeerd: boolean;
    toonTweedeVenster: boolean;
    onStart: () => void;
    onGeluid: () => void;
    onPauze: () => void;
    onZwart: () => void;
    onHerhaal: () => void;
    onVolgende: () => void;
    onSluit: () => void;
    onVolledig: () => void;
    onOndertitels: () => void;
    onStop: () => void;
    onSfeer: (sfeer: MediaSfeer) => void;
    onOpenVenster: () => void;
    onSluitVenster: () => void;
  }

  let {
    stand,
    definitie,
    vensterOpen,
    videoGeblokkeerd,
    toonTweedeVenster,
    onStart,
    onGeluid,
    onPauze,
    onZwart,
    onHerhaal,
    onVolgende,
    onSluit,
    onVolledig,
    onOndertitels,
    onStop,
    onSfeer,
    onOpenVenster,
    onSluitVenster,
  }: Props = $props();

  const sferen = ["donker", "neutraal", "fel", "rood", "groen"] as const;

  const sfeerNaam: Record<MediaSfeer, BerichtSleutel> = {
    donker: "media.sfeer.donker",
    neutraal: "media.sfeer.neutraal",
    fel: "media.sfeer.fel",
    rood: "media.sfeer.rood",
    groen: "media.sfeer.groen",
  };
</script>

<div class="bediening">
  {#if !stand.bezig}
    <button class="knop knop--primair" type="button" onclick={onStart}>
      {stand.wachtOpStart ? t("media.startGeluid") : t("media.start")}
    </button>
  {:else}
    <button class="knop knop--primair" type="button" onclick={onPauze}>
      {stand.gepauzeerd ? t("media.hervat") : t("media.pauze")}
    </button>
  {/if}
  {#if videoGeblokkeerd}
    <button class="knop knop--primair" type="button" onclick={onGeluid}>
      {t("media.geluidStart")}
    </button>
  {/if}
  <button class="knop knop--zwart" type="button" onclick={onZwart} aria-pressed={stand.zwart}>
    {stand.zwart ? t("media.beeldTerug") : t("media.zwart")}
  </button>
  <button class="knop" type="button" onclick={onHerhaal} disabled={!stand.bezig}>
    {t("media.herhaal")}
  </button>
  {#if definitie.momenten.length > 0}
    <button class="knop" type="button" onclick={onVolgende}>{t("media.volgende")}</button>
  {/if}
  {#if stand.actief}
    <button class="knop" type="button" onclick={onSluit}>{t("media.sluitMoment")}</button>
  {/if}
  <button class="knop" type="button" onclick={onVolledig}>{t("media.volledigScherm")}</button>
  {#if toonTweedeVenster}
    <button class="knop" type="button" onclick={onOpenVenster}>
      {vensterOpen ? t("media.vensterOpen") : t("media.openVenster")}
    </button>
    {#if vensterOpen}
      <button class="knop" type="button" onclick={onSluitVenster}>
        {t("media.sluitVenster")}
      </button>
    {/if}
  {/if}
  {#if definitie.ondertitels}
    <button class="knop" type="button" onclick={onOndertitels} aria-pressed={stand.ondertitels}>
      {t("media.ondertitels")} {stand.ondertitels ? t("media.aan") : t("media.uit")}
    </button>
  {/if}
  {#if stand.bezig}
    <button class="knop knop--gevaar" type="button" onclick={onStop}>{t("media.stop")}</button>
  {/if}
</div>

{#if !toonTweedeVenster}
  <p class="tip">{t("media.alleenSpelleider.tip")}</p>
{/if}

<div class="sfeer" role="group" aria-label={t("media.sfeerlicht")}>
  <span class="sfeer-label">{t("media.sfeer")}</span>
  {#each sferen as sfeer}
    <button
      class="knop sfeer-knop"
      class:actief={stand.sfeer === sfeer}
      type="button"
      onclick={() => onSfeer(sfeer)}
      aria-pressed={stand.sfeer === sfeer}
    >
      {t(sfeerNaam[sfeer])}
    </button>
  {/each}
</div>

<style>
  .bediening {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    margin-top: 1.5rem;
  }

  .knop--zwart {
    border-color: #000;
    background: #000;
    color: #fff;
  }

  .knop--gevaar {
    border-color: var(--thema-gevaar, #b91c1c);
    color: var(--thema-gevaar, #b91c1c);
  }

  .sfeer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    margin-top: 1.5rem;
    padding-top: 1.25rem;
    border-top: 1px solid var(--thema-lijn);
  }

  .sfeer-label {
    font-weight: 700;
  }

  .sfeer-knop {
    min-height: 2.4rem;
    text-transform: capitalize;
  }

  .sfeer-knop.actief {
    border-color: var(--thema-accent);
    background: var(--thema-accent-zacht);
    font-weight: 700;
  }

  .tip {
    margin: 1.25rem 0 0;
    color: var(--thema-tekst-zwak);
  }
</style>
