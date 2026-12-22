<script lang="ts">
  import "./styles/pakket-view.css";
  import { onMount, untrack } from "svelte";
  import { ernstLabel, formatteerGetal, t } from "../core/i18n";
  import { themaNaam } from "./thema-hulp";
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
  import SpelersLijst from "./SpelersLijst.svelte";
  import Testloop from "./Testloop.svelte";
  import Paneel from "./Paneel.svelte";
  import type { SessieStartConfig } from "./sessie-start";

  interface Props {
    record: PakketRecord;
    startDirect?: boolean;
    onVerwijder?: (id: string) => void;
    onStartSessie?: (config: SessieStartConfig) => void;
    onKopieer?: (record: PakketRecord) => void;
    onThema?: (id: string) => void;
    onDigitaleTools?: (aan: boolean) => void;
  }

  let {
    record,
    startDirect = false,
    onVerwijder,
    onStartSessie,
    onKopieer,
    onThema,
    onDigitaleTools,
  }: Props = $props();
  let starten = $state(untrack(() => startDirect));
  let toonTestloop = $state(false);
  let beelden = $state<Record<string, string>>({});
  let status = $state("");
  let printBezig = $state(false);

  let themaGekozen = $state(false);
  const digitaleTools = $derived(record.pakket.digitaleTools === true);
  const statusBadge = $derived(pakketStatus(record.pakket));
  const themaActief = $derived(
    themaGekozen ||
      Boolean(
        record.themaVoorstel &&
          huidigThema()?.id === record.themaVoorstel.id,
      ),
  );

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

  /**
   * De pakketweergave gebruikte eigen klassennamen voor de avatar en de naam.
   * Bestaande opmaak en tests leunen daarop, dus de gedeelde lijst krijgt die
   * klassen erbij. Zo blijft er één spelerscomponent zonder dubbel beeld.
   */
  function voegPakketKlassen(node: HTMLElement): { destroy: () => void } {
    const zet = (): void => {
      for (const avatar of node.querySelectorAll<HTMLElement>(".speler-avatar")) {
        avatar.classList.add("pakket-avatar");
      }
      for (const naam of node.querySelectorAll<HTMLElement>(".speler-naam")) {
        naam.classList.add("pakket-speler-naam");
      }
    };
    zet();
    const observer = new MutationObserver(zet);
    observer.observe(node, { childList: true, subtree: true });
    return { destroy: () => observer.disconnect() };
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
    onDigitaleTools={onDigitaleTools}
    onStart={(config) => {
      starten = false;
      onStartSessie?.(config);
    }}
    onAnnuleer={() => (starten = false)}
  />
{:else}
<section class="pakket-detail" aria-labelledby="pakket-kop">
  <div class="pakket-affiche op-nacht">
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

  <div class="acties pakket-hoofdacties">
    {#if onStartSessie}
      <button
        class="knop knop--primair knop--groot pakket-start"
        type="button"
        onclick={() => (starten = true)}
      >
        {t("sessie.start.start")}
      </button>
    {/if}
    <button class="knop" type="button" onclick={() => (toonTestloop = true)}>
      {t("pakket.testloop.knop")}
    </button>
    {#if __PQ_EDITOR__}
      <button class="knop" type="button" onclick={bewerk}>{t("pakket.openEditor")}</button>
    {/if}
  </div>

  {#if record.bron !== "import" || record.id.startsWith("demo-")}
    <p class="melding demo-hint">{t("pakket.demoHint")}</p>
  {/if}
  </div>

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
      {#if record.pakket.thema}<span>{t("pakket.thema", { thema: themaNaam(record.pakket.thema) })}</span>{/if}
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

  <Paneel
    klasse="digitaal-paneel"
    id="digitaal-kop"
    titel={t("pakket.digitaal.titel")}
    icoon="verbinding"
  >
    <label class="digitaal-rij">
      <input
        type="checkbox"
        aria-label={t("pakket.digitaal.schakel")}
        checked={digitaleTools}
        onchange={(event) =>
          onDigitaleTools?.(event.currentTarget.checked)}
      />
      <span class="digitaal-tekst">
        <strong>{t("pakket.digitaal.schakel")}</strong>
        <span class="meta">
          {digitaleTools
            ? t("pakket.digitaal.aan")
            : t("pakket.digitaal.uit")}
        </span>
      </span>
    </label>
    <p class="meta">{t("pakket.digitaal.uitleg")}</p>
  </Paneel>

  {#if record.themaVoorstel}
    <Paneel
      klasse="thema-voorstel"
      id="thema-voorstel-kop"
      titel={t("pakket.thema.voorstel", { naam: record.themaVoorstel.naam })}
      icoon="palet"
    >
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
    </Paneel>
  {/if}

  {#if beeldPaden.length > 0}
    <Paneel id="beelden-kop" titel={t("pakket.beelden")} icoon="oog">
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
    </Paneel>
  {/if}

  {#if record.diagnoses.length > 0}
    <Paneel
      klasse="diagnoseblok"
      id="diagnoses-kop"
      titel={t("pakket.controle")}
      icoon="waarschuwing"
    >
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
    </Paneel>
  {/if}

  {#if record.pakket.spelers.length > 0}
    <Paneel
      klasse="pakket-spelers-blok"
      id="pakket-spelers-kop"
      titel={t("pakket.spelers")}
      icoon="personen"
    >
      <div class="pakket-spelers" use:voegPakketKlassen>
        <SpelersLijst
          variant="groot"
          spelers={record.pakket.spelers.map((speler) => ({
            naam: speler.naam,
            kleur: speler.kleur,
            ...(speler.team ? { detail: speler.team } : {}),
          }))}
        />
      </div>
    </Paneel>
  {/if}

  {#each record.pakket.opdrachten as opdracht (opdracht.id)}
    <Paneel
      klasse="opdracht"
      id={`opdracht-${opdracht.id}-kop`}
      titel={opdracht.naam}
      icoon="tekst"
    >
      {#if opdracht.intro}<p class="intro">{opdracht.intro}</p>{/if}
      {#if opdracht.pot !== undefined}
        <p class="meta">{t("pakket.pot", { pot: formatteerGetal(opdracht.pot) })}</p>
      {/if}

      {#each opdracht.tools as tool (tool.id)}
        <Paneel
          klasse="toolblok"
          id={`tool-${opdracht.id}-${tool.id}-kop`}
          titel={tool.naam}
          boven={tool.typeNaam.toLowerCase() !== tool.naam.toLowerCase()
            ? tool.typeNaam
            : ""}
          icoon="gereedschap"
          niveau={3}
        >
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
        </Paneel>
      {/each}
    </Paneel>
  {/each}

  {#if record.geladen}
    <Paneel id="eigen-tools-kop" titel={t("pakket.eigenTools")} icoon="gereedschap">
      <ul class="eigen-tools">
        {#each record.geladen.toolIds as id (id)}
          {@const tool = record.geladen.metaFor(id)}
          <li>
            <a href={`#/tool/${id}`}>{tool.naam}</a>
            <span> · {tool.blurb}</span>
          </li>
        {/each}
      </ul>
    </Paneel>
  {/if}

  <Paneel klasse="printcentrum" id="print-kop" titel={t("pakket.print.titel")} icoon="printer">
    <p>{t("pakket.print.uitleg")}</p>
    <div class="print-knoppen">
      <button class="knop" type="button" disabled={printBezig} onclick={() => print("draaiboek")}>{t("pakket.print.draaiboek")}</button>
      <button class="knop" type="button" disabled={printBezig} onclick={() => print("spelers")}>{t("pakket.print.spelers")}</button>
      <button class="knop" type="button" disabled={printBezig} onclick={() => print("codekaarten")}>{t("pakket.print.codekaarten")}</button>
      <button class="knop" type="button" disabled={printBezig} onclick={() => print("hintkaarten")}>{t("pakket.print.hintkaarten")}</button>
      {#if digitaleTools}
        <button class="knop" type="button" disabled={printBezig} onclick={() => print("qr")}>{t("pakket.print.qr")}</button>
      {/if}
      <button class="knop" type="button" disabled={printBezig} onclick={() => print("testvel")}>{t("pakket.print.testvel")}</button>
    </div>
  </Paneel>

  <div class="acties pakket-beheer">
    <button class="knop knop--klein" type="button" onclick={downloadPakket}>
      {t("pakket.export.pakket")}
    </button>
    <button class="knop knop--klein" type="button" onclick={download}>
      {t("pakket.download")}
    </button>
    {#if onKopieer}
      <button class="knop knop--klein" type="button" onclick={() => onKopieer?.(record)}>
        {t("pakket.kopieer")}
      </button>
    {/if}
    {#if onVerwijder}
      <button
        class="knop knop--klein knop--gevaar"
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
