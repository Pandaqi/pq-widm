<script lang="ts">
  import { onDestroy, untrack } from "svelte";
  import {
    VOORBEELD_WIDM,
    codeerDeel,
    parseWidm,
    serialiseerWidm,
    type WidmOpties,
    type WidmResultaat,
  } from "../core/widm";
  import { ernstLabel, t } from "../core/i18n";
  import {
    bewaarConcept,
    leesConcept,
    leesConceptOpties,
  } from "./editor-opslag";
  import { downloadTekst } from "./pakket-import";

  interface Props {
    startTekst?: string;
  }

  let { startTekst = "" }: Props = $props();

  // De route remount de editor per deel-link; de beginwaarde is bewust
  // eenmalig en mag niet door een latere propwijziging worden overschreven.
  const begin = untrack(() => startTekst) || leesConcept() || VOORBEELD_WIDM;
  // Een gedeelde link hoort niet bij het pakket waar het concept vandaan komt.
  const beginOpties = untrack(() =>
    startTekst ? undefined : leesConceptOpties(),
  );
  let opties = $state<WidmOpties | undefined>(beginOpties);
  let tekst = $state(begin);
  let resultaat = $state<WidmResultaat>(parseWidm(begin, beginOpties));
  let status = $state("");
  let wacht: ReturnType<typeof setTimeout> | undefined;
  let tekstvak: HTMLTextAreaElement;
  let bestandInvoer: HTMLInputElement;

  let regels = $derived(tekst.split("\n").length);
  let eersteFout = $derived(resultaat.diagnoses.find((item) => item.ernst === "fout"));

  onDestroy(() => {
    if (wacht) clearTimeout(wacht);
  });

  function verwerk(): void {
    if (wacht) {
      clearTimeout(wacht);
      wacht = undefined;
    }
    resultaat = parseWidm(tekst, opties);
    bewaarConcept(tekst, opties);
  }

  function bevestigVervangen(wat: string): boolean {
    if (tekst.trim() === "" || tekst === VOORBEELD_WIDM) return true;
    return window.confirm(t("editor.confirm.vervangen", { wat }));
  }

  function opInvoer(): void {
    if (wacht) clearTimeout(wacht);
    wacht = setTimeout(verwerk, 200);
  }

  function springNaar(regel: number): void {
    const alleRegels = tekst.split("\n");
    let beginOffset = 0;
    for (let index = 0; index < regel - 1 && index < alleRegels.length; index += 1) {
      beginOffset += (alleRegels[index]?.length ?? 0) + 1;
    }
    const lengte = alleRegels[regel - 1]?.length ?? 0;
    tekstvak?.focus();
    tekstvak?.setSelectionRange(beginOffset, beginOffset + lengte);
    if (tekstvak) tekstvak.scrollTop = Math.max(0, (regel - 4) * 21);
  }

  function laadVoorbeeld(): void {
    if (!bevestigVervangen("het referentievoorbeeld")) return;
    opties = undefined;
    tekst = VOORBEELD_WIDM;
    verwerk();
    status = t("editor.status.voorbeeld");
  }

  function download(): void {
    verwerk();
    if (
      /^\s*\/\//m.test(tekst) &&
      !window.confirm(t("editor.confirm.canoniek"))
    ) {
      return;
    }
    const inhoud = serialiseerWidm(resultaat.pakket, {
      schemas: opties?.schemas,
    });
    const bestandsnaam = downloadTekst(inhoud, resultaat.pakket.naam);
    status = t("editor.status.gedownload", { naam: bestandsnaam });
  }

  async function deelLink(): Promise<void> {
    verwerk();
    const deel = codeerDeel(tekst);
    if (!deel) {
      status = t("editor.status.teGroot");
      return;
    }
    const url = new URL(window.location.href);
    url.hash = `#/editor/${deel}`;
    history.replaceState(null, "", url.toString());

    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(url.toString());
        status = t("editor.status.gekopieerd");
        return;
      } catch {
        // Val terug op de zichtbare link.
      }
    }
    status = t("editor.status.deelLink", { url: url.toString() });
  }

  async function importeer(event: Event): Promise<void> {
    const invoer = event.currentTarget as HTMLInputElement;
    const bestand = invoer.files?.[0];
    invoer.value = "";
    if (!bestand) return;
    if (!bevestigVervangen(bestand.name)) return;
    opties = undefined;
    tekst = await bestand.text();
    verwerk();
    status = t("editor.status.geopend", { naam: bestand.name });
  }
