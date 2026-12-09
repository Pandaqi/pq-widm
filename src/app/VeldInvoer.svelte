<script lang="ts">
  import { untrack } from "svelte";
  import type { VeldDef } from "../core/types";
  import { t } from "../core/i18n";
  import {
    schemaHelp,
    schemaLabel,
    schemaWaarde,
  } from "./schema-taal";
  import "./teksten/kern-ui";
  import "./teksten/kern-ui-en-lader";
  import "./teksten/schema-ui";
  import "./teksten/schema-ui-en-lader";
  import { veldTekst, veldWaarde } from "../core/widm/vorm";

  interface Props {
    veld: VeldDef;
    waarde: unknown;
    id: string;
    onwijzig: (waarde: unknown) => void;
  }

  let { veld, waarde, id, onwijzig }: Props = $props();

  let ruw = $state(untrack(() => veldTekst(veld, waarde)));
  let fout = $state("");
  let gericht = $state(false);

  $effect(() => {
    const nieuw = veldTekst(veld, waarde);
    if (!gericht && nieuw !== ruw) {
      ruw = nieuw;
      fout = "";
    }
  });

  let beschrijving = $derived(
    [veld.help ? `${id}-help` : "", fout ? `${id}-fout` : ""]
      .filter(Boolean)
      .join(" "),
  );

  function foutTekst(): string {
    switch (veld.type) {
      case "getal":
        return t("vorm.fout.getal");
      case "duur":
        return t("vorm.fout.duur");
      case "kleur":
        return t("vorm.fout.kleur");
      case "keuze":
        return t("vorm.fout.keuze");
      default:
        return t("vorm.fout.algemeen");
    }
  }

  function verwerk(tekst: string): void {
    ruw = tekst;
    const uitkomst = veldWaarde(veld, tekst);
    if (!uitkomst.ok) {
      fout = foutTekst();
      return;
    }
    fout = "";
    onwijzig(uitkomst.waarde);
  }

  function opInvoer(event: Event): void {
    verwerk((event.currentTarget as HTMLInputElement | HTMLTextAreaElement).value);
  }

  function opBlur(): void {
    gericht = false;
    const uitkomst = veldWaarde(veld, ruw);
    if (!uitkomst.ok) {
      fout = foutTekst();
      return;
    }
    if (veld.verplicht && (uitkomst.waarde === undefined || uitkomst.waarde === "")) {
      fout = t("vorm.verplicht");
      return;
    }
    fout = "";
    const genormaliseerd = veldTekst(veld, uitkomst.waarde);
    // Alleen een echte wijziging doorgeven; anders zou elke tab-stop de
    // hele tekst opnieuw schrijven en de normalisatiewaarschuwing triggeren.
    if (genormaliseerd !== veldTekst(veld, waarde)) {
      onwijzig(uitkomst.waarde);
    }
    ruw = genormaliseerd;
  }
</script>

<div class="veld">
  <label class="veld-label" for={id}>
    {schemaLabel(veld.label)}
    {#if veld.verplicht}<span class="veld-verplicht" aria-hidden="true">*</span>{/if}
  </label>

  {#if veld.type === "jaNee"}
    <label class="veld-check">
      <input
        {id}
        type="checkbox"
        checked={waarde === true}
        aria-describedby={beschrijving || undefined}
        onchange={(event) => onwijzig(event.currentTarget.checked)}
      />
      <span>{waarde === true ? t("algemeen.ja") : t("algemeen.nee")}</span>
    </label>
  {:else if veld.type === "keuze"}
    <select
      {id}
      value={typeof waarde === "string" ? waarde : ""}
      aria-invalid={fout ? "true" : undefined}
      aria-describedby={beschrijving || undefined}
      onchange={(event) => {
        const gekozen = event.currentTarget.value;
        onwijzig(gekozen === "" ? undefined : gekozen);
      }}
    >
      <option value="">{t("kernui.veld.geen")}</option>
      {#each veld.waarden ?? [] as keuze (keuze)}
        <option value={keuze}>{schemaWaarde(keuze)}</option>
      {/each}
    </select>
  {:else if veld.type === "tekstblok"}
    <textarea
      {id}
      rows="3"
      value={ruw}
      aria-invalid={fout ? "true" : undefined}
      aria-describedby={beschrijving || undefined}
      onfocus={() => (gericht = true)}
      oninput={opInvoer}
      onblur={opBlur}
    ></textarea>
  {:else}
    <input
      {id}
      type="text"
      value={ruw}
      spellcheck="false"
      autocomplete="off"
      inputmode={veld.type === "getal" ? "decimal" : undefined}
      placeholder={veld.type === "duur"
        ? "20m"
        : veld.type === "lijst"
          ? "A | B"
          : veld.type === "kleur"
            ? t("schema.placeholder.kleur")
            : undefined}
      aria-invalid={fout ? "true" : undefined}
      aria-describedby={beschrijving || undefined}
      onfocus={() => (gericht = true)}
      oninput={opInvoer}
      onblur={opBlur}
    />
  {/if}

  {#if veld.help}
    <p class="veld-help" id={`${id}-help`}>{schemaHelp(veld.help)}</p>
  {/if}
  {#if fout}
    <p class="veld-fout" id={`${id}-fout`} role="alert">{fout}</p>
  {/if}
</div>

<style>
  .veld {
    display: grid;
    gap: 0.35rem;
    min-width: 0;
  }

  .veld-label {
    font-size: 0.9rem;
    font-weight: 600;
  }

  .veld-verplicht {
    color: var(--thema-focus);
  }

  input[type="text"],
  textarea,
  select {
    inline-size: 100%;
    padding: 0.55rem 0.65rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.4rem;
    background: var(--thema-achtergrond);
    color: var(--thema-tekst);
    font: inherit;
  }

  input[type="text"]:focus,
  textarea:focus,
  select:focus {
    border-color: var(--thema-focus);
  }

  textarea {
    resize: vertical;
    font-family: var(--thema-font-cijfers);
    font-size: 0.88rem;
  }

  .veld-check {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .veld-check input {
    inline-size: 1.15rem;
    block-size: 1.15rem;
    accent-color: var(--thema-accent);
  }

  .veld-help,
  .veld-fout {
    margin: 0;
    font-size: 0.82rem;
    line-height: 1.45;
  }

  .veld-help {
    color: var(--thema-tekst-zwak);
  }

  .veld-fout {
    color: var(--thema-gevaar);
  }

  [aria-invalid="true"] {
    border-color: var(--thema-gevaar);
  }
</style>
