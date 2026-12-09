<script lang="ts">
  import { onMount } from "svelte";
  import { t } from "../core/i18n";
  import type { SchermProjectie, ShowSnapshot } from "../core/schermen";
  import type { TestUitslagProjectie } from "../core/test";
  import type { TimerProjectie } from "../core/timer";
  import { speelCue } from "./geluid";
  import TimerWeergave from "./TimerWeergave.svelte";
  import "./teksten/schermen";
  import "./teksten/schermen-en-lader";

  interface Props {
    show: ShowSnapshot;
    uitslag?: TestUitslagProjectie;
    timer?: TimerProjectie;
    compact?: boolean;
  }

  let { show, uitslag, timer, compact = false }: Props = $props();

  let nu = $state(Date.now());
  let beeldFout = $state(false);
  let getoondeScène: string | null = null;
  let vorigeRevisie = -1;

  const scène = $derived(show.scene);
  const wacht = $derived(show.wachtTot !== null && nu < show.wachtTot);
  const overgang = $derived(show.zwart ? "hard" : (scène?.overgang ?? "zacht"));

  onMount(() => {
    const timer = setInterval(() => {
      nu = Date.now();
    }, 250);
    return () => clearInterval(timer);
  });

  $effect(() => {
    const id = scène?.id ?? null;
    if (id !== getoondeScène) {
      getoondeScène = id;
      beeldFout = false;
    }
  });

  $effect(() => {
    // Het geluid hoort bij de projectie. Het kleine voorbeeld op de
    // spelleiderspagina zou dezelfde cue anders een tweede keer spelen.
    if (compact) return;
    // Een cue hoort bij een nieuwe scène, nooit bij het openen van de pagina.
    const revisie = show.revisie;
    if (revisie === vorigeRevisie) return;
    const eerste = vorigeRevisie < 0;
    vorigeRevisie = revisie;
    if (eerste || !show.geluidAan || show.zwart) return;
    const geluid = scène?.geluid;
    if (geluid) speelCue(geluid, show.volume);
  });

  function toonBoodschap(scène: SchermProjectie): boolean {
    return Boolean(scène.boodschap);
  }
</script>

<div
  class="weergave"
  class:compact
  class:zwart={show.zwart}
  aria-live={compact ? "polite" : "off"}
