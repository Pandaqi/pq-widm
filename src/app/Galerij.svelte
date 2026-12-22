<script lang="ts">
  import { themaNaam } from "./thema-hulp";
  import { t } from "../core/i18n";
  import {
    filterPakketten,
    sorteerPakketten,
    uniekeTags,
    uniekeTools,
    type DuurFilter,
    type SpelersFilter,
  } from "../core/pakketten/galerij";
  import { pakketStatus, type PakketKaart } from "../core/pakketten/meta";
  import Icoon from "./Icoon.svelte";
  import "./teksten/pakketten";
  import "./teksten/pakketten-en-lader";
  import Paneel from "./Paneel.svelte";

  interface Props {
    kaarten: PakketKaart[];
    geopend: Set<string>;
    onBekijk: (id: string) => void;
    onStart: (id: string) => void;
    onKopieer: (id: string) => void;
    onImportKlik: () => void;
  }

  let { kaarten, geopend, onBekijk, onStart, onKopieer, onImportKlik }: Props =
    $props();

  let zoek = $state("");
  let duur = $state<DuurFilter | "">("");
  let spelers = $state<SpelersFilter | "">("");
  let tool = $state("");
  let tag = $state("");
  let alleenCode = $state(false);

  const alleTools = $derived(uniekeTools(kaarten));
  const alleTags = $derived(uniekeTags(kaarten));

  // De drie meegeleverde pakketten zijn een stappenplan: eerst het kleinste
  // pakket, daarna een volledige avond, daarna alles.
  const STAP_VOLGORDE = ["leeg", "klassiek", "demo"];

  function stapVan(kaart: PakketKaart): number {
    const index = STAP_VOLGORDE.indexOf(kaart.groep ?? "");
    return index < 0 ? 0 : index + 1;
  }

  const zichtbaar = $derived.by(() => {
    const lijst = sorteerPakketten(
      filterPakketten(kaarten, {
        zoek,
        ...(duur ? { duur } : {}),
        ...(spelers ? { spelers } : {}),
        ...(tool ? { tool } : {}),
        ...(tag ? { tag } : {}),
        alleenCode,
      }),
    );
    return [...lijst].sort((a, b) => {
      const sa = stapVan(a) || 99;
      const sb = stapVan(b) || 99;
      return sa - sb || a.naam.localeCompare(b.naam, "nl", { sensitivity: "base" });
    });
  });

  function duurTekst(milliseconden?: number): string {
    if (milliseconden === undefined) return t("pakket.galerij.duurOnbekend");
    const minuten = Math.round(milliseconden / 60000);
    if (minuten < 60) return `${minuten} min`;
    const uren = Math.floor(minuten / 60);
    const rest = minuten % 60;
    return rest === 0 ? `${uren} uur` : `${uren} uur ${rest} min`;
  }

</script>

<Paneel
  klasse="galerij"
  id="galerij-kop"
  titel={t("pakket.galerij.titel")}
  icoon="trofee"
  lokker={t("hub.lokker.galerij")}
  standaardDicht
