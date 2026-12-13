<script lang="ts">
  import { t } from "../core/i18n";
  import {
    heeftMolboekjePin,
    type MolboekjeDefinitie,
    type MolboekjeFinale,
    type MolboekjeState,
  } from "../core/molboekje";
  import HostGrendel from "./HostGrendel.svelte";
  import Paneel from "./Paneel.svelte";

  interface Props {
    vasteHostcode: string;
    hostOntgrendeld: boolean;
    hostPin: string;
    hostPinVoor: string;
    hostMelding: string;
    spelers: string[];
    stand: MolboekjeState;
    definitie: MolboekjeDefinitie;
    samenvatting: { spelers: number; notities: number };
    samenvattingZichtbaar: { naam: string; aantal: number }[];
    perSpeler: {
      naam: string;
      aantal: number;
      vrijAantal?: number;
      geld?: number;
    }[];
    finale: MolboekjeFinale;
    aantalVrije?: number;
    hostExport?: string;
    onExportAlles?: () => void;
    onVergrendel: () => void;
    onWijzigHostcode: () => void;
    onStelPin: () => void;
    onResetPin: (naam: string) => void;
  }

  let {
    vasteHostcode,
    hostOntgrendeld = $bindable(),
    hostPin = $bindable(),
    hostPinVoor = $bindable(),
    hostMelding,
    spelers,
    stand,
    definitie,
    samenvatting,
    samenvattingZichtbaar,
    perSpeler,
    finale,
    aantalVrije = 0,
    hostExport = "",
    onExportAlles,
    onVergrendel,
    onWijzigHostcode,
    onStelPin,
    onResetPin,
  }: Props = $props();
</script>

  {#if !hostOntgrendeld}
    <section class="paneel">
      <HostGrendel
        titel={t("spel.molboekje.spelleider")}
        uitleg={t("spel.molboekje.host.uitleg")}
        verwacht={vasteHostcode}
        onontgrendeld={() => (hostOntgrendeld = true)}
      />
    </section>
  {:else}
  <Paneel klasse="paneel" titel={t("spel.molboekje.host.titel")}>
    <p class="host-melding">{t("spel.molboekje.host.alleen")}</p>
    <p>
      {t("spel.molboekje.host.telling", {
        spelers: samenvatting.spelers,
        notities: samenvatting.notities,
      })}
    </p>
    <p class="meta">
      {t("spel.molboekje.host.vrij", { aantal: aantalVrije })}
    </p>
    {#if samenvattingZichtbaar.length === 0}
      <p>{t("spel.molboekje.geen.verdenkingen")}</p>
    {:else}
      <ul class="lijst">
        {#each samenvattingZichtbaar as verdachte (verdachte.naam)}
          <li><strong>{verdachte.naam}</strong><span>{t("spel.molboekje.genoemd", { aantal: verdachte.aantal })}</span></li>
        {/each}
      </ul>
    {/if}
    <h3>{t("spel.molboekje.per.speler")}</h3>
    <ul class="lijst">
      {#each perSpeler as speler (speler.naam)}
        <li>
          <strong>{speler.naam}</strong>
          <span>{t("spel.molboekje.notities", { aantal: speler.aantal })}</span>
          {#if (speler.vrijAantal ?? 0) > 0}
            <span class="meta">{t("spel.molboekje.host.vrijPerSpeler", { aantal: speler.vrijAantal ?? 0 })}</span>
          {/if}
          {#if (speler.geld ?? 0) > 0}
            <span class="meta">{t("spel.molboekje.host.geld", { bedrag: speler.geld ?? 0 })}</span>
          {/if}
        </li>
      {/each}
    </ul>
    {#if onExportAlles}
      <div class="acties">
        <button class="knop knop--primair" type="button" onclick={onExportAlles}>
          {t("spel.molboekje.host.exportAlles")}
        </button>
      </div>
      {#if hostExport}
        <pre class="export">{hostExport}</pre>
      {/if}
    {/if}
    <div class="acties">
      <button
        class="knop"
        type="button"
        onclick={() => (hostOntgrendeld = false)}
      >{t("spel.molboekje.vergrendel")}</button>
      {#if !vasteHostcode}
        <button class="knop" type="button" onclick={onWijzigHostcode}>
          {t("spel.molboekje.wijzig.hostcode")}
        </button>
      {/if}
    </div>
  </Paneel>

  <Paneel klasse="paneel" titel={t("spel.molboekje.pincodes.titel")}>
    <p class="meta">{t("spel.molboekje.pincodes.uitleg")}</p>
    <div class="formulier">
      <label class="veld">
        <span>{t("spel.molboekje.speler")}</span>
        <select bind:value={hostPinVoor}>
          {#each spelers as naam (naam)}
            <option value={naam}>{naam}</option>
          {/each}
        </select>
      </label>
      <label class="veld">
        <span>{t("spel.molboekje.nieuwe.pin")}</span>
        <input
          type="password"
          inputmode="numeric"
          autocomplete="off"
          maxlength="4"
          bind:value={hostPin}
          onkeydown={(event) => {
            if (event.key === "Enter") onStelPin();
          }}
        />
      </label>
    </div>
    <div class="acties">
      <button
        class="knop knop--primair"
        type="button"
        disabled={heeftMolboekjePin(stand, hostPinVoor)}
        onclick={onStelPin}
      >{t("spel.molboekje.stel.in")}</button>
    </div>
    {#if hostMelding}
      <p class="melding" role="status">{hostMelding}</p>
    {/if}
    <ul class="lijst">
      {#each perSpeler as speler (speler.naam)}
        <li>
          <strong>{speler.naam}</strong>
          <span>
            {heeftMolboekjePin(stand, speler.naam)
              ? t("spel.molboekje.heeft.pin")
              : t("spel.molboekje.geen.pin")}
          </span>
          {#if heeftMolboekjePin(stand, speler.naam)}
            <button
              class="knop knop--klein"
              type="button"
              onclick={() => onResetPin(speler.naam)}
            >{t("spel.molboekje.reset.pin")}</button>
          {/if}
        </li>
      {/each}
    </ul>
  </Paneel>

  {#if definitie.finale}
    <Paneel klasse="paneel" titel={t("spel.molboekje.finale.titel")}>
      <p>
        {t("spel.molboekje.finale.uitleg")}
        {finale.klaar
          ? t("spel.molboekje.finale.klaar")
          : t("spel.molboekje.finale.leeg")}
      </p>
      {#if finale.verdachten.length === 0}
        <p>{t("spel.molboekje.finale.geen")}</p>
      {:else}
        <ul class="lijst">
          {#each finale.verdachten as verdachte (verdachte.naam)}
            <li><strong>{verdachte.naam}</strong><span>{t("spel.molboekje.laatst.gekozen", { aantal: verdachte.aantal })}</span></li>
          {/each}
        </ul>
      {/if}
    </Paneel>
  {/if}
{/if}
