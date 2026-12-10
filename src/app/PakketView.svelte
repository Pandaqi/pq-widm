<script lang="ts">
  import { onMount, untrack } from "svelte";
  import { ernstLabel, formatteerGetal, t } from "../core/i18n";
  import "./teksten/editor";
  import "./teksten/editor-en-lader";
  import "./teksten/pakketten";
  import "./teksten/pakketten-en-lader";
  import { bestandsnaamVoor } from "../core/bestandsnamen";
  import {
    isBeeldPad,
    maakPrintHtml,
    type PrintSoort,
  } from "../core/pakketten";
  import { pakketStatus } from "../core/pakketten/meta";
  import { huidigThema } from "../core/thema";
  import { serialiseerWidm } from "../core/widm";
  import { schrijfWidmpakket } from "../core/widmpakket-schrijven";
  import { bewaarConcept } from "./editor-opslag";
  import {
    bouwPakketOpties,
    downloadBytes,
    downloadTekst,
    schemasVan,
    telRecords,
    telTools,
  } from "./pakket-import";
  import { pakketBeeldAdressen } from "./pakket-assets";
  import { navigeer } from "./router";
  import type { PakketRecord } from "./types";
  import SessieStart from "./SessieStart.svelte";
  import Testloop from "./Testloop.svelte";
  import type { SessieStartConfig } from "./sessie-start";

  interface Props {
    record: PakketRecord;
    startDirect?: boolean;
    onVerwijder?: (id: string) => void;
    onStartSessie?: (config: SessieStartConfig) => void;
    onKopieer?: (record: PakketRecord) => void;
    onThema?: (id: string) => void;
  }

  let {
    record,
    startDirect = false,
    onVerwijder,
    onStartSessie,
    onKopieer,
    onThema,
  }: Props = $props();
  let starten = $state(untrack(() => startDirect));
  let toonTestloop = $state(false);
  let beelden = $state<Record<string, string>>({});
  let status = $state("");
  let printBezig = $state(false);

  let themaGekozen = $state(false);
  const statusBadge = $derived(pakketStatus(record.pakket));
  const themaActief = $derived(
    themaGekozen ||
      Boolean(
        record.themaVoorstel &&
          huidigThema()?.id === record.themaVoorstel.id,
      ),
  );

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

  const beeldPaden = $derived(
    Object.keys(record.bestanden ?? {}).filter(isBeeldPad),
  );

  onMount(() => {
    if (beeldPaden.length === 0) return;
    let levend = true;
    void pakketBeeldAdressen(record.id, beeldPaden).then((adressen) => {
      if (levend) beelden = adressen;
    });
    return () => {
      levend = false;
    };
  });

  function kleurVoor(kleur?: string): string {
    if (!kleur) return "var(--thema-lijn)";
    return kleur.startsWith("#")
      ? kleur
      : (KLEUREN[kleur] ?? "var(--thema-lijn)");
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
    const naam = downloadTekst(tekst, record.naam);
    status = t("pakket.export.klaar", { naam });
  }

  function downloadPakket(): void {
    const bytes = schrijfWidmpakket({
      tekst: record.tekst,
      ...(record.code !== undefined ? { code: record.code } : {}),
      bestanden: record.bestanden ?? {},
    });
    const naam = bestandsnaamVoor(record.naam, "pakket");
    downloadBytes(bytes, naam, "application/zip");
    status = t("pakket.export.klaar", { naam });
  }

  async function print(soort: PrintSoort): Promise<void> {
    printBezig = true;
    status = "";
    try {
      let qr: string | undefined;
      let link: string | undefined;
      if (soort === "qr") {
        const url = new URL(window.location.href);
        url.hash = "#/speler";
        link = url.toString();
        try {
          const { default: QRCode } = await import("qrcode");
          qr = await QRCode.toDataURL(link, {
            margin: 1,
            width: 512,
            color: { dark: "#000000", light: "#ffffff" },
          });
        } catch {
          qr = undefined;
        }
      }
      const html = maakPrintHtml(record.pakket, soort, {
        ...(qr ? { qr } : {}),
        ...(link ? { link } : {}),
        nu: new Date().toISOString(),
      });
      const venster = window.open("", "_blank");
      if (!venster) {
        status = t("pakket.print.popup");
        return;
      }
      venster.document.write(html);
      venster.document.close();
      venster.focus();
      venster.print();
    } finally {
      printBezig = false;
    }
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
  <header class="pakket-kop">
    <div class="pakket-badges">
      <span class="badge">{record.bron === "meegeleverd" ? t("pakket.bron.meegeleverd") : t("pakket.bron.import")}</span>
      <span class="badge">{t("pakket.versie", { versie: record.pakket.versie })}</span>
      {#if statusBadge.nieuw}<span class="badge badge--accent">{t("pakket.nieuw")}</span>{/if}
      {#if statusBadge.bijgewerkt}<span class="badge">{t("pakket.update")}</span>{/if}
      {#if record.geladen}
        <span class="badge badge--code">{t("pakket.code", { hash: record.geladen.codeHash.slice(0, 8) })}</span>
      {:else}
        <span class="badge">{t("pakket.data")}</span>
      {/if}
    </div>
    <h1 id="pakket-kop">{record.naam}</h1>
    <p class="bestand">{record.bestand}</p>
    {#if record.pakket.beschrijving}<p class="intro">{record.pakket.beschrijving}</p>{/if}
  </header>

  <div class="pakket-meta">
    {#if record.pakket.bijgewerkt}
      <p class="meta">{t("pakket.bijgewerkt", { datum: record.pakket.bijgewerkt })}</p>
    {/if}
    <div class="chips" aria-label={t("algemeen.samenvatting")}>

  {#if status}<p class="melding" role="status">{status}</p>{/if}

  {#if record.beeldWaarschuwing}
    <p class="waarschuwing" role="status">{record.beeldWaarschuwing}</p>
  {/if}

      <span>{t("eenheid.speler", { aantal: record.pakket.spelers.length })}</span>
      <span>{t("eenheid.opdracht", { aantal: record.pakket.opdrachten.length })}</span>
      <span>{t("eenheid.tool", { aantal: aantalTools })}</span>
      <span>{t("eenheid.record", { aantal: aantalRecords })}</span>
      {#if record.pakket.thema}<span>{t("pakket.thema", { thema: record.pakket.thema })}</span>{/if}
      {#if fouten > 0}
        <span class="chip-fout">{t("eenheid.fout", { aantal: fouten })}</span>
      {:else}
        <span class="chip-goed">{t("editor.chip.geenFouten")}</span>
      {/if}
      {#if waarschuwingen > 0}
        <span>{t("eenheid.waarschuwing", { aantal: waarschuwingen })}</span>
      {/if}
    </div>
  </div>

  {#if record.themaVoorstel}
    <section class="thema-voorstel" aria-labelledby="thema-voorstel-kop">
      <h2 id="thema-voorstel-kop">{t("pakket.thema.voorstel", { naam: record.themaVoorstel.naam })}</h2>
      <p>{t("pakket.thema.voorstelUitleg")}</p>
      {#if themaActief}
        <p class="goed">{t("pakket.thema.actief")}</p>
      {:else}
        <button
          class="knop knop--primair"
          type="button"
          onclick={() => {
            onThema?.(record.themaVoorstel!.id);
            themaGekozen = true;
          }}
        >
          {t("pakket.thema.activeer")}
        </button>
      {/if}
    </section>
  {/if}

  {#if beeldPaden.length > 0}
    <section aria-labelledby="beelden-kop">
      <h2 id="beelden-kop">{t("pakket.beelden")}</h2>
      <p class="meta">{t("pakket.beelden.uitleg")}</p>
      <div class="pakket-beelden">
        {#each beeldPaden as pad (pad)}
          {@const url = beelden[pad]}
          <figure>
            {#if url}
              <img src={url} alt={pad} loading="lazy" />
            {:else}
              <div class="beeld-placeholder">{pad}</div>
            {/if}
            <figcaption>{pad}</figcaption>
          </figure>
        {/each}
      </div>
    </section>
  {/if}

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
    <section class="pakket-spelers-blok" aria-labelledby="pakket-spelers-kop">
      <h2 id="pakket-spelers-kop">{t("pakket.spelers")}</h2>
      <ul class="pakket-spelers">
        {#each record.pakket.spelers as speler (speler.naam)}
          <li class="pakket-speler">
            <span
              class="pakket-avatar"
              style={`--speler-kleur: ${kleurVoor(speler.kleur)}`}
              aria-hidden="true"
            >{(speler.naam.trim().charAt(0) || "?").toUpperCase()}</span>
            <span class="pakket-speler-tekst">
              <span class="pakket-speler-naam">{speler.naam}</span>
              {#if speler.team}<span class="pakket-speler-team">{speler.team}</span>{/if}
            </span>
          </li>
        {/each}
      </ul>
    </section>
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

  <section class="printcentrum" aria-labelledby="print-kop">
    <h2 id="print-kop">{t("pakket.print.titel")}</h2>
    <p>{t("pakket.print.uitleg")}</p>
    <div class="print-knoppen">
      <button class="knop" type="button" disabled={printBezig} onclick={() => print("draaiboek")}>{t("pakket.print.draaiboek")}</button>
      <button class="knop" type="button" disabled={printBezig} onclick={() => print("spelers")}>{t("pakket.print.spelers")}</button>
      <button class="knop" type="button" disabled={printBezig} onclick={() => print("codekaarten")}>{t("pakket.print.codekaarten")}</button>
      <button class="knop" type="button" disabled={printBezig} onclick={() => print("hintkaarten")}>{t("pakket.print.hintkaarten")}</button>
      <button class="knop" type="button" disabled={printBezig} onclick={() => print("qr")}>{t("pakket.print.qr")}</button>
      <button class="knop" type="button" disabled={printBezig} onclick={() => print("testvel")}>{t("pakket.print.testvel")}</button>
    </div>
  </section>

  <div class="acties">
    {#if onStartSessie}
      <button class="knop knop--primair" type="button" onclick={() => (starten = true)}>
        {t("sessie.start.start")}
      </button>
    {/if}
    <button class="knop" type="button" onclick={() => (toonTestloop = true)}>
      {t("pakket.testloop.knop")}
    </button>
    {#if __PQ_EDITOR__}
      <button class="knop" type="button" onclick={bewerk}>{t("pakket.openEditor")}</button>
    {/if}
    <button class="knop" type="button" onclick={downloadPakket}>
      {t("pakket.export.pakket")}
    </button>
    <button class="knop" type="button" onclick={download}>
      {t("pakket.download")}
    </button>
    {#if onKopieer}
      <button class="knop" type="button" onclick={() => onKopieer?.(record)}>
        {t("pakket.kopieer")}
      </button>
    {/if}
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

{#if toonTestloop}
  <Testloop pakket={record.pakket} onSluit={() => (toonTestloop = false)} />
{/if}

<style>
  .pakket-badges {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .badge {
    padding: 0.15rem 0.5rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 999px;
    color: var(--thema-tekst-zwak);
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .badge--accent {
    border-color: var(--thema-accent);
    color: var(--thema-accent);
  }

  .badge--code {
    border-color: var(--thema-waarschuwing);
    color: var(--thema-waarschuwing);
  }

  .pakket-detail {
    display: grid;
    gap: 2rem;
    min-width: 0;
  }

  .pakket-kop {
    display: grid;
    gap: 0.35rem;
  }

  .pakket-kop h1 {
    margin: 0.35rem 0 0;
    font-size: clamp(2rem, 6vw, 3.2rem);
    overflow-wrap: anywhere;
  }

  .pakket-kop .bestand {
    margin: 0;
    color: var(--thema-tekst-zwak);
    font-family: var(--thema-font-cijfers);
    font-size: 0.9rem;
    overflow-wrap: anywhere;
  }

  .pakket-kop .intro {
    margin: 0.3rem 0 0;
    max-inline-size: 65ch;
    line-height: 1.6;
  }

  .pakket-meta {
    display: grid;
    gap: 0.6rem;
  }

  .pakket-meta .meta {
    margin: 0;
  }

  .pakket-spelers-blok {
    display: grid;
    gap: 0.9rem;
  }

  .pakket-spelers-blok h2 {
    margin: 0;
  }

  .pakket-spelers {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
    gap: 0.75rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .pakket-speler {
    display: flex;
    align-items: center;
    gap: 0.85rem;
    min-width: 0;
    padding: 0.85rem 1rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.65rem;
    background: var(--thema-paneel);
  }

  .pakket-avatar {
    flex: 0 0 auto;
    display: grid;
    place-items: center;
    inline-size: 2.6rem;
    block-size: 2.6rem;
    border: 2px solid var(--speler-kleur);
    border-radius: 50%;
    background: color-mix(in srgb, var(--speler-kleur) 18%, var(--thema-paneel));
    color: var(--thema-tekst);
    font-size: 1.15rem;
    font-weight: 800;
  }

  .pakket-speler-tekst {
    display: grid;
    gap: 0.1rem;
    min-width: 0;
  }

  .pakket-speler-naam {
    font-size: 1.08rem;
    font-weight: 650;
    line-height: 1.25;
    overflow-wrap: anywhere;
  }

  .pakket-speler-team {
    color: var(--thema-tekst-zwak);
    font-size: 0.85rem;
  }

  .thema-voorstel,
  .printcentrum {
    display: grid;
    gap: 0.85rem;
    padding: 1.5rem;
    border: 1px solid var(--thema-lijn);
    border-inline-start: 4px solid var(--thema-accent);
    border-radius: 0.75rem;
    background: var(--thema-paneel);
    min-width: 0;
  }

  .thema-voorstel h2,
  .printcentrum h2 {
    margin: 0;
    font-size: 1.35rem;
  }

  .thema-voorstel p,
  .printcentrum p {
    margin: 0;
    line-height: 1.55;
  }

  .pakket-beelden {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
    gap: 1rem;
  }

  .pakket-beelden figure {
    display: grid;
    gap: 0.4rem;
    margin: 0;
    min-width: 0;
  }

  .pakket-beelden img,
  .beeld-placeholder {
    inline-size: 100%;
    block-size: 10rem;
    object-fit: contain;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.5rem;
    background: var(--thema-paneel-2);
  }

  .beeld-placeholder {
    display: grid;
    place-content: center;
    padding: 0.75rem;
    color: var(--thema-tekst-zwak);
    font-size: 0.85rem;
    overflow-wrap: anywhere;
    text-align: center;
  }

  .pakket-beelden figcaption {
    color: var(--thema-tekst-zwak);
    font-size: 0.8rem;
    overflow-wrap: anywhere;
  }

  .print-knoppen {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .waarschuwing {
    margin: 0;
    padding: 0.8rem 1rem;
    border-inline-start: 3px solid var(--thema-waarschuwing);
    background: var(--thema-paneel-2);
  }

  .melding {
    margin: 0;
    color: var(--thema-accent);
  }

  .goed {
    margin: 0;
    color: var(--thema-accent);
    font-weight: 700;
  }

  @media (max-width: 30rem) {
    .print-knoppen .knop,
    .acties .knop {
      inline-size: 100%;
    }
  }
</style>