>
  {#if show.zwart}
    {#if compact}
      <p class="zwart-label">{t("schermen.status.zwart")}</p>
    {/if}
  {:else if wacht}
    <div class="leeg" aria-hidden="true"></div>
  {:else if scène}
    {#key scène.id}
      <div
        class="scene overgang-{overgang}"
        style:background={scène.kleur ?? undefined}
      >
        {#if scène.soort === "beeld" && scène.beeld && !beeldFout}
          <figure class="beeld">
            <img
              src={scène.beeld}
              alt={scène.alt ?? ""}
              onerror={() => (beeldFout = true)}
            />
            {#if scène.boodschap}
              <figcaption class="boodschap-klein">{scène.boodschap}</figcaption>
            {/if}
          </figure>
        {:else if scène.soort === "beeld"}
          <div class="beeld-fout">
            <p class="boodschap">
              {t("schermen.beeld.fout", { naam: scène.beeld ?? scène.naam })}
            </p>
            {#if scène.boodschap}
              <p class="boodschap-klein">{scène.boodschap}</p>
            {/if}
          </div>
        {:else if scène.soort === "testuitslag"}
          <div class="uitslag">
            <p class="boven">
              {scène.boodschap || t("schermen.scene.uitslag")}
            </p>
            {#if uitslag}
              <ol class="ranglijst">
                {#each uitslag.regels as regel (regel.speler)}
                  <li class:winnaar={regel.rang === 1 && regel.klaar}>
                    <span class="rang">{regel.rang}</span>
                    <span class="naam">{regel.speler}</span>
                    <span class="score">{regel.score}</span>
                  </li>
                {/each}
              </ol>
            {:else}
              <p class="boodschap-klein">
                {t("schermen.scene.uitslagWacht")}
              </p>
            {/if}
          </div>
        {:else if scène.soort === "executie"}
          <div class="tekst">
            <p class="boven">{t("schermen.scene.executie")}</p>
            <p class="boodschap">
              {scène.boodschap || t("schermen.scene.executie")}
            </p>
          </div>
        {:else if scène.soort === "timer"}
          <div class="tekst">
            <p class="boven">{t("schermen.scene.timer")}</p>
            {#if timer}
              <TimerWeergave projectie={timer} compact />
            {:else}
              <p class="boodschap">
                {scène.boodschap || t("schermen.scene.timer.uitleg")}
              </p>
            {/if}
          </div>
        {:else if scène.soort === "kleur" || scène.soort === "vrij"}
          {#if toonBoodschap(scène)}
            <div class="tekst">
              <p class="boodschap">{scène.boodschap}</p>
            </div>
          {/if}
        {:else}
          <div class="tekst">
            {#if toonBoodschap(scène)}
              <p class="boodschap">{scène.boodschap}</p>
            {:else}
              <p class="boodschap-klein">{t("schermen.leeg")}</p>
            {/if}
          </div>
        {/if}
      </div>
    {/key}
  {:else}
    <div class="leeg">
      <p class="boodschap-klein">{t("schermen.leeg")}</p>
    </div>
  {/if}
</div>

<style>
  .weergave {
    position: relative;
    inline-size: 100%;
    min-block-size: 100%;
    display: flex;
    align-items: stretch;
    background: var(--thema-scherm-achtergrond);
    color: var(--thema-scherm-tekst);
    overflow: hidden;
  }

  .weergave.compact {
    min-block-size: 0;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.75rem;
  }

  .weergave.zwart {
    background: #000000;
    color: #ffffff;
  }

  .scene {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: clamp(1rem, 2vw, 2rem);
    inline-size: 100%;
    min-inline-size: 0;
    padding: clamp(1.5rem, 5vw, 5rem);
    background: var(--thema-scherm-achtergrond);
    color: inherit;
    text-align: center;
  }

  .tekst {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: clamp(0.75rem, 1.6vw, 1.5rem);
    max-inline-size: 100%;
    min-inline-size: 0;
  }

  .boodschap {
    margin: 0;
    font-family: var(--thema-font-kop);
    font-size: clamp(2.4rem, 6.5vw, 6rem);
    line-height: 1.04;
    letter-spacing: -0.01em;
    overflow-wrap: anywhere;
    white-space: pre-line;
  }

  .boodschap-klein {
    margin: 0;
    color: inherit;
    font-size: clamp(1rem, 1.8vw, 1.6rem);
    line-height: 1.45;
    overflow-wrap: anywhere;
    white-space: pre-line;
  }

  .boven {
    margin: 0;
    color: inherit;
    font-family: var(--thema-font-cijfers);
    font-size: clamp(0.9rem, 1.5vw, 1.5rem);
    letter-spacing: 0.12em;
    text-transform: uppercase;
    opacity: 0.78;
  }

  .beeld {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: clamp(1rem, 2vw, 1.8rem);
    margin: 0;
    inline-size: 100%;
    max-inline-size: 100%;
    min-inline-size: 0;
  }

  .beeld img {
    display: block;
    inline-size: 100%;
    block-size: auto;
    max-inline-size: 100%;
    max-block-size: 72vh;
    object-fit: contain;
    border-radius: 0.5rem;
  }

  .beeld-fout {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1rem;
    max-inline-size: 100%;
    padding: clamp(1rem, 3vw, 2rem);
    border: 2px dashed color-mix(in srgb, currentColor 45%, transparent);
    border-radius: 0.75rem;
  }

  .beeld-fout .boodschap {
    font-size: clamp(1.4rem, 3.4vw, 3rem);
  }

  .uitslag {
    display: flex;
    flex-direction: column;
    gap: clamp(1rem, 2vw, 2rem);
    inline-size: min(100%, 54rem);
    min-inline-size: 0;
  }

  .ranglijst {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .ranglijst li {
    display: flex;
    align-items: baseline;
    gap: clamp(0.75rem, 2vw, 1.5rem);
    padding: clamp(0.5rem, 1.2vw, 1rem) clamp(0.75rem, 2vw, 1.5rem);
    border-radius: 0.6rem;
    background: color-mix(in srgb, currentColor 10%, transparent);
    font-size: clamp(1.1rem, 2.6vw, 2.4rem);
    text-align: left;
  }

  .ranglijst li.winnaar {
    box-shadow: inset 0 0 0 2px var(--thema-accent);
  }

  .rang {
    min-inline-size: 2ch;
    font-variant-numeric: tabular-nums;
    opacity: 0.75;
  }

  .naam {
    flex: 1;
    min-inline-size: 0;
    overflow-wrap: anywhere;
    font-weight: 700;
  }

  .score {
    font-variant-numeric: tabular-nums;
    font-weight: 750;
  }

  .leeg {
    inline-size: 100%;
    min-block-size: 100%;
    background: var(--thema-scherm-achtergrond);
  }

  .zwart-label {
    margin: auto;
    padding: 1rem;
    font-family: var(--thema-font-cijfers);
    font-size: 0.9rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: color-mix(in srgb, currentColor 60%, transparent);
  }

  .overgang-zacht {
    animation: zacht-in 420ms ease-out both;
  }

  .overgang-zwart {
    animation: door-zwart 560ms ease-in-out both;
  }

  .overgang-hard {
    animation: none;
  }

  @keyframes zacht-in {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  @keyframes door-zwart {
    0% {
      opacity: 0;
    }
    45% {
      opacity: 0;
    }
    100% {
      opacity: 1;
    }
  }

  .compact .scene {
    padding: clamp(1rem, 2.4vw, 1.75rem);
    min-block-size: 12rem;
  }

  .compact .boodschap {
    font-size: clamp(1.3rem, 2.8vw, 2.1rem);
  }

  .compact .boodschap-klein {
    font-size: clamp(0.85rem, 1.5vw, 1rem);
  }

  .compact .boven {
    font-size: 0.72rem;
  }

  .compact .ranglijst li {
    font-size: clamp(0.85rem, 1.6vw, 1.05rem);
  }

  .compact .beeld img {
    max-block-size: 18rem;
  }

  @media (prefers-reduced-motion: reduce) {
    .scene {
      animation: none;
    }
  }
</style>
