<script lang="ts">
  import type { DashboardOpdracht } from "../core/dashboard";
  import { openBediening, zetBedieningKlaar } from "./opdracht-bediening";
  import { untrack } from "svelte";
  import { t, type BerichtSleutel } from "../core/i18n";
  import type { WidmSessieBestand } from "../core/formaten/sessie";
  import { parseWidm, type WidmPakket } from "../core/widm";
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
  import SpelersLijst from "./SpelersLijst.svelte";
  import Paneel from "./Paneel.svelte";
  import PaneelBalk from "./PaneelBalk.svelte";
  import type { Snippet } from "svelte";
  import Tooltip from "./Tooltip.svelte";
  import Icoon from "./Icoon.svelte";
  import { linkVoor, volgLink } from "./router";
  import { standaardOpslag } from "./opslag-lagen";
  import {
    DASHBOARD_DELEN,
    STANDAARD_DASHBOARD_DELEN,
    leesDashboardDelen,
    wisselDashboardDeel,
    type DashboardDeel,
  } from "./dashboard-delen";
  import { PANEEL_DELEN, type PaneelDeel } from "./paneel-delen";
  import { paneelDelen, zetPaneelDeel } from "./paneel-keuze";
  import { spellenSessieVanSessie } from "./spellen-sessie";
  import "./teksten/kern-ui";
  import "./teksten/kern-ui-en-lader";
  // De teksten van de spellendelen, zodat de pot en de afvallers ook hier
  // dezelfde woorden gebruiken als op de spellenpagina.
  import "./teksten/spel-ui-lader";

  interface Props {
    sessie: WidmSessieBestand;
    pakket?: WidmPakket | null;
    definitie?: SpelleiderDefinitie | null;
    state?: SpelleiderState | null;
    voortgang?: SpeelVoortgang | null;
    afvallers?: string[];
    avondTimer?: AvondTimerStand | null;
    /** De digitale lobby, deelnemerslijst en verbinding zijn aan. */
    digitaal?: boolean;
    /** De panelen van de spelleider. Ze komen voor de knoppen om af te sluiten. */
    children?: Snippet;
    onStop: () => void;
    onBewerk: () => void;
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
    state: spelleiderState = null,
    voortgang = null,
    afvallers = [],
    avondTimer = null,
    digitaal = true,
    children,
    onStop,
    onBewerk,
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
      state: spelleiderState,
      voortgang,
      afvallers,
    }),
  );

  // De spellensessie is de bron voor de pot, de penningmeester en de
  // afvallers. Zo staat overal hetzelfde bedrag en dezelfde namen. Zonder
  // spellensessie gebruiken we de instellingen uit het pakket.
  const gelezenPakket: WidmPakket | null = (() => {
    if (pakket) return pakket;
    try {
      return parseWidm(sessie.pakket.tekst).pakket;
    } catch {
      return null;
    }
  })();

  const pakketSpel = (() => {
    for (const opdracht of gelezenPakket?.opdrachten ?? []) {
      for (const tool of opdracht.tools) {
        if (tool.type === "pot" || tool.type === "spellen") return tool;
      }
    }
    return undefined;
  })();

  const PANEEL_VOOR_TOOL: Record<string, PaneelDeel> = {
    spelleider: "spelleider",
    timer: "timer",
    code: "code",
    mol: "mol",
    portofoon: "portofoon",
    hoofdkwartier: "hoofdkwartier",
    schermen: "schermen",
    test: "test",
    executie: "executie",
  };

  // Alleen panelen die echt in het pakket zitten, krijgen een schakelaar.
  const beschikbarePanelen = (() => {
    const uit = new Set<PaneelDeel>(["herinneringen"]);
    if (digitaal) {
      uit.add("deelnemers");
      uit.add("lobby");
      uit.add("fallback");
    }
    for (const opdracht of gelezenPakket?.opdrachten ?? []) {
      for (const tool of opdracht.tools) {
        const deel = PANEEL_VOOR_TOOL[tool.type];
        if (deel) uit.add(deel);
      }
    }
    return uit;
  })();

  function tekstWaarde(waarde: unknown): string {
    return typeof waarde === "string" ? waarde : "";
  }

  function getalWaarde(waarde: unknown): number {
    return typeof waarde === "number" && Number.isFinite(waarde) ? waarde : 0;
  }

  const beginAfvallers = (() => {
    const waarde = pakketSpel?.waarden.afvallers;
    if (Array.isArray(waarde)) {
      return waarde.filter((naam): naam is string => typeof naam === "string");
    }
    if (typeof waarde === "string" && waarde.trim()) {
      return waarde
        .split("|")
        .map((naam) => naam.trim())
        .filter(Boolean);
    }
    return [];
  })();

  const spellen = $derived(spellenSessieVanSessie(sessie));
  const pot = $derived(spellen?.state.pot ?? samenvatting.pot);
  const penningmeester = $derived(
    spellen?.state.penningmeester ||
      tekstWaarde(pakketSpel?.waarden.penningmeester),
  );
  const spellenAfvallers = $derived(
    spellen?.state.afgevallen ?? beginAfvallers,
  );
  const potDoel = $derived(
    samenvatting.potDoel > 0
      ? samenvatting.potDoel
      : getalWaarde(pakketSpel?.waarden.potdoel),
  );
  const alleAfvallers = $derived([
    ...new Set([
      ...afvallers,
      ...spellenAfvallers,
      ...samenvatting.afvallers,
    ]),
  ]);

  const DEEL_TEKST: Record<DashboardDeel, BerichtSleutel> = {
    timer: "dashboard.deel.timer",
    nu: "dashboard.deel.nu",
    pot: "dashboard.deel.pot",
    spelers: "dashboard.deel.spelers",
    opdrachten: "dashboard.deel.opdrachten",
    penningmeester: "dashboard.deel.penningmeester",
    afvallers: "dashboard.deel.afvallers",
    acties: "dashboard.deel.acties",
  };

  const PANEEL_TEKST: Record<PaneelDeel, BerichtSleutel> = {
    spelleider: "dashboard.paneel.spelleider",
    timer: "dashboard.paneel.timer",
    code: "dashboard.paneel.code",
    mol: "dashboard.paneel.mol",
    portofoon: "dashboard.paneel.portofoon",
    hoofdkwartier: "dashboard.paneel.hoofdkwartier",
    schermen: "dashboard.paneel.schermen",
    test: "dashboard.paneel.test",
    executie: "dashboard.paneel.executie",
    herinneringen: "dashboard.paneel.herinneringen",
    deelnemers: "dashboard.paneel.deelnemers",
    lobby: "dashboard.paneel.lobby",
    fallback: "dashboard.paneel.fallback",
  };

  const OPSLAG_DELEN = "pqwidm:v1:dashboard-delen";

  let kiezerOpen = $state(false);

  let delen = $state<Set<DashboardDeel>>(
    untrack(() => {
      if (typeof window === "undefined") {
        return new Set(STANDAARD_DASHBOARD_DELEN);
      }
      return leesDashboardDelen(standaardOpslag().lees(OPSLAG_DELEN));
    }),
  );

  function wissel(deel: DashboardDeel, aan: boolean): void {
    delen = wisselDashboardDeel(delen, deel, aan);
    standaardOpslag().schrijf(OPSLAG_DELEN, JSON.stringify([...delen]));
  }

  const statusTeksten: Record<DraaiboekStatus, BerichtSleutel> = {
    teDoen: "dashboard.status.teDoen",
    bezig: "dashboard.status.bezig",
    klaar: "dashboard.status.klaar",
    overgeslagen: "dashboard.status.overgeslagen",
  };

  const percent = $derived(
    potDoel > 0
      ? Math.min(100, Math.max(0, Math.round((pot / potDoel) * 100)))
      : 0,
  );

  /** Het draaiboek bestaat alleen als het pakket er een meebrengt. */
  const heeftDraaiboek = $derived((definitie?.draaiboek.length ?? 0) > 0);

  function typesVan(opdracht: DashboardOpdracht): string[] {
    return opdracht.tools.flatMap((tool) => tool.type ?? []);
  }

  function open(opdracht: DashboardOpdracht): void {
    void openBediening(typesVan(opdracht), heeftDraaiboek ? opdracht.id : "");
  }

  function start(opdracht: DashboardOpdracht): void {
    zetBedieningKlaar(typesVan(opdracht));
    onStartOpdracht(opdracht.id);
  }
