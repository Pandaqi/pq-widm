<script lang="ts">
  import { t, type BerichtSleutel } from "../core/i18n";
  import { isStandaardThema, laadStandaardThema } from "../core/thema/standaard-lader";

  const STAAL_TOKENS = ["achtergrond", "accent", "paneel-2", "tekst"] as const;

  function stalen(id: string): string[] {
    if (!isStandaardThema(id)) return [];
    const waarden = laadStandaardThema(id).waarden;
    return STAAL_TOKENS.map((token) => String(waarden[token] ?? ""));
  }

  interface Keuze {
    id: string;
    naam: string;
    soort: "standaard" | "eigen";
  }

  interface Props {
    keuzes: Keuze[];
    actiefId: string;
    bezig: boolean;
    kanExporteren: boolean;
    uitlegVoor: (id: string) => string;
    onGebruik: (id: string) => void;
    onVerwijder: (id: string) => void;
    onImport: (bestand: File) => void;
    onExport: () => void;
  }

  let {
    keuzes,
    actiefId,
    bezig,
    kanExporteren,
    uitlegVoor,
    onGebruik,
    onVerwijder,
    onImport,
    onExport,
  }: Props = $props();

  let bestandInvoer: HTMLInputElement;

  function kiesBestand(event: Event): void {
    const invoer = event.currentTarget as HTMLInputElement;
    const bestand = invoer.files?.[0];
    invoer.value = "";
    if (bestand) onImport(bestand);
  }
</script>

<section aria-labelledby="kies-kop">
  <h2 id="kies-kop">{t("thema.kies.titel")}</h2>
  <p>{t("thema.kies.uitleg")}</p>

  <div class="thema-kaarten">
    {#each keuzes as keuze (keuze.id)}
      <article class="thema-kaart" class:is-actief={keuze.id === actiefId}>
        <div class="thema-kop">
          <h3>{keuze.naam}</h3>
          {#if keuze.id === actiefId}
            <span class="chip">{t("thema.actief")}</span>
          {/if}
        </div>
        {#if keuze.soort === "standaard"}
          <div class="thema-stalen" aria-hidden="true">
            {#each stalen(keuze.id) as kleur, index (index)}
              <span style:background={kleur}></span>
            {/each}
          </div>
          <p>{t(uitlegVoor(keuze.id) as BerichtSleutel)}</p>
        {:else}
          <p class="meta">{t("thema.eigen.titel")}</p>
        {/if}
        <div class="acties">
          <button
            class="knop"
            type="button"
            disabled={bezig || keuze.id === actiefId}
            onclick={() => onGebruik(keuze.id)}
          >
            {t("thema.gebruik", { naam: keuze.naam })}
          </button>
          {#if keuze.soort === "eigen"}
            <button
              class="knop"
              type="button"
              disabled={bezig}
              onclick={() => onVerwijder(keuze.id)}
            >
              {t("thema.eigen.verwijder")}
            </button>
          {/if}
        </div>
      </article>
    {/each}
  </div>

  <p class="disclaimer">{t("thema.disclaimer")}</p>

  <div class="acties">
    <button
      class="knop"
      type="button"
      disabled={bezig}
      onclick={() => bestandInvoer?.click()}
    >
      {t("thema.import")}
    </button>
    <input
      bind:this={bestandInvoer}
      class="bestand-invoer"
      type="file"
      accept=".widm-thema,.widmthema"
      tabindex="-1"
      aria-hidden="true"
      onchange={kiesBestand}
    />
    <button class="knop" type="button" disabled={!kanExporteren} onclick={onExport}>
      {t("thema.export")}
    </button>
  </div>
  <p class="uitleg">{t("thema.import.uitleg")}</p>
</section>

<style>
  .thema-stalen {
    display: grid;
    grid-template-columns: 2fr 2fr 1fr 1fr;
    block-size: 4.5rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.9rem;
    overflow: hidden;
  }
</style>
