<script lang="ts">
  import { t } from "../core/i18n";
  import {
    portofoonStijl,
    type PortofoonDefinitie,
    type PortofoonSessie,
  } from "../core/portofoon";
  import Paneel from "./Paneel.svelte";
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
  import "./styles/portofoon-paneel.css";
</script>

<Paneel
  klasse="portofoon-paneel kaart"
  id="portofoon-kop"
  titel={t("portofoon.paneel.titel")}
  boven={t("portofoon.meta")}
  icoon="verbinding"
>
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
</Paneel>


