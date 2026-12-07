<script lang="ts">
  import { ernstLabel, formatteerGetal, t } from "../core/i18n";
  import "./teksten/editor";
  import { serialiseerWidm } from "../core/widm";
  import { bewaarConcept } from "./editor-opslag";
  import { navigeer } from "./router";
  import {
    bouwPakketOpties,
    downloadTekst,
    schemasVan,
    telRecords,
    telTools,
  } from "./pakket-import";
  import type { PakketRecord } from "./types";
  import SessieStart from "./SessieStart.svelte";
  import type { SessieStartConfig } from "./sessie-start";

  interface Props {
    record: PakketRecord;
    onVerwijder?: (id: string) => void;
    onStartSessie?: (config: SessieStartConfig) => void;
  }

  let { record, onVerwijder, onStartSessie }: Props = $props();
  let starten = $state(false);

  const KLEUREN: Record<string, string> = {
    rood: "#c0392b",
    groen: "#2e7d32",
    blauw: "#1565c0",
    geel: "#f2c14e",
    wit: "#ffffff",
    zwart: "#111111",
    grijs: "#8a8a8a",
    oranje: "#e67e22",
    paars: "#7b3fa0",
    turquoise: "#1abc9c",
  };

  let aantalTools = $derived(telTools(record.pakket));
  let aantalRecords = $derived(telRecords(record.pakket));
  let fouten = $derived(
    record.diagnoses.filter((diagnose) => diagnose.ernst === "fout").length,
  );
  let waarschuwingen = $derived(
    record.diagnoses.filter((diagnose) => diagnose.ernst === "waarschuwing")
      .length,
  );

  function kleurVoor(kleur?: string): string {
    if (!kleur) return "transparent";
    return kleur.startsWith("#") ? kleur : (KLEUREN[kleur] ?? "transparent");
  }

  function bewerk(): void {
    bewaarConcept(
      record.tekst,
      record.geladen ? bouwPakketOpties(record.geladen) : undefined,
    );
    navigeer({ naam: "editor" });
  }

  function download(): void {
    if (
      /^\s*\/\//m.test(record.tekst) &&
      !window.confirm(t("pakket.confirm.canoniek"))
    ) {
      return;
    }
    const tekst = serialiseerWidm(record.pakket, {
      schemas: schemasVan(record.geladen),
    });
    downloadTekst(tekst, record.naam);
  }
</script>

