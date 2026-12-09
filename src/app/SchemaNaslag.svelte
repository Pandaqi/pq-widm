<script lang="ts">
  import { t } from "../core/i18n";
  import { toolNaam } from "../tools/meta-teksten";
  import { schemaWaarde } from "./schema-taal";
  import type { ToolSchema } from "../core/types";
  import {
    maakReferentie,
    type ReferentieVeld,
  } from "../core/widm/vorm";

  interface Props {
    schemas?: Record<string, ToolSchema>;
    namen?: Record<string, string>;
  }

  let { schemas, namen }: Props = $props();

  let referentie = $derived(
    maakReferentie({ schemas, toolNamen: namen }),
  );

  function waardenTekst(veld: ReferentieVeld): string {
    if (!veld.waarden || veld.waarden.length === 0) return t("algemeen.geen");
    return veld.waarden.map(schemaWaarde).join(", ");
  }
</script>

{#snippet veldTabel(velden: ReferentieVeld[])}
  <div class="naslag-tabelwrap">
    <table>
      <thead>
        <tr>
          <th scope="col">{t("naslag.sleutel")}</th>
          <th scope="col">{t("naslag.type")}</th>
          <th scope="col">{t("naslag.verplicht")}</th>
          <th scope="col">{t("naslag.standaard")}</th>
          <th scope="col">{t("naslag.waarden")}</th>
        </tr>
      </thead>
      <tbody>
        {#each velden as veld (veld.sleutel)}
          <tr>
            <td><code>{veld.sleutel}</code></td>
            <td>{veld.type}</td>
            <td>{veld.verplicht ? t("algemeen.ja") : t("algemeen.nee")}</td>
            <td>
              {veld.standaard === undefined
                ? t("algemeen.geen")
                : schemaWaarde(String(veld.standaard))}
            </td>
            <td>{waardenTekst(veld)}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
{/snippet}

<div class="naslag">
  <p class="naslag-uitleg">{t("naslag.uitleg")}</p>

  <details class="naslag-blok">
    <summary>{t("naslag.pakket")}</summary>
    {@render veldTabel(referentie.pakket)}
  </details>

  <details class="naslag-blok">
    <summary>{t("naslag.speler")}</summary>
    {@render veldTabel(referentie.speler)}
  </details>

  <details class="naslag-blok">
    <summary>{t("naslag.opdracht")}</summary>
    {@render veldTabel(referentie.opdracht)}
  </details>

  {#each referentie.tools as tool (tool.id)}
    <details class="naslag-blok">
      <summary>
        <strong>{toolNaam(tool.id)}</strong>
        {#if tool.beschrijving}<span class="naslag-beschrijving">{tool.beschrijving}</span>{/if}
      </summary>
      {@render veldTabel(tool.velden)}
      {#each tool.records as record (record.soort)}
        <h3>{t("naslag.record", { naam: record.label })}</h3>
        {@render veldTabel(record.velden)}
      {/each}
      {#if tool.voorbeeld}
        <h3>{t("naslag.voorbeeld")}</h3>
        <pre class="codeblok">{tool.voorbeeld}</pre>
      {/if}
    </details>
  {/each}
</div>

<style>
  .naslag {
    display: grid;
    gap: 1rem;
    min-width: 0;
  }

  .naslag-uitleg {
    margin: 0;
    color: var(--thema-tekst-zwak);
    line-height: 1.6;
  }

  .naslag-blok {
    min-width: 0;
    padding: 0.9rem 1rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.6rem;
    background: var(--thema-paneel);
  }

  .naslag-blok summary {
    cursor: pointer;
    line-height: 1.5;
  }

  .naslag-beschrijving {
    display: block;
    color: var(--thema-tekst-zwak);
    font-size: 0.9rem;
  }

  h3 {
    margin: 1rem 0 0.35rem;
    font-size: 0.95rem;
  }

  .naslag-tabelwrap {
    overflow-x: auto;
    margin-block: 0.5rem;
  }

  table {
    inline-size: 100%;
    border-collapse: collapse;
    font-size: 0.88rem;
  }

  th,
  td {
    padding: 0.35rem 0.5rem;
    border-block-end: 1px solid var(--thema-lijn);
    text-align: start;
    vertical-align: top;
  }

  th {
    color: var(--thema-tekst-zwak);
    font-family: var(--thema-font-cijfers);
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  code {
    font-family: var(--thema-font-cijfers);
  }

  .codeblok {
    overflow-x: auto;
    margin: 0.5rem 0 0;
    padding: 0.75rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.4rem;
    background: var(--thema-achtergrond);
    font-family: var(--thema-font-cijfers);
    font-size: 0.85rem;
  }
</style>
