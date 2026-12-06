<script lang="ts">
  import { IMPORT_ACCEPT } from "../core/bestandsnamen";
  import { t } from "../core/i18n";
  import type { ToolMeta } from "../core/types";
  import { telTools } from "./pakket-import";
  import type { PakketRecord } from "./types";

  interface Props {
    pakketten: PakketRecord[];
    builtins: ToolMeta[];
    importBezig: boolean;
    onImport: (file: File) => void;
  }

  let {
    pakketten = [],
    builtins = [],
    importBezig = false,
    onImport,
  }: Props = $props();

  let bestandInvoer: HTMLInputElement;
  let sleepActief = $state(false);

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

<section aria-labelledby="start-kop">
  <div class="sectie-kop">
    <h2 id="start-kop">{t("hub.start.titel")}</h2>
    <p>{t("hub.start.intro")}</p>
  </div>
  <div class="kaarten">
    <article class="kaart">
      <span class="meta">{t("hub.nieuw.meta")}</span>
      <h3>{t("hub.nieuw.titel")}</h3>
      <p>{t("hub.nieuw.tekst")}</p>
      <div class="acties">
        <a class="knop knop--primair" href="#/nieuw">{t("hub.nieuw.open")}</a>
      </div>
    </article>

    {#each builtins as tool (tool.id)}
      <article class="kaart">
        <span class="meta">{t("hub.builtin.meta", { familie: tool.familie })}</span>
        <h3>{tool.naam}</h3>
        <p>{tool.blurb}</p>
        <div class="acties">
          <a class="knop knop--primair" href={`#/tool/${tool.id}`}>{t("hub.builtin.open", { naam: tool.naam.toLowerCase() })}</a>
        </div>
      </article>
    {/each}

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

    <article class="kaart">
      <span class="meta">{t("hub.editor.meta")}</span>
      <h3>{t("hub.editor.titel")}</h3>
      <p>{t("hub.editor.tekst")}</p>
      <div class="acties">
        <a class="knop" href="#/editor">{t("hub.editor.open")}</a>
      </div>
    </article>

  </div>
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
            <a class="knop" href={`#/pakket/${pakket.id}`}>{t("hub.pakket.bekijk")}</a>
          </div>
        </article>
      {/each}
    </div>
  {/if}
</section>

<style>
  .kaart.is-sleep {
    border-color: var(--kleur-accent);
    box-shadow: 0 0 0 3px var(--kleur-accent-donker);
  }
</style>