{#if starten}
  <SessieStart
    {record}
    onStart={(config) => {
      starten = false;
      onStartSessie?.(config);
    }}
    onAnnuleer={() => (starten = false)}
  />
{:else}
<section class="pakket-detail" aria-labelledby="pakket-kop">
  <span class="meta">
    {record.geladen
      ? t("pakket.code", { hash: record.geladen.codeHash })
      : t("pakket.data")}
  </span>
  <h1 id="pakket-kop">{record.naam}</h1>
  <p class="bestand">{record.bestand}</p>

  <div class="chips" aria-label={t("algemeen.samenvatting")}>
    <span>{t("eenheid.speler", { aantal: record.pakket.spelers.length })}</span>
    <span>{t("eenheid.opdracht", { aantal: record.pakket.opdrachten.length })}</span>
    <span>{t("eenheid.tool", { aantal: aantalTools })}</span>
    <span>{t("eenheid.record", { aantal: aantalRecords })}</span>
    {#if record.pakket.thema}<span>{t("pakket.thema", { thema: record.pakket.thema })}</span>{/if}
    {#if record.pakket.mol}<span>{t("pakket.mol", { mol: record.pakket.mol })}</span>{/if}
    {#if fouten > 0}
      <span class="chip-fout">{t("eenheid.fout", { aantal: fouten })}</span>
    {:else}
      <span class="chip-goed">{t("editor.chip.geenFouten")}</span>
    {/if}
    {#if waarschuwingen > 0}
      <span>{t("eenheid.waarschuwing", { aantal: waarschuwingen })}</span>
    {/if}
  </div>

  {#if record.diagnoses.length > 0}
    <section class="diagnoseblok" aria-labelledby="diagnoses-kop">
      <h2 id="diagnoses-kop">{t("pakket.controle")}</h2>
      <ol class="diagnoses">
        {#each record.diagnoses.slice(0, 12) as diagnose (diagnose.code + diagnose.regel + diagnose.bericht)}
          <li class:is-fout={diagnose.ernst === "fout"}>
            <span class="diagnose-ernst">{ernstLabel(diagnose.ernst)}</span>
            <strong>{t("editor.diagnose.regel", { regel: diagnose.regel })}</strong>
            <p>{diagnose.bericht}</p>
            {#if diagnose.hint}<p class="hint">{diagnose.hint}</p>{/if}
          </li>
        {/each}
      </ol>
      {#if record.diagnoses.length > 12}
        <p>{t("pakket.meer", { aantal: record.diagnoses.length - 12 })}</p>
      {/if}
      {#if __PQ_EDITOR__}
        <button class="knop" type="button" onclick={bewerk}>{t("pakket.openEditor")}</button>
      {/if}
    </section>
  {/if}

  {#if record.pakket.spelers.length > 0}
    <h2>{t("pakket.spelers")}</h2>
    <ul class="spelers">
      {#each record.pakket.spelers as speler (speler.naam)}
        <li>
          <span class="stip" style={`--speler-kleur: ${kleurVoor(speler.kleur)}`}></span>
          {speler.naam}
          {#if speler.team}<span class="meta">· {speler.team}</span>{/if}
        </li>
      {/each}
    </ul>
  {/if}

  {#each record.pakket.opdrachten as opdracht (opdracht.id)}
    <article class="opdracht">
      <h2>{opdracht.naam}</h2>
      {#if opdracht.intro}<p class="intro">{opdracht.intro}</p>{/if}
      {#if opdracht.pot !== undefined}
        <p class="meta">{t("pakket.pot", { pot: formatteerGetal(opdracht.pot) })}</p>
      {/if}

      {#each opdracht.tools as tool (tool.id)}
        <div class="toolblok">
          <h3>
            {tool.naam}
            {#if tool.typeNaam.toLowerCase() !== tool.naam.toLowerCase()}
              <span class="meta">{tool.typeNaam}</span>
            {/if}
          </h3>
          {#if tool.records.length > 0}
            <p class="meta">{t("eenheid.record", { aantal: tool.records.length })}</p>
            <ul>
              {#each tool.records as item (item.soort + item.naam)}
                <li>{item.naam}</li>
              {/each}
            </ul>
          {:else if Object.keys(tool.waarden).length > 0}
            <p class="meta">{t("eenheid.instelling", { aantal: Object.keys(tool.waarden).length })}</p>
          {:else}
            <p class="meta">{t("pakket.geenInstellingen")}</p>
          {/if}
        </div>
      {/each}
    </article>
  {/each}

  {#if record.geladen}
    <h2>{t("pakket.eigenTools")}</h2>
    <ul>
      {#each record.geladen.toolIds as id (id)}
        {@const tool = record.geladen.metaFor(id)}
        <li>
          <a href={`#/tool/${id}`}>{tool.naam}</a>
          <span> · {tool.blurb}</span>
        </li>
      {/each}
    </ul>
  {/if}

  <div class="acties">
    {#if onStartSessie}
      <button class="knop knop--primair" type="button" onclick={() => (starten = true)}>
        {t("sessie.start.start")}
      </button>
    {/if}
    {#if __PQ_EDITOR__}
      <button class="knop" type="button" onclick={bewerk}>{t("pakket.openEditor")}</button>
    {/if}
    <button class="knop" type="button" onclick={download}>
      {t("pakket.download")}
    </button>
    {#if onVerwijder}
      <button
        class="knop"
        type="button"
        onclick={() => onVerwijder?.(record.id)}
      >
        {t("pakket.verwijder")}
      </button>
    {/if}
  </div>
</section>
{/if}
