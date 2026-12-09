<script lang="ts">
  import { t } from "../core/i18n";
  import {
    portofoonStijl,
    type PortofoonDefinitie,
    type PortofoonSessie,
  } from "../core/portofoon";
  import "../tools/portofoon/teksten";

  interface Props {
    portofoons: PortofoonDefinitie[];
    portofoon: PortofoonSessie | null;
    kanalen: Array<{ id: string; naam: string; kanaal: string }>;
    verbonden: boolean;
    onStart: (toolId: string) => void;
    onStop: () => void;
    onDemp: (naam: string, gedempt: boolean) => void;
    onVerwijderLid: (naam: string) => void;
    onWis: (kanaal?: string) => void;
    onSluit: () => void;
    onExport: () => void;
  }

  let {
    portofoons,
    portofoon,
    kanalen,
    verbonden,
    onStart,
    onStop,
    onDemp,
    onVerwijderLid,
    onWis,
    onSluit,
    onExport,
  }: Props = $props();

  const actief = $derived.by(() =>
    portofoon
      ? (portofoons.find((item) => item.toolId === portofoon.toolId) ?? null)
      : null,
  );
  let gekozenKanaal = $state("");
  const leden = $derived(
    portofoon
      ? Object.entries(portofoon.state.leden)
          .filter(
            ([, lid]) =>
              !gekozenKanaal || (lid.kanaal ?? "") === gekozenKanaal,
          )
          .sort(
            (a, b) => b[1].aantal - a[1].aantal || a[0].localeCompare(b[0]),
          )
      : [],
  );
  const berichten = $derived(
    portofoon
      ? portofoon.state.berichten.filter(
          (bericht) =>
            !gekozenKanaal || (bericht.kanaal ?? "") === gekozenKanaal,
        )
      : [],
  );

  function kanaalNaam(waarde: string | undefined): string {
    if (!waarde) return t("portofoon.paneel.geenGroepKanaal");
    return kanalen.find((kanaal) => kanaal.kanaal === waarde)?.naam ?? waarde;
  }

  function stijlVan(naam: string | null): { kleur: string; symbool: string } | null {
    if (!naam || !portofoon) return null;
    const index = portofoon.state.stijlen[naam];
    return index === undefined ? null : portofoonStijl(index);
  }

  function tijd(waarde: number): string {
    const datum = new Date(waarde);
    return `${String(datum.getHours()).padStart(2, "0")}:${String(
      datum.getMinutes(),
    ).padStart(2, "0")}`;
  }

  function bevestig(vraag: string, actie: () => void): void {
    if (window.confirm(vraag)) actie();
  }

  function exporteer(): void {
    onExport();
  }
</script>

