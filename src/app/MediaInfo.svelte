<script lang="ts">
  import type { MediaCue, MediaDefinitie } from "../core/media";

  interface Props {
    definitie: MediaDefinitie;
    problemen: string[];
    tekstAlternatief: string;
    cues: readonly MediaCue[];
  }

  let { definitie, problemen, tekstAlternatief, cues }: Props = $props();

  function klok(ms: number): string {
    const totaal = Math.max(0, Math.floor(ms / 1000));
    const minuten = Math.floor(totaal / 60);
    const seconden = totaal % 60;
    return `${String(minuten).padStart(2, "0")}:${String(seconden).padStart(2, "0")}`;
  }
</script>

{#if definitie.problemen.length > 0}
  <p class="tip">
    Los de meldingen hierboven op in je pakket. De show blijft werken, maar
    een ontbrekend bestand toont een plaatsaanduiding.
  </p>
{/if}

{#if problemen.length > 0}
  <section class="paneel waarschuwing" aria-labelledby="media-controle">
    <h2 id="media-controle">Controleer dit voor je start</h2>
    <ul>
      {#each problemen as regel}
        <li>{regel}</li>
      {/each}
    </ul>
  </section>
{/if}

<details class="paneel alternatief">
  <summary>Tekstalternatief en ondertitels</summary>
  <pre>{tekstAlternatief}</pre>
  {#if cues.length > 0}
    <ol class="cue-lijst">
      {#each cues as cue}
        <li><span>{klok(cue.start)}</span> {cue.tekst}</li>
      {/each}
    </ol>
  {:else}
    <p>Er zijn geen ondertitels geladen. De video speelt zonder tekst.</p>
  {/if}
</details>

<style>
  .paneel {
    padding: 1.5rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.9rem;
    background: var(--thema-paneel);
  }

  .paneel h2 {
    margin: 0 0 0.6rem;
    font-size: 1.45rem;
  }

  .waarschuwing {
    border-left: 4px solid var(--thema-waarschuwing, #d97706);
  }

  .waarschuwing ul {
    margin: 0;
    padding-left: 1.2rem;
    line-height: 1.6;
  }

  .alternatief summary {
    min-height: 2.5rem;
    cursor: pointer;
    font-size: 1.15rem;
    font-weight: 700;
  }

  .alternatief pre {
    overflow-x: auto;
    margin: 1rem 0 0;
    padding: 0.8rem;
    border-radius: 0.45rem;
    background: var(--thema-paneel-2);
    font-family: inherit;
    white-space: pre-wrap;
  }

  .cue-lijst {
    margin: 1rem 0 0;
    padding-left: 1.2rem;
    line-height: 1.6;
  }

  .cue-lijst span {
    color: var(--thema-tekst-zwak);
    font-family: var(--thema-font-cijfers);
  }

  .tip {
    margin: 0;
    color: var(--thema-tekst-zwak);
  }

  @media (max-width: 720px) {
    .paneel {
      padding: 1.25rem;
    }
  }
</style>
