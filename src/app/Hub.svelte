<script lang="ts">
  import { IMPORT_ACCEPT } from "../core/bestandsnamen";
  import type { WidmSessieBestand } from "../core/formaten/sessie";
  import { t } from "../core/i18n";
  import { linkVoor, volgLink } from "./router";
  import type { ToolMeta } from "../core/types";
  import type { PakketKaart } from "../core/pakketten/meta";
  import { telTools } from "./pakket-import";
  import {
    toolBlurb,
    toolFamilie,
    toolNaam,
    toolTags,
  } from "../tools/meta-teksten";
  import type { PakketRecord } from "./types";
  import Galerij from "./Galerij.svelte";
  import Onboarding from "./Onboarding.svelte";
  import SessiePaneel from "./SessiePaneel.svelte";
  import type { SessieActie } from "./sessie-acties";
  import "./teksten/sessie";
  import "./teksten/sessie-en-lader";

  interface Props {
    pakketten: PakketRecord[];
    builtins: ToolMeta[];
    sessies: WidmSessieBestand[];
    actieveSessieId: string | null;
    importBezig: boolean;
    toonOnboarding: boolean;
    galerijKaarten: PakketKaart[];
    galerijGeopend: Set<string>;
    codeOntbreekt: (sessie: WidmSessieBestand) => boolean;
    onImport: (file: File) => void;
    onSessieActie: (actie: SessieActie, id: string) => void;
    onDemo: () => void;
    onOnboardingSluit: () => void;
    onGalerijBekijk: (id: string) => void;
    onGalerijStart: (id: string) => void;
    onGalerijKopieer: (id: string) => void;
  }

  let {
    pakketten = [],
    builtins = [],
    sessies = [],
    actieveSessieId = null,
    importBezig = false,
    toonOnboarding = false,
    galerijKaarten = [],
    galerijGeopend = new Set<string>(),
    codeOntbreekt,
    onImport,
    onSessieActie,
    onDemo,
    onOnboardingSluit,
    onGalerijBekijk,
    onGalerijStart,
    onGalerijKopieer,
  }: Props = $props();

  let bestandInvoer: HTMLInputElement;
  let sleepActief = $state(false);
  let zoek = $state("");

  let zichtbareTools = $derived.by(() => {
    const term = zoek.trim().toLowerCase();
    if (!term) return builtins;
    return builtins.filter((tool) =>
      `${toolNaam(tool.id)} ${toolBlurb(tool.id)} ${toolFamilie(tool.id)} ${toolTags(tool.id).join(" ")}`
        .toLowerCase()
        .includes(term),
    );
  });

  let doorgaan = $derived.by(() => {
    const actief = sessies.find((sessie) => sessie.id === actieveSessieId);
    if (actief) return actief;
    return [...sessies]
      .filter((sessie) => sessie.status !== "gearchiveerd")
      .sort((a, b) => b.bijgewerkt.localeCompare(a.bijgewerkt))[0];
  });

  let archief = $derived(
    sessies.filter((sessie) => sessie.status === "gearchiveerd"),
  );

  function kiesBestand(event: Event): void {
    const invoer = event.currentTarget as HTMLInputElement;
    const bestand = invoer.files?.[0];
    if (bestand) onImport(bestand);
    invoer.value = "";
  }

  function opDragOver(event: DragEvent): void {
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
    sleepActief = true;
  }

  function opDragLeave(event: DragEvent): void {
    if (event.relatedTarget === null) sleepActief = false;
  }

  function opDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    sleepActief = false;
    const bestand = event.dataTransfer?.files?.[0];
    if (bestand) onImport(bestand);
  }
</script>

<section class="hero">
  <h1>{t("hub.hero.titel.1")}<br />{t("hub.hero.titel.2")}</h1>
  <p>{t("hub.hero.intro")}</p>
</section>

