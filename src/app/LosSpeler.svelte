<script lang="ts">
  import { onMount } from "svelte";
  import { t } from "../core/i18n";
  import { leesLosTest, type LosTest } from "../core/test";
  import TestSpeler from "./TestSpeler.svelte";
  import "./teksten/test";
  import "./teksten/test-en-lader";

  let los = $state<LosTest | null>(null);
  let fout = $state("");
  let naam = $state("");
  let eigenNaam = $state("");

  onMount(() => {
    const code = new URLSearchParams(window.location.search).get("los");
    if (!code) {
      fout = t("test.los.ongeldig");
      return;
    }
    los = leesLosTest(code);
    if (!los) fout = t("test.los.ongeldig");
  });

  function kies(waarde: string): void {
    const schoon = waarde.trim();
    if (schoon) naam = schoon;
  }
</script>

<section class="speler-pagina los-pagina">
  {#if fout}
    <section class="paneel">
      <p class="boven">{t("test.los.titel")}</p>
      <h1>{t("test.los.ongeldigTitel")}</h1>
      <p class="zacht">{fout}</p>
      <p class="zacht">{t("test.los.ongeldigUitleg")}</p>
    </section>
  {:else if !los}
    <section class="paneel">
      <p class="boven">{t("test.los.titel")}</p>
      <p class="zacht">{t("test.los.laden")}</p>
    </section>
  {:else if !naam}
    <section class="paneel">
      <p class="boven">{t("test.los.titel")}</p>
      <h1>{los.test.naam}</h1>
      <p class="zacht">{los.pakketNaam}</p>
      <p>{t("test.los.kiesUitleg")}</p>
      {#if los.spelers.length}
        <div class="namen">
          {#each los.spelers as speler (speler)}
            <button class="knop" type="button" onclick={() => kies(speler)}>
              {speler}
            </button>
          {/each}
        </div>
      {:else}
        <form
          class="eigen-naam"
          onsubmit={(event) => {
            event.preventDefault();
            kies(eigenNaam);
          }}
        >
          <label>
            <span>{t("test.los.eigenNaam")}</span>
            <input bind:value={eigenNaam} autocomplete="nickname" />
          </label>
          <button class="knop" type="submit">{t("test.los.doorgaan")}</button>
        </form>
      {/if}
    </section>
  {:else}
    <TestSpeler
      test={los.test}
      sessie={{ id: los.sessieId, pakket: { naam: los.pakketNaam } }}
      status="offline"
      kamer={null}
      speler={naam}
      onWissel={() => (naam = "")}
    />
  {/if}
</section>

<style>
  .los-pagina {
    max-width: 42rem;
    margin: 0 auto;
    padding: 2rem 1rem 3.5rem;
  }

  .paneel {
    background: var(--thema-paneel);
    border: 1px solid var(--thema-lijn);
    border-radius: 1rem;
    padding: clamp(1.25rem, 4vw, 1.75rem);
  }

  .boven {
    color: var(--thema-accent);
    font-family: var(--thema-font-cijfers);
    font-size: 0.75rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    margin: 0 0 0.35rem;
  }

  h1 {
    margin: 0 0 0.4rem;
  }

  .zacht {
    color: var(--thema-tekst-zwak);
  }

  .namen {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-top: 1rem;
  }

  .eigen-naam {
    display: grid;
    gap: 0.6rem;
    margin-top: 1rem;
  }

  .eigen-naam label {
    display: grid;
    gap: 0.3rem;
  }
</style>