<script lang="ts">
  import { onMount } from "svelte";
  import type { WidmSessieBestand } from "../core/formaten/sessie";
  import { beschikbareTalen, t } from "../core/i18n";
  import {
    STANDAARD_IDS,
    huidigThema,
    lijstEigenThemas,
    standaardThemaData,
  } from "../core/thema";
  import { bouwThemaKeuzes, type ThemaNaam } from "./thema-keuzes";
  import { linkVoor, volgLink } from "./router";
  import { BRAND } from "../brand";
  import { APP_VERSIE } from "../versie";
  import OverProject from "./OverProject.svelte";
  import { toolNaam } from "../tools/meta-teksten";
  import type { ToolMeta } from "../core/types";
  import {
    formatteerBytes,
    zelftest,
    type AppInstellingen,
    type Beweging,
    type ZelftestRegel,
  } from "./instellingen";
  import "./teksten/sessie";
  import "./teksten/sessie-en-lader";

  interface Props {
    sessies: WidmSessieBestand[];
    themaId: string;
    instellingen: AppInstellingen;
    builtins?: ToolMeta[];
    onThema: (id: string) => void;
    onInstellingen: (next: AppInstellingen) => void;
    onExportAlles: () => void;
    onWisAlles: () => void;
  }

  let {
    sessies,
    themaId,
    instellingen,
    builtins = [],
    onThema,
    onInstellingen,
    onExportAlles,
    onWisAlles,
  }: Props = $props();

  let opslag = $state<{ gebruikt: number; totaal: number } | null>(null);
  let opslagFout = $state(false);
  let zelftestRegels = $state<ZelftestRegel[] | null>(null);
  let eigenThemas = $state<ThemaNaam[]>([]);

  const STANDAARD_THEMAS: ThemaNaam[] = STANDAARD_IDS.map((id) => ({
    id,
    naam: standaardThemaData(id)?.naam ?? id,
  }));

  let themaKeuzes = $derived.by(() => {
    const actief = huidigThema();
    return bouwThemaKeuzes(STANDAARD_THEMAS, eigenThemas, {
      id: themaId,
      naam: actief?.id === themaId ? actief.thema.naam : themaId,
    });
  });

  onMount(() => {
    void leesOpslag();
    void leesEigenThemas();
  });

  async function leesEigenThemas(): Promise<void> {
    try {
      eigenThemas = (await lijstEigenThemas()).map((thema) => ({
        id: thema.id,
        naam: thema.naam,
      }));
    } catch {
      // Zonder opslag blijven de standaardthema's werken.
    }
  }

  async function leesOpslag(): Promise<void> {
    try {
      const schatting = await navigator.storage?.estimate?.();
      if (schatting?.usage !== undefined && schatting.quota !== undefined) {
        opslag = { gebruikt: schatting.usage, totaal: schatting.quota };
      } else {
        opslagFout = true;
      }
    } catch {
      opslagFout = true;
    }
  }

  function wijzig(wijziging: Partial<AppInstellingen>): void {
    onInstellingen({ ...instellingen, ...wijziging });
  }

  function wisselSnel(id: string, aan: boolean): void {
    const huidig = instellingen.quickAccess;
    const volgende = aan
      ? [...huidig.filter((item) => item !== id), id]
      : huidig.filter((item) => item !== id);
    wijzig({ quickAccess: volgende.slice(0, 8) });
  }

  function testtoon(): void {
    if (!instellingen.geluid) return;
    try {
      const context = new AudioContext();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      gain.gain.value = instellingen.volume * 0.2;
      oscillator.frequency.value = 440;
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.18);
      oscillator.addEventListener("ended", () => void context.close());
    } catch {
      // Geen audio in deze browser; de knop doet dan niets.
    }
  }

  function bevestigWissen(): void {
    if (!window.confirm(t("instellingen.wisAlles.eerste"))) return;
    if (!window.confirm(t("instellingen.wisAlles.tweede"))) return;
    onWisAlles();
  }

  let wakeLockBeschikbaar = $derived(
    typeof navigator !== "undefined" && "wakeLock" in navigator,
  );
</script>

