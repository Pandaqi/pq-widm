<script lang="ts">
  import { onMount, untrack } from "svelte";
  import { t } from "../core/i18n";
  import { bestandsnaamVoor } from "../core/bestandsnamen";
  import {
    laadPakketMetVraag,
    PakketTrustError,
  } from "../core/package-runtime";
  import type { WidmOpties } from "../core/widm";
  import { parseWidm } from "../core/widm";
  import { leesWidmpakket } from "../core/widmpakket";
  import { schrijfWidmpakket } from "../core/widmpakket-schrijven";
  import { controleerZipNaam } from "../core/zip-schrijven";
  import { maakInstallatieId, downloadBytes } from "./pakket-import";
  import { maakBrowserOpslag } from "./opslag";

  interface Props {
    startTekst: string;
    opties?: WidmOpties;
    onTekst: (tekst: string) => void;
    onMelding: (tekst: string) => void;
  }

  interface Bestand {
    naam: string;
    data: Uint8Array;
    tekst?: string;
  }

  let { startTekst, opties, onTekst, onMelding }: Props = $props();

  const encoder = new TextEncoder();
  const decoder = new TextDecoder("utf-8");

  let bestanden = $state<Bestand[]>([]);
  let actief = $state("pakket.widm");
  let pakketNaam = $state("");
  let fout = $state("");
  let foutVanCode = $state(false);
  let geladenTools = $state<string[]>([]);
  let bestandInvoer: HTMLInputElement;
  let laatsteStart = untrack(() => startTekst);

  let actiefBestand = $derived(
    bestanden.find((bestand) => bestand.naam === actief),
  );

  function isTekst(naam: string): boolean {
    return /\.(?:js|mjs|json|txt|md|css|html|widm|svg)$/i.test(naam);
  }

  function decode(data: Uint8Array): string {
    return decoder.decode(data).replace(/^\uFEFF/, "");
  }

  function naamVanTekst(tekst: string): string {
    try {
      return parseWidm(tekst, opties).pakket.naam || "";
    } catch {
      return "";
    }
  }

  function zetBestanden(tekst: string): void {
    bestanden = [
      {
        naam: "pakket.widm",
        data: encoder.encode(tekst),
        tekst,
      },
    ];
    actief = "pakket.widm";
    pakketNaam = naamVanTekst(tekst);
  }

  onMount(() => {
    zetBestanden(startTekst);
  });

  // De tekststand kan intussen zijn gewijzigd; houd pakket.widm gelijk.
  $effect(() => {
    if (startTekst === laatsteStart) return;
    laatsteStart = startTekst;
    const bestand = bestanden.find((item) => item.naam === "pakket.widm");
    if (bestand && bestand.tekst !== startTekst) {
      bestand.tekst = startTekst;
      bestand.data = encoder.encode(startTekst);
    }
  });

  function wijzigActief(tekst: string): void {
    const bestand = actiefBestand;
    if (!bestand || bestand.tekst === undefined) return;
    bestand.tekst = tekst;
    bestand.data = encoder.encode(tekst);
    if (bestand.naam === "pakket.widm") onTekst(tekst);
  }

  async function openPakket(event: Event): Promise<void> {
    const invoer = event.currentTarget as HTMLInputElement;
    const file = invoer.files?.[0];
    invoer.value = "";
    if (!file) return;
    fout = "";
    foutVanCode = false;
    try {
      const inhoud = await leesWidmpakket(
        new Uint8Array(await file.arrayBuffer()),
      );
      bestanden = Object.entries(inhoud.bestanden).map(([naam, data]) => ({
        naam,
        data,
        ...(isTekst(naam) ? { tekst: decode(data) } : {}),
      }));
      actief = inhoud.code !== undefined ? "code/main.js" : "pakket.widm";
      pakketNaam = file.name.replace(/\.[^.]+$/, "");
      onTekst(inhoud.tekst);
      onMelding(t("code.geopend", { naam: file.name }));
    } catch (error) {
      fout = error instanceof Error ? error.message : t("code.fout");
    }
  }

  function beginMetCode(): void {
    if (!bestanden.some((bestand) => bestand.naam === "code/main.js")) {
      bestanden.push({
        naam: "code/main.js",
        data: encoder.encode(""),
        tekst: "",
      });
    }
    actief = "code/main.js";
    fout = "";
    foutVanCode = false;
  }

  function voegBestandToe(): void {
    const naam = window.prompt(t("code.naamVraag"), "code/extra.js")?.trim();
    if (!naam) return;
    try {
      const veilig = controleerZipNaam(naam);
      if (bestanden.some((bestand) => bestand.naam === veilig)) {
        fout = t("code.bestaatAl", { naam: veilig });
        return;
      }
      bestanden.push({ naam: veilig, data: encoder.encode(""), tekst: "" });
      actief = veilig;
      fout = "";
      foutVanCode = false;
    } catch (error) {
      fout = error instanceof Error ? error.message : t("code.fout");
    }
  }

  function verwijderBestand(): void {
    if (actief === "pakket.widm") {
      fout = t("code.pakketNodig");
      return;
    }
    if (!window.confirm(t("code.verwijderVraag", { naam: actief }))) return;
    bestanden = bestanden.filter((bestand) => bestand.naam !== actief);
    actief = bestanden[0]?.naam ?? "pakket.widm";
    fout = "";
    foutVanCode = false;
  }

  async function voorbeeld(): Promise<void> {
    const code = bestanden.find(
      (bestand) => bestand.naam === "code/main.js",
    )?.tekst;
    if (!code) {
      fout = t("code.geenCode");
      return;
    }
    fout = "";
    foutVanCode = false;
    geladenTools = [];
    try {
      const geladen = await laadPakketMetVraag({
        packageId: maakInstallatieId(),
        packageName: pakketNaam || "code",
        bestand: pakketNaam || "code",
        code,
        root: document.createElement("div"),
        opslag: maakBrowserOpslag(),
        ui: {
          melding: onMelding,
          bevestig: async (vraag) => window.confirm(vraag),
        },
      });
      geladenTools = geladen.toolIds.map((id) => geladen.metaFor(id).naam);
      onMelding(t("code.voorbeeldGeladen", { aantal: geladenTools.length }));
    } catch (error) {
      if (error instanceof PakketTrustError) {
        onMelding(t("app.import.cancelled"));
        return;
      }
      fout = error instanceof Error ? error.message : t("code.fout");
      foutVanCode = true;
    }
  }

  function download(): void {
    const pakket = bestanden.find(
      (bestand) => bestand.naam === "pakket.widm",
    );
    if (!pakket?.tekst) {
      fout = t("code.pakketNodig");
      foutVanCode = false;
      return;
    }
    try {
      const extra: Record<string, Uint8Array> = {};
      for (const bestand of bestanden) {
        if (bestand.naam === "pakket.widm" || bestand.naam === "code/main.js") {
          continue;
        }
        extra[bestand.naam] = bestand.data;
      }
      const code = bestanden.find(
        (bestand) => bestand.naam === "code/main.js",
      )?.tekst;
      const bytes = schrijfWidmpakket({
        tekst: pakket.tekst,
        ...(code !== undefined ? { code } : {}),
        bestanden: extra,
      });
      const bestandsnaam = bestandsnaamVoor(pakketNaam || "pakket", "pakket");
      downloadBytes(bytes, bestandsnaam, "application/zip");
      onMelding(t("code.gedownload", { naam: bestandsnaam }));
    } catch (error) {
      fout = error instanceof Error ? error.message : t("code.fout");
    }
  }