<section class="portofoon-paneel kaart" aria-labelledby="portofoon-kop">
  <span class="meta">{t("portofoon.meta")}</span>
  <h2 id="portofoon-kop">{t("portofoon.paneel.titel")}</h2>

  {#if portofoons.length === 0}
    <p>{t("portofoon.paneel.leeg")}</p>
  {:else if !portofoon || !actief}
    <p class="meta">{t("portofoon.paneel.nodig")}</p>
    <p>{t("portofoon.paneel.legUit", { naam: portofoons[0]?.naam ?? "" })}</p>
    <div class="startlijst">
      {#each portofoons as definitie (definitie.toolId)}
        <div class="startrij">
          <div>
            <strong>{definitie.naam}</strong>
            <p class="meta">
              {definitie.anoniem
                ? t("portofoon.paneel.anoniem")
                : t("portofoon.paneel.namenZichtbaar")}
            </p>
            {#if definitie.problemen.length > 0}
              <p class="waarschuwing">{definitie.problemen[0]}</p>
            {/if}
          </div>
          <button
            class="knop knop--primair"
            type="button"
            onclick={() => onStart(definitie.toolId)}
          >{t("portofoon.paneel.start")}</button>
        </div>
      {/each}
    </div>
  {:else}
    <div class="statusrij">
      <span class="chip" class:is-dicht={portofoon.state.status === "gesloten"}>
        {portofoon.state.status === "gesloten"
          ? t("portofoon.paneel.gesloten")
          : t("portofoon.paneel.open")}
      </span>
      <span class="chip">
        {t("portofoon.paneel.kanaal")}:
        {actief.kanaal || t("portofoon.paneel.kanaalSessie")}
      </span>
      {#if actief.anoniem}
        <span class="chip">{t("portofoon.paneel.anoniem")}</span>
      {/if}
      {#if kanalen.length > 0}
        <label class="kanaal-keuze">
          {t("portofoon.paneel.kanaal")}
          <select bind:value={gekozenKanaal}>
            <option value="">{t("portofoon.paneel.alleKanalen")}</option>
            {#each kanalen as kanaal (kanaal.id)}
              <option value={kanaal.kanaal}>{kanaal.naam}</option>
            {/each}
          </select>
        </label>
      {/if}
    </div>

    {#if !verbonden}
      <p class="waarschuwing" role="status">{t("portofoon.paneel.geenVerbinding")}</p>
    {/if}

    <div class="instellingen">
      <p class="meta">
        {actief.maximaleBerichten > 0
          ? t("portofoon.paneel.max", { aantal: actief.maximaleBerichten })
          : t("portofoon.paneel.onbeperkt")}
      </p>
      <p class="meta">{t("portofoon.paneel.snelheid", { aantal: actief.snelheid })}</p>
      <p class="meta">{t("portofoon.paneel.geschiedenis", { aantal: actief.geschiedenis })}</p>
    </div>

    {#if actief.anoniem}
      <p class="uitleg">{t("portofoon.paneel.uitlegAnoniem")}</p>
    {/if}
    {#if !actief.moderatie}
      <p class="uitleg">{t("portofoon.paneel.uitlegModeratie")}</p>
    {/if}

    <div class="deel">
      <h3>{t("portofoon.paneel.deelnemers")}</h3>
      {#if leden.length === 0}
        <p class="meta">{t("portofoon.paneel.geenDeelnemers")}</p>
      {:else}
        <ul class="deelnemers">
          {#each leden as [naam, lid] (naam)}
            <li>
              <span class="stip" style:--kleur={lid.kleur} aria-hidden="true">{lid.symbool}</span>
              <span class="naam">{naam}</span>
              <span class="meta">
                {lid.aantal === 1
                  ? t("portofoon.paneel.bericht", { aantal: lid.aantal })
                  : t("portofoon.paneel.berichtenAantal", { aantal: lid.aantal })}
                {#if lid.gedempt}
                  · {t("portofoon.paneel.gedempt")}
                {/if}
              </span>
              {#if kanalen.length > 0 && !gekozenKanaal}
                <span class="kanaal-chip">{kanaalNaam(lid.kanaal)}</span>
              {/if}
              {#if actief.moderatie}
                <span class="lidacties">
                  <button
                    class="knop"
                    type="button"
                    onclick={() => onDemp(naam, !lid.gedempt)}
                  >{lid.gedempt
                    ? t("portofoon.paneel.ontdemp")
                    : t("portofoon.paneel.demp")}</button>
                  <button
                    class="knop knop--gevaar"
                    type="button"
                    onclick={() =>
                      bevestig(t("portofoon.paneel.verwijderVraag", { naam }), () =>
                        onVerwijderLid(naam),
                      )}
                  >{t("portofoon.paneel.verwijder")}</button>
                </span>
              {/if}
            </li>
          {/each}
        </ul>
      {/if}
    </div>

    <div class="deel">
      <h3>{t("portofoon.paneel.berichten")}</h3>
      {#if berichten.length === 0}
        <p class="meta">{t("portofoon.paneel.geenBerichten")}</p>
      {:else}
        <ol class="berichten">
          {#each berichten as bericht (bericht.id)}
            <li class:systeem={bericht.soort === "systeem"}>
              {#if bericht.soort === "systeem"}
                {#if kanalen.length > 0 && !gekozenKanaal}
                  <span class="kanaal-chip">{kanaalNaam(bericht.kanaal)}</span>
                {/if}
                <span class="systeemtekst">{bericht.tekst}</span>
              {:else}
                {#if kanalen.length > 0 && !gekozenKanaal}
                  <span class="kanaal-chip">{kanaalNaam(bericht.kanaal)}</span>
                {/if}
                <span
                  class="stip"
                  style:--kleur={stijlVan(bericht.van)?.kleur ??
                    "var(--thema-tekst-zwak)"}
                  aria-hidden="true">{stijlVan(bericht.van)?.symbool ?? "•"}</span>
                <span class="naam">{bericht.van ?? t("portofoon.speler.anoniem")}</span>
                <span class="tekst">{bericht.tekst}</span>
                {#if bericht.bijlage}
                  <span class="bijlage"
                    >Bestand: {bericht.bijlage.bestandsnaam} ·
                    {Math.max(1, Math.ceil(bericht.bijlage.bytes / 1024))} kB ·
                    {bericht.bijlage.alt}</span
                  >
                {/if}
                <time datetime={new Date(bericht.tijd).toISOString()}>{tijd(bericht.tijd)}</time>
              {/if}
            </li>
          {/each}
        </ol>
      {/if}
    </div>

    <div class="acties">
      <button
        class="knop"
        type="button"
        onclick={() =>
          bevestig(
            gekozenKanaal
              ? t("portofoon.paneel.wisKanaalVraag")
              : t("portofoon.paneel.wisVraag"),
            () => onWis(gekozenKanaal || undefined),
          )}>{t("portofoon.paneel.wis")}</button
      >
      <button
        class="knop"
        type="button"
        disabled={portofoon.state.status === "gesloten"}
        onclick={() => bevestig(t("portofoon.paneel.sluitVraag"), onSluit)}
      >{t("portofoon.paneel.sluit")}</button>
      <button class="knop" type="button" onclick={exporteer}>
        {t("portofoon.paneel.export")}
      </button>
      <button
        class="knop knop--gevaar"
        type="button"
        onclick={() => bevestig(t("portofoon.paneel.stopVraag"), onStop)}
      >{t("portofoon.paneel.stop")}</button>
    </div>
  {/if}
</section>

<style>
  .portofoon-paneel {
    display: grid;
    gap: 1.25rem;
    min-inline-size: 0;
  }

  h2 {
    margin: 0;
    font-size: clamp(1.45rem, 3vw, 1.9rem);
  }

  h3 {
    margin: 0 0 0.6rem;
    font-size: 1.15rem;
  }

  .meta {
    margin: 0;
    color: var(--thema-tekst-zwak);
    font-size: 0.85rem;
  }

  .portofoon-paneel > .meta:first-child {
    color: var(--thema-accent);
    font-family: var(--thema-font-cijfers);
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .statusrij {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }

  .kanaal-keuze {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    color: var(--thema-tekst-zwak);
    font-size: 0.85rem;
  }

  .kanaal-keuze select {
    min-block-size: 2.75rem;
    min-inline-size: 0;
    max-inline-size: 100%;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.5rem;
    background: var(--thema-veld);
    color: var(--thema-tekst);
    font: inherit;
    padding: 0.4rem 0.6rem;
  }

  .kanaal-chip {
    padding: 0.15rem 0.5rem;
    border-radius: 999px;
    background: var(--thema-accent-zacht);
    color: var(--thema-tekst);
    font-size: 0.75rem;
  }

  .chip {
    padding: 0.3rem 0.65rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 999px;
    color: var(--thema-tekst-zwak);
    font-size: 0.82rem;
  }

  .chip.is-dicht {
    border-color: var(--thema-waarschuwing);
    color: var(--thema-waarschuwing);
  }

  .instellingen {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem 1rem;
  }

  .uitleg {
    margin: 0;
    color: var(--thema-tekst-zwak);
    line-height: 1.55;
  }

  .startlijst,
  .deel {
    display: grid;
    gap: 0.6rem;
    min-inline-size: 0;
  }

  .startrij {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.85rem 1rem;
    border-radius: 0.75rem;
    background: var(--thema-paneel-2);
  }

  .deelnemers,
  .berichten {
    display: grid;
    gap: 0.5rem;
    margin: 0;
    padding: 0;
    list-style: none;
    min-inline-size: 0;
  }

  .deelnemers li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    padding: 0.6rem 0.75rem;
    border-radius: 0.6rem;
    background: var(--thema-paneel-2);
    min-inline-size: 0;
  }

  .berichten {
    max-block-size: 18rem;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 0.75rem;
    border-radius: 0.75rem;
    background: var(--thema-paneel-2);
  }

  .berichten li {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.35rem 0.5rem;
    min-inline-size: 0;
  }

  .berichten li.systeem {
    justify-content: center;
  }

  .systeemtekst {
    color: var(--thema-tekst-zwak);
    font-size: 0.85rem;
  }

  .stip {
    display: inline-grid;
    place-items: center;
    inline-size: 1.5rem;
    block-size: 1.5rem;
    border-radius: 50%;
    background: color-mix(in srgb, var(--kleur, var(--thema-accent)) 25%, transparent);
    color: var(--kleur, var(--thema-accent));
    font-size: 0.75rem;
    font-weight: 700;
    flex: none;
  }

  .naam {
    font-weight: 700;
    overflow-wrap: anywhere;
  }

  .tekst {
    flex: 1 1 12rem;
    min-inline-size: 0;
    overflow-wrap: anywhere;
    white-space: pre-wrap;
  }

  time {
    color: var(--thema-tekst-zwak);
    font-size: 0.78rem;
    font-variant-numeric: tabular-nums;
  }

  .lidacties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin-inline-start: auto;
  }

  .acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .waarschuwing {
    margin: 0;
    padding: 0.7rem 0.9rem;
    border-left: 3px solid var(--thema-waarschuwing);
    border-radius: 0 0.5rem 0.5rem 0;
    background: var(--thema-paneel-2);
    color: var(--thema-waarschuwing);
  }

  .knop {
    min-block-size: 3rem;
  }

  .knop--gevaar {
    border-color: var(--thema-gevaar);
    color: var(--thema-gevaar);
  }

  @media (max-width: 420px) {
    .startrij,
    .lidacties {
      inline-size: 100%;
      margin-inline-start: 0;
    }
  }
</style>
