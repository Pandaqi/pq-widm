<script lang="ts">
  import { t } from "../core/i18n";
  import { duurTekst, klokTekst, type TimerProjectie } from "../core/timer";
  import "./teksten/timer";
  import "./teksten/timer-en-lader";

  interface Props {
    projectie: TimerProjectie;
    compact?: boolean;
  }

  let { projectie, compact = false }: Props = $props();

  let nu = $state(Date.now());

  $effect(() => {
    const id = window.setInterval(() => {
      nu = Date.now();
    }, 250);
    return () => window.clearInterval(id);
  });

  const getoond = $derived.by(() => {
    if (projectie.restMs === null) return null;
    if (!projectie.loopt) return projectie.restMs;
    return Math.max(0, projectie.restMs - (nu - projectie.klokOp));
  });
  const balk = $derived.by(() => {
    if (getoond === null || !projectie.loopt) return projectie.balk;
    if (projectie.totaalMs <= 0) return 0;
    return Math.min(1, Math.max(0, getoond / projectie.totaalMs));
  });
</script>

<div
  class="timer-beeld"
  class:compact
  class:waarschuwing={projectie.waarschuwing}
  class:tijd={projectie.tijd}
  role={compact ? "status" : undefined}
  aria-live={compact ? "polite" : "off"}
>
  <p class="naam">{projectie.naam}</p>

  {#if projectie.modus === "knop"}
    <div class="midden">
      {#if projectie.winnaar}
        <p class="groot">{t("timerbeeld.winnaar", { naam: projectie.winnaar })}</p>
      {:else}
        <p class="groot">{t("timerbeeld.druk")}</p>
      {/if}
    </div>
  {:else if projectie.modus === "bom" && projectie.restMs === null}
    <div class="midden">
      <p class="groot vraag">?</p>
      <p class="tekst">{t("timerbeeld.verborgen")}</p>
    </div>
  {:else if projectie.status === "afgelopen" && projectie.tijd}
    <div class="midden">
      <p class="groot">{t("timerbeeld.tijd")}</p>
    </div>
  {:else if getoond === null}
    <div class="midden">
      <p class="groot vraag">•</p>
      <p class="tekst">{t("timerbeeld.verborgen")}</p>
    </div>
  {:else}
    <div class="midden">
      <p class="klok">{klokTekst(getoond)}</p>
      <p class="tekst">
        {projectie.modus === "opbouwen"
          ? t("timerbeeld.opbouwen")
          : duurTekst(projectie.totaalMs)}
      </p>
    </div>
  {/if}

  <div class="voet">
    {#if projectie.faseTotaal > 1}
      <p class="fase">
        {t("timerbeeld.fase", {
          nummer: projectie.fase,
          totaal: projectie.faseTotaal,
        })}
        {#if projectie.faseNaam}· {projectie.faseNaam}{/if}
      </p>
    {/if}
    {#if projectie.speler}
      <p class="beurt">{t("timerbeeld.aanDeBeurt")}: {projectie.speler}</p>
      <p class="meta">
        {projectie.spelersOver > 0
          ? t("timerbeeld.nogSpelers", { aantal: projectie.spelersOver })
          : t("timerbeeld.rondeKlaar")}
      </p>
    {/if}
    {#if projectie.bod !== null}
      <p class="meta">{t("timerbeeld.bod", { aantal: projectie.bod })}</p>
    {/if}
    {#if projectie.status === "gepauzeerd"}
      <p class="meta">{t("timerbeeld.pauze")}</p>
    {/if}
  </div>

  {#if projectie.waarschuwing && getoond !== null}
    <p class="flits" role="status">
      {t("timerbeeld.waarschuwing", { waarde: klokTekst(getoond) })}
    </p>
  {/if}

  <div class="balk" aria-hidden="true">
    <span style:inline-size={`${Math.round(balk * 100)}%`}></span>
  </div>
</div>

<style>
  .timer-beeld {
    position: relative;
    display: grid;
    grid-template-rows: auto 1fr auto auto;
    gap: clamp(0.8rem, 2vw, 1.6rem);
    inline-size: 100%;
    min-block-size: 100%;
    padding: clamp(1.25rem, 4vw, 4rem);
    background: var(--thema-scherm-achtergrond);
    color: var(--thema-scherm-tekst);
    text-align: center;
    overflow: hidden;
  }

  .timer-beeld.compact {
    min-block-size: 0;
    padding: clamp(1rem, 2.4vw, 1.75rem);
    border: 1px solid var(--thema-lijn);
    border-radius: 0.75rem;
  }

  .timer-beeld.waarschuwing {
    background: color-mix(
      in srgb,
      var(--thema-waarschuwing) 24%,
      var(--thema-scherm-achtergrond)
    );
  }

  .timer-beeld.tijd {
    background: color-mix(
      in srgb,
      var(--thema-gevaar) 28%,
      var(--thema-scherm-achtergrond)
    );
  }

  .naam {
    margin: 0;
    font-family: var(--thema-font-cijfers);
    font-size: clamp(0.9rem, 1.6vw, 1.5rem);
    letter-spacing: 0.14em;
    text-transform: uppercase;
    opacity: 0.8;
    overflow-wrap: anywhere;
  }

  .midden {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: clamp(0.5rem, 1.5vw, 1.2rem);
    min-inline-size: 0;
  }

  .klok {
    margin: 0;
    font-family: var(--thema-font-cijfers);
    font-size: clamp(4rem, 22vw, 20rem);
    font-weight: 750;
    font-variant-numeric: tabular-nums;
    line-height: 0.95;
    letter-spacing: -0.02em;
  }

  .groot {
    margin: 0;
    font-family: var(--thema-font-kop);
    font-size: clamp(2.4rem, 8vw, 7rem);
    line-height: 1.05;
    overflow-wrap: anywhere;
  }

  .vraag {
    opacity: 0.7;
  }

  .tekst {
    margin: 0;
    font-size: clamp(1rem, 2vw, 1.6rem);
    opacity: 0.9;
  }

  .voet {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.5rem 1.4rem;
    font-size: clamp(0.9rem, 1.5vw, 1.2rem);
  }

  .voet p {
    margin: 0;
  }

  .fase,
  .beurt {
    font-weight: 700;
  }

  .meta {
    opacity: 0.8;
  }

  .flits {
    margin: 0;
    padding: 0.5rem 1rem;
    border-radius: 999px;
    background: color-mix(in srgb, currentColor 16%, transparent);
    font-weight: 750;
  }

  .balk {
    block-size: 0.5rem;
    border-radius: 999px;
    background: color-mix(in srgb, currentColor 18%, transparent);
    overflow: hidden;
  }

  .balk span {
    display: block;
    block-size: 100%;
    border-radius: inherit;
    background: currentColor;
    transition: inline-size 180ms linear;
  }

  .compact .klok {
    font-size: clamp(3.4rem, 11vw, 7rem);
    font-weight: 800;
  }

  .compact .groot {
    font-size: clamp(1.4rem, 3vw, 2.2rem);
  }

  .compact .naam {
    font-size: 0.72rem;
  }

  .compact .tekst,
  .compact .voet {
    font-size: 0.82rem;
  }

  @media (prefers-reduced-motion: reduce) {
    .balk span {
      transition: none;
    }
  }
</style>
