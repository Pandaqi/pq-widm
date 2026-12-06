<script lang="ts">
  import type { PakketRecord } from "./types";

  interface Props {
    record: PakketRecord;
  }

  let { record }: Props = $props();

  let toolIds = $derived(record.geladen?.toolIds ?? []);
  let dataTools = $derived(Object.keys(record.mini.tools));
</script>

<section class="pakket-detail" aria-labelledby="pakket-kop">
  {#if record.geladen}
    <span class="meta">Code geladen · {record.geladen.codeHash}</span>
    <h1 id="pakket-kop">{record.naam}</h1>
    <p class="bestand">{record.bestand}</p>

    <p>
      Dit pakket is geladen en heeft de vertrouwensvraag doorlopen. De code heeft
      {toolIds.length}
      {toolIds.length === 1 ? "eigen tool" : "eigen tools"} geregistreerd.
    </p>

    {#if toolIds.length > 0}
      <h2>Eigen tools</h2>
      <ul>
        {#each toolIds as id (id)}
          {@const tool = record.geladen.metaFor(id)}
          <li>
            <a href={`#/tool/${id}`}>{tool.naam}</a>
            <span> — {tool.blurb}</span>
          </li>
        {/each}
      </ul>
    {:else}
      <p>Dit pakket heeft nog geen eigen tools.</p>
    {/if}
  {:else}
    <span class="meta">Datapakket · geen code</span>
    <h1 id="pakket-kop">{record.naam}</h1>
    <p class="bestand">{record.bestand}</p>
    <p>
      Dit pakket bevat alleen tekst en waarden. Er is geen code uitgevoerd en er
      zijn geen eigen tools gestart.
    </p>
    {#if dataTools.length > 0}
      <h2>Gevonden tools in de tekst</h2>
      <ul>
        {#each dataTools as id (id)}
          <li>{id}</li>
        {/each}
      </ul>
    {/if}
  {/if}
</section>

<style>
  .meta {
    color: var(--kleur-accent);
    font-family: var(--font-mono);
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .bestand {
    color: var(--kleur-muted);
  }
</style>
