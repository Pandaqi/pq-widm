<script lang="ts">
  import { untrack } from "svelte";
  import { t } from "../core/i18n";
  import "../tools/timer/teksten";
  import "../tools/timer/teksten-en-lader";
  import {
    duurNaarSeconden,
    leesKlokInvoer,
    secondenNaarKlok,
  } from "../tools/timer/logic";
  import { maakTimer, type TimerZichtbaar } from "../tools/timer";
  import Tooltip from "./Tooltip.svelte";

  interface Props {
    waarden?: Record<string, unknown>;
  }

  let { waarden = {} }: Props = $props();

  const timer = maakTimer(untrack(() => waarden));
  let weergave = $state<TimerZichtbaar>(
    timer.state() as TimerZichtbaar,
  );

  let modus = $state<"aftellen" | "opbouwen">("aftellen");
  let opgebouwd = $state(0);
  let looptOp = $state(false);
  let invoer = $state(
    secondenNaarKlok(duurNaarSeconden(untrack(() => weergave.duur))),
  );
  let invoerFout = $state("");
  let invoerGericht = $state(false);

  let klok = $derived(secondenNaarKlok(weergave.resterend));
  let duurSeconden = $derived(duurNaarSeconden(weergave.duur));
  let loopt = $derived(weergave.loopt);
  let actief = $derived(modus === "opbouwen" ? looptOp : loopt);
  let getoond = $derived(
    modus === "opbouwen" ? secondenNaarKlok(opgebouwd) : klok,
  );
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

  $effect(() => {
    if (!looptOp) return;
    const begin = Date.now() - untrack(() => opgebouwd) * 1000;
    const interval = setInterval(() => {
      opgebouwd = Math.floor((Date.now() - begin) / 1000);
    }, 250);
    return () => clearInterval(interval);
  });

  $effect(() => {
    const nieuw = secondenNaarKlok(weergave.resterend);
    if (!invoerGericht && !loopt) invoer = nieuw;
  });

  function kies(seconden: number): void {
    const veilig = Math.max(0, Math.floor(seconden));
    timer.load({
      loopt: false,
      resterend: veilig,
      duur: `${veilig}s`,
      eindigtOp: null,
    });
    ververs();
    invoer = secondenNaarKlok(veilig);
    invoerFout = "";
    if (modus === "opbouwen") opgebouwd = 0;
  }

  function stelBij(seconden: number): void {
    if (modus !== "aftellen") return;
    if (loopt) pauzeer();
    const basis = loopt ? weergave.resterend : duurSeconden;
    const nieuw = Math.max(
      0,
      Math.min(99 * 3600 + 59 * 60 + 59, basis + seconden),
    );
    kies(nieuw);
  }

  function opWiel(event: WheelEvent): void {
    if (modus !== "aftellen") return;
    const beweging =
      Math.abs(event.deltaX) > Math.abs(event.deltaY)
        ? event.deltaX
        : event.deltaY;
    if (Math.abs(beweging) < 1) return;
    event.preventDefault();
    const stap = event.shiftKey ? 60 : 10;
    stelBij(beweging > 0 ? -stap : stap);
  }

  function zetInvoer(): void {
    const seconden = leesKlokInvoer(invoer);
    if (seconden === null) {
      invoerFout = t("timer.invoer.fout");
      return;
    }
    invoerFout = "";
    kies(seconden);
  }

  function zetModus(nieuw: "aftellen" | "opbouwen"): void {
    if (nieuw === modus) return;
    if (loopt) pauzeer();
    if (looptOp) looptOp = false;
    modus = nieuw;
    if (nieuw === "opbouwen") {
      opgebouwd = 0;
      invoerFout = "";
    } else {
      invoer = secondenNaarKlok(duurSeconden);
    }
  }

  function start(): void {
    if (modus === "opbouwen") {
      looptOp = true;
      return;
    }
    timer.commands?.start?.();
    ververs();
  }

  function pauzeer(): void {
    if (modus === "opbouwen") {
      looptOp = false;
      return;
    }
    timer.commands?.stop?.();
    ververs();
  }

  function reset(): void {
    if (modus === "opbouwen") {
      looptOp = false;
      opgebouwd = 0;
      return;
    }
    timer.commands?.reset?.();
    ververs();
    invoer = secondenNaarKlok(duurSeconden);
  }
</script>