</script>

<section class="editor-pagina" aria-labelledby="editor-kop">
  <div class="editor-kop">
    <div>
      <span class="meta">{t("editor.meta")}</span>
      <h1 id="editor-kop">{t("editor.titel")}</h1>
      <p class="tool-intro">{t("editor.intro")}</p>
    </div>
    <div class="editor-acties">
      <button class="knop" type="button" onclick={laadVoorbeeld}>{t("editor.voorbeeld")}</button>
      <button class="knop" type="button" onclick={() => bestandInvoer?.click()}>
        {t("editor.open")}
      </button>
      <input
        bind:this={bestandInvoer}
        class="bestand-invoer"
        type="file"
        accept=".widm,text/plain"
        tabindex="-1"
        aria-hidden="true"
        onchange={importeer}
      />
      <button class="knop" type="button" onclick={deelLink}>{t("editor.deel")}</button>
      <button class="knop knop--primair" type="button" onclick={download}>
        {t("editor.download")}
      </button>
    </div>
  </div>

  <div class="chips" aria-label={t("algemeen.samenvatting")}>
    <span>{resultaat.pakket.naam}</span>
    <span>{t("eenheid.speler", { aantal: resultaat.samenvatting.spelers })}</span>
    <span>{t("eenheid.opdracht", { aantal: resultaat.samenvatting.opdrachten })}</span>
    <span>{t("eenheid.tool", { aantal: resultaat.samenvatting.tools })}</span>
    <span>{t("eenheid.record", { aantal: resultaat.samenvatting.records })}</span>
    {#if resultaat.samenvatting.fouten > 0}
      <span class="chip-fout">{t("eenheid.fout", { aantal: resultaat.samenvatting.fouten })}</span>
    {:else}
      <span class="chip-goed">{t("editor.chip.geenFouten")}</span>
    {/if}
    {#if resultaat.samenvatting.waarschuwingen > 0}
      <span>{t("eenheid.waarschuwing", { aantal: resultaat.samenvatting.waarschuwingen })}</span>
    {/if}
  </div>

  {#if status}
    <p class="melding" role="status">{status}</p>
  {/if}

  <div class="editor-grid">
    <div class="editor-tekst">
      <div class="editor-balk">
        <span>{t("editor.regels", { aantal: regels })}</span>
        <span>{eersteFout ? t("editor.eersteFout", { regel: eersteFout.regel }) : t("editor.bewaard")}</span>
      </div>
      <textarea
        bind:this={tekstvak}
        bind:value={tekst}
        oninput={opInvoer}
        spellcheck="false"
        autocapitalize="off"
        autocomplete="off"
        aria-label={t("editor.tekstvak")}
      ></textarea>
    </div>

    <aside class="editor-zij" aria-labelledby="controle-kop">
      <h2 id="controle-kop">{t("editor.controle")}</h2>
      {#if resultaat.diagnoses.length === 0}
        <p class="goed">{t("editor.geldig")}</p>
      {:else}
        <ol class="diagnoses">
          {#each resultaat.diagnoses as diagnose (diagnose.code + diagnose.regel + diagnose.bericht)}
            <li class:is-fout={diagnose.ernst === "fout"}>
              <button class="diagnose-kop" type="button" onclick={() => springNaar(diagnose.regel)}>
                <span class="diagnose-ernst">{ernstLabel(diagnose.ernst)}</span>
                <span>{t("editor.diagnose.regel", { regel: diagnose.regel })}</span>
                <span class="diagnose-code">{diagnose.code}</span>
              </button>
              <p>{diagnose.bericht}</p>
              {#if diagnose.hint}
                <p class="hint">{diagnose.hint}</p>
              {/if}
              {#if diagnose.voorbeeld}
                <pre class="codeblok">{diagnose.voorbeeld}</pre>
              {/if}
            </li>
          {/each}
        </ol>
      {/if}

      <h2>{t("editor.hoe")}</h2>
      <pre class="codeblok">{`# Spelers
## Tiamo
// ruimte voor extra gegevens
Kleur => groen
## Noor

# Mol
## Noor

# Opdrachten
## Het gemeentehuis
### Timer
Duur => 20m`}</pre>
      <p class="uitleg">{t("editor.uitleg")}</p>
    </aside>
  </div>
</section>
