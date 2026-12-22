<script lang="ts">
  import { onMount, tick } from "svelte";
  import { bestandsnaamVoor } from "../core/bestandsnamen";
  import {
    fontFamilieVanBestand,
    leesWidmThema,
    schrijfWidmThema,
    type FormaatDiagnose,
    type WidmThemaBestand,
  } from "../core/formaten";
  import { ernstLabel, t } from "../core/i18n";
  import "./teksten/thema";
  import "./teksten/thema-en-lader";
  import {
    SCHADUW,
    STANDAARD_IDS,
    STANDAARD_THEMA_ID,
    TEKSTUUR_MODUS,
    bewaarEnActiveerThema,
    contrastLabel,
    controleerThema,
    gebruiktVervangendFont,
    huidigThema,
    isStandaardThema,
    kiesThema,
    laadStandaardThema,
    laadThemaFonts,
    lijstEigenThemas,
    meetContrast,
    themaBeelden,
    themaFonts,
    verwijderEigenThema,
    vindThemaBestand,
  } from "../core/thema";
  import { maakId } from "../core/widm/normaliseer";
  import {
    SYSTEEMKEUZE,
    fontTokens,
    fontWaarde,
    kleurTokens,
    kleurWaarde,
    lengteTokens,
    lengteWaarde,
    logoWaarde,
    tekstuurWaarde,
    uitlegVoor,
    zetFontWaarde,
    zetLengteWaarde,
  } from "./thema-hulp";
  import ThemaKies from "./ThemaKies.svelte";
  import ThemaVoorbeeld from "./ThemaVoorbeeld.svelte";
  import ThemaEditor from "./ThemaEditor.svelte";

  interface Keuze {
    id: string;
    naam: string;
    soort: "standaard" | "eigen";
  }

  let keuzes = $state<Keuze[]>([]);
  let actiefId = $state(STANDAARD_THEMA_ID);
  let concept = $state.raw<WidmThemaBestand | null>(null);
  let voorstel = $state.raw<{
    thema: WidmThemaBestand;
    diagnoses: FormaatDiagnose[];
  } | null>(null);
  let melding = $state("");
  let fout = $state("");
  let bezig = $state(false);
  let naamInvoer = $state("");
  let getoond = $derived(voorstel?.thema ?? concept);
  let contrast = $derived(concept ? meetContrast(concept.waarden) : []);
  let controle = $derived(concept ? controleerThema(concept) : null);
  let textuurUrl = $state("");

  let fontKeuzes = $derived.by(() => {
    if (!concept) return [];
    const families = new Set(
      themaFonts(concept).map((pad) => fontFamilieVanBestand(pad)),
    );
    for (const definitie of fontTokens) {
      const waarde = String(concept.waarden[definitie.sleutel] ?? "").trim();
      if (waarde && !waarde.includes(",")) families.add(waarde);
    }
    return [...families].filter(Boolean).sort((a, b) => a.localeCompare(b));
  });

  let beeldKeuzes = $derived(concept ? themaBeelden(concept) : []);

  $effect(() => {
    const thema = getoond;
    const pad = String(thema?.waarden.tekstuur ?? "geen");
    const bytes =
      thema && pad !== "geen" ? vindThemaBestand(thema, pad) : null;
    if (!bytes) {
      textuurUrl = "";
      return;
    }
    const url = URL.createObjectURL(new Blob([bytes as BlobPart]));
    textuurUrl = url;
    return () => URL.revokeObjectURL(url);
  });

  $effect(() => {
    if (!getoond) return;
    const lading = laadThemaFonts(getoond);
    return () => lading.stop();
  });

  onMount(() => {
    const huidig = huidigThema();
    actiefId = huidig?.id ?? STANDAARD_THEMA_ID;
    const thema = huidig?.thema ?? laadStandaardThema();
    concept = structuredClone(thema);
    naamInvoer = thema.naam;
    void verversLijst();
  });

  async function verversLijst(): Promise<void> {
    const standaard: Keuze[] = STANDAARD_IDS.map((id) => ({
      id,
      naam: laadStandaardThema(id).naam,
      soort: "standaard",
    }));

    let eigen: Keuze[] = [];
    try {
      eigen = (await lijstEigenThemas()).map((thema) => ({
        id: thema.id,
        naam: thema.naam,
        soort: "eigen" as const,
      }));
    } catch {
      // Zonder opslag blijven de ingebouwde thema's gewoon werken.
    }

    keuzes = [...standaard, ...eigen];
  }

  async function gebruik(id: string): Promise<void> {
    bezig = true;
    fout = "";
    try {
      const thema = await kiesThema(id);
      actiefId = id;
      concept = structuredClone(thema);
      naamInvoer = thema.naam;
      melding = t("thema.geactiveerd", { naam: thema.naam });
    } catch (foutmelding) {
      fout =
        foutmelding instanceof Error
          ? foutmelding.message
          : t("thema.opslag.fout");
    } finally {
      bezig = false;
    }
  }

  async function importeer(bestand: File): Promise<void> {
    bezig = true;
    fout = "";
    try {
      const { thema, diagnoses } = await leesWidmThema(
        new Uint8Array(await bestand.arrayBuffer()),
      );
      const fouten = diagnoses.filter(
        (diagnose) => diagnose.ernst === "fout",
      );
      if (fouten.length > 0) {
        fout = `${t("thema.fout.titel")} ${fouten
          .map((diagnose) =>
            t("thema.fout.regel", {
              regel: diagnose.regel,
              bericht: diagnose.bericht,
            }),
          )
          .join(" ")}`;
        voorstel = null;
        return;
      }
      voorstel = { thema, diagnoses };
    } catch {
      fout = `${t("thema.fout.titel")} ${t("thema.fout.zip")}`;
      voorstel = null;
    } finally {
      bezig = false;
    }
  }

  async function activeerVoorstel(): Promise<void> {
    if (!voorstel) return;
    const thema = structuredClone(voorstel.thema);
    voorstel = null;
    await tick();

    bezig = true;
    fout = "";
    try {
      const id = `eigen-${maakId(thema.naam)}`;
      concept = structuredClone(thema);
      naamInvoer = thema.naam;
      await bewaarEnActiveerThema(id, thema);
      actiefId = id;
      await verversLijst();
      melding = t("thema.eigen.bewaard", { naam: thema.naam });
    } catch {
      fout = t("thema.opslag.fout");
    } finally {
      bezig = false;
    }
  }

  async function bewaar(): Promise<void> {
    if (!concept) return;
    bezig = true;
    fout = "";
    try {
      const naam = naamInvoer.trim() || t("thema.eigen.naamloos");
      const thema: WidmThemaBestand = { ...concept, naam };
      const id = isStandaardThema(actiefId)
        ? `eigen-${maakId(naam)}`
        : actiefId;
      concept = structuredClone(thema);
      await bewaarEnActiveerThema(id, thema);
      actiefId = id;
      await verversLijst();
      melding = t("thema.eigen.bewaard", { naam });
    } catch {
      fout = t("thema.opslag.fout");
    } finally {
      bezig = false;
    }
  }

  async function verwijder(id: string): Promise<void> {
    const keuze = keuzes.find((item) => item.id === id);
    const naam = keuze?.naam ?? id;
    if (!window.confirm(t("thema.eigen.verwijderVraag", { naam }))) return;

    bezig = true;
    try {
      await verwijderEigenThema(id);
      if (actiefId === id) {
        actiefId = STANDAARD_THEMA_ID;
        const standaard = laadStandaardThema();
        concept = structuredClone(standaard);
        naamInvoer = standaard.naam;
      }
      await verversLijst();
      melding = t("thema.eigen.verwijderd", { naam });
    } catch {
      fout = t("thema.opslag.fout");
    } finally {
      bezig = false;
    }
  }

  function exporteer(): void {
    if (!concept) return;
    const thema: WidmThemaBestand = {
      ...concept,
      naam: naamInvoer.trim() || concept.naam,
    };
    const bytes = schrijfWidmThema(thema);
    const url = URL.createObjectURL(
      new Blob([bytes as BlobPart], { type: "application/zip" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = bestandsnaamVoor(thema.naam, "thema");
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    melding = t("thema.export.klaar", { naam: link.download });
  }

  function zet(sleutel: string, waarde: string | number): void {
    if (!concept) return;
    concept = {
      ...concept,
      waarden: { ...concept.waarden, [sleutel]: waarde },
    };
  }

  import "./styles/thema.css";
</script>

<section class="thema-pagina">
  <header class="pagina-toneel">
    <span class="meta">{t("thema.titel")}</span>
    <h1>{t("thema.titel")}</h1>
    <p class="tool-intro">{t("thema.intro")}</p>
  </header>

  {#if melding}
    <p class="melding" role="status">{melding}</p>
  {/if}
  {#if fout}
    <p class="fout" role="alert">{fout}</p>
  {/if}

  <ThemaKies
    {keuzes}
    {actiefId}
    {bezig}
    kanExporteren={Boolean(concept)}
    {uitlegVoor}
    onGebruik={gebruik}
    onVerwijder={verwijder}
    onImport={importeer}
    onExport={exporteer}
  />

  {#if voorstel}
    <section class="voorstel" aria-labelledby="voorstel-kop">
      <h2 id="voorstel-kop">
        {t("thema.voorstel.titel", { naam: voorstel.thema.naam })}
      </h2>
      <p>{t("thema.voorstel.uitleg")}</p>
      <ThemaVoorbeeld thema={voorstel.thema} {textuurUrl} />
      {#if voorstel.thema.css}
        <p class="waarschuwing">{t("thema.editor.css")}</p>
      {/if}
      {#if gebruiktVervangendFont(voorstel.thema)}
        <p class="waarschuwing">{t("thema.editor.vervangendFont")}</p>
      {/if}
      {#if voorstel.diagnoses.length > 0}
        <ul class="meldingen">
          {#each voorstel.diagnoses as diagnose}
            <li>
              <span class="diagnose-ernst">{ernstLabel(diagnose.ernst)}</span>
              {t("thema.fout.regel", {
                regel: diagnose.regel,
                bericht: diagnose.bericht,
              })}
            </li>
          {/each}
        </ul>
      {/if}
      <div class="acties">
        <button
          class="knop knop--primair"
          type="button"
          disabled={bezig}
          onclick={activeerVoorstel}
        >
          {t("thema.voorstel.activeer")}
        </button>
        <button class="knop" type="button" onclick={() => (voorstel = null)}>
          {t("thema.voorstel.annuleer")}
        </button>
      </div>
    </section>
  {:else if concept}
    <div class="thema-grid">
      <section aria-labelledby="voorbeeld-kop">
        <h2 id="voorbeeld-kop">{t("thema.voorbeeld.titel")}</h2>
        <ThemaVoorbeeld thema={concept} {textuurUrl} />
      </section>

      <ThemaEditor
        {concept}
        bind:naamInvoer
        {bezig}
        {fontKeuzes}
        {beeldKeuzes}
        onZet={zet}
        onBewaar={bewaar}
      />
    </div>

    <section class="contrast" aria-labelledby="contrast-kop">
      <h2 id="contrast-kop">{t("thema.contrast.titel")}</h2>
      <p class="uitleg">{t("thema.contrast.uitleg")}</p>
      <ul class="contrastlijst">
        {#each contrast as paar (contrastLabel(paar))}
          <li class:is-fout={!paar.voldoet}>
            <span class="contrast-naam">{contrastLabel(paar)}</span>
            <span class="contrast-waarde">
              {t("thema.contrast.waarde", {
                ratio: paar.ratio.toFixed(2),
                minimum: paar.minimum,
              })}
            </span>
            <span class="contrast-oordeel">
              {paar.voldoet
                ? t("thema.contrast.goed")
                : t("thema.contrast.fout")}
            </span>
          </li>
        {/each}
      </ul>
      {#if controle && controle.fouten.length > 0}
        <ul class="meldingen">
          {#each controle.fouten as bericht}
            <li>{bericht}</li>
          {/each}
        </ul>
      {/if}
    </section>
  {/if}

</section>