{#if toonOnboarding}
  <Onboarding {onDemo} onSluit={onOnboardingSluit} />
{/if}

{#if galerijKaarten.length > 0}
  <Galerij
    kaarten={galerijKaarten}
    geopend={galerijGeopend}
    onBekijk={onGalerijBekijk}
    onStart={onGalerijStart}
    onKopieer={onGalerijKopieer}
    onImportKlik={() => bestandInvoer?.click()}
  />
{/if}

{#if doorgaan}
  <section aria-labelledby="doorgaan-kop">
    <div class="sectie-kop">
      <h2 id="doorgaan-kop">{t("hub.doorgaan.titel")}</h2>
      <p>{t("hub.doorgaan.intro")}</p>
    </div>
    <SessiePaneel
      sessie={doorgaan}
      codeOntbreekt={codeOntbreekt(doorgaan)}
      onActie={(actie) => onSessieActie(actie, doorgaan!.id)}
    />
  </section>
{:else}
  <section aria-labelledby="leeg-kop">
    <div class="sectie-kop">
      <h2 id="leeg-kop">{t("hub.doorgaan.titel")}</h2>
      <p>{t("hub.doorgaan.leeg")}</p>
    </div>
  </section>
{/if}

<section aria-labelledby="start-kop">
  <div class="sectie-kop">
    <h2 id="start-kop">{t("hub.start.titel")}</h2>
    <p>{t("hub.start.intro")}</p>
  </div>
  <div class="kaarten">
    <article class="kaart">
      <span class="meta">{t("hub.demo.meta")}</span>
      <h3>{t("hub.demo.titel")}</h3>
      <p>{t("hub.demo.tekst")}</p>
      <div class="acties">
        <button class="knop knop--primair" type="button" onclick={onDemo}>
          {t("hub.demo.open")}
        </button>
      </div>
    </article>

    {#if __PQ_WIZARD__}
      <article class="kaart">
        <span class="meta">{t("hub.nieuw.meta")}</span>
        <h3>{t("hub.nieuw.titel")}</h3>
        <p>{t("hub.nieuw.tekst")}</p>
        <div class="acties">
          <a
            class="knop"
            href={linkVoor({ naam: "nieuw" })}
            onclick={(event) => volgLink(event, { naam: "nieuw" })}
          >{t("hub.nieuw.open")}</a>
        </div>
      </article>
    {/if}

    <article
      class="kaart"
      class:is-sleep={sleepActief}
      role="group"
      aria-label={t("hub.import.titel")}
      ondragover={opDragOver}
      ondragleave={opDragLeave}
      ondrop={opDrop}
    >
      <span class="meta">{t("hub.import.meta")}</span>
      <h3>{t("hub.import.titel")}</h3>
      <p>{t("hub.import.tekst")}</p>
      <p class="meta">{t("hub.import.sleep")} {t("hub.import.plak")}</p>
      <div class="acties">
        <button
          class="knop"
          type="button"
          disabled={importBezig}
          onclick={() => bestandInvoer?.click()}
        >
          {importBezig ? t("hub.import.bezig") : t("hub.import.kies")}
        </button>
        <input
          bind:this={bestandInvoer}
          class="bestand-invoer"
          type="file"
          accept={IMPORT_ACCEPT}
          tabindex="-1"
          aria-hidden="true"
          onchange={kiesBestand}
        />
      </div>
    </article>
  </div>
</section>

<section aria-labelledby="tools-kop">
  <div class="sectie-kop">
    <h2 id="tools-kop">{t("hub.tools.titel")}</h2>
    <label class="hub-zoek">
      <span class="visueel-verborgen">{t("hub.tools.zoek")}</span>
      <input
        type="search"
        placeholder={t("hub.tools.zoek")}
        bind:value={zoek}
        autocomplete="off"
      />
    </label>
  </div>
  {#if zichtbareTools.length === 0}
    <p class="meta">{t("hub.tools.geen")}</p>
  {:else}
    <div class="kaarten">
      {#each zichtbareTools as tool (tool.id)}
        <article class="kaart">
          <span class="meta">{t("hub.builtin.meta", { familie: toolFamilie(tool.id) })}</span>
          <h3>{toolNaam(tool.id)}</h3>
          <p>{toolBlurb(tool.id)}</p>
          <div class="acties">
            <a
              class="knop"
              href={linkVoor({ naam: "tool", id: tool.id })}
              onclick={(event) => volgLink(event, { naam: "tool", id: tool.id })}
            >{t("hub.builtin.open", { naam: toolNaam(tool.id).toLowerCase() })}</a>
          </div>
        </article>
      {/each}
    </div>
  {/if}
</section>

<section aria-labelledby="pakketten-kop">
  <div class="sectie-kop">
    <h2 id="pakketten-kop">{t("hub.pakketten.titel")}</h2>
    <p>{pakketten.length === 0 ? t("hub.pakketten.leeg") : t("hub.pakketten.lokaal", { aantal: pakketten.length })}</p>
  </div>

  {#if pakketten.length === 0}
    <div class="importblok">
      <p>{t("hub.pakketten.geen")}</p>
      <button class="knop" type="button" onclick={() => bestandInvoer?.click()}>
        {t("hub.pakketten.importeer")}
      </button>
    </div>
  {:else}
    <div class="kaarten">
      {#each pakketten as pakket (pakket.id)}
        <article class="kaart">
          {#if pakket.geladen}
            <span class="meta">{t("hub.pakket.code", { hash: pakket.geladen.codeHash })}</span>
          {:else}
            <span class="meta">{t("hub.pakket.data")}</span>
          {/if}
          <h3>{pakket.naam}</h3>
          <p>
            {t("eenheid.speler", { aantal: pakket.pakket.spelers.length })} ·
            {t("eenheid.opdracht", { aantal: pakket.pakket.opdrachten.length })} ·
            {t("eenheid.tool", { aantal: telTools(pakket.pakket) })}.
            {#if pakket.diagnoses.length > 0}
              {t("hub.pakket.controle", { aantal: pakket.diagnoses.length })}
            {:else}
              {t("hub.pakket.geldig")}
            {/if}
          </p>
          <div class="acties">
            <a
              class="knop"
              href={linkVoor({ naam: "pakket", id: pakket.id })}
              onclick={(event) => volgLink(event, { naam: "pakket", id: pakket.id })}
            >{t("hub.pakket.bekijk")}</a>
          </div>
        </article>
      {/each}
    </div>
  {/if}
</section>

{#if archief.length > 0}
  <section aria-labelledby="archief-kop">
    <div class="sectie-kop">
      <h2 id="archief-kop">{t("hub.archief.titel")}</h2>
      <p>{t("hub.archief.intro", { aantal: archief.length })}</p>
    </div>
    <div class="hub-archief">
      {#each archief as sessie (sessie.id)}
        <details>
          <summary>{sessie.naam} · {sessie.pakket.naam}</summary>
          <SessiePaneel
            {sessie}
            codeOntbreekt={codeOntbreekt(sessie)}
            onActie={(actie) => onSessieActie(actie, sessie.id)}
          />
        </details>
      {/each}
    </div>
  </section>
{/if}

{#if __PQ_EDITOR__}
  <section aria-labelledby="editor-kop">
    <div class="sectie-kop">
      <h2 id="editor-kop">{t("hub.editor.titel")}</h2>
      <p>{t("hub.editor.tekst")}</p>
    </div>
    <a
      class="knop"
      href={linkVoor({ naam: "editor" })}
      onclick={(event) => volgLink(event, { naam: "editor" })}
    >{t("hub.editor.open")}</a>
  </section>
{/if}

<style>
  .kaart.is-sleep {
    border-color: var(--thema-accent);
    box-shadow: 0 0 0 3px var(--thema-accent-zacht);
  }

  .hub-zoek input {
    min-inline-size: 12rem;
    padding: 0.45rem 0.6rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.4rem;
    background: var(--thema-achtergrond);
    color: var(--thema-tekst);
    font: inherit;
  }

  .hub-archief {
    display: grid;
    gap: 0.6rem;
  }

  .hub-archief details {
    border: 1px solid var(--thema-lijn);
    border-radius: 0.6rem;
    background: var(--thema-paneel);
  }

  .hub-archief summary {
    padding: 0.8rem 1rem;
    cursor: pointer;
  }

  .visueel-verborgen {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
</style>
