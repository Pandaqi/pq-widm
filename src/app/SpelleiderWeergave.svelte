<script lang="ts">
  import { t } from "../core/i18n";
  import {
    formatteerBedrag,
    type SpelleiderProjectie,
  } from "../core/spelleider";
  import "./teksten/spelleider";
  import "./teksten/spelleider-en-lader";

  interface Props {
    projectie: SpelleiderProjectie;
  }

  let { projectie }: Props = $props();

  const percentage = $derived(
    projectie.pot && projectie.pot.doel > 0
      ? Math.min(
          100,
          Math.max(0, Math.round((projectie.pot.bedrag / projectie.pot.doel) * 100)),
        )
      : 0,
  );
</script>

<div
  class="spel-scherm"
  class:pauze={projectie.soort === "pauze"}
  aria-live="off"
>
  {#if projectie.soort === "pauze"}
    <p class="boven">{t("spelleider.scherm.pauze")}</p>
    <p class="groot">{t("spelleider.scherm.pauze.tekst")}</p>
  {:else if projectie.soort === "pot" && projectie.pot}
    <p class="boven">{t("spelleider.scherm.pot")}</p>
    <p class="bedrag">{formatteerBedrag(projectie.pot.bedrag)}</p>
    <p class="van">
      {t("spelleider.scherm.van", {
        doel: formatteerBedrag(projectie.pot.doel),
      })}
    </p>
    <div
      class="balk"
      role="progressbar"
      aria-valuemin="0"
      aria-valuemax={projectie.pot.doel}
      aria-valuenow={projectie.pot.bedrag}
      aria-valuetext={`${formatteerBedrag(projectie.pot.bedrag)} ${t("spelleider.scherm.van", {
        doel: formatteerBedrag(projectie.pot.doel),
      })}`}
    >
      <span style:width={`${percentage}%`}></span>
    </div>
  {:else if projectie.soort === "stand" && projectie.stand}
    <p class="boven">{t("spelleider.scherm.stand")}</p>
    <h1 class="stand-naam">{projectie.stand.naam}</h1>
    {#if projectie.stand.regels.length === 0}
      <p class="groot">{t("spelleider.scherm.leeg")}</p>
    {:else}
      <ol class="ranglijst">
        {#each projectie.stand.regels as regel (regel.speler)}
          <li class:winnaar={regel.rang === 1}>
            <span class="rang">{regel.rang}</span>
            <span class="naam">{regel.speler}</span>
            <span class="score">{regel.score}</span>
          </li>
        {/each}
      </ol>
    {/if}
    {#if projectie.stand.afvallers.length > 0}
      <p class="afvallers">
        {t("spelleider.scherm.afvallers")}:
        <strong>{projectie.stand.afvallers.join(", ")}</strong>
      </p>
    {/if}
  {/if}
</div>

<style>
  .spel-scherm {
    display: grid;
    align-content: center;
    justify-items: center;
    gap: 0.9rem;
    inline-size: 100%;
    min-block-size: 100vh;
    padding: clamp(1.25rem, 5vw, 4rem);
    background: var(--thema-scherm-achtergrond);
    color: var(--thema-scherm-tekst);
    text-align: center;
    overflow-wrap: anywhere;
  }

  .boven {
    margin: 0;
    color: color-mix(in srgb, var(--thema-scherm-tekst) 72%, transparent);
    font-family: var(--thema-font-cijfers);
    font-size: clamp(1rem, 2.4vw, 1.6rem);
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }

  .groot {
    margin: 0;
    font-family: var(--thema-font-kop);
    font-size: clamp(1.8rem, 6vw, 4.2rem);
    font-weight: 800;
    line-height: 1.05;
  }

  .bedrag {
    margin: 0;
    font-family: var(--thema-font-cijfers);
    font-size: clamp(3rem, 14vw, 11rem);
    font-weight: 800;
    line-height: 0.95;
  }

  .van {
    margin: 0;
    color: color-mix(in srgb, var(--thema-scherm-tekst) 76%, transparent);
    font-family: var(--thema-font-cijfers);
    font-size: clamp(1.1rem, 3vw, 2rem);
  }

  .balk {
    inline-size: min(52rem, 88vw);
    block-size: clamp(1rem, 2.4vw, 1.8rem);
    overflow: hidden;
    border: 1px solid color-mix(in srgb, var(--thema-scherm-tekst) 40%, transparent);
    border-radius: 999px;
    background: color-mix(in srgb, var(--thema-scherm-tekst) 12%, transparent);
  }

  .balk span {
    display: block;
    block-size: 100%;
    background: var(--thema-accent);
    transition: width 320ms ease;
  }

  .stand-naam {
    margin: 0;
    font-size: clamp(1.6rem, 5vw, 3.4rem);
  }

  .ranglijst {
    display: grid;
    gap: 0.45rem;
    inline-size: min(46rem, 92vw);
    margin: 0.4rem 0 0;
    padding: 0;
    list-style: none;
  }

  .ranglijst li {
    display: grid;
    grid-template-columns: 2.6rem minmax(0, 1fr) auto;
    align-items: center;
    gap: 1rem;
    padding: 0.5rem 1rem;
    border-radius: 0.6rem;
    background: color-mix(in srgb, var(--thema-scherm-tekst) 10%, transparent);
    font-size: clamp(1.1rem, 3vw, 2rem);
    text-align: left;
  }

  .ranglijst li.winnaar {
    background: color-mix(in srgb, var(--thema-accent) 34%, transparent);
    font-weight: 700;
  }

  .rang,
  .score {
    font-family: var(--thema-font-cijfers);
  }

  .naam {
    overflow-wrap: anywhere;
  }

  .afvallers {
    margin: 0.6rem 0 0;
    font-size: clamp(1rem, 2.6vw, 1.6rem);
  }

  .pauze .groot {
    max-inline-size: 38rem;
  }

  @media (max-width: 420px) {
    .ranglijst li {
      grid-template-columns: 1.6rem minmax(0, 1fr) auto;
      gap: 0.5rem;
      padding: 0.45rem 0.6rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .balk span {
      transition: none;
    }
  }
</style>
