<script lang="ts">
  import { t } from "../core/i18n";
  import type { CodeProjectie } from "../core/code";
  import "../tools/code/teksten";

  interface Props {
    projectie: CodeProjectie;
  }

  let { projectie }: Props = $props();

  const slot = $derived(projectie.slot);
  const klaar = $derived(projectie.status === "klaar" || projectie.fase === "klaar");
</script>

<div class="code-beeld">
  <div class="kop">
    <p class="naam">{projectie.naam}</p>
    {#if slot}
      <p class="voortgang">{t("code.slotVan", {
        nummer: projectie.nummer,
        totaal: projectie.totaal,
      })}</p>
    {/if}
  </div>

  <div class="midden">
    {#if klaar}
      <p class="groot">{t("code.klaar")}</p>
    {:else if slot}
      <p class="koptekst">{slot.kop}</p>
      {#if slot.tekst}
        <p class="tekst">{slot.tekst}</p>
      {/if}

      {#if projectie.fase === "vrijgave"}
        <p class="vrijgave">{slot.vrijgave}</p>
      {:else if projectie.fase === "einde"}
        <p class="vrijgave">{slot.einde}</p>
      {:else}
        <p class="wacht">{t("code.schermWacht")}</p>
      {/if}
    {:else}
      <p class="groot">{t("code.geen.titel")}</p>
      <p class="tekst">{t("code.geen.tekst")}</p>
    {/if}
  </div>

  <div class="voet">
    {#if slot}
      {#if slot.pogingen > 0}
        <p>{t("code.pogingVan", {
          gebruikt: slot.pogingenGebruikt,
          max: slot.pogingen,
        })}</p>
      {:else}
        <p>{t("code.poging", { gebruikt: slot.pogingenGebruikt })}</p>
      {/if}
    {/if}
    {#if projectie.opgelost.length > 0}
      <p>{t("code.open")}: {projectie.opgelost.join(" · ")}</p>
    {/if}
  </div>
</div>

<style>
  .code-beeld {
    display: grid;
    grid-template-rows: auto 1fr auto;
    gap: clamp(1rem, 3vw, 2rem);
    inline-size: 100%;
    min-block-size: 100%;
    padding: clamp(1.5rem, 4vw, 4rem);
    background: var(--thema-scherm-achtergrond);
    color: var(--thema-scherm-tekst);
    text-align: center;
    overflow: hidden;
  }

  .kop,
  .voet {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.4rem 1.5rem;
  }

  .kop p,
  .voet p,
  .midden p {
    margin: 0;
  }

  .naam {
    font-family: var(--thema-font-cijfers);
    font-size: clamp(0.9rem, 1.6vw, 1.4rem);
    letter-spacing: 0.14em;
    text-transform: uppercase;
    opacity: 0.8;
  }

  .voortgang,
  .voet {
    font-size: clamp(0.9rem, 1.5vw, 1.2rem);
    opacity: 0.85;
  }

  .midden {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: clamp(0.8rem, 2vw, 1.6rem);
    min-inline-size: 0;
  }

  .koptekst {
    font-family: var(--thema-font-kop);
    font-size: clamp(2.6rem, 9vw, 7rem);
    line-height: 1.05;
    overflow-wrap: anywhere;
  }

  .tekst {
    max-inline-size: 40ch;
    font-size: clamp(1.05rem, 2vw, 1.7rem);
    line-height: 1.5;
    opacity: 0.9;
  }

  .groot {
    font-family: var(--thema-font-kop);
    font-size: clamp(2.4rem, 8vw, 6rem);
    line-height: 1.05;
    overflow-wrap: anywhere;
  }

  .vrijgave {
    font-family: var(--thema-font-kop);
    font-size: clamp(2rem, 6vw, 4.5rem);
    line-height: 1.1;
    color: var(--thema-succes);
    overflow-wrap: anywhere;
  }

  .wacht {
    font-size: clamp(1rem, 2vw, 1.6rem);
    opacity: 0.8;
  }
</style>
