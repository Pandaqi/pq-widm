<script lang="ts">
  import { onDestroy, untrack } from "svelte";
  import {
    VOORBEELD_WIDM,
    codeerDeel,
    normaliseerVerschillen,
    parseWidm,
    serialiseerWidm,
    type NormalisatieVerschil,
    type WidmOpties,
    type WidmResultaat,
  } from "../core/widm";
  import { ernstLabel, t } from "../core/i18n";
  import "./teksten/editor";
  import "./teksten/editor-en-lader";
  import "./teksten/pakketten";
  import "./teksten/pakketten-en-lader";
  import CodeEditor from "./CodeEditor.svelte";
  import Testloop from "./Testloop.svelte";
  import NormalisatieDialog from "./NormalisatieDialog.svelte";
  import SchemaNaslag from "./SchemaNaslag.svelte";
  import VormEditor from "./VormEditor.svelte";
  import Icoon from "./Icoon.svelte";
  import {
    bewaarConcept,
    bewaarVormConcept,
    leesConcept,
    leesConceptOpties,
    leesVormConcept,
    wisVormConcept,
  } from "./editor-opslag";
  import { downloadTekst } from "./pakket-import";

  interface Props {
    startTekst?: string;
  }

  type Stand = "tekst" | "vorm" | "code" | "naslag";

  let { startTekst = "" }: Props = $props();

  // De route remount de editor per deel-link; de beginwaarde is bewust
  // eenmalig en mag niet door een latere propwijziging worden overschreven.
  const begin = untrack(() => startTekst) || leesConcept() || VOORBEELD_WIDM;
  // Een gedeelde link hoort niet bij het pakket waar het concept vandaan komt.
  const beginOpties = untrack(() =>
    startTekst ? undefined : leesConceptOpties(),
  );
  // Onbevestigde vormwijzigingen van een vorig bezoek horen bij dezelfde
  // tekst. Bij een gedeelde link of een ander concept laten we ze staan.
  const herstel = untrack(() => {
    if (startTekst) return null;
    const bewaard = leesVormConcept();
    return bewaard && bewaard.basis === begin ? bewaard : null;
  });
  let opties = $state<WidmOpties | undefined>(beginOpties);
  let tekst = $state(begin);
  let basisTekst = $state(begin);
  let resultaat = $state<WidmResultaat>(
    parseWidm(herstel?.vorm ?? begin, beginOpties),
  );
  let stand = $state<Stand>(herstel ? "vorm" : "tekst");
  let vormSleutel = $state(0);
  let verschillen = $state<NormalisatieVerschil[] | null>(null);
  let wachtendeInhoud = $state("");
  let wachtendeDoel = $state<Stand | "download" | null>(null);
  let vormTekst = $state(herstel?.vorm ?? "");
  let status = $state(herstel ? t("editor.status.vormHersteld") : "");
  let toonTestloop = $state(false);
  let wacht: ReturnType<typeof setTimeout> | undefined;
  let tekstvak: HTMLTextAreaElement;
  let bestandInvoer: HTMLInputElement;

  let regels = $derived(tekst.split("\n").length);
  let eersteFout = $derived(resultaat.diagnoses.find((item) => item.ernst === "fout"));
  let bewaardLabel = $derived(
    stand === "vorm" && vormTekst && vormTekst !== basisTekst
      ? t("editor.bewaardVorm")
      : t("editor.bewaard"),
  );

  onDestroy(() => {
    if (wacht) clearTimeout(wacht);
    // De tekststand is de bron; de vormstand bewaart zijn eigen uitvoer tot de
    // gebruiker die bevestigt. Beide overleven een routewissel of sluiting.
    bewaarConcept(tekst, opties);
    const open = leesVormConcept();
    if (stand === "vorm" && vormTekst && vormTekst !== basisTekst) {
      bewaarVormConcept(basisTekst, vormTekst);
    } else if (open?.basis === basisTekst) {
      wisVormConcept();
    }
  });

  function verwerk(): void {
    if (wacht) {
      clearTimeout(wacht);
      wacht = undefined;
    }
    resultaat = parseWidm(tekst, opties);
    bewaarConcept(tekst, opties);
  }

  function kiesStand(nieuw: Stand): void {
    if (nieuw === stand) return;

    // De vormstand houdt zijn wijzigingen vast tot de gebruiker ze bevestigt.
    // Zo verdwijnen commentaar en lege regels niet stil bij de eerste toets.
    if (stand === "vorm" && vormTekst && vormTekst !== basisTekst) {
      const lijst = normaliseerVerschillen(basisTekst, vormTekst);
      if (lijst.length > 0) {
        wachtendeInhoud = vormTekst;
        wachtendeDoel = nieuw;
        verschillen = lijst;
        return;
      }
      tekst = vormTekst;
      verwerk();
    }

    if (stand === "vorm") {
      vormTekst = "";
      basisTekst = tekst;
      wisVormConcept();
    }

    if (nieuw === "vorm") {
      basisTekst = tekst;
      vormSleutel += 1;
      vormTekst = "";
      wisVormConcept();
    }
    stand = nieuw;
  }

  function bevestigVervangen(wat: string): boolean {
    if (stand === "vorm" && vormTekst && vormTekst !== basisTekst) {
      if (!window.confirm(t("editor.confirm.vormVerlaten"))) return false;
    }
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
    basisTekst = tekst;
    vormTekst = "";
    vormSleutel += 1;
    wisVormConcept();
    verwerk();
    status = t("editor.status.voorbeeld");
  }

  function schrijf(inhoud: string): void {
    const bestandsnaam = downloadTekst(inhoud, resultaat.pakket.naam);
    status = t("editor.status.gedownload", { naam: bestandsnaam });
  }

  function download(): void {
    let inhoud: string;
    if (stand === "vorm" && vormTekst) {
      inhoud = vormTekst;
      resultaat = parseWidm(inhoud, opties);
    } else {
      verwerk();
      inhoud = serialiseerWidm(resultaat.pakket, {
        schemas: opties?.schemas,
      });
    }

    const vergelijk =
      stand === "vorm" && vormTekst ? basisTekst : tekst;
    const lijst = normaliseerVerschillen(vergelijk, inhoud);
    if (lijst.length === 0) {
      tekst = inhoud;
      basisTekst = inhoud;
      vormTekst = "";
      wisVormConcept();
      verwerk();
      schrijf(inhoud);
      return;
    }
    wachtendeInhoud = inhoud;
    wachtendeDoel = "download";
    verschillen = lijst;
  }

  function bevestigDownload(): void {
    const inhoud = wachtendeInhoud;
    const doel = wachtendeDoel;
    verschillen = null;
    wachtendeInhoud = "";
    wachtendeDoel = null;
    if (!inhoud) return;

    tekst = inhoud;
    basisTekst = inhoud;
    vormTekst = "";
    wisVormConcept();
    verwerk();

    if (doel === "download") {
      schrijf(inhoud);
      return;
    }
    if (doel) stand = doel;
  }

  function annuleerDownload(): void {
    verschillen = null;
    wachtendeInhoud = "";
    wachtendeDoel = null;
    status = t("editor.status.geannuleerd");
  }

  async function deelLink(): Promise<void> {
    const inhoud = stand === "vorm" && vormTekst ? vormTekst : tekst;
    const deel = codeerDeel(inhoud);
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
    basisTekst = tekst;
    vormTekst = "";
    vormSleutel += 1;
    wisVormConcept();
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
      <button class="knop" type="button" onclick={laadVoorbeeld}>
        <Icoon naam="oog" maat={16} />{t("editor.voorbeeld")}
      </button>
      <button class="knop" type="button" onclick={() => (toonTestloop = true)}>
        <Icoon naam="play" maat={16} />{t("pakket.testloop.knop")}
      </button>
      <button class="knop" type="button" onclick={() => bestandInvoer?.click()}>
        <Icoon naam="upload" maat={16} />{t("editor.open")}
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
      <button class="knop" type="button" onclick={deelLink}>
        <Icoon naam="link" maat={16} />{t("editor.deel")}
      </button>
      <button class="knop knop--primair" type="button" onclick={download}>
        <Icoon naam="download" maat={16} />{t("editor.download")}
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

  <div class="tabs" role="tablist" aria-label={t("editor.standen")}>
    <button
      class="tab"
      class:is-actief={stand === "tekst"}
      type="button"
      role="tab"
      aria-selected={stand === "tekst"}
      onclick={() => kiesStand("tekst")}
    >
      <Icoon naam="tekst" maat={16} />{t("editor.tab.tekst")}
    </button>
    <button
      class="tab"
      class:is-actief={stand === "vorm"}
      type="button"
      role="tab"
      aria-selected={stand === "vorm"}
      onclick={() => kiesStand("vorm")}
    >
      <Icoon naam="vorm" maat={16} />{t("editor.tab.vorm")}
    </button>
    <button
      class="tab"
      class:is-actief={stand === "code"}
      type="button"
      role="tab"
      aria-selected={stand === "code"}
      onclick={() => kiesStand("code")}
    >
      <Icoon naam="code" maat={16} />{t("editor.tab.code")}
    </button>
    <button
      class="tab"
      class:is-actief={stand === "naslag"}
      type="button"
      role="tab"
      aria-selected={stand === "naslag"}
      onclick={() => kiesStand("naslag")}
    >
      <Icoon naam="help" maat={16} />{t("editor.tab.naslag")}
    </button>
  </div>

  {#if status}
    <p class="melding" role="status">{status}</p>
  {/if}

  <div class="paneel" hidden={stand !== "tekst"}>
    <div class="editor-grid">
      <div class="editor-tekst">
        <div class="editor-balk">
          <span>{t("editor.regels", { aantal: regels })}</span>
          <span>{eersteFout ? t("editor.eersteFout", { regel: eersteFout.regel }) : bewaardLabel}</span>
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

      <section class="editor-zij" aria-labelledby="controle-kop">
        <div class="paneel-kop">
          <h2 id="controle-kop">
            <Icoon naam="check" maat={18} />{t("editor.controle")}
          </h2>
        </div>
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

        <h2><Icoon naam="oog" maat={18} />{t("editor.hoe")}</h2>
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
      </section>
    </div>
  </div>

  <div class="paneel" hidden={stand !== "vorm"}>
    {#key vormSleutel}
      <VormEditor
        startTekst={vormTekst || tekst}
        {opties}
        onwijzig={(nieuw) => {
          vormTekst = nieuw;
          resultaat = parseWidm(nieuw, opties);
          bewaarVormConcept(basisTekst, nieuw);
        }}
      />
    {/key}
  </div>

  <div class="paneel" hidden={stand !== "code"}>
    <CodeEditor
      startTekst={tekst}
      {opties}
      onTekst={(nieuw) => {
        tekst = nieuw;
        verwerk();
      }}
      onMelding={(melding) => (status = melding)}
    />
  </div>

  <div class="paneel" hidden={stand !== "naslag"}>
    <SchemaNaslag schemas={opties?.schemas} namen={opties?.toolNamen} />
  </div>
</section>

{#if verschillen}
  <NormalisatieDialog
    {verschillen}
    onBevestig={bevestigDownload}
    onAnnuleer={annuleerDownload}
  />
{/if}

{#if toonTestloop}
  <Testloop pakket={resultaat.pakket} onSluit={() => (toonTestloop = false)} />
{/if}

<style>
  [hidden] {
    display: none !important;
  }

  .tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    border-block-end: 1px solid var(--thema-lijn);
  }

  .tab {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.55rem 0.9rem;
    border: 1px solid transparent;
    border-block-end: 0;
    border-start-start-radius: 0.4rem;
    border-start-end-radius: 0.4rem;
    background: transparent;
    color: var(--thema-tekst-zwak);
    font: inherit;
    cursor: pointer;
  }

  .tab:hover {
    color: var(--thema-tekst);
  }

  .tab.is-actief {
    border-color: var(--thema-lijn);
    background: var(--thema-paneel);
    color: var(--thema-tekst);
  }
</style>
