<script lang="ts">
  import { onMount, tick } from "svelte";
  import { bestandsnaamVoor } from "../core/bestandsnamen";
  import {
    THEMA_TOKEN_DEFINITIES,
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
    kleurNaarHex,
    laadStandaardThema,
    laadThemaFonts,
    lijstEigenThemas,
    meetContrast,
    stijlVan,
    themaBeelden,
    themaFonts,
    themaVariabelen,
    verwijderEigenThema,
    vindThemaBestand,
  } from "../core/thema";
  import { maakId } from "../core/widm/normaliseer";

  interface Keuze {
    id: string;
    naam: string;
    soort: "standaard" | "eigen";
  }

  const SYSTEEMKEUZE = "__systeem";

  const THEMA_UITLEG = {
    basis: "thema.uitleg.basis",
    widm: "thema.uitleg.widm",
    "trol-ontwaakt": "thema.uitleg.trol-ontwaakt",
  } as const;

  const kleurTokens = THEMA_TOKEN_DEFINITIES.filter(
    (definitie) => definitie.type === "kleur",
  );
  const fontTokens = THEMA_TOKEN_DEFINITIES.filter(
    (definitie) => definitie.type === "font",
  );
  const lengteTokens = THEMA_TOKEN_DEFINITIES.filter(
    (definitie) => definitie.type === "lengte",
  );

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
  let bestandInvoer: HTMLInputElement;

  let getoond = $derived(voorstel?.thema ?? concept);
  let voorbeeldStijl = $derived(
    getoond ? stijlVan(themaVariabelen(getoond)) : "",
  );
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

  function uitlegVoor(id: string): string {
    const sleutel = THEMA_UITLEG[id as keyof typeof THEMA_UITLEG];
    return sleutel ? t(sleutel) : "";
  }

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

  function kiesBestand(event: Event): void {
    const invoer = event.currentTarget as HTMLInputElement;
    const bestand = invoer.files?.[0];
    invoer.value = "";
    if (bestand) void importeer(bestand);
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

  function kleurWaarde(sleutel: string): string {
    // Een kleurveld eist een geldige hexwaarde; een ontbrekende kleur wordt
    // zwart. Dit is een invoerwaarde, geen styling.
    return (
      kleurNaarHex(concept?.waarden[sleutel] ?? "") ??
      kleurNaarHex("zwart") ??
      ""
    );
  }

  function lengteWaarde(sleutel: string): string {
    return String(Number.parseFloat(String(concept?.waarden[sleutel] ?? "0")) || 0);
  }

  function zetLengte(sleutel: string, waarde: number): void {
    const veilig = Math.max(0, Number.isFinite(waarde) ? waarde : 0);
    zet(sleutel, `${Number(veilig.toFixed(2))}rem`);
  }

  function isSysteemFont(waarde: string): boolean {
    return (
      waarde.includes(",") ||
      /^(system-ui|sans-serif|serif|monospace|cursive|fantasy)$/i.test(
        waarde.trim(),
      )
    );
  }

  function fontWaarde(sleutel: string): string {
    const waarde = String(concept?.waarden[sleutel] ?? "");
    return isSysteemFont(waarde) ? SYSTEEMKEUZE : waarde;
  }

  function zetFont(sleutel: string, waarde: string): void {
    zet(sleutel, waarde === SYSTEEMKEUZE ? "system-ui, sans-serif" : waarde);
  }

  function tekstuurWaarde(): string {
    const waarde = String(concept?.waarden.tekstuur ?? "geen");
    return waarde || "geen";
  }

  function logoWaarde(): string {
    const waarde = String(concept?.waarden.logo ?? "geen");
    return waarde || "geen";
  }

</script>

<section class="thema-pagina">
  <span class="meta">{t("thema.titel")}</span>
  <h1>{t("thema.titel")}</h1>
  <p class="tool-intro">{t("thema.intro")}</p>

  {#if melding}
    <p class="melding" role="status">{melding}</p>
  {/if}
  {#if fout}
    <p class="fout" role="alert">{fout}</p>
  {/if}

  {#snippet voorbeeld(thema: WidmThemaBestand)}
    <div
      class="voorbeeld"
      style={stijlVan(themaVariabelen(thema))}
      aria-label={t("thema.voorbeeld.titel")}
    >
      {#if textuurUrl}
        <div
          class="vb-textuur"
          aria-hidden="true"
          style={`background-image:url(${textuurUrl})`}
        ></div>
      {/if}

      <div class="vb-rij vb-rij--twee">
        <div class="vb-blok">
          <span class="vb-meta">{t("thema.voorbeeld.hub")}</span>
          <h3 class="vb-kop">
            {t("hub.hero.titel.1")} {t("hub.hero.titel.2")}
          </h3>
          <p class="vb-tekst">{t("hub.hero.intro")}</p>
          <div class="vb-rij">
            <span class="vb-knop vb-knop--primair"
              >{t("thema.voorbeeld.start")}</span
            >
            <span class="vb-knop">{t("thema.voorbeeld.reset")}</span>
          </div>
        </div>

        <div class="vb-blok">
          <span class="vb-meta">{t("thema.voorbeeld.test")}</span>
          <h3 class="vb-kop">{t("thema.voorbeeld.vraag")}</h3>
          <div class="vb-antwoorden">
            <span class="vb-antwoord vb-antwoord--gekozen"
              >{t("thema.voorbeeld.antwoord")}</span
            >
            <span class="vb-antwoord">{t("thema.voorbeeld.antwoord2")}</span>
          </div>
        </div>
      </div>

      <div class="vb-rij vb-rij--twee">
        <div class="vb-blok vb-blok--timer">
          <span class="vb-meta">{t("thema.voorbeeld.timer")}</span>
          <span class="vb-klok">12:30</span>
          <span class="vb-knop vb-knop--primair"
            >{t("thema.voorbeeld.start")}</span
          >
        </div>
        <div class="vb-scherm">
          <span class="vb-scherm-meta">{t("thema.voorbeeld.scherm")}</span>
          <span class="vb-scherm-tekst"
            >{t("thema.voorbeeld.schermTekst")}</span
          >
        </div>
      </div>
    </div>
  {/snippet}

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
            <p>{uitlegVoor(keuze.id)}</p>
          {:else}
            <p class="meta">{t("thema.eigen.titel")}</p>
          {/if}
          <div class="acties">
            <button
              class="knop"
              type="button"
              disabled={bezig || keuze.id === actiefId}
              onclick={() => gebruik(keuze.id)}
            >
              {t("thema.gebruik", { naam: keuze.naam })}
            </button>
            {#if keuze.soort === "eigen"}
              <button
                class="knop"
                type="button"
                disabled={bezig}
                onclick={() => verwijder(keuze.id)}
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
      <button class="knop" type="button" disabled={!concept} onclick={exporteer}>
        {t("thema.export")}
      </button>
    </div>
    <p class="uitleg">{t("thema.import.uitleg")}</p>
  </section>

  {#if voorstel}
    <section class="voorstel" aria-labelledby="voorstel-kop">
      <h2 id="voorstel-kop">
        {t("thema.voorstel.titel", { naam: voorstel.thema.naam })}
      </h2>
      <p>{t("thema.voorstel.uitleg")}</p>
      {@render voorbeeld(voorstel.thema)}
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
        {@render voorbeeld(concept)}
      </section>

      <section class="editor" aria-labelledby="aanpassen-kop">
        <h2 id="aanpassen-kop">{t("thema.editor.titel")}</h2>
        <p class="uitleg">{t("thema.editor.uitleg")}</p>

        {#if concept.css}
          <p class="waarschuwing">{t("thema.editor.css")}</p>
        {/if}
        {#if gebruiktVervangendFont(concept)}
          <p class="waarschuwing">{t("thema.editor.vervangendFont")}</p>
        {/if}

        <label class="veld">
          <span>{t("thema.editor.naam")}</span>
          <input type="text" bind:value={naamInvoer} />
        </label>

        <h3>{t("thema.editor.kleuren")}</h3>
        <div class="kleuren">
          {#each kleurTokens as token (token.sleutel)}
            <label class="kleurveld" for={`kleur-${token.sleutel}`}>
              <input
                id={`kleur-${token.sleutel}`}
                type="color"
                value={kleurWaarde(token.sleutel)}
                oninput={(event) =>
                  zet(token.sleutel, (event.currentTarget as HTMLInputElement).value)}
              />
              <span>{token.sleutel}</span>
            </label>
          {/each}
        </div>

        <h3>{t("thema.editor.fonts")}</h3>
        {#each fontTokens as token (token.sleutel)}
          <label class="veld">
            <span>{token.sleutel}</span>
            <select
              value={fontWaarde(token.sleutel)}
              onchange={(event) =>
                zetFont(token.sleutel, (event.currentTarget as HTMLSelectElement).value)}
            >
              <option value={SYSTEEMKEUZE}>{t("thema.editor.fontSysteem")}</option>
              {#each fontKeuzes as familie (familie)}
                <option value={familie}>{familie}</option>
              {/each}
            </select>
          </label>
        {/each}

        <h3>{t("thema.editor.vorm")}</h3>
        {#each lengteTokens as token (token.sleutel)}
          <label class="veld">
            <span>{token.sleutel}</span>
            <input
              type="number"
              min="0"
              step="0.05"
              value={lengteWaarde(token.sleutel)}
              oninput={(event) =>
                zetLengte(
                  token.sleutel,
                  Number.parseFloat(
                    (event.currentTarget as HTMLInputElement).value,
                  ),
                )}
            />
          </label>
        {/each}

        <label class="veld">
          <span>{t("thema.editor.schaduw")}</span>
          <select
            value={String(concept.waarden.schaduw ?? "klein")}
            onchange={(event) =>
              zet("schaduw", (event.currentTarget as HTMLSelectElement).value)}
          >
            {#each Object.keys(SCHADUW) as keuze (keuze)}
              <option value={keuze}>{keuze}</option>
            {/each}
          </select>
        </label>

        <label class="veld">
          <span>{t("thema.editor.tekstuur")}</span>
          <select
            value={tekstuurWaarde()}
            onchange={(event) =>
              zet("tekstuur", (event.currentTarget as HTMLSelectElement).value)}
          >
            <option value="geen">{t("thema.editor.tekstuurGeen")}</option>
            {#each beeldKeuzes as pad (pad)}
              <option value={pad}>{pad}</option>
            {/each}
          </select>
        </label>

        <label class="veld">
          <span>{t("thema.editor.dekking")}</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={String(concept.waarden["tekstuur-dekking"] ?? 0)}
            oninput={(event) =>
              zet(
                "tekstuur-dekking",
                Number.parseFloat(
                  (event.currentTarget as HTMLInputElement).value,
                ),
              )}
          />
        </label>

        <label class="veld">
          <span>{t("thema.editor.modus")}</span>
          <select
            value={String(concept.waarden["tekstuur-modus"] ?? "bedekken")}
            onchange={(event) =>
              zet(
                "tekstuur-modus",
                (event.currentTarget as HTMLSelectElement).value,
              )}
          >
            {#each Object.keys(TEKSTUUR_MODUS) as keuze (keuze)}
              <option value={keuze}>{keuze}</option>
            {/each}
          </select>
        </label>

        <label class="veld">
          <span>{t("thema.editor.logo")}</span>
          <select
            value={logoWaarde()}
            onchange={(event) =>
              zet("logo", (event.currentTarget as HTMLSelectElement).value)}
          >
            <option value="geen">{t("thema.editor.tekstuurGeen")}</option>
            {#each beeldKeuzes as pad (pad)}
              <option value={pad}>{pad}</option>
            {/each}
          </select>
        </label>

        <button
          class="knop knop--primair"
          type="button"
          disabled={bezig}
          onclick={bewaar}
        >
          {t("thema.editor.bewaar")}
        </button>
      </section>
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

<style>
  .thema-pagina h1 {
    margin: 0 0 0.5rem;
    font-size: clamp(1.8rem, 6vw, 3.2rem);
  }

  .thema-pagina h2 {
    margin: 2.5rem 0 0.5rem;
    font-size: 1.25rem;
  }

  .thema-pagina h3 {
    margin: 1.5rem 0 0.5rem;
    font-size: 1rem;
  }

  .meta {
    color: var(--thema-accent);
    font-family: var(--thema-font-cijfers);
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .thema-kaarten {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
    gap: 1rem;
    margin: 1rem 0;
  }

  .thema-kaart {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    padding: 1rem 1.1rem;
    border: 1px solid var(--thema-lijn);
    border-radius: var(--thema-radius);
    background: var(--thema-paneel);
  }

  .thema-kaart.is-actief {
    border-color: var(--thema-accent);
    box-shadow: var(--thema-schaduw);
  }

  .thema-kaart h3 {
    margin: 0;
  }

  .thema-kaart p {
    flex: 1;
    margin: 0;
    color: var(--thema-tekst-zwak);
    line-height: 1.5;
  }

  .thema-kop {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .chip {
    padding: 0.15rem 0.5rem;
    border: 1px solid var(--thema-accent);
    border-radius: 999px;
    color: var(--thema-accent);
    font-size: 0.7rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .disclaimer,
  .uitleg {
    color: var(--thema-tekst-zwak);
    line-height: 1.55;
  }

  .fout {
    padding: 0.8rem 1rem;
    border-left: 3px solid var(--thema-gevaar);
    background: color-mix(in srgb, var(--thema-gevaar) 14%, var(--thema-paneel));
    color: var(--thema-tekst);
  }

  .waarschuwing {
    padding: 0.6rem 0.8rem;
    border-left: 3px solid var(--thema-waarschuwing);
    background: color-mix(
      in srgb,
      var(--thema-waarschuwing) 14%,
      var(--thema-paneel)
    );
    color: var(--thema-tekst);
  }

  .meldingen {
    display: grid;
    gap: 0.4rem;
    margin: 0.5rem 0;
    padding-left: 1.1rem;
    color: var(--thema-tekst-zwak);
  }

  .diagnose-ernst {
    margin-right: 0.4rem;
    color: var(--thema-gevaar);
    font-family: var(--thema-font-cijfers);
    font-size: 0.7rem;
    text-transform: uppercase;
  }

  .thema-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.05fr) minmax(19rem, 0.95fr);
    align-items: start;
    gap: 1.5rem;
  }

  .editor {
    position: sticky;
    top: 1rem;
  }

  .veld {
    display: grid;
    gap: 0.25rem;
    margin-bottom: 0.75rem;
    font-size: 0.9rem;
  }

  .veld > span {
    color: var(--thema-tekst-zwak);
    font-family: var(--thema-font-cijfers);
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .veld input[type="text"],
  .veld select,
  .veld input[type="number"] {
    min-height: 2.5rem;
    padding: 0.45rem 0.6rem;
    border: 1px solid var(--thema-lijn);
    border-radius: var(--thema-radius-klein);
    background: var(--thema-veld);
    color: var(--thema-tekst);
    font: inherit;
  }

  .kleuren {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(8.5rem, 1fr));
    gap: 0.4rem 0.75rem;
  }

  .kleurveld {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-family: var(--thema-font-cijfers);
    font-size: 0.75rem;
    color: var(--thema-tekst-zwak);
  }

  .kleurveld input {
    inline-size: 2.25rem;
    block-size: 2.25rem;
    padding: 0;
    border: 1px solid var(--thema-lijn);
    border-radius: var(--thema-radius-klein);
    background: var(--thema-veld);
  }

  .contrastlijst {
    display: grid;
    gap: 0.3rem;
    margin: 0.75rem 0;
    padding: 0;
    list-style: none;
  }

  .contrastlijst li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto auto;
    gap: 0.75rem;
    align-items: center;
    padding: 0.4rem 0.6rem;
    border-left: 3px solid var(--thema-succes);
    background: var(--thema-paneel);
    font-size: 0.9rem;
  }

  .contrastlijst li.is-fout {
    border-left-color: var(--thema-gevaar);
  }

  .contrast-naam {
    font-family: var(--thema-font-cijfers);
    font-size: 0.8rem;
  }

  .contrast-waarde {
    color: var(--thema-tekst-zwak);
    font-size: 0.8rem;
  }

  .contrast-oordeel {
    color: var(--thema-succes);
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .is-fout .contrast-oordeel {
    color: var(--thema-gevaar);
  }

  /* Het voorbeeld gebruikt de variabelen van het thema zelf. */
  .voorbeeld {
    position: relative;
    display: grid;
    gap: 0.75rem;
    overflow: hidden;
    margin: 0.5rem 0 1rem;
    padding: 1rem;
    border: 1px solid var(--thema-lijn);
    border-radius: var(--thema-radius-groot);
    background: var(--thema-achtergrond);
    color: var(--thema-tekst);
    font-family: var(--thema-font-body);
  }

  .vb-textuur {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background-position: center;
    background-repeat: repeat;
    background-size: 24rem;
    opacity: var(--thema-tekstuur-dekking);
    mix-blend-mode: var(--thema-tekstuur-modus);
  }

  .vb-rij {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
  }

  .vb-rij--twee {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
  }

  .vb-blok {
    display: grid;
    gap: 0.4rem;
    padding: 0.9rem;
    border: 1px solid var(--thema-lijn);
    border-radius: var(--thema-radius);
    background: var(--thema-paneel);
    box-shadow: var(--thema-schaduw);
  }

  .vb-meta,
  .vb-scherm-meta {
    color: var(--thema-accent);
    font-family: var(--thema-font-cijfers);
    font-size: 0.65rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .vb-kop {
    margin: 0;
    font-family: var(--thema-font-kop);
    font-size: 1.1rem;
    line-height: 1.15;
  }

  .vb-tekst {
    margin: 0;
    color: var(--thema-tekst-zwak);
    font-size: 0.8rem;
    line-height: 1.4;
  }

  .vb-knop {
    display: inline-flex;
    align-items: center;
    min-height: 2rem;
    padding: 0.3rem 0.7rem;
    border: 1px solid var(--thema-lijn);
    border-radius: var(--thema-radius-klein);
    background: var(--thema-paneel-2);
    color: var(--thema-tekst);
    font-size: 0.8rem;
  }

  .vb-knop--primair {
    border-color: var(--thema-accent);
    background: var(--thema-accent);
    color: var(--thema-accent-tekst);
    font-weight: 700;
  }

  .vb-antwoorden {
    display: grid;
    gap: 0.35rem;
  }

  .vb-antwoord {
    padding: 0.4rem 0.6rem;
    border: 1px solid var(--thema-lijn);
    border-radius: var(--thema-radius-klein);
    background: var(--thema-veld);
    color: var(--thema-tekst);
    font-size: 0.8rem;
  }

  .vb-antwoord--gekozen {
    border-color: var(--thema-accent);
    background: var(--thema-accent-zacht);
  }

  .vb-blok--timer {
    justify-items: start;
  }

  .vb-klok {
    color: var(--thema-tekst);
    font-family: var(--thema-font-cijfers);
    font-size: 2.6rem;
    font-variant-numeric: tabular-nums;
    line-height: 1;
  }

  .vb-scherm {
    display: grid;
    gap: 0.5rem;
    place-content: center;
    justify-items: center;
    min-height: 7rem;
    padding: 1rem;
    border-radius: var(--thema-radius);
    background: var(--thema-scherm-achtergrond);
    color: var(--thema-scherm-tekst);
    text-align: center;
  }

  .vb-scherm-meta {
    color: var(--thema-scherm-tekst);
    opacity: 0.7;
  }

  .vb-scherm-tekst {
    font-family: var(--thema-font-kop);
    font-size: 1.15rem;
  }

  @media (max-width: 900px) {
    .thema-grid {
      grid-template-columns: minmax(0, 1fr);
    }

    .editor {
      position: static;
    }
  }
</style>
