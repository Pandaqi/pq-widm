<script lang="ts">
  import { t } from "../core/i18n";
  import {
    AVOND_TIMER_STANDAARD_MINUTEN,
    avondTimerDefinitie,
    type AvondTimer,
  } from "../core/avondtimer";
  import { restMs, verstrekenMs } from "../core/timer";
  import Icoon from "./Icoon.svelte";
  import "./teksten/avondtimer";
  import "./teksten/avondtimer-en-lader";

  interface Props {
    timer?: AvondTimer | null;
    /** Kiest een nieuwe duur en start meteen. */
    onKies: (minuten: number) => void;
    /** Start of hervat de bestaande timer. */
    onStart: () => void;
    onPauze: () => void;
    onReset: () => void;
  }

  let {
    timer = null,
    onKies,
    onStart,
    onPauze,
    onReset,
  }: Props = $props();

  let instellen = $state(false);
  let minuten = $state(AVOND_TIMER_STANDAARD_MINUTEN);
  let nu = $state(Date.now());

  const definitie = $derived(timer ? avondTimerDefinitie(timer) : null);
  const rest = $derived(
    timer && definitie ? restMs(definitie, timer.state, nu) : 0,
  );
  const verstreken = $derived(
    timer && definitie ? verstrekenMs(timer.state, nu) : 0,
  );
  const status = $derived(timer?.state.status ?? "klaar");

  $effect(() => {
    if (status !== "loopt") return;
    const klok = setInterval(() => {
      nu = Date.now();
    }, 250);
    return () => clearInterval(klok);
  });

  function klok(ms: number): string {
    const totaal = Math.max(0, Math.floor(ms / 1000));
    const uren = Math.floor(totaal / 3600);
    const minutenDeel = Math.floor((totaal % 3600) / 60);
    const seconden = totaal % 60;
    const twee = (waarde: number): string => String(waarde).padStart(2, "0");
    return uren > 0
      ? `${uren}:${twee(minutenDeel)}:${twee(seconden)}`
      : `${minutenDeel}:${twee(seconden)}`;
  }

  function kies(event: SubmitEvent): void {
    event.preventDefault();
    onKies(minuten);
    instellen = false;
  }

  function openFormulier(): void {
    minuten = Math.round(
      (timer?.duurMs ?? AVOND_TIMER_STANDAARD_MINUTEN * 60_000) / 60_000,
    );
    instellen = true;
  }

  function sluitFormulier(): void {
    instellen = false;
  }

  function startStandaard(): void {
    onKies(minuten);
  }

  const statusTekst = $derived(
    status === "loopt"
      ? t("avondtimer.loopt")
      : status === "gepauzeerd"
        ? t("avondtimer.gepauzeerd")
        : status === "afgelopen"
          ? t("avondtimer.afgelopen")
          : t("avondtimer.klaar"),
  );
</script>

