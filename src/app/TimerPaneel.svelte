<script lang="ts">
  import "./styles/timer-paneel.css";
  import { t } from "../core/i18n";
  import {
    actieveFase,
    bedienTimer,
    duurTekst,
    drukKnop,
    klokTekst,
    maakTimerState,
    restMs,
    tikTimer,
    timerDefinitieVanWaarden,
    timerProjectie,
    type TimerActie,
    type TimerDefinitie,
    type TimerSessie,
    type TimerState,
  } from "../core/timer";
  import { ontgrendelGeluid, speelCue } from "./geluid";
  import TimerWeergave from "./TimerWeergave.svelte";
  import Paneel from "./Paneel.svelte";
  import "./teksten/timer";
  import "./teksten/timer-en-lader";

  interface Props {
    timers: TimerDefinitie[];
    timer: TimerSessie | null;
    projectieLink: string;
    verbonden: boolean;
    geluidVolume: number;
    onStart: (toolId: string) => void;
    onState: (state: TimerState) => void;
    onStop: () => void;
    onOpenScherm: () => boolean;
  }

  let {
    timers,
    timer,
    projectieLink,
    verbonden,
    geluidVolume,
    onStart,
    onState,
    onStop,
    onOpenScherm,
  }: Props = $props();

  let gekozen = $state("");
  let melding = $state("");
  let nu = $state(Date.now());
  let laatsteAlarm = "";
  let automatischGestart = "";

  const LEGE: TimerDefinitie = timerDefinitieVanWaarden(
    {},
    { toolId: "timer", toolNaam: "Timer", naam: "Timer" },
  );
  const actief = $derived(
    timer && timers.some((item) => item.toolId === timer.toolId) ? timer : null,
  );
  const gekozenDefinitie = $derived(
    timers.find((item) => item.toolId === gekozen) ?? timers[0] ?? LEGE,
  );
  const definitie = $derived(
    actief
      ? (timers.find((item) => item.toolId === actief.toolId) ?? LEGE)
      : gekozenDefinitie,
  );
  const stand = $derived(actief?.state ?? null);
  const LEGE_STATE: TimerState = maakTimerState(LEGE, 0);
  const rest = $derived(stand ? restMs(definitie, stand, nu) : 0);
  const fase = $derived(
    stand ? actieveFase(definitie, stand, nu) : actieveFase(LEGE, LEGE_STATE, 0),
  );
  const projectie = $derived(
    stand ? timerProjectie(definitie, stand, nu) : null,
  );
  const gekozenSpeler = $derived(
    stand && definitie.perSpeler
      ? (stand.spelers[stand.beurt] ?? null)
      : null,
  );
  const rondeKlaar = $derived(
    Boolean(stand && definitie.perSpeler && stand.beurt >= stand.spelers.length),
  );
  const gestart = $derived(Boolean(stand && stand.status !== "klaar"));

  $effect(() => {
    const id = window.setInterval(() => {
      nu = Date.now();
      const huidig = actief?.state;
      if (!huidig) return;
      const nieuw = tikTimer(definitie, huidig, nu);
      if (nieuw !== huidig) onState(nieuw);
    }, 200);
    return () => window.clearInterval(id);
  });

  $effect(() => {
    const huidig = actief;
    if (!huidig || !stand) return;
    if (definitie.start !== "automatisch") return;
    if (stand.status !== "klaar") return;
    const sleutel = `${huidig.toolId}:${stand.revisie}`;
    if (automatischGestart === sleutel) return;
    automatischGestart = sleutel;
    onState(bedienTimer(definitie, stand, "start", Date.now()));
  });

  $effect(() => {
    const alarm = stand?.alarmOp ?? null;
    if (alarm === null) return;
    const sleutel = `${definitie.toolId}:${alarm}`;
    if (laatsteAlarm === sleutel) return;
    laatsteAlarm = sleutel;
    if (definitie.geluid) speelCue("alarm", geluidVolume);
  });

  $effect(() => {
    const opToets = (event: KeyboardEvent): void => {
      if (!actief) return;
      const doel = event.target;
      if (
        doel instanceof HTMLElement &&
        doel.closest("input, textarea, select, [contenteditable='true']")
      ) {
        return;
      }
      if (event.key === " ") {
        event.preventDefault();
        wisselStart();
        return;
      }
      if (event.key.toLowerCase() === "r") {
        event.preventDefault();
        bedien("reset");
        return;
      }
      if (event.key === "+" || event.key === "=") {
        event.preventDefault();
        bedien("verleng");
        return;
      }
      if (event.key === "-") {
        event.preventDefault();
        bedien("verkort");
      }
    };
    window.addEventListener("keydown", opToets);
    return () => window.removeEventListener("keydown", opToets);
  });

  function start(): void {
    if (definitie.problemen.length > 0) return;
    ontgrendelGeluid();
    onStart(definitie.toolId);
  }

  function bedien(actie: TimerActie): void {
    if (!stand) return;
    onState(bedienTimer(definitie, stand, actie, Date.now()));
  }

  function wisselStart(): void {
    if (!stand) return;
    if (stand.status === "loopt") {
      bedien("pauze");
      return;
    }
    ontgrendelGeluid();
    bedien("start");
  }

  function druk(naam: string): void {
    if (!stand) return;
    const nieuw = drukKnop(definitie, stand, naam, Date.now());
    if (nieuw !== stand) onState(nieuw);
  }

  function openProjectie(): void {
    melding = onOpenScherm() ? "" : t("timerpaneel.projectie.geen");
  }
