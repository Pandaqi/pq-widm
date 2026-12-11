<script lang="ts">
  import { t, type BerichtSleutel } from "../core/i18n";
  import type { WidmSessieBestand } from "../core/formaten/sessie";
  import type { WidmPakket } from "../core/widm";
  import {
    formatteerBedrag,
    type DraaiboekStatus,
    type SpelleiderDefinitie,
    type SpelleiderState,
  } from "../core/spelleider";
  import { dashboardSamenvatting } from "../core/dashboard";
  import type { SpeelVoortgang } from "../core/voortgang";
  import type { AvondTimer as AvondTimerStand } from "../core/avondtimer";
  import AvondTimer from "./AvondTimer.svelte";
  import "./teksten/kern-ui";
  import "./teksten/kern-ui-en-lader";

  interface Props {
    sessie: WidmSessieBestand;
    pakket?: WidmPakket | null;
    definitie?: SpelleiderDefinitie | null;
    state?: SpelleiderState | null;
    voortgang?: SpeelVoortgang | null;
    afvallers?: string[];
    avondTimer?: AvondTimerStand | null;
    onStop: () => void;
    onAfronden: () => void;
    onStartOpdracht: (id: string) => void;
    onStopOpdracht: (id: string) => void;
    onAvondTimerKies: (minuten: number) => void;
    onAvondTimerStart: () => void;
    onAvondTimerPauze: () => void;
    onAvondTimerReset: () => void;
  }

  let {
    sessie,
    pakket = null,
    definitie = null,
    state = null,
    voortgang = null,
    afvallers = [],
    avondTimer = null,
    onStop,
    onAfronden,
    onStartOpdracht,
    onStopOpdracht,
    onAvondTimerKies,
    onAvondTimerStart,
    onAvondTimerPauze,
    onAvondTimerReset,
  }: Props = $props();

  const samenvatting = $derived(
    dashboardSamenvatting({
      sessie,
      pakket,
      definitie,
      state,
      voortgang,
      afvallers,
    }),
  );

  const statusTeksten: Record<DraaiboekStatus, BerichtSleutel> = {
    teDoen: "dashboard.status.teDoen",
    bezig: "dashboard.status.bezig",
    klaar: "dashboard.status.klaar",
    overgeslagen: "dashboard.status.overgeslagen",
  };

  const percent = $derived(
    samenvatting.potDoel > 0
      ? Math.min(
          100,
          Math.max(
            0,
            Math.round((samenvatting.pot / samenvatting.potDoel) * 100),
          ),
        )
      : 0,
  );

  function naarDraaiboek(opdrachtId?: string): void {
    const doel =
      document.getElementById(
        opdrachtId ? `draaiboek-${opdrachtId}` : "draaiboek-kop",
      ) ?? document.getElementById("draaiboek-kop");
    if (!doel) return;
    doel.scrollIntoView({ block: "center", behavior: "smooth" });
    doel.focus?.();
  }
</script>