<section class="avondtimer" aria-labelledby="avondtimer-kop">
  <div class="kop">
    <span class="meta">{t("avondtimer.meta")}</span>
    <h2 id="avondtimer-kop">
      <span class="kop-icoon" aria-hidden="true"
        ><Icoon naam="klok" maat={18} /></span
      >{t("avondtimer.titel")}
    </h2>
  </div>

  {#if timer}
    <div class="klokvak">
      <p
        class="klok"
        class:is-bijna={status === "loopt" && rest <= 60_000}
        role="timer"
        aria-live="off"
        aria-label={t("avondtimer.rest", { tijd: klok(rest) })}
      >
        {klok(rest)}
      </p>
      <p class="status" role="status">{statusTekst}</p>
      <div
        class="balk"
        role="progressbar"
        aria-label={t("avondtimer.label")}
        aria-valuemin="0"
        aria-valuemax={timer.duurMs}
        aria-valuenow={Math.max(0, Math.min(timer.duurMs, verstreken))}
      >
        <span
          style:width={`${Math.min(100, Math.max(0, (verstreken / timer.duurMs) * 100))}%`}
        ></span>
      </div>
      <p class="van">
        {t("avondtimer.van", { tijd: klok(timer.duurMs) })}
      </p>
    </div>
  {/if}

  {#if !instellen}
    <div class="bediening">
      {#if timer}
        {#if status === "loopt"}
          <button class="knop knop--stop" type="button" onclick={onPauze}>
            {t("avondtimer.pauze")}
          </button>
        {:else}
          <button class="knop knop--primair" type="button" onclick={onStart}>
            {status === "gepauzeerd"
              ? t("avondtimer.hervat")
              : status === "afgelopen"
                ? t("avondtimer.opnieuw")
                : t("avondtimer.start")}
          </button>
        {/if}
        <button class="knop" type="button" onclick={onReset}>
          {t("avondtimer.reset")}
        </button>
        <button class="knop knop--rustig" type="button" onclick={openFormulier}>
          {t("avondtimer.nieuweDuur")}
        </button>
      {:else}
        <button class="knop" type="button" onclick={openFormulier}>
          {t("avondtimer.instellen")}
        </button>
        <button
          class="knop knop--primair"
          type="button"
          title={t("avondtimer.startTitel", {
            tijd: klok(minuten * 60_000),
          })}
          onclick={startStandaard}
        >
          {t("avondtimer.start")}
        </button>
      {/if}
    </div>
  {:else}
    <form class="formulier" onsubmit={kies}>
      <label class="veld">
        <span>{t("avondtimer.minuten")}</span>
        <input
          type="number"
          min="1"
          step="1"
          bind:value={minuten}
          inputmode="numeric"
        />
      </label>
      <div class="formulier-acties">
        <button
          class="knop knop--primair"
          type="submit"
          title={t("avondtimer.startTitel", {
            tijd: klok(minuten * 60_000),
          })}
        >
          {t("avondtimer.start")}
        </button>
        <button class="knop" type="button" onclick={sluitFormulier}>
          {t("avondtimer.annuleer")}
        </button>
      </div>
    </form>
  {/if}
</section>

<style>
  .avondtimer {
    display: grid;
    gap: 1rem;
    min-inline-size: 0;
    padding: 1.35rem;
    border: 1px solid var(--thema-lijn);
    border-left: 4px solid var(--thema-accent);
    border-radius: 0.9rem;
    background: var(--thema-paneel);
  }

  .kop {
    display: grid;
    gap: 0.35rem;
    min-inline-size: 0;
  }

  .meta {
    margin: 0;
    color: var(--thema-accent);
    font-family: var(--thema-font-cijfers);
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  h2 {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    margin: 0;
    font-size: clamp(1.2rem, 2.6vw, 1.45rem);
  }

  .kop-icoon {
    display: inline-flex;
    color: var(--thema-accent);
  }

  .klokvak {
    display: grid;
    gap: 0.4rem;
    min-inline-size: 0;
  }

  .klok {
    margin: 0;
    font-family: var(--thema-font-cijfers);
    font-size: clamp(2.6rem, 12vw, 4.25rem);
    font-variant-numeric: tabular-nums;
    line-height: 1;
    overflow-wrap: anywhere;
  }

  .klok.is-bijna {
    color: var(--thema-gevaar);
  }

  .status {
    margin: 0;
    color: var(--thema-tekst-zwak);
  }

  .balk {
    block-size: 0.5rem;
    border-radius: 999px;
    background: var(--thema-paneel-2);
    overflow: hidden;
  }

  .balk span {
    display: block;
    block-size: 100%;
    border-radius: inherit;
    background: var(--thema-accent);
  }

  .van {
    margin: 0;
    color: var(--thema-tekst-zwak);
    font-size: 0.85rem;
  }

  .bediening,
  .formulier-acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    min-inline-size: 0;
  }

  .knop {
    min-block-size: 3rem;
  }

  .knop--rustig {
    background: transparent;
    color: var(--thema-tekst-zwak);
  }

  .knop--stop {
    border-color: var(--thema-gevaar);
    color: var(--thema-gevaar);
  }

  .formulier {
    display: grid;
    gap: 0.75rem;
    min-inline-size: 0;
  }

  .veld {
    display: grid;
    gap: 0.3rem;
    max-inline-size: 12rem;
    min-inline-size: 0;
    font-size: 0.9rem;
  }

  .veld input {
    inline-size: 100%;
    min-inline-size: 0;
    min-block-size: 3rem;
    padding: 0.5rem 0.65rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.5rem;
    background: var(--thema-achtergrond);
    color: var(--thema-tekst);
    font: inherit;
  }

  @media (max-width: 480px) {
    .bediening .knop,
    .formulier-acties .knop {
      flex: 1 1 8rem;
    }
  }
</style>