<section class="instellingen" aria-labelledby="instellingen-kop">
  <span class="meta">{t("app.nav.settings")}</span>
  <h1 id="instellingen-kop">{t("instellingen.titel")}</h1>
  <p class="tool-intro">{t("instellingen.intro")}</p>

  <section class="instellingen-blok" aria-labelledby="weergave-kop">
    <h2 id="weergave-kop">{t("instellingen.weergave")}</h2>

    <label class="instelling-rij">
      <span>{t("instellingen.taal")}</span>
      <select
        aria-label={t("instellingen.taal")}
        value={instellingen.taal}
        onchange={(event) =>
          wijzig({ taal: (event.currentTarget as HTMLSelectElement).value })}
      >
        <option value="systeem">{t("instellingen.taal.systeem")}</option>
        {#each beschikbareTalen() as taal (taal.code)}
          <option value={taal.code}>{taal.naam}</option>
        {/each}
      </select>
    </label>
    <p class="muted">{t("instellingen.taal.uitleg")}</p>

    <label class="instelling-rij">
      <span>{t("instellingen.thema")}</span>
      <select
        value={themaId}
        onchange={(event) => onThema((event.currentTarget as HTMLSelectElement).value)}
      >
        {#each themaKeuzes as thema (thema.id)}
          <option value={thema.id}>
            {thema.naam}{thema.soort === "eigen"
              ? ` · ${t("instellingen.thema.eigen")}`
              : ""}
          </option>
        {/each}
      </select>
    </label>

    <label class="instelling-rij">
      <span>{t("instellingen.groteTekst")}</span>
      <input
        type="checkbox"
        checked={instellingen.groteTekst}
        onchange={(event) =>
          wijzig({ groteTekst: (event.currentTarget as HTMLInputElement).checked })}
      />
    </label>

    <label class="instelling-rij">
      <span>{t("instellingen.notificaties")}</span>
      <input
        type="checkbox"
        checked={instellingen.notificaties}
        onchange={(event) =>
          wijzig({
            notificaties: (event.currentTarget as HTMLInputElement).checked,
          })}
      />
    </label>
    <p class="muted">{t("instellingen.notificaties.uitleg")}</p>

    <label class="instelling-rij">
      <span>{t("instellingen.uitlegOpen")}</span>
      <input
        type="checkbox"
        checked={instellingen.uitlegOpen}
        onchange={(event) =>
          wijzig({ uitlegOpen: (event.currentTarget as HTMLInputElement).checked })}
      />
    </label>
    <p class="muted">{t("instellingen.uitlegOpen.uitleg")}</p>

    <label class="instelling-rij">
      <span>{t("instellingen.beweging")}</span>
      <select
        value={instellingen.beweging}
        onchange={(event) =>
          wijzig({
            beweging: (event.currentTarget as HTMLSelectElement).value as Beweging,
          })}
      >
        <option value="systeem">{t("instellingen.beweging.systeem")}</option>
        <option value="aan">{t("instellingen.beweging.aan")}</option>
        <option value="uit">{t("instellingen.beweging.uit")}</option>
      </select>
    </label>
  </section>

  <section class="instellingen-blok" aria-labelledby="snel-kop">
    <h2 id="snel-kop">{t("instellingen.snel.titel")}</h2>
    <p>{t("instellingen.snel.uitleg")}</p>
    {#if builtins.length === 0}
      <p class="muted">{t("instellingen.snel.leeg")}</p>
    {:else}
      <div class="snel-lijst">
        {#each builtins as tool (tool.id)}
          {@const gekozen = instellingen.quickAccess.includes(tool.id)}
          <label class="snel-item" class:is-gekozen={gekozen}>
            <input
              type="checkbox"
              checked={gekozen}
              disabled={!gekozen && instellingen.quickAccess.length >= 8}
              aria-label={t("instellingen.snel.kies", { naam: toolNaam(tool.id) })}
              onchange={(event) =>
                wisselSnel(tool.id, event.currentTarget.checked)}
            />
            <span>{toolNaam(tool.id)}</span>
          </label>
        {/each}
      </div>
    {/if}
  </section>

  <section class="instellingen-blok" aria-labelledby="geluid-kop">
    <h2 id="geluid-kop">{t("instellingen.geluid")}</h2>
    <label class="instelling-rij">
      <span>{t("instellingen.geluidAan")}</span>
      <input
        type="checkbox"
        checked={instellingen.geluid}
        onchange={(event) =>
          wijzig({ geluid: (event.currentTarget as HTMLInputElement).checked })}
      />
    </label>
    <label class="instelling-rij">
      <span>{t("instellingen.volume")}</span>
      <input
        type="range"
        min="0"
        max="1"
        step="0.05"
        value={instellingen.volume}
        disabled={!instellingen.geluid}
        oninput={(event) =>
          wijzig({
            volume: Number((event.currentTarget as HTMLInputElement).value),
          })}
      />
    </label>
    <button class="knop" type="button" onclick={testtoon}>
      {t("instellingen.testtoon")}
    </button>
  </section>

  <section class="instellingen-blok" aria-labelledby="spel-kop">
    <h2 id="spel-kop">{t("instellingen.spel")}</h2>
    <label class="instelling-rij">
      <span>{t("instellingen.wakeLock")}</span>
      <input
        type="checkbox"
        checked={instellingen.wakeLock}
        disabled={!wakeLockBeschikbaar}
        onchange={(event) =>
          wijzig({ wakeLock: (event.currentTarget as HTMLInputElement).checked })}
      />
    </label>
    <label class="instelling-rij">
      <span>{t("instellingen.projectorVeilig")}</span>
      <input
        type="checkbox"
        checked={instellingen.projectorVeilig}
        onchange={(event) =>
          wijzig({
            projectorVeilig: (event.currentTarget as HTMLInputElement).checked,
          })}
      />
    </label>
    <label class="instelling-rij">
      <span>{t("instellingen.alleenLokaal")}</span>
      <input
        type="checkbox"
        checked={instellingen.alleenLokaal}
        onchange={(event) =>
          wijzig({
            alleenLokaal: (event.currentTarget as HTMLInputElement).checked,
          })}
      />
    </label>
    <p class="meta">{t("instellingen.alleenLokaal.uitleg")}</p>
    <label class="instelling-rij">
      <span>{t("instellingen.mediaVanSpelers")}</span>
      <input
        type="checkbox"
        checked={instellingen.mediaVanSpelers}
        onchange={(event) =>
          wijzig({
            mediaVanSpelers: (event.currentTarget as HTMLInputElement).checked,
          })}
      />
    </label>
    <p class="meta">{t("instellingen.mediaVanSpelers.uitleg")}</p>
  </section>

  <section class="instellingen-blok" aria-labelledby="data-kop">
    <h2 id="data-kop">{t("instellingen.data")}</h2>
    <p>{t("instellingen.sessies", { aantal: sessies.length })}</p>
    {#if opslag}
      <p>
        {t("instellingen.opslag", {
          gebruikt: formatteerBytes(opslag.gebruikt),
          totaal: formatteerBytes(opslag.totaal),
        })}
      </p>
    {:else if opslagFout}
      <p>{t("instellingen.opslagOnbekend")}</p>
    {/if}
    <div class="acties">
      <button
        class="knop"
        type="button"
        disabled={sessies.length === 0}
        onclick={onExportAlles}
      >
        {t("instellingen.exportAlles")}
      </button>
      <button class="knop knop--gevaar" type="button" onclick={bevestigWissen}>
        {t("instellingen.wisAlles")}
      </button>
    </div>
    <p class="meta">{t("instellingen.wisAlles.uitleg")}</p>
  </section>

  <section class="instellingen-blok" aria-labelledby="info-kop">
    <h2 id="info-kop">{t("instellingen.info")}</h2>
    <p>{t("instellingen.versie", { versie: APP_VERSIE })} · {BRAND.name}</p>
    <details>
      <summary>{t("instellingen.changelog")}</summary>
      <p>{t("instellingen.changelog.tekst")}</p>
    </details>
    <OverProject />
    <details>
      <summary>{t("instellingen.privacy")}</summary>
      <p>{t("instellingen.privacy.tekst")}</p>
    </details>
    <h3>{t("instellingen.zelftest")}</h3>
    <button
      class="knop"
      type="button"
      onclick={() => (zelftestRegels = zelftest())}
    >
      {t("instellingen.zelftest")}
    </button>
    {#if zelftestRegels}
      <ul class="zelftest">
        {#each zelftestRegels as regel (regel.naam)}
          <li class:is-fout={!regel.ok}>
            <strong>{t(regel.naam)}</strong>: {t(regel.detail)}
          </li>
        {/each}
      </ul>
    {/if}
    <p>
      <a class="knop" href={BRAND.docs} target="_blank" rel="noreferrer">
        {t("instellingen.help")}
      </a>
    </p>
  </section>
</section>

<style>
  .instellingen {
    display: grid;
    gap: 1rem;
    max-inline-size: 58rem;
    min-width: 0;
  }

  .instellingen h1 {
    margin: 0;
    font-size: clamp(1.7rem, 5vw, 2.5rem);
  }

  .instellingen-blok {
    display: grid;
    gap: 0.65rem;
    min-width: 0;
    padding: 1.1rem 1.25rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.75rem;
    background: var(--thema-paneel);
  }

  .instellingen-blok h2 {
    margin: 0;
    font-size: 1.15rem;
  }

  .instellingen-blok p {
    margin: 0;
    line-height: 1.5;
  }

  .instelling-rij {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
  }

  .instelling-rij select,
  .instelling-rij input[type="range"] {
    flex: 1 1 12rem;
    max-inline-size: 20rem;
    min-width: 0;
    padding: 0.45rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.35rem;
    background: var(--thema-achtergrond);
    color: var(--thema-tekst);
    font: inherit;
  }

  .instelling-rij input[type="checkbox"] {
    inline-size: 1.25rem;
    block-size: 1.25rem;
    accent-color: var(--thema-accent);
  }

  .instellingen-blok > .knop {
    justify-self: start;
  }

  .snel-lijst {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
    gap: 0.6rem;
    min-width: 0;
  }

  .snel-item {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    min-height: 2.75rem;
    padding: 0.55rem 0.7rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.45rem;
    background: var(--thema-achtergrond);
    cursor: pointer;
  }

  .snel-item.is-gekozen {
    border-color: var(--thema-accent);
    background: var(--thema-accent-zacht);
  }

  .snel-item input {
    inline-size: 1.2rem;
    block-size: 1.2rem;
    accent-color: var(--thema-accent);
  }

  .knop--gevaar {
    border-color: var(--thema-gevaar);
    color: var(--thema-gevaar);
  }

  .zelftest {
    margin: 0;
    padding-inline-start: 1.2rem;
    line-height: 1.6;
  }

  .zelftest .is-fout {
    color: var(--thema-gevaar);
  }
</style>
