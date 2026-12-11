<script lang="ts">
  import { untrack } from "svelte";
  import { t } from "../core/i18n";
  import {
    codeDefinitieVanWaarden,
    codeProjectie,
    maakCodeState,
    probeerCode,
    resetCode,
    volgendeCode,
    type CodeState,
  } from "../core/code";
  import CodeSpeler from "./CodeSpeler.svelte";
  import type { WidmRecord } from "../core/widm";
  import "../tools/code/teksten";

  interface Props {
    waarden?: Record<string, unknown>;
    records?: readonly WidmRecord[];
    /** Alleen de spelleider mag een code terugzetten. */
    magReset?: boolean;
  }

  let { waarden = {}, records = [], magReset = false }: Props = $props();

  const definitie = $derived(
    codeDefinitieVanWaarden(
      waarden,
      {
        toolId: "code",
        toolNaam: "Code",
        naam: "Code",
      },
      records,
    ),
  );
  let state = $state<CodeState>(untrack(() => maakCodeState(definitie)));

  // De instellingen kunnen naast de tool veranderen. Begin dan opnieuw,
  // zodat de speler meteen de nieuwe code ziet.
  $effect(() => {
    state = maakCodeState(definitie);
  });
  const projectie = $derived(codeProjectie(definitie, state));

  function antwoord(invoer: string[]): void {
    state = probeerCode(definitie, state, invoer);
  }

  function verder(): void {
    state = volgendeCode(definitie, state);
  }

  function opnieuw(): void {
    state = resetCode(definitie);
  }
</script>

<section class="tool-pane">
  <span class="meta">{t("code.meta")}</span>
  <h1>{t("code.titel")}</h1>
  <p class="tool-intro">{t("code.intro")}</p>

  {#if definitie.problemen.length > 0}
    <div class="problemen">
      <h2>{t("code.problemen")}</h2>
      <ul>
        {#each definitie.problemen as probleem}
          <li>{probleem}</li>
        {/each}
      </ul>
    </div>
  {:else if definitie.slots.length === 0}
    <div class="leeg">
      <h2>{t("code.geen.titel")}</h2>
      <p>{t("code.geen.tekst")}</p>
    </div>
  {:else}
    <CodeSpeler
      {projectie}
      onAntwoord={antwoord}
      onVerder={verder}
    />
    {#if magReset}
      <div class="acties">
        <button class="knop" type="button" onclick={opnieuw}>
          {t("code.reset")}
        </button>
      </div>
    {/if}
  {/if}
</section>

<style>
  .tool-pane {
    display: grid;
    gap: 1.75rem;
    min-inline-size: 0;
  }

  .meta {
    color: var(--thema-accent);
    font-family: var(--thema-font-cijfers);
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  h1 {
    margin: 0;
    font-size: clamp(2rem, 6vw, 2.8rem);
  }

  h2 {
    margin: 0 0 0.5rem;
    font-size: 1.25rem;
  }

  p {
    margin: 0;
    line-height: 1.6;
  }

  .tool-intro {
    max-inline-size: 46ch;
    color: var(--thema-tekst-zwak);
  }

  .problemen,
  .leeg {
    padding: 1.25rem;
    border-left: 3px solid var(--thema-waarschuwing);
    border-radius: 0.75rem;
    background: var(--thema-paneel-2);
  }

  .problemen ul {
    display: grid;
    gap: 0.4rem;
    margin: 0;
    padding-inline-start: 1.1rem;
  }

  .acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
  }
</style>