<section class="tool-pane" aria-labelledby="timer-kop">
  <span class="meta">{t("timer.meta")}</span>
  <h1 id="timer-kop">{t("timer.titel")}</h1>
  <p class="tool-intro">{t("timer.intro")}</p>

  <div class="timer-card">
    <div
      class="timer-display"
      aria-live="polite"
      aria-atomic="true"
      role="button"
      tabindex="0"
      title={t("timer.invoer.uitleg")}
      onwheel={opWiel}
    >
      {getoond}
    </div>
    {#if modus === "aftellen"}
      <div class="timer-progress" aria-hidden="true">
        <span style={`width: ${voortgang}%`}></span>
      </div>
    {:else}
      <p class="timer-noot">{t("timer.opbouwen")}</p>
    {/if}

    <div class="timer-instellingen">
      <div class="timer-modus" role="group" aria-label={t("timer.modus")}>
        <button
          type="button"
          class:actief={modus === "aftellen"}
          aria-pressed={modus === "aftellen"}
          onclick={() => zetModus("aftellen")}
        >
          {t("timer.modus.aftellen")}
        </button>
        <button
          type="button"
          class:actief={modus === "opbouwen"}
          aria-pressed={modus === "opbouwen"}
          onclick={() => zetModus("opbouwen")}
        >
          {t("timer.modus.opbouwen")}
        </button>
      </div>

      <div class="timer-presets" aria-label={t("timer.presets")}>
        {#each [5, 10, 20, 30] as minuten}
          <button
            type="button"
            class:actief={modus === "aftellen" && duurSeconden === minuten * 60}
            onclick={() => {
              zetModus("aftellen");
              kies(minuten * 60);
            }}
          >
            {t("timer.minuten", { aantal: minuten })}
          </button>
        {/each}
      </div>

      <div class="timer-invoer">
        <label for="timer-tijd">
          {t("timer.invoer.label")}
          <Tooltip tekst={t("timer.invoer.uitleg")} />
        </label>
        <div class="timer-invoer-rij">
          <input
            id="timer-tijd"
            type="text"
            inputmode="numeric"
            spellcheck="false"
            autocomplete="off"
            bind:value={invoer}
            aria-invalid={invoerFout ? "true" : undefined}
            aria-describedby={invoerFout ? "timer-tijd-fout" : undefined}
            onfocus={() => (invoerGericht = true)}
            onblur={() => (invoerGericht = false)}
            onkeydown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                zetInvoer();
              }
            }}
          />
          <button class="knop" type="button" onclick={zetInvoer}>
            {t("timer.invoer.zet")}
          </button>
        </div>
        {#if invoerFout}
          <p class="timer-fout" id="timer-tijd-fout" role="alert">{invoerFout}</p>
        {/if}
      </div>

      <div class="timer-stappen" role="group" aria-label={t("timer.invoer.label")}>
        <button type="button" onclick={() => stelBij(-60)} disabled={modus !== "aftellen"}>
          − {t("timer.minuten", { aantal: 1 })}
        </button>
        <button type="button" onclick={() => stelBij(-10)} disabled={modus !== "aftellen"}>
          − 10 s
        </button>
        <button type="button" onclick={() => stelBij(10)} disabled={modus !== "aftellen"}>
          + 10 s
        </button>
        <button type="button" onclick={() => stelBij(60)} disabled={modus !== "aftellen"}>
          + {t("timer.minuten", { aantal: 1 })}
        </button>
      </div>
    </div>

    <div class="timer-acties">
      {#if actief}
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
    margin-top: 1.75rem;
    padding: clamp(1.25rem, 4vw, 2.25rem);
    border: 1px solid var(--thema-lijn);
    border-radius: 1rem;
    background: var(--thema-paneel);
  }

  .timer-display {
    font-family: var(--thema-font-cijfers);
    font-size: clamp(5rem, 26vw, 16rem);
    font-variant-numeric: tabular-nums;
    line-height: 0.9;
    letter-spacing: -0.06em;
    color: var(--thema-tekst);
    overflow-wrap: anywhere;
    text-align: center;
    cursor: ns-resize;
    user-select: none;
  }

  .timer-progress {
    height: 0.55rem;
    margin: 1.75rem 0;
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

  .timer-noot {
    margin: 1.75rem 0;
    color: var(--thema-tekst-zwak);
  }

  .timer-instellingen {
    display: grid;
    gap: 1rem;
    margin-block: 1.75rem 2rem;
    padding: 1.15rem 1.25rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.75rem;
    background: var(--thema-paneel-2);
  }

  .timer-modus {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 0.25rem;
    padding: 0.25rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.6rem;
    background: var(--thema-achtergrond);
  }

  .timer-modus button {
    flex: 1 1 8rem;
    min-height: 2.5rem;
    padding: 0.45rem 0.8rem;
    border: 0;
    border-radius: 0.4rem;
    background: transparent;
    color: var(--thema-tekst-zwak);
    font: inherit;
    cursor: pointer;
  }

  .timer-modus button.actief {
    background: var(--thema-accent);
    color: var(--thema-accent-tekst);
    font-weight: 700;
  }

  .timer-presets,
  .timer-stappen,
  .timer-acties,
  .timer-invoer-rij {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .timer-presets button,
  .timer-stappen button {
    min-height: 2.75rem;
    padding: 0.45rem 0.7rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.45rem;
    background: transparent;
    color: var(--thema-tekst-zwak);
    font: inherit;
    cursor: pointer;
  }

  .timer-presets button:hover,
  .timer-presets button.actief,
  .timer-stappen button:hover {
    border-color: var(--thema-accent);
    color: var(--thema-tekst);
  }

  .timer-presets button.actief {
    background: var(--thema-accent-zacht);
  }

  .timer-stappen button:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .timer-invoer {
    display: grid;
    gap: 0.5rem;
  }

  .timer-invoer label {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.45rem;
    font-weight: 650;
  }

  .timer-invoer-rij {
    align-items: center;
  }

  .timer-invoer-rij input {
    flex: 1 1 11rem;
    min-width: 0;
    min-height: 2.75rem;
    padding: 0.55rem 0.7rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.45rem;
    background: var(--thema-achtergrond);
    color: var(--thema-tekst);
    font: inherit;
    font-family: var(--thema-font-cijfers);
    font-variant-numeric: tabular-nums;
  }

  .timer-invoer-rij input[aria-invalid="true"] {
    border-color: var(--thema-gevaar);
  }

  .timer-fout {
    margin: 0;
    color: var(--thema-gevaar);
    font-size: 0.85rem;
  }

  @media (prefers-reduced-motion: reduce) {
    .timer-progress span {
      transition: none;
    }
  }
</style>