</script>

<section class="dashboard" aria-labelledby="dashboard-kop">
  <header class="dashboard-kop">
    <div class="titelrij">
      <h1 id="dashboard-kop">
        <span class="pagina-icoon" aria-hidden="true"
          ><Icoon naam="paneel" maat={30} /></span
        >{t("dashboard.titel")}
        <Tooltip tekst={t("dashboard.uitleg")} />
      </h1>
      {#if samenvatting.naam}
        <span class="chip">{samenvatting.naam}</span>
      {/if}
      <button
        class="chip chip--knop"
        type="button"
        aria-expanded={kiezerOpen}
        aria-controls="dashboard-paneel-keuze"
        onclick={() => (kiezerOpen = !kiezerOpen)}
      >
        <Icoon naam="paneel" maat={16} />
        <span>{t("dashboard.delen.titel")}</span>
      </button>
    </div>

    {#if kiezerOpen}
      <div class="delen" id="dashboard-paneel-keuze">
        <p class="delen-uitleg">{t("dashboard.delen.uitleg")}</p>
        <div
          class="delen-groep"
          role="group"
          aria-label={t("dashboard.delen.dashboard")}
        >
          <span class="delen-kop">{t("dashboard.delen.dashboard")}</span>
          <div class="delen-lijst">
            {#each DASHBOARD_DELEN as deel (deel)}
              <label class="deel">
                <input
                  type="checkbox"
                  checked={delen.has(deel)}
                  onchange={(event) =>
                    wissel(deel, event.currentTarget.checked)}
                />
                <span>{t(DEEL_TEKST[deel])}</span>
              </label>
            {/each}
          </div>
        </div>

        {#if beschikbarePanelen.size > 0}
          <div
            class="delen-groep"
            role="group"
            aria-label={t("dashboard.delen.panelen")}
          >
            <span class="delen-kop">{t("dashboard.delen.panelen")}</span>
            <div class="delen-lijst">
              {#each PANEEL_DELEN as deel (deel)}
                {#if beschikbarePanelen.has(deel)}
                  <label class="deel">
                    <input
                      type="checkbox"
                      checked={$paneelDelen.has(deel)}
                      onchange={(event) =>
                        zetPaneelDeel(deel, event.currentTarget.checked)}
                    />
                    <span>{t(PANEEL_TEKST[deel])}</span>
                  </label>
                {/if}
              {/each}
            </div>
          </div>
        {/if}
      </div>
    {/if}
  </header>

  <PaneelBalk />

  {#if delen.has("timer")}
    <AvondTimer
      timer={avondTimer}
      onKies={onAvondTimerKies}
      onStart={onAvondTimerStart}
      onPauze={onAvondTimerPauze}
      onReset={onAvondTimerReset}
    />
  {/if}

  <div class="dash-grid">
    {#if delen.has("pot")}
    <article class="kaart pot-kaart" aria-labelledby="dashboard-pot-kop">
      <h2 id="dashboard-pot-kop">
        <span class="kop-icoon" aria-hidden="true"
          ><Icoon naam="geld" maat={18} /></span
        >{t("dashboard.pot")}
      </h2>
      <p class="pot-groot">{formatteerBedrag(pot)}</p>
      {#if potDoel > 0}
        <p class="meta">
          {t("dashboard.potVan", { bedrag: formatteerBedrag(potDoel) })}
        </p>
        <div
          class="pot-balk"
          role="progressbar"
          aria-valuemin="0"
          aria-valuemax={potDoel}
          aria-valuenow={pot}
          aria-valuetext={`${formatteerBedrag(pot)} ${t("dashboard.potVan", {
            bedrag: formatteerBedrag(potDoel),
          })}`}
        >
          <span style:width={`${percent}%`}></span>
        </div>
      {/if}
    </article>
    {/if}

    {#if delen.has("nu")}
    <article class="kaart nu-kaart op-nacht" aria-labelledby="dashboard-nu-kop">
      <span class="meta"
        >{samenvatting.actief ? t("dashboard.nu") : t("dashboard.volgende")}</span
      >
      <h2 id="dashboard-nu-kop">
        <span class="kop-icoon" aria-hidden="true"
          ><Icoon naam="play" maat={18} /></span
        >{samenvatting.actief?.naam ??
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
      {#if samenvatting.actief}
        <button class="knop knop--primair" type="button" onclick={() => open(samenvatting.actief!)}>
          {t("dashboard.naarBediening")}
        </button>
      {:else if samenvatting.volgende}
        <button class="knop knop--primair" type="button" onclick={() => start(samenvatting.volgende!)}>
          {t("dashboard.startDeze")}
        </button>
      {/if}
    </article>
    {/if}

    {#if delen.has("spelers")}
    <article class="kaart spelers-kaart" aria-labelledby="dashboard-spelers-kop">
      <h2 id="dashboard-spelers-kop">
        <span class="kop-icoon" aria-hidden="true"
          ><Icoon naam="personen" maat={18} /></span
        >{t("dashboard.spelers")}
      </h2>
      <SpelersLijst
        variant="groot"
        label={t("dashboard.spelers")}
        spelers={samenvatting.spelers.map((speler) => ({
          naam: speler.naam,
          kleur: sessie.spelers.find((item) => item.naam === speler.naam)?.kleur,
          afgevallen: alleAfvallers.includes(speler.naam),
          badges: alleAfvallers.includes(speler.naam)
            ? [{ tekst: t("dashboard.afgevallen"), toon: "fout" as const }]
            : [],
        }))}
      />
    </article>
    {/if}

    {#if delen.has("penningmeester")}
    <article
      class="kaart beheer-kaart"
      aria-labelledby="dashboard-penningmeester-kop"
    >
      <h2 id="dashboard-penningmeester-kop">
        <span class="kop-icoon" aria-hidden="true"
          ><Icoon naam="geld" maat={18} /></span
        >{t("spel.spellen.dashboard.penningmeester")}
      </h2>
      <p class="beheer-naam">
        {penningmeester || t("spel.spellen.dashboard.geenPenningmeester")}
      </p>
      <Tooltip tekst={t("spel.spellen.dashboard.penningmeester.uitleg")}>
        <a
          class="knop"
          href={linkVoor({ naam: "tool", id: "pot" })}
          onclick={(event) => volgLink(event, { naam: "tool", id: "pot" })}
        >
          {t("spel.spellen.dashboard.naarPot")}
        </a>
      </Tooltip>
    </article>
    {/if}

    {#if delen.has("afvallers")}
    <article
      class="kaart beheer-kaart"
      aria-labelledby="dashboard-spellen-afvallers-kop"
    >
      <h2 id="dashboard-spellen-afvallers-kop">
        <span class="kop-icoon" aria-hidden="true"
          ><Icoon naam="kruis" maat={18} /></span
        >{t("spel.spellen.dashboard.afvallers")}
      </h2>
      {#if alleAfvallers.length > 0}
        <ul class="afvallers-lijst">
          {#each alleAfvallers as naam (naam)}
            <li>{naam}</li>
          {/each}
        </ul>
      {:else}
        <p class="meta">{t("spel.spellen.dashboard.geenAfvallers")}</p>
      {/if}
      <Tooltip tekst={t("spel.spellen.dashboard.afvallers.uitleg")}>
        <a
          class="knop"
          href={linkVoor({ naam: "tool", id: "afvallers" })}
          onclick={(event) =>
            volgLink(event, { naam: "tool", id: "afvallers" })}
        >
          {t("spel.spellen.dashboard.naarAfvallers")}
        </a>
      </Tooltip>
    </article>
    {/if}
  </div>

  {#snippet dashboardOpdrachtenActies()}
    <span class="meta">
      {t("dashboard.klaarVan", {
        klaar: samenvatting.klaar,
        totaal: samenvatting.totaal,
      })}
    </span>
  {/snippet}

  {#if delen.has("opdrachten")}
  <Paneel
    klasse="kaart"
    id="dashboard-opdrachten-kop"
    titel={t("dashboard.opdrachten")}
    boven={t("modus.spelen")}
    icoon="lijst"
    acties={dashboardOpdrachtenActies}
  >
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
                  class="knop knop--gevaar"
                  type="button"
                  onclick={() => onStopOpdracht(opdracht.id)}
                >
                  {t("dashboard.opdrachtStop")}
                </button>
              {:else}
                <button
                  class="knop knop--primair"
                  type="button"
                  onclick={() => start(opdracht)}
                >
                  {t("dashboard.opdrachtStart")}
                </button>
              {/if}
              <button
                class="knop knop--klein"
                type="button"
                onclick={() => open(opdracht)}
              >
                {t("dashboard.opdrachtOpen")}
              </button>
            </div>
          </li>
        {/each}
      </ol>
    {/if}
  </Paneel>
  {/if}

  {@render children?.()}

  {#if delen.has("acties")}
  <div class="acties dashboard-afsluiten">
    <Tooltip tekst={t("dashboard.bewerk.uitleg")}>
      <button class="knop" type="button" onclick={onBewerk}>
        {t("dashboard.bewerk")}
      </button>
    </Tooltip>
    <button class="knop knop--gevaar" type="button" onclick={onStop}>
      {t("dashboard.stop")}
    </button>
    <button class="knop knop--primair" type="button" onclick={onAfronden}>
      {t("dashboard.afronden")}
    </button>
  </div>
  {/if}
</section>

<style>
  .dashboard {
    display: grid;
    gap: 2.5rem;
    min-inline-size: 0;
    margin-block-end: 2.75rem;
  }

  .dashboard-kop {
    display: grid;
    gap: 1rem;
    min-inline-size: 0;
  }

  h1 {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    margin: 0;
    font-size: clamp(2rem, 5vw, 2.8rem);
    line-height: 1.1;
  }

  .pagina-icoon {
    display: inline-flex;
    color: var(--thema-accent);
  }

  h2 {
    margin: 0;
    font-size: clamp(1.2rem, 2.6vw, 1.45rem);
  }

  .titelrij {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem 0.9rem;
    min-inline-size: 0;
  }

  .chip {
    display: inline-flex;
    align-items: center;
    max-inline-size: 100%;
    padding: 0.3rem 0.65rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 999px;
    color: var(--thema-tekst-zwak);
    font-size: 0.85rem;
    overflow-wrap: anywhere;
  }

  .chip--knop {
    margin-inline-start: auto;
    min-block-size: 2.6rem;
    padding: 0.3rem 0.8rem;
    gap: 0.55rem;
    border-color: var(--thema-accent);
    background: var(--thema-accent-zacht);
    color: var(--thema-tekst);
    font: inherit;
    font-size: 0.9rem;
    font-weight: 650;
    cursor: pointer;
    transition:
      background-color 0.18s ease,
      border-color 0.18s ease;
  }

  .chip--knop:hover {
    border-color: var(--thema-tekst);
  }

  .chip--knop[aria-expanded="true"] {
    border-color: var(--thema-accent);
    background: var(--thema-accent);
    color: var(--thema-accent-tekst);
  }

  .delen {
    display: grid;
    gap: 1rem;
    max-inline-size: 52rem;
    min-inline-size: 0;
    padding: 1rem 1.15rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.75rem;
    background: var(--thema-paneel);
  }

  .delen-uitleg {
    margin: 0;
    color: var(--thema-tekst-zwak);
    font-size: 0.9rem;
    line-height: 1.5;
  }

  .delen-groep {
    display: grid;
    gap: 0.5rem;
    margin-block-start: 1rem;
  }

  .delen-kop {
    color: var(--thema-tekst-zwak);
    font-size: 0.78rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  .delen-lijst {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
    gap: 0.35rem 1rem;
  }

  .deel {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-block-size: 2.75rem;
    min-inline-size: 0;
  }

  .deel input {
    flex: 0 0 auto;
    inline-size: 1.15rem;
    block-size: 1.15rem;
    margin: 0;
    accent-color: var(--thema-accent);
  }

  .deel span {
    line-height: 1.35;
    overflow-wrap: anywhere;
  }

  .kop-icoon {
    display: inline-flex;
    margin-inline-end: 0.45rem;
    color: var(--thema-accent);
    vertical-align: -0.1em;
  }

  .dash-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
    gap: 1.25rem;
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
.nu-kaart .knop,
.beheer-kaart .knop {
    justify-self: start;
}

  .beheer-naam {
    margin: 0;
    font-family: var(--thema-font-cijfers);
    font-size: clamp(1.6rem, 4vw, 2.2rem);
    line-height: 1.1;
    overflow-wrap: anywhere;
  }

  .afvallers-lijst {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .afvallers-lijst li {
    padding: 0.3rem 0.6rem;
    border: 1px solid var(--thema-gevaar);
    border-radius: 999px;
    color: var(--thema-gevaar);
    font-size: 0.85rem;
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
    .chip--knop {
      margin-inline-start: 0;
      inline-size: 100%;
      justify-content: center;
    }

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

  /* Wat nu aan de beurt is krijgt de schijnwerper. */
  .nu-kaart {
    grid-column: 1 / -1;
    order: -1;
    gap: 0.9rem;
    padding: clamp(1.5rem, 5vw, 2.75rem);
    border: 0;
    border-radius: 1.75rem;
    background:
      radial-gradient(circle at 90% 0%, rgb(255 194 71 / 0.32), transparent 42%),
      linear-gradient(150deg, var(--nacht-licht), var(--nacht) 70%);
    color: #fff;
    box-shadow: 0 1.5rem 3rem -1.5rem var(--nacht);
  }

  .nu-kaart h2 {
    color: #fff;
    font-size: clamp(2rem, 6vw, 3rem);
  }

  .nu-kaart p {
    max-inline-size: 36rem;
    margin: 0;
    color: rgb(255 255 255 / 0.9);
    font-size: 1.1rem;
  }

  .nu-kaart > .meta,
  .nu-kaart .kop-icoon {
    color: var(--goud);
    font-weight: 800;
  }
</style>