>
  <p class="stappenplan">{t("pakket.stap.intro")}</p>

  <p class="meta">{t("pakket.galerij.intro")}</p>

  <div class="galerij-filters">
    <label class="galerij-zoek">
      <span class="visueel-verborgen">{t("pakket.galerij.zoek")}</span>
      <input
        type="search"
        placeholder={t("pakket.galerij.zoek")}
        bind:value={zoek}
        autocomplete="off"
      />
    </label>

    <details class="galerij-meer">
      <summary>{t("pakket.galerij.meerFilters")}</summary>
      <div class="galerij-meer-velden">
    <label>
      <span>{t("pakket.galerij.duur")}</span>
      <select bind:value={duur}>
        <option value="">{t("pakket.galerij.alles")}</option>
        <option value="kort">{t("pakket.galerij.duur.kort")}</option>
        <option value="midden">{t("pakket.galerij.duur.midden")}</option>
        <option value="lang">{t("pakket.galerij.duur.lang")}</option>
      </select>
    </label>

    <label>
      <span>{t("pakket.galerij.spelers")}</span>
      <select bind:value={spelers}>
        <option value="">{t("pakket.galerij.alles")}</option>
        <option value="klein">{t("pakket.galerij.spelers.klein")}</option>
        <option value="normaal">{t("pakket.galerij.spelers.normaal")}</option>
        <option value="groot">{t("pakket.galerij.spelers.groot")}</option>
      </select>
    </label>

    <label>
      <span>{t("pakket.galerij.tool")}</span>
      <select bind:value={tool}>
        <option value="">{t("pakket.galerij.alles")}</option>
        {#each alleTools as naam (naam)}
          <option value={naam}>{naam}</option>
        {/each}
      </select>
    </label>

    <label>
      <span>{t("pakket.galerij.tag")}</span>
      <select bind:value={tag}>
        <option value="">{t("pakket.galerij.alles")}</option>
        {#each alleTags as naam (naam)}
          <option value={naam}>{naam}</option>
        {/each}
      </select>
    </label>

    <label class="galerij-code">
      <input type="checkbox" bind:checked={alleenCode} />
      <span>{t("pakket.galerij.code")}</span>
    </label>
      </div>
    </details>

    <div class="galerij-import">
      <button class="knop" type="button" onclick={onImportKlik}>
        {t("pakket.galerij.importeer")}
      </button>
    </div>
  </div>

  {#if zichtbaar.length === 0}
    <p class="galerij-leeg">{t("pakket.galerij.geen")}</p>
  {:else}
    <div class="galerij-kaarten">
      {#each zichtbaar as kaart (kaart.id)}
        {@const status = pakketStatus(kaart)}
        <article class="galerij-kaart">
          <div class={`galerij-omslag galerij-omslag--${stapVan(kaart)}`}>
            <span class="galerij-duur">{duurTekst(kaart.duur)}</span>
            <Icoon
              naam={stapVan(kaart) === 1
                ? "toevoegen"
                : stapVan(kaart) === 2
                  ? "gereedschap"
                  : "trofee"}
              maat={54}
            />
          </div>
          <div class="galerij-badges">
            {#if stapVan(kaart) > 0}
              <span class="badge badge--stap">
                <Icoon
                  naam={stapVan(kaart) === 1
                    ? "toevoegen"
                    : stapVan(kaart) === 2
                      ? "gereedschap"
                      : "trofee"}
                  maat={14}
                />
                {t("pakket.stap.kort", { nummer: stapVan(kaart) })}
              </span>
            {/if}
            {#if status.nieuw}<span class="badge badge--nieuw">{t("pakket.nieuw")}</span>{/if}
            {#if status.bijgewerkt}<span class="badge">{t("pakket.update")}</span>{/if}
            {#if geopend.has(kaart.groep ?? kaart.id)}
              <span class="badge">{t("pakket.galerij.open")}</span>
            {/if}
          </div>

          <h3>{kaart.naam}</h3>
          {#if stapVan(kaart) === 1}
            <p class="stap-hint">{t("pakket.stap.1.uitleg")}</p>
          {:else if stapVan(kaart) === 2}
            <p class="stap-hint">{t("pakket.stap.2.uitleg")}</p>
          {:else if stapVan(kaart) === 3}
            <p class="stap-hint">{t("pakket.stap.3.uitleg")}</p>
          {/if}
          {#if kaart.beschrijving}<p class="galerij-tekst">{kaart.beschrijving}</p>{/if}

          <p class="galerij-meta">
            {t("eenheid.speler", { aantal: kaart.spelers })}
            <span aria-hidden="true">·</span>
            {t("eenheid.opdracht", { aantal: kaart.opdrachten })}
          </p>
          <p class="galerij-meta">{t("pakket.galerij.thema", { thema: themaNaam(kaart.thema) })}</p>

          <details class="galerij-info">
            <summary>{t("pakket.galerij.info")}</summary>
          {#if kaart.toolNamen.length > 0}
            <p class="galerij-tools">{kaart.toolNamen.join(" · ")}</p>
          {/if}
          {#if kaart.tags.length > 0}
            <p class="galerij-tags">{t("pakket.galerij.tags", { tags: kaart.tags.join(", ") })}</p>
          {/if}
          {#if kaart.licentie}
            <p class="galerij-licentie">{t("pakket.licentie", { licentie: kaart.licentie })}</p>
          {/if}

          </details>

          <div class="galerij-acties">
            <button class="knop" type="button" onclick={() => onBekijk(kaart.id)}>
              {t("pakket.galerij.bekijk")}
            </button>
            <button
              class="knop knop--primair"
              type="button"
              onclick={() => onStart(kaart.id)}
            >
              {t("pakket.galerij.start")}
            </button>
            <button class="knop" type="button" onclick={() => onKopieer(kaart.id)}>
              {t("pakket.galerij.kopieer")}
            </button>
          </div>
        </article>
      {/each}
    </div>
  {/if}

  <p class="galerij-meta">{t("pakket.galerij.meer")}</p>
</Paneel>

<style>
  .galerij-meer {
    flex: 1 1 100%;
  }

  .galerij-meer-velden {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    gap: 0.75rem 1rem;
    padding-block-start: 0.75rem;
  }

  :global(.galerij) {
    display: grid;
    gap: 1.75rem;
    min-width: 0;
  }

  .galerij-filters {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem 1rem;
    align-items: end;
    padding: 1.25rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.75rem;
    background: var(--thema-paneel);
    min-width: 0;
  }

  .galerij-filters label {
    display: grid;
    gap: 0.35rem;
    min-width: 0;
    font-size: 0.85rem;
    font-weight: 700;
  }

  .galerij-zoek {
    flex: 1 1 16rem;
  }

  .galerij-filters input[type="search"],
  .galerij-filters select {
    min-height: 2.6rem;
    padding: 0.45rem 0.6rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.4rem;
    background: var(--thema-achtergrond);
    color: var(--thema-tekst);
    font: inherit;
  }

  .galerij-code {
    display: flex !important;
    grid-auto-flow: column;
    justify-content: start;
    align-items: center;
    gap: 0.5rem;
    min-height: 2.6rem;
    font-weight: 400 !important;
  }

  .galerij-code input {
    inline-size: 1.15rem;
    block-size: 1.15rem;
    accent-color: var(--thema-accent);
  }

  .galerij-import {
    margin-inline-start: auto;
  }

  .galerij-kaarten {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
    gap: 1.25rem;
    min-width: 0;
  }

  .galerij-kaart {
    display: grid;
    gap: 0.75rem;
    align-content: start;
    min-width: 0;
    padding: 1.5rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.75rem;
    background: var(--thema-paneel);
  }

  .galerij-kaart h3 {
    margin: 0;
    font-size: 1.35rem;
    overflow-wrap: anywhere;
  }

  .galerij-badges {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .badge {
    padding: 0.15rem 0.5rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 999px;
    color: var(--thema-tekst-zwak);
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .badge--nieuw {
    border-color: var(--thema-accent);
    color: var(--thema-accent);
  }

  .badge--stap {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    border-color: var(--thema-accent);
    background: var(--thema-accent-zacht);
    color: var(--thema-tekst);
    font-weight: 700;
  }

  .stappenplan {
    margin: 0;
    padding: 0.9rem 1.15rem;
    border-left: 3px solid var(--thema-accent);
    background: var(--thema-paneel);
    line-height: 1.55;
  }

  .stap-hint {
    margin: 0;
    color: var(--thema-accent);
    font-size: 0.85rem;
    font-weight: 650;
  }

  .galerij-tekst {
    margin: 0;
    line-height: 1.55;
    overflow-wrap: anywhere;
  }

  .galerij-meta,
  .galerij-tags,
  .galerij-licentie {
    margin: 0;
    color: var(--thema-tekst-zwak);
    font-size: 0.85rem;
    line-height: 1.5;
  }

  .galerij-meta span {
    margin: 0 0.3rem;
  }

  .galerij-tools {
    margin: 0;
    font-size: 0.9rem;
    overflow-wrap: anywhere;
  }

  .galerij-acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-block-start: 0.25rem;
  }

  .galerij-leeg {
    margin: 0;
    padding: 1.25rem;
    border-inline-start: 3px solid var(--thema-waarschuwing);
    background: var(--thema-paneel-2);
  }

  .visueel-verborgen {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @media (max-width: 40rem) {
    .galerij-filters {
      padding: 1rem;
    }

    .galerij-import {
      margin-inline-start: 0;
      inline-size: 100%;
    }
.galerij-import .knop {
      inline-size: 100%;
}
  }

  /* Een omslag per avond: in een oogopslag zie je het verschil. */
  .galerij-kaart {
    overflow: hidden;
    border: 0;
    border-radius: 1.5rem;
    box-shadow: var(--zweef);
    transition: translate 0.18s ease;
  }

  .galerij-kaart:hover {
    translate: 0 -4px;
  }

  .galerij-omslag {
    position: relative;
    display: grid;
    place-items: center;
    min-block-size: 8rem;
    margin: -1.5rem -1.5rem 0.25rem;
    color: #fff;
    background: linear-gradient(140deg, var(--nacht-licht), var(--nacht));
  }

  .galerij-omslag--1 {
    background: linear-gradient(140deg, #ff9a7a, #c2366b);
  }

  .galerij-omslag--2 {
    background: linear-gradient(140deg, #2bb3a3, #134e6f);
  }

  .galerij-omslag--3 {
    background: linear-gradient(140deg, #7a4be8, #241456);
  }

  .galerij-duur {
    position: absolute;
    inset-block-end: 0.75rem;
    inset-inline-end: 0.75rem;
    padding: 0.2rem 0.7rem;
    border-radius: 999px;
    background: rgb(0 0 0 / 0.45);
    font-size: 0.8rem;
    font-weight: 800;
  }

  .galerij-info > summary {
    font-size: 0.9rem;
  }

  .galerij-acties .knop--primair {
    order: -1;
    flex: 1 1 100%;
  }
</style>
