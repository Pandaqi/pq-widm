<script lang="ts">
  import { untrack } from "svelte";
  import { t } from "../core/i18n";
  import "../tools/timer/teksten";
  import {
    duurNaarSeconden,
    secondenNaarKlok,
  } from "../tools/timer/logic";
  import { maakTimer, type TimerZichtbaar } from "../tools/timer";

  interface Props {
    waarden?: Record<string, unknown>;
  }

  let { waarden = {} }: Props = $props();

  const timer = maakTimer(untrack(() => waarden));
  let weergave = $state<TimerZichtbaar>(
    timer.state() as TimerZichtbaar,
  );

  let klok = $derived(secondenNaarKlok(weergave.resterend));
  let duurSeconden = $derived(duurNaarSeconden(weergave.duur));
  let loopt = $derived(weergave.loopt);
  let voortgang = $derived(
    duurSeconden > 0
      ? Math.min(
          100,
          Math.max(
            0,
            ((duurSeconden - weergave.resterend) / duurSeconden) * 100,
          ),
        )
      : 0,
  );

  function ververs(): void {
    weergave = timer.state() as TimerZichtbaar;
  }

  $effect(() => {
    if (!loopt) return;

    const interval = setInterval(ververs, 200);
    return () => clearInterval(interval);
  });

  function kies(seconden: number): void {
    timer.load({
      loopt: false,
      resterend: seconden,
      duur: `${seconden}s`,
      eindigtOp: null,
    });
    ververs();
  }

  function start(): void {
    timer.commands?.start?.();
    ververs();
  }

  function pauzeer(): void {
    timer.commands?.stop?.();
    ververs();
  }

  function reset(): void {
    timer.commands?.reset?.();
    ververs();
  }
</script>

<section class="tool-pane" aria-labelledby="timer-kop">
  <span class="meta">{t("timer.meta")}</span>
  <h1 id="timer-kop">{t("timer.titel")}</h1>
  <p class="tool-intro">{t("timer.intro")}</p>

  <div class="timer-card">
    <div class="timer-display" aria-live="polite" aria-atomic="true">
      {klok}
    </div>
    <div class="timer-progress" aria-hidden="true">
      <span style={`width: ${voortgang}%`}></span>
    </div>

    <div class="timer-presets" aria-label={t("timer.presets")}>
      {#each [5, 10, 20, 30] as minuten}
        <button
          type="button"
          class:actief={duurSeconden === minuten * 60}
          onclick={() => kies(minuten * 60)}
        >
          {t("timer.minuten", { aantal: minuten })}
        </button>
      {/each}
    </div>

    <div class="timer-acties">
      {#if loopt}
        <button class="knop knop--primair" type="button" onclick={pauzeer}>{t("timer.pauze")}</button>
      {:else}
        <button class="knop knop--primair" type="button" onclick={start}>{t("timer.start")}</button>
      {/if}
      <button class="knop" type="button" onclick={reset}>{t("timer.reset")}</button>
    </div>
  </div>
</section>

<style>
  .meta {
    color: var(--thema-accent);
    font-family: var(--thema-font-cijfers);
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .timer-card {
    margin-top: 1.5rem;
    padding: clamp(1.25rem, 4vw, 2.25rem);
    border: 1px solid var(--thema-lijn);
    border-radius: 1rem;
    background: var(--thema-paneel);
  }

  .timer-display {
    font-family: var(--thema-font-cijfers);
    font-size: clamp(4rem, 18vw, 10rem);
    font-variant-numeric: tabular-nums;
    line-height: 0.9;
    letter-spacing: -0.06em;
    color: var(--thema-tekst);
    overflow-wrap: anywhere;
  }

  .timer-progress {
    height: 0.4rem;
    margin: 1.5rem 0;
    overflow: hidden;
    border-radius: 999px;
    background: var(--thema-paneel-2);
  }

  .timer-progress span {
    display: block;
    height: 100%;
    background: var(--thema-accent);
    transition: width 180ms linear;
  }

  .timer-presets,
  .timer-acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .timer-presets {
    margin-bottom: 1rem;
  }

  .timer-presets button {
    min-height: 2.75rem;
    padding: 0.4rem 0.7rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.45rem;
    background: transparent;
    color: var(--thema-tekst-zwak);
    cursor: pointer;
  }

  .timer-presets button:hover,
  .timer-presets button.actief {
    border-color: var(--thema-accent);
    color: var(--thema-tekst);
  }

  .timer-presets button.actief {
    background: var(--thema-accent-zacht);
  }
</style>