</script>

<div class="code">
  <p class="code-uitleg">{t("code.uitleg")}</p>

  <div class="code-acties">
    <button class="knop" type="button" onclick={() => bestandInvoer?.click()}>
      {t("code.open")}
    </button>
    <input
      bind:this={bestandInvoer}
      class="bestand-invoer"
      type="file"
      accept=".widm-pakket,.widmpakket,.zip,application/zip"
      tabindex="-1"
      aria-hidden="true"
      onchange={openPakket}
    />
    <button class="knop" type="button" onclick={beginMetCode}>
      {t("code.begin")}
    </button>
    <button class="knop" type="button" onclick={voorbeeld}>
      {t("code.voorbeeld")}
    </button>
    <button class="knop knop--primair" type="button" onclick={download}>
      {t("code.download")}
    </button>
  </div>

  {#if fout}
    <div class="code-fout" role="alert">
      <strong>{t("code.foutTitel")}</strong>
      <p>{fout}</p>
      {#if foutVanCode}
        <button class="knop" type="button" onclick={voorbeeld}>
          {t("app.import.retry")}
        </button>
      {/if}
    </div>
  {/if}

  {#if geladenTools.length > 0}
    <p class="code-goed" role="status">
      {t("code.geladen", { tools: geladenTools.join(", ") })}
    </p>
  {/if}

  <div class="code-grid">
    <aside class="code-bestanden" aria-labelledby="code-bestanden-kop">
      <h2 id="code-bestanden-kop">{t("code.bestanden")}</h2>
      <ul>
        {#each bestanden as bestand (bestand.naam)}
          <li>
            <button
              class="code-bestand"
              class:is-actief={bestand.naam === actief}
              type="button"
              onclick={() => (actief = bestand.naam)}
            >
              {bestand.naam}
            </button>
          </li>
        {/each}
      </ul>
      <div class="code-bestand-acties">
        <button class="knop" type="button" onclick={voegBestandToe}>
          {t("code.toevoegen")}
        </button>
        <button class="knop" type="button" onclick={verwijderBestand}>
          {t("vorm.verwijderen")}
        </button>
      </div>
    </aside>

    <div class="code-tekst">
      {#if actiefBestand}
        <div class="code-balk">
          <span>{actiefBestand.naam}</span>
          {#if actiefBestand.tekst === undefined}
            <span class="meta">{t("code.binair")}</span>
          {/if}
        </div>
        {#if actiefBestand.tekst !== undefined}
          <textarea
            value={actiefBestand.tekst}
            spellcheck="false"
            autocapitalize="off"
            autocomplete="off"
            aria-label={t("code.editor", { naam: actiefBestand.naam })}
            oninput={(event) => wijzigActief(event.currentTarget.value)}
          ></textarea>
        {:else}
          <p class="code-binair">{t("code.binairUitleg")}</p>
        {/if}
      {:else}
        <p class="code-leeg">{t("code.geenBestand")}</p>
      {/if}
    </div>
  </div>
</div>

<style>
  .code {
    display: grid;
    gap: 1rem;
    min-width: 0;
  }

  .code-uitleg {
    margin: 0;
    color: var(--thema-tekst-zwak);
    line-height: 1.6;
  }

  .code-acties,
  .code-bestand-acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .code-fout {
    padding: 0.9rem 1rem;
    border: 1px solid var(--thema-gevaar);
    border-radius: 0.5rem;
    background: color-mix(in srgb, var(--thema-gevaar) 14%, var(--thema-paneel));
  }

  .code-fout p {
    margin: 0.35rem 0 0.75rem;
    font-family: var(--thema-font-cijfers);
    font-size: 0.88rem;
  }

  .code-goed {
    margin: 0;
    color: var(--thema-accent);
  }

  .code-grid {
    display: grid;
    gap: 1rem;
    grid-template-columns: minmax(11rem, 16rem) minmax(0, 1fr);
    min-width: 0;
  }

  .code-bestanden {
    min-width: 0;
    padding: 0.9rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.6rem;
    background: var(--thema-paneel);
  }

  .code-bestanden h2 {
    margin: 0 0 0.6rem;
    font-size: 0.95rem;
  }

  .code-bestanden ul {
    display: grid;
    gap: 0.25rem;
    margin: 0 0 0.75rem;
    padding: 0;
    list-style: none;
  }

  .code-bestand {
    inline-size: 100%;
    padding: 0.4rem 0.5rem;
    border: 1px solid transparent;
    border-radius: 0.35rem;
    background: transparent;
    color: var(--thema-tekst);
    font-family: var(--thema-font-cijfers);
    font-size: 0.82rem;
    text-align: start;
    overflow-wrap: anywhere;
    cursor: pointer;
  }

  .code-bestand:hover {
    border-color: var(--thema-lijn);
  }

  .code-bestand.is-actief {
    border-color: var(--thema-accent);
    background: var(--thema-accent-zacht);
  }

  .code-tekst {
    display: grid;
    grid-template-rows: auto minmax(18rem, 1fr);
    min-width: 0;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.6rem;
    background: var(--thema-paneel);
    overflow: hidden;
  }

  .code-balk {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0.5rem 0.75rem;
    border-block-end: 1px solid var(--thema-lijn);
    font-family: var(--thema-font-cijfers);
    font-size: 0.82rem;
  }

  .code-tekst textarea {
    inline-size: 100%;
    min-block-size: 22rem;
    padding: 0.9rem;
    border: 0;
    background: var(--thema-achtergrond);
    color: var(--thema-tekst);
    font-family: var(--thema-font-cijfers);
    font-size: 0.88rem;
    line-height: 1.55;
    resize: vertical;
  }

  .code-binair,
  .code-leeg {
    margin: 0;
    padding: 1rem;
    color: var(--thema-tekst-zwak);
  }

  .meta {
    color: var(--thema-tekst-zwak);
  }

  @media (max-width: 52rem) {
    .code-grid {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
