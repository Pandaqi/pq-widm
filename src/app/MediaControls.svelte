<script lang="ts">
  import type { MediaDefinitie, MediaState, MediaSfeer } from "../core/media";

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
</script>

<div class="bediening">
  {#if !stand.bezig}
    <button class="knop knop--primair" type="button" onclick={onStart}>
      {stand.wachtOpStart ? "Start met geluid" : "Start"}
    </button>
  {:else}
    <button class="knop knop--primair" type="button" onclick={onPauze}>
      {stand.gepauzeerd ? "Hervat" : "Pauze"}
    </button>
  {/if}
  {#if videoGeblokkeerd}
    <button class="knop knop--primair" type="button" onclick={onGeluid}>
      Start geluid
    </button>
  {/if}
  <button class="knop knop--zwart" type="button" onclick={onZwart} aria-pressed={stand.zwart}>
    {stand.zwart ? "Beeld terug" : "Zwart"}
  </button>
  <button class="knop" type="button" onclick={onHerhaal} disabled={!stand.bezig}>
    Herhaal
  </button>
  {#if definitie.momenten.length > 0}
    <button class="knop" type="button" onclick={onVolgende}>Volgende</button>
  {/if}
  {#if stand.actief}
    <button class="knop" type="button" onclick={onSluit}>Sluit moment</button>
  {/if}
  <button class="knop" type="button" onclick={onVolledig}>Volledig scherm</button>
  {#if toonTweedeVenster}
    <button class="knop" type="button" onclick={onOpenVenster}>
      {vensterOpen ? "Tweede venster open" : "Open tweede venster"}
    </button>
    {#if vensterOpen}
      <button class="knop" type="button" onclick={onSluitVenster}>
        Sluit tweede venster
      </button>
    {/if}
  {/if}
  {#if definitie.ondertitels}
    <button class="knop" type="button" onclick={onOndertitels} aria-pressed={stand.ondertitels}>
      Ondertitels {stand.ondertitels ? "aan" : "uit"}
    </button>
  {/if}
  {#if stand.bezig}
    <button class="knop knop--gevaar" type="button" onclick={onStop}>Stop</button>
  {/if}
</div>

{#if !toonTweedeVenster}
  <p class="tip">
    Deze presentatie staat alleen op het scherm van de spelleider. Zet
    <code>Doel => Scherm</code> of <code>Doel => Beide</code> in je pakket voor
    een tweede venster.
  </p>
{/if}

<div class="sfeer" role="group" aria-label="Sfeerlicht">
  <span class="sfeer-label">Sfeer</span>
  {#each sferen as sfeer}
    <button
      class="knop sfeer-knop"
      class:actief={stand.sfeer === sfeer}
      type="button"
      onclick={() => onSfeer(sfeer)}
      aria-pressed={stand.sfeer === sfeer}
    >
      {sfeer}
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