<section class="dashboard" aria-labelledby="dashboard-kop">
  <header class="dashboard-kop">
    <span class="meta">{t("modus.spelen")}</span>
    <h1 id="dashboard-kop">{t("dashboard.titel")}</h1>
    <p class="intro">{t("dashboard.intro")}</p>
    <p class="meta">
      {t("modus.context", {
        modus: t("modus.spelen"),
        naam: samenvatting.naam,
      })}
    </p>
    <div class="statusrij">
      <span class="chip">
        {t("dashboard.klaarVan", {
          klaar: samenvatting.klaar,
          totaal: samenvatting.totaal,
        })}
      </span>
    </div>
  </header>

  <AvondTimer
    timer={avondTimer}
    onKies={onAvondTimerKies}
    onStart={onAvondTimerStart}
    onPauze={onAvondTimerPauze}
    onReset={onAvondTimerReset}
  />

  <div class="dash-grid">
    <article class="kaart pot-kaart" aria-labelledby="dashboard-pot-kop">
      <h2 id="dashboard-pot-kop">{t("dashboard.pot")}</h2>
      <p class="pot-groot">{formatteerBedrag(samenvatting.pot)}</p>
      {#if samenvatting.potDoel > 0}
        <p class="meta">
          {t("dashboard.potVan", {
            bedrag: formatteerBedrag(samenvatting.potDoel),
          })}
        </p>
        <div
          class="pot-balk"
          role="progressbar"
          aria-valuemin="0"
          aria-valuemax={samenvatting.potDoel}
          aria-valuenow={samenvatting.pot}
          aria-valuetext={`${formatteerBedrag(samenvatting.pot)} ${t(
            "dashboard.potVan",
            { bedrag: formatteerBedrag(samenvatting.potDoel) },
          )}`}
        >
          <span style:width={`${percent}%`}></span>
        </div>
      {/if}
    </article>

    <article class="kaart nu-kaart" aria-labelledby="dashboard-nu-kop">
      <span class="meta"
        >{samenvatting.actief ? t("dashboard.nu") : t("dashboard.volgende")}</span
      >
      <h2 id="dashboard-nu-kop">
        {samenvatting.actief?.naam ??
          samenvatting.volgende?.naam ??
          t("dashboard.geenActief")}
      </h2>
      {#if samenvatting.actief?.intro || samenvatting.volgende?.intro}
        <p>{samenvatting.actief?.intro ?? samenvatting.volgende?.intro}</p>
      {/if}
      {#if samenvatting.actief}
        <p class="meta">
          {t("dashboard.opdracht", {
            nummer: samenvatting.actief.nummer,
          })} · {t(statusTeksten[samenvatting.actief.status])}
        </p>
      {/if}
      {#if samenvatting.opdrachten.length > 0}
        <button
          class="knop knop--primair"
          type="button"
          onclick={() => naarDraaiboek()}
        >
          {t("dashboard.naarDraaiboek")}
        </button>
      {/if}
    </article>

    <article class="kaart spelers-kaart" aria-labelledby="dashboard-spelers-kop">
      <h2 id="dashboard-spelers-kop">{t("dashboard.spelers")}</h2>
      <ul class="spelers">
        {#each samenvatting.spelers as speler (speler.naam)}
          <li class:is-af={speler.afgevallen}>
            <span>{speler.naam}</span>
            {#if speler.afgevallen}
              <span class="meta">{t("dashboard.afgevallen")}</span>
            {/if}
          </li>
        {/each}
      </ul>
    </article>
  </div>

  <section class="kaart" aria-labelledby="dashboard-opdrachten-kop">
    <div class="paneel-kop">
      <div>
        <span class="meta">{t("modus.spelen")}</span>
        <h2 id="dashboard-opdrachten-kop">{t("dashboard.opdrachten")}</h2>
      </div>
      <span class="meta">
        {t("dashboard.klaarVan", {
          klaar: samenvatting.klaar,
          totaal: samenvatting.totaal,
        })}
      </span>
    </div>

    {#if samenvatting.opdrachten.length === 0}
      <p class="meta">{t("dashboard.geenOpdrachten")}</p>
    {:else}
      <ol class="opdrachten">
        {#each samenvatting.opdrachten as opdracht (opdracht.id)}
          <li
            class:is-actief={samenvatting.actief?.id === opdracht.id}
            class:is-klaar={opdracht.status === "klaar" ||
              opdracht.status === "overgeslagen"}
          >
            <span class="nummer" aria-hidden="true">{opdracht.nummer}</span>
            <div class="opdracht-tekst">
              <p class="naam">{opdracht.naam}</p>
              <p class="meta">
                <span class="status">{t(statusTeksten[opdracht.status])}</span>
                {#if opdracht.tools.length > 0}
                  · {opdracht.tools.map((tool) => tool.naam).join(", ")}
                {/if}
              </p>
            </div>
            <div class="rij-acties">
              {#if samenvatting.actief?.id === opdracht.id}
                <button
                  class="knop knop--stop"
                  type="button"
                  onclick={() => onStopOpdracht(opdracht.id)}
                >
                  {t("dashboard.opdrachtStop")}
                </button>
              {:else}
                <button
                  class="knop knop--primair"
                  type="button"
                  onclick={() => onStartOpdracht(opdracht.id)}
                >
                  {t("dashboard.opdrachtStart")}
                </button>
              {/if}
              <button
                class="knop knop--klein"
                type="button"
                onclick={() => naarDraaiboek(opdracht.id)}
              >
                {t("dashboard.opdrachtOpen")}
              </button>
            </div>
          </li>
        {/each}
      </ol>
    {/if}
  </section>

  <div class="acties">
    <button class="knop knop--gevaar" type="button" onclick={onStop}>
      {t("dashboard.stop")}
    </button>
    <button class="knop knop--primair" type="button" onclick={onAfronden}>
      {t("dashboard.afronden")}
    </button>
  </div>
</section>

<style>
  .dashboard {
    display: grid;
    gap: 2rem;
    min-inline-size: 0;
    margin-block-end: 2.75rem;
  }

  .dashboard-kop {
    display: grid;
    gap: 0.65rem;
    max-inline-size: 52rem;
  }

  h1 {
    margin: 0;
    font-size: clamp(2rem, 5vw, 2.8rem);
    line-height: 1.1;
  }

  h2 {
    margin: 0;
    font-size: clamp(1.2rem, 2.6vw, 1.45rem);
  }

  .intro {
    margin: 0;
    color: var(--thema-tekst-zwak);
    font-size: 1.05rem;
    line-height: 1.6;
  }

  .statusrij {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-block-start: 0.35rem;
  }

  .chip {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.3rem 0.65rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 999px;
    color: var(--thema-tekst-zwak);
    font-size: 0.82rem;
  }

  .dash-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
    gap: 1.75rem;
    align-items: start;
  }

  .kaart {
    display: grid;
    gap: 0.75rem;
    min-inline-size: 0;
    padding: 1.35rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.9rem;
    background: var(--thema-paneel);
  }

  .pot-groot {
    margin: 0;
    font-family: var(--thema-font-cijfers);
    font-size: clamp(2.6rem, 8vw, 4.25rem);
    font-variant-numeric: tabular-nums;
    line-height: 1;
    overflow-wrap: anywhere;
  }

  .pot-balk {
    block-size: 0.5rem;
    border-radius: 999px;
    background: var(--thema-paneel-2);
    overflow: hidden;
  }

  .pot-balk span {
    display: block;
    block-size: 100%;
    border-radius: inherit;
    background: var(--thema-accent);
  }

  .nu-kaart {
    border-color: var(--thema-accent);
    background: var(--thema-accent-zacht);
  }

  .nu-kaart .knop {
    justify-self: start;
  }

  .spelers {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .spelers li {
    display: inline-flex;
    align-items: baseline;
    gap: 0.35rem;
    padding: 0.4rem 0.7rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.55rem;
    background: var(--thema-paneel-2);
    font-weight: 600;
    overflow-wrap: anywhere;
  }

  .spelers li.is-af {
    border-color: var(--thema-gevaar);
    color: var(--thema-tekst-zwak);
    text-decoration: line-through;
  }

  .paneel-kop {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 0.75rem 1.5rem;
  }

  .opdrachten {
    display: grid;
    gap: 0.75rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .opdrachten li {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: 0.9rem;
    padding: 0.9rem 1rem;
    border: 1px solid var(--thema-lijn);
    border-left: 3px solid var(--thema-lijn);
    border-radius: 0.65rem;
    background: var(--thema-paneel-2);
    min-inline-size: 0;
  }

  .opdrachten li.is-actief {
    border-left-color: var(--thema-accent);
    background: var(--thema-accent-zacht);
  }

  .opdrachten li.is-klaar {
    border-left-color: var(--thema-succes);
  }

  .nummer {
    display: inline-grid;
    place-items: center;
    inline-size: 2rem;
    block-size: 2rem;
    border-radius: 50%;
    background: var(--thema-achtergrond);
    color: var(--thema-tekst-zwak);
    font-family: var(--thema-font-cijfers);
    font-weight: 700;
  }

  .opdracht-tekst {
    display: grid;
    gap: 0.2rem;
    min-inline-size: 0;
  }

  .naam {
    margin: 0;
    font-weight: 700;
    overflow-wrap: anywhere;
  }

  .status {
    color: var(--thema-tekst);
    font-weight: 600;
  }

  .knop,
  .knop--klein {
    min-block-size: 3rem;
  }

  .knop--klein {
    padding-inline: 0.85rem;
  }

  .knop--gevaar,
  .knop--stop {
    border-color: var(--thema-gevaar);
    color: var(--thema-gevaar);
  }

  .rij-acties {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 0.4rem;
  }

  .acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
  }

  @media (max-width: 640px) {
    .opdrachten li {
      grid-template-columns: auto minmax(0, 1fr);
    }

    .opdrachten .rij-acties {
      grid-column: 1 / -1;
      justify-content: stretch;
    }

    .opdrachten .rij-acties .knop {
      flex: 1 1 8rem;
    }
  }
</style>