</script>

{#snippet timerActies()}
  {#if actief}
    <span class="chip" class:is-warn={!verbonden}>
      {verbonden
        ? t("timerpaneel.projectie.verbonden")
        : t("timerpaneel.projectie.geen")}
    </span>
  {/if}
{/snippet}

<Paneel
  klasse="timer-paneel"
  id="timer-kop"
  titel={t("timerpaneel.titel")}
  boven={t("timerpaneel.meta")}
  icoon="klok"
  uitleg={t("timerpaneel.intro")}
  acties={timerActies}
>

  {#if timers.length === 0}
    <div class="vlak leeg">
      <h3>{t("timerpaneel.geen.titel")}</h3>
      <p>{t("timerpaneel.geen.tekst")}</p>
    </div>
  {:else if !actief || !stand}
    <div class="start">
      {#if timers.length > 1}
        <label class="keuze" for="timer-keuze">
          <span>{t("timerpaneel.kies.titel")}</span>
          <select id="timer-keuze" bind:value={gekozen}>
            {#each timers as item (item.toolId)}
              <option value={item.toolId}>{item.naam}</option>
            {/each}
          </select>
        </label>
        <p class="zacht">{t("timerpaneel.kies.uitleg")}</p>
      {/if}

      <div class="config">
        <h3>{t("timerpaneel.config.titel")}</h3>
        <ul>
          <li>{t("timerpaneel.config.duur", { waarde: duurTekst(definitie.duurMs) })}</li>
          <li>{t("timerpaneel.config.modus", { waarde: t(`timerpaneel.modus.${definitie.modus}`) })}</li>
          <li>{t("timerpaneel.config.interactief", { waarde: t(`timerpaneel.interactief.${definitie.interactief}`) })}</li>
          <li>
            {t("timerpaneel.config.fases", {
              waarde: definitie.fases.length
                ? t("timerpaneel.fasen", { aantal: definitie.fases.length })
                : t("timerpaneel.geenFasen"),
            })}
          </li>
          <li>{t("timerpaneel.config.verlengen", { waarde: duurTekst(definitie.verlengMs) })}</li>
          {#if definitie.waarschuwingMs}
            <li>{t("timerpaneel.config.waarschuwing", { waarde: duurTekst(definitie.waarschuwingMs) })}</li>
          {/if}
          <li>
            {definitie.alarm
              ? t("timerpaneel.config.alarm")
              : t("timerpaneel.config.alarm.uit")}
          </li>
        </ul>
      </div>

      {#if definitie.problemen.length > 0}
        <div class="problemen">
          <h3>{t("timerpaneel.probleem.titel")}</h3>
          <ul>
            {#each definitie.problemen as probleem}
              <li>{probleem}</li>
            {/each}
          </ul>
        </div>
      {/if}

      <div class="start-acties">
        <button
          class="knop knop--primair knop--groot"
          type="button"
          disabled={definitie.problemen.length > 0}
          onclick={start}
        >
          {t("timerpaneel.start")}
        </button>
        <button class="knop" type="button" onclick={openProjectie}>
          {t("timerpaneel.knop.projectie")}
        </button>
      </div>
      {#if melding}
        <p class="zacht" role="status">{melding}</p>
      {/if}
    </div>
  {:else}
    <div class="loopt">
      <div class="beeld-kolom">
        {#if projectie}
          <TimerWeergave {projectie} compact />
        {/if}

        <div class="status" role="status" aria-live="polite">
          <p class="mededeling">
            {#if rondeKlaar}
              {t("timerpaneel.rondeKlaar")}
            {:else if stand.status === "afgelopen"}
              {t("timerpaneel.afgelopen")}
            {:else if stand.status === "gepauzeerd"}
              {t("timerpaneel.gepauzeerd")}
            {:else if stand.status === "loopt"}
              {t("timerpaneel.loopt")}
            {:else}
              {t("timerpaneel.klaar")}
            {/if}
          </p>
          {#if definitie.perSpeler && gekozenSpeler}
            <p class="zacht">
              {t("timerpaneel.beurt", { naam: gekozenSpeler })}
              {#if stand.spelers.length - stand.beurt - 1 > 0}
                · {t("timerpaneel.spelersOver", {
                  aantal: stand.spelers.length - stand.beurt - 1,
                })}
              {/if}
            </p>
          {/if}
          {#if definitie.fases.length > 1}
            <p class="zacht">
              {t("timerpaneel.fase", {
                nummer: fase.index + 1,
                totaal: fase.totaal,
                naam: fase.naam,
              })}
            </p>
          {/if}
          {#if stand.bod !== null}
            <p class="zacht">{t("timerpaneel.bod", { aantal: stand.bod })}</p>
          {/if}
          {#if stand.winnaar}
            <p class="goed">{t("timerpaneel.winnaar", { naam: stand.winnaar })}</p>
          {/if}
          {#if stand.vergrendeld}
            <p class="zacht">{t("timerpaneel.vergrendeld")}</p>
          {/if}
        </div>

        <div class="bediening">
          <button class="knop knop--primair knop--groot" type="button" onclick={wisselStart}>
            {stand.status === "loopt"
              ? t("timerpaneel.knop.pauze")
              : stand.status === "gepauzeerd"
                ? t("timerpaneel.knop.hervat")
                : t("timerpaneel.knop.start")}
          </button>
          <button class="knop" type="button" onclick={() => bedien("verleng")}>
            {t("timerpaneel.knop.verleng")} +{duurTekst(definitie.verlengMs)}
          </button>
          <button class="knop" type="button" onclick={() => bedien("verkort")}>
            {t("timerpaneel.knop.verkort")} −{duurTekst(definitie.verlengMs)}
          </button>
          <button class="knop" type="button" onclick={() => bedien("reset")}>
            {t("timerpaneel.knop.reset")}
          </button>
          {#if definitie.fases.length > 1}
            <button
              class="knop"
              type="button"
              disabled={fase.index >= fase.totaal - 1}
              onclick={() => bedien("fase")}
            >
              {t("timerpaneel.knop.fase")}
            </button>
          {/if}
          {#if definitie.perSpeler}
            <button
              class="knop"
              type="button"
              disabled={stand.status !== "afgelopen"}
              onclick={() => bedien("beurt")}
            >
              {t("timerpaneel.knop.beurt")}
            </button>
          {/if}
          {#if definitie.modus === "veiling"}
            <button class="knop" type="button" onclick={() => bedien("bied")}>
              {t("timerpaneel.knop.bied")} +{definitie.bodStap}
            </button>
          {/if}
          {#if definitie.strafMs > 0}
            <button class="knop knop--gevaar" type="button" onclick={() => bedien("straf")}>
              {t("timerpaneel.knop.straf")} −{duurTekst(definitie.strafMs)}
            </button>
          {/if}
          {#if definitie.interactief !== "nee"}
            <button class="knop" type="button" onclick={() => bedien("vergrendel")}>
              {stand.vergrendeld
                ? t("timerpaneel.knop.ontgrendel")
                : t("timerpaneel.knop.vergrendel")}
            </button>
          {/if}
          <button class="knop knop--gevaar" type="button" onclick={onStop}>
            {t("timerpaneel.knop.stop")}
          </button>
        </div>
        <p class="zacht klein">{t("timerpaneel.toetsen")}</p>

        <div class="projectie-acties">
          <button class="knop" type="button" onclick={openProjectie}>
            {t("timerpaneel.knop.projectie")}
          </button>
          {#if melding}
            <span class="zacht" role="status">{melding}</span>
          {/if}
        </div>
      </div>

      <div class="zij-kolom">
        {#if definitie.modus === "knop"}
          <div class="vlak">
            <h3>{t("timerpaneel.knop.titel")}</h3>
            <p class="zacht">{t("timerpaneel.knop.uitleg")}</p>
            <div class="knoppen">
              {#each stand.spelers as naam (naam)}
                <button
                  class="knop"
                  type="button"
                  disabled={Boolean(stand.winnaar) || stand.status !== "loopt"}
                  onclick={() => druk(naam)}
                >
                  {naam}
                </button>
              {/each}
            </div>
          </div>
        {:else}
          <div class="vlak">
            <h3>{klokTekst(rest)}</h3>
            <p class="zacht">
              {gestart ? t(`timerpaneel.modus.${definitie.modus}`) : t("timerpaneel.klaar")}
            </p>
            <p class="zacht klein">{projectieLink}</p>
          </div>
        {/if}
      </div>
    </div>
  {/if}
</Paneel>
