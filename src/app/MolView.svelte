<script lang="ts">
  import { t } from "../core/i18n";
  import {
    molDefinitieVanWaarden,
    type MolDefinitie,
  } from "../core/mol";
  import type { WidmRecord } from "../core/widm";
  import { linkVoor, volgLink } from "./router";
  import "../tools/mol/teksten-lader";

  interface Props {
    waarden: Record<string, unknown>;
    records: readonly WidmRecord[];
  }

  let { waarden, records }: Props = $props();

  const definitie = $derived<MolDefinitie>(
    molDefinitieVanWaarden(waarden, records, {
      toolId: "mol",
      toolNaam: "Mol",
      naam: "Mol",
    }),
  );
</script>

<section class="mol-view" aria-labelledby="mol-view-kop">
  <span class="meta">{t("mol.meta")}</span>
  <h1 id="mol-view-kop">{t("mol.view.titel")}</h1>
  <p class="tool-intro">{t("mol.view.intro")}</p>

  <div class="kaart">
    <h2>{definitie.naam}</h2>
    <dl class="gegevens">
      <div>
        <dt>{t("mol.view.rolcheck")}</dt>
        <dd>{definitie.rolcheck ? t("mol.view.aan") : t("mol.view.uit")}</dd>
      </div>
      <div>
        <dt>{t("mol.view.molpost")}</dt>
        <dd>{definitie.molpost ? t("mol.view.aan") : t("mol.view.uit")}</dd>
      </div>
      <div>
        <dt>{t("mol.view.hints")}</dt>
        <dd>{definitie.hints ? t("mol.view.aan") : t("mol.view.uit")}</dd>
      </div>
      <div>
        <dt>{t("mol.view.hulpmiddelen")}</dt>
        <dd>
          {definitie.hulpmiddelen ? t("mol.view.aan") : t("mol.view.uit")}
        </dd>
      </div>
      <div>
        <dt>{t("mol.view.codes")}</dt>
        <dd>{definitie.codes}</dd>
      </div>
      <div>
        <dt>{t("mol.view.molpostlimiet")}</dt>
        <dd>{definitie.molpostLimiet}</dd>
      </div>
      <div>
        <dt>{t("mol.view.hintsAantal")}</dt>
        <dd>{definitie.hintLijst.length}</dd>
      </div>
      <div>
        <dt>{t("mol.view.geheimenAantal")}</dt>
        <dd>{definitie.geheimen.length}</dd>
      </div>
    </dl>
    {#if definitie.problemen.length > 0}
      <div class="problemen">
        <strong>{t("mol.view.problemen")}</strong>
        <ul>
          {#each definitie.problemen as probleem}
            <li>{probleem}</li>
          {/each}
        </ul>
      </div>
    {/if}
    <p>{t("mol.view.uitleg")}</p>
    <div class="acties">
      <a
        class="knop knop--primair"
        href={linkVoor({ naam: "spelleider" })}
        onclick={(event) => volgLink(event, { naam: "spelleider" })}
      >{t("mol.view.start")}</a>
      <a
        class="knop"
        href={linkVoor({ naam: "rol" })}
        onclick={(event) => volgLink(event, { naam: "rol" })}
      >{t("mol.rol.titel")}</a>
    </div>
  </div>
</section>

<style>
  .mol-view {
    display: grid;
    gap: 1.75rem;
    max-inline-size: 52rem;
    min-inline-size: 0;
  }

  h1 {
    margin: 0;
    font-size: clamp(2rem, 5vw, 2.8rem);
  }

  h2 {
    margin: 0;
    font-size: 1.5rem;
  }

  .meta {
    color: var(--thema-accent);
    font-family: var(--thema-font-cijfers);
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .tool-intro {
    margin: 0;
    max-inline-size: 40rem;
    line-height: 1.6;
    color: var(--thema-tekst-zwak);
  }

  .gegevens {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 11rem), 1fr));
    gap: 0.75rem;
    margin: 0;
  }

  .gegevens div {
    padding: 0.75rem 0.9rem;
    border-radius: 0.6rem;
    background: var(--thema-paneel-2);
  }

  .gegevens dt {
    font-size: 0.8rem;
    color: var(--thema-tekst-zwak);
  }

  .gegevens dd {
    margin: 0.2rem 0 0;
    font-weight: 700;
    overflow-wrap: anywhere;
  }

  .problemen {
    display: grid;
    gap: 0.4rem;
    padding: 0.75rem 0.9rem;
    border-left: 3px solid var(--thema-waarschuwing);
    background: var(--thema-paneel-2);
  }

  .problemen ul {
    margin: 0;
    padding-left: 1.1rem;
    color: var(--thema-waarschuwing);
  }
</style>
