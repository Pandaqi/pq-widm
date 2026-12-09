<script lang="ts">
  import { t } from "../core/i18n";
  import { kleurLabel, type ExecutieProjectie } from "../core/executie";
  import "./teksten/executie";
  import "./teksten/executie-en-lader";

  interface Props {
    projectie: ExecutieProjectie;
    compact?: boolean;
  }

  let { projectie, compact = false }: Props = $props();

  const label = $derived(kleurLabel(projectie.kleur));
  const overgebleven = $derived(
    projectie.kandidaten.filter((naam) => !projectie.afvallers.includes(naam)),
  );
</script>

<div
  class="executie-beeld"
  class:compact
  class:zwart={projectie.zwart}
  class:rood={projectie.stap === "afvaller" && !projectie.zwart}
  role={compact ? "status" : undefined}
  aria-live={compact ? "polite" : "off"}
>
  {#if projectie.zwart}
    <p class="klein-label">{t("executie.status.zwart")}</p>
  {:else if projectie.stap === "intro"}
    <div class="vlak">
      <p class="boven">{t("executie.scherm.titel")}</p>
      <h1>{projectie.naam}</h1>
      <p class="tekst">{t("executie.scherm.intro")}</p>
    </div>
  {:else if projectie.stap === "opstelling"}
    <div class="vlak">
      <p class="boven">{t("executie.scherm.opstelling")}</p>
      <ul class="namen">
        {#each projectie.kandidaten as naam (naam)}
          <li>{naam}</li>
        {/each}
      </ul>
    </div>
  {:else if projectie.stap === "kandidaat"}
    <div class="vlak">
      <p class="boven">
        {t("executie.scherm.kandidaat", {
          nummer: projectie.nummer,
          totaal: projectie.totaal,
        })}
      </p>
      <p class="naam">{projectie.kandidaat}</p>
      {#if projectie.kleur === "open"}
        <p class="tekst">{t("executie.scherm.stilte")}</p>
      {:else}
        <p class="uitslag" class:goed={projectie.kleur === "groen"} class:fout={projectie.kleur === "rood"}>
          <span class="icoon" aria-hidden="true">{label.icoon}</span>
          <span>{label.tekst}</span>
        </p>
      {/if}
    </div>
  {:else if projectie.stap === "afvaller"}
    <div class="vlak">
      <p class="boven">{t("executie.scherm.afvaller")}</p>
      {#if projectie.afvallers.length > 0}
        <p class="naam">{projectie.afvallers.join(" · ")}</p>
      {:else}
        <p class="naam">{t("executie.status.geenAfvaller")}</p>
      {/if}
      <p class="uitslag fout">
        <span class="icoon" aria-hidden="true">✕</span>
        <span>{t("executie.speler.eruit")}</span>
      </p>
    </div>
  {:else if projectie.stap === "jury"}
    <div class="vlak">
      <p class="boven">{t("executie.scherm.jury")}</p>
      <p class="tekst">{t("executie.jury.uitleg")}</p>
    </div>
  {:else if projectie.stap === "mol"}
    <div class="vlak">
      <p class="boven">{t("executie.scherm.mol.titel")}</p>
      <p class="naam">{projectie.mol}</p>
      <p class="tekst">{t("executie.scherm.mol.tekst")}</p>
    </div>
  {:else if projectie.stap === "terugblik"}
    <div class="vlak">
      <p class="boven">{t("executie.scherm.terugblik")}</p>
      {#if projectie.afvallers.length > 0}
        <ul class="namen">
          {#each projectie.afvallers as naam (naam)}
            <li>{naam}</li>
          {/each}
        </ul>
      {:else}
        <p class="tekst">{t("executie.scherm.terugblik.leeg")}</p>
      {/if}
      {#if projectie.mol}
        <p class="mol">{t("executie.terugblik.mol", { naam: projectie.mol })}</p>
      {/if}
      {#if overgebleven.length > 0}
        <p class="tekst">
          {t("executie.terugblik.overgebleven")}: {overgebleven.join(" · ")}
        </p>
      {/if}
    </div>
  {:else if projectie.stap === "gestopt"}
    <div class="vlak">
      <p class="tekst">{t("executie.terugblik.gestopt")}</p>
    </div>
  {:else}
    <div class="vlak">
      <p class="tekst">{t("executie.scherm.wacht")}</p>
    </div>
  {/if}

  {#if projectie.pauze}
    <p class="pauze" role="status">{t("executie.scherm.pauze")}</p>
  {/if}
</div>

<style>
  .executie-beeld {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    inline-size: 100%;
    min-block-size: 100%;
    padding: clamp(1.5rem, 5vw, 5rem);
    background: var(--thema-scherm-achtergrond);
    color: var(--thema-scherm-tekst);
    text-align: center;
    overflow: hidden;
  }

  .executie-beeld.zwart {
    background: #000000;
    color: #ffffff;
    padding: 0;
  }

  .executie-beeld.rood {
    background: var(--thema-gevaar);
    color: #ffffff;
  }

  .executie-beeld.compact {
    min-block-size: 0;
    padding: clamp(1rem, 2.4vw, 1.75rem);
    border: 1px solid var(--thema-lijn);
    border-radius: 0.75rem;
  }

  .vlak {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: clamp(0.9rem, 2vw, 1.8rem);
    inline-size: min(100%, 56rem);
    min-inline-size: 0;
  }

  .boven {
    margin: 0;
    font-family: var(--thema-font-cijfers);
    font-size: clamp(0.9rem, 1.5vw, 1.5rem);
    letter-spacing: 0.14em;
    text-transform: uppercase;
    opacity: 0.8;
  }

  h1,
  .naam {
    margin: 0;
    font-family: var(--thema-font-kop);
    font-size: clamp(2.6rem, 8vw, 7rem);
    line-height: 1.02;
    letter-spacing: -0.01em;
    overflow-wrap: anywhere;
  }

  .tekst {
    margin: 0;
    font-size: clamp(1rem, 2vw, 1.7rem);
    line-height: 1.5;
    opacity: 0.9;
    overflow-wrap: anywhere;
  }

  .uitslag {
    display: flex;
    align-items: center;
    gap: clamp(0.6rem, 1.6vw, 1.2rem);
    margin: 0;
    padding: clamp(0.5rem, 1.6vw, 1rem) clamp(1rem, 3vw, 2rem);
    border-radius: 999px;
    background: color-mix(in srgb, currentColor 14%, transparent);
    font-size: clamp(1.1rem, 3vw, 2.4rem);
    font-weight: 750;
  }

  .uitslag.goed {
    box-shadow: inset 0 0 0 3px var(--thema-succes);
  }

  .uitslag.fout {
    box-shadow: inset 0 0 0 3px var(--thema-gevaar);
  }

  .executie-beeld.rood .uitslag.fout {
    box-shadow: inset 0 0 0 3px #ffffff;
  }

  .icoon {
    font-size: 1.2em;
  }

  .namen {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: clamp(0.5rem, 1.4vw, 1rem);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .namen li {
    padding: clamp(0.4rem, 1.2vw, 0.8rem) clamp(0.8rem, 2vw, 1.4rem);
    border-radius: 0.6rem;
    background: color-mix(in srgb, currentColor 12%, transparent);
    font-size: clamp(1rem, 2.2vw, 2rem);
    font-weight: 650;
    overflow-wrap: anywhere;
  }

  .mol {
    margin: 0;
    padding: clamp(0.6rem, 2vw, 1.2rem) clamp(1rem, 3vw, 2rem);
    border-radius: 0.75rem;
    background: color-mix(in srgb, var(--thema-accent) 22%, transparent);
    font-size: clamp(1.1rem, 2.6vw, 2.2rem);
    font-weight: 750;
  }

  .pauze {
    position: absolute;
    inset-block-end: 1.25rem;
    margin: 0;
    padding: 0.4rem 1rem;
    border-radius: 999px;
    background: color-mix(in srgb, var(--thema-scrim, #000000) 55%, transparent);
    font-size: 0.9rem;
  }

  .klein-label {
    margin: auto;
    padding: 1rem;
    font-family: var(--thema-font-cijfers);
    font-size: 0.9rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: color-mix(in srgb, currentColor 60%, transparent);
  }

  .compact h1,
  .compact .naam {
    font-size: clamp(1.5rem, 3vw, 2.2rem);
  }

  .compact .tekst {
    font-size: clamp(0.85rem, 1.5vw, 1rem);
  }

  .compact .boven {
    font-size: 0.72rem;
  }

  .compact .namen li {
    font-size: clamp(0.85rem, 1.5vw, 1.05rem);
  }

  .compact .uitslag {
    font-size: clamp(0.95rem, 1.6vw, 1.15rem);
  }

  @media (prefers-reduced-motion: reduce) {
    .executie-beeld,
    .uitslag {
      transition: none;
      animation: none;
    }
  }
</style>
