<script lang="ts">
  import { untrack } from "svelte";
  import { t } from "../core/i18n";
  import { toolNaam } from "../tools/meta-teksten";
  import type { ToolSchema, VeldDef } from "../core/types";
  import {
    FORMAAT_TOOLS,
    SPELER_VELDEN,
    OPDRACHT_VELDEN,
    PAKKET_VELDEN,
    formaatSchema,
    parseWidm,
    serialiseerWidm,
    type WidmOpties,
    type WidmOpdracht,
    type WidmPakket,
    type WidmSpeler,
    type WidmTool,
  } from "../core/widm";
  import {
    kloonPakket,
    maakOpdracht,
    maakRecord,
    maakSpeler,
    maakTool,
    stelVeld,
  } from "../core/widm/vorm";
  import VeldInvoer from "./VeldInvoer.svelte";
  import "./teksten/editor";
  import "./teksten/editor-en-lader";
  import {
    docsVoorPakketVeld,
    docsVoorTool,
    docsVoorVeld,
  } from "./docs-links";
  import { schemaLabel } from "./schema-taal";

  interface Props {
    startTekst: string;
    opties?: WidmOpties;
    onwijzig: (tekst: string) => void;
    /** Toon alleen dit hulpmiddel, voor direct instellen naast de tool. */
    alleenTool?: string;
  }

  let { startTekst, opties, onwijzig, alleenTool }: Props = $props();

  const DOCS_PAKKET = docsVoorPakketVeld("pakket");
  const DOCS_SPELER = docsVoorPakketVeld("speler");
  const DOCS_OPDRACHT = docsVoorPakketVeld("opdracht");
  const DOCS_TOOL = docsVoorPakketVeld("tool");
  const DOCS_EIGENSCHAP = docsVoorPakketVeld("eigenschap");

  const NAAM_VELD: VeldDef = { type: "tekst", label: "Naam", verplicht: true };

  const begin = untrack(() => parseWidm(startTekst, opties));
  let model = $state<WidmPakket>(kloonPakket(begin.pakket));

  const gekozen = $derived.by(() => {
    if (!alleenTool) return undefined;
    for (let opdrachtIndex = 0; opdrachtIndex < model.opdrachten.length; opdrachtIndex += 1) {
      const opdracht = model.opdrachten[opdrachtIndex];
      if (!opdracht) continue;
      const toolIndex = opdracht.tools.findIndex(
        (tool) => tool.type === alleenTool,
      );
      const tool = opdracht.tools[toolIndex];
      if (tool) return { opdracht, opdrachtIndex, tool, toolIndex };
    }
    return undefined;
  });

  let beschikbareTools = $derived([
    ...FORMAAT_TOOLS.map((tool) => ({ id: tool.id, naam: toolNaam(tool.id) })),
    ...Object.entries(opties?.schemas ?? {})
      .filter(([id]) => !FORMAAT_TOOLS.some((tool) => tool.id === id))
      .map(([id]) => ({ id, naam: opties?.toolNamen?.[id] ?? id })),
  ]);

  function veld(definities: Record<string, VeldDef>, sleutel: string): VeldDef {
    const gevonden = definities[sleutel];
    if (!gevonden) throw new Error(`Onbekend veld: ${sleutel}`);
    return gevonden;
  }

  function schemaVoorTool(tool: WidmTool): ToolSchema | undefined {
    return opties?.schemas?.[tool.type] ?? formaatSchema(tool.type);
  }

  function wijzig(): void {
    onwijzig(serialiseerWidm(model, { schemas: opties?.schemas }));
  }

  function pakketWaarde(sleutel: string): unknown {
    switch (sleutel) {
      case "naam":
        return model.naam;
      case "versie":
        return model.versie;
      case "thema":
        return model.thema;
      case "spelleider":
        return model.spelleider;
      case "beschrijving":
        return model.beschrijving;
      case "aantalspelers":
        return model.aantalSpelers;
      case "duur":
        return model.duur;
      case "bijgewerkt":
        return model.bijgewerkt;
      default:
        return undefined;
    }
  }

  function zetPakket(sleutel: string, waarde: unknown): void {
    switch (sleutel) {
      case "naam":
        model.naam = String(waarde ?? "");
        break;
      case "versie":
        if (typeof waarde === "number" && waarde >= 1) model.versie = waarde;
        break;
      case "thema":
        model.thema = String(waarde ?? "basis") || "basis";
        break;
      case "spelleider":
        model.spelleider = waarde as string | undefined;
        break;
      case "beschrijving":
        model.beschrijving = waarde as string | undefined;
        break;
      case "aantalspelers":
        model.aantalSpelers = waarde as number | undefined;
        break;
      case "duur":
        model.duur = waarde as number | undefined;
        break;
      case "bijgewerkt":
        model.bijgewerkt = waarde as string | undefined;
        break;
      default:
        break;
    }
    wijzig();
  }

  function hernoemSpeler(speler: WidmSpeler, naam: string): void {
    if (model.mol === speler.naam) model.mol = naam;
    speler.naam = naam;
    wijzig();
  }

  function verwijderSpeler(index: number): void {
    const speler = model.spelers[index];
    if (!speler) return;
    if (model.mol === speler.naam) model.mol = undefined;
    model.spelers.splice(index, 1);
    wijzig();
  }

  function voegSpelerToe(): void {
    model.spelers.push(maakSpeler(`Speler ${model.spelers.length + 1}`));
    wijzig();
  }

  function voegOpdrachtToe(): void {
    const nummer = model.opdrachten.length + 1;
    model.opdrachten.push(maakOpdracht(`Opdracht ${nummer}`, `opdracht-${nummer}`));
    wijzig();
  }

  function verwijderOpdracht(index: number): void {
    model.opdrachten.splice(index, 1);
    wijzig();
  }

  function voegToolToe(opdracht: WidmOpdracht, type: string): void {
    if (!type) return;
    const gebruikt = new Set(opdracht.tools.map((tool) => tool.id));
    const tool = maakTool(type, gebruikt, opties);
    if (!tool) return;
    opdracht.tools.push(tool);
    wijzig();
  }

  function verwijderTool(opdracht: WidmOpdracht, index: number): void {
    opdracht.tools.splice(index, 1);
    wijzig();
  }

  function voegRecordToe(tool: WidmTool, soort: string): void {
    if (!soort) return;
    const record = maakRecord(tool, soort, opties);
    if (!record) return;
    tool.records.push(record);
    wijzig();
  }

  function verwijderRecord(tool: WidmTool, index: number): void {
    tool.records.splice(index, 1);
    wijzig();
  }
</script>

{#snippet toolBlok(opdracht: WidmOpdracht, tool: WidmTool, toolIndex: number, opdrachtIndex: number)}
  {@const toolSchema = schemaVoorTool(tool)}
  <div class="vorm-tool" data-docs={docsVoorTool(tool.type)}>
    <div class="vorm-koprij">
      <h3>
        {tool.typeNaam}
        <span class="meta">{toolNaam(tool.id)}</span>
      </h3>
      {#if !alleenTool}
        <button
          class="knop knop--gevaar"
          type="button"
          onclick={() => verwijderTool(opdracht, toolIndex)}
        >
          {t("vorm.verwijderen")}
        </button>
      {/if}
    </div>

    <VeldInvoer
      id={`vorm-tool-${opdrachtIndex}-${toolIndex}-instantie-naam`}
      veld={NAAM_VELD}
      waarde={tool.naam}
      docs={DOCS_TOOL}
      onwijzig={(waarde) => {
        tool.naam = String(waarde ?? "");
        wijzig();
      }}
    />

    {#if toolSchema}
      <div class="veldrij veldrij--twee">
        {#each Object.entries(toolSchema.sleutels) as [sleutel, veldDef] (sleutel)}
          <VeldInvoer
            id={`vorm-tool-${opdrachtIndex}-${toolIndex}-${sleutel}`}
            veld={veldDef}
            waarde={tool.waarden[sleutel]}
            docs={docsVoorVeld(tool.type, sleutel)}
            onwijzig={(waarde) => {
              stelVeld(tool.waarden, sleutel, waarde);
              wijzig();
            }}
          />
        {/each}
      </div>

      {#if Object.keys(toolSchema.records).length > 0}
        <div class="vorm-records">
          {#each tool.records as record, recordIndex (record.soort + record.naam + recordIndex)}
            {@const recordSchema = toolSchema.records[record.soort]}
            <fieldset class="vorm-record">
              <legend>
                {schemaLabel(recordSchema?.label ?? record.soort)}:
                {record.naam}
              </legend>
              <VeldInvoer
                id={`vorm-record-${opdrachtIndex}-${toolIndex}-${recordIndex}-instantie-naam`}
                veld={NAAM_VELD}
                waarde={record.naam}
                docs={DOCS_EIGENSCHAP}
                onwijzig={(waarde) => {
                  record.naam = String(waarde ?? "");
                  wijzig();
                }}
              />
              {#if recordSchema}
                <div class="veldrij veldrij--twee">
                  {#each Object.entries(recordSchema.velden) as [sleutel, veldDef] (sleutel)}
                    <VeldInvoer
                      id={`vorm-record-${opdrachtIndex}-${toolIndex}-${recordIndex}-${sleutel}`}
                      veld={veldDef}
                      waarde={record.waarden[sleutel]}
                      docs={docsVoorVeld(tool.type, sleutel, "record")}
                      onwijzig={(waarde) => {
                        stelVeld(record.waarden, sleutel, waarde);
                        wijzig();
                      }}
                    />
                  {/each}
                </div>
              {/if}
              <button
                class="knop knop--gevaar"
                type="button"
                onclick={() => verwijderRecord(tool, recordIndex)}
              >
                {t("vorm.verwijderen")}
              </button>
            </fieldset>
          {/each}
        </div>

        <select
          class="vorm-toevoegen"
          aria-label={t("vorm.recordToevoegen")}
          value=""
          onchange={(event) => {
            voegRecordToe(tool, event.currentTarget.value);
            event.currentTarget.value = "";
          }}
        >
          <option value="">{t("vorm.recordToevoegen")}</option>
          {#each Object.entries(toolSchema.records) as [soort, recordSchema] (soort)}
            <option value={soort}>{schemaLabel(recordSchema.label)}</option>
          {/each}
        </select>
      {/if}
    {:else}
      <p class="vorm-leeg">{t("vorm.onbekendeTool")}</p>
    {/if}
  </div>
{/snippet}

{#if alleenTool}
  <div class="vorm is-compact" data-docs={DOCS_PAKKET}>
    {#if gekozen}
      {@render toolBlok(
        gekozen.opdracht,
        gekozen.tool,
        gekozen.toolIndex,
        gekozen.opdrachtIndex,
      )}
    {:else}
      <p class="vorm-leeg">{t("vorm.onbekendeTool")}</p>
    {/if}
  </div>
{:else}
<div class="vorm" data-docs={DOCS_PAKKET}>
  <p class="vorm-uitleg">{t("vorm.uitleg")}</p>

  <section class="vorm-blok" aria-labelledby="vorm-pakket-kop">
    <div class="paneel-kop">
      <h2 id="vorm-pakket-kop">{t("vorm.pakket")}</h2>
    </div>
    <div class="veldrij veldrij--twee">
      <VeldInvoer
        id="vorm-pakket-naam"
        veld={veld(PAKKET_VELDEN, "naam")}
        waarde={pakketWaarde("naam")}
        docs={DOCS_PAKKET}
        onwijzig={(waarde) => zetPakket("naam", waarde)}
      />
      <VeldInvoer
        id="vorm-pakket-thema"
        veld={veld(PAKKET_VELDEN, "thema")}
        waarde={pakketWaarde("thema")}
        docs={DOCS_PAKKET}
        onwijzig={(waarde) => zetPakket("thema", waarde)}
      />
      <VeldInvoer
        id="vorm-pakket-versie"
        veld={veld(PAKKET_VELDEN, "versie")}
        waarde={pakketWaarde("versie")}
        docs={DOCS_PAKKET}
        onwijzig={(waarde) => zetPakket("versie", waarde)}
      />
      <VeldInvoer
        id="vorm-pakket-spelleider"
        veld={veld(PAKKET_VELDEN, "spelleider")}
        waarde={pakketWaarde("spelleider")}
        docs={DOCS_PAKKET}
        onwijzig={(waarde) => zetPakket("spelleider", waarde)}
      />
      <VeldInvoer
        id="vorm-pakket-aantalspelers"
        veld={veld(PAKKET_VELDEN, "aantalspelers")}
        waarde={pakketWaarde("aantalspelers")}
        docs={DOCS_PAKKET}
        onwijzig={(waarde) => zetPakket("aantalspelers", waarde)}
      />
      <VeldInvoer
        id="vorm-pakket-duur"
        veld={veld(PAKKET_VELDEN, "duur")}
        waarde={pakketWaarde("duur")}
        docs={DOCS_PAKKET}
        onwijzig={(waarde) => zetPakket("duur", waarde)}
      />
      <VeldInvoer
        id="vorm-pakket-bijgewerkt"
        veld={veld(PAKKET_VELDEN, "bijgewerkt")}
        waarde={pakketWaarde("bijgewerkt")}
        docs={DOCS_PAKKET}
        onwijzig={(waarde) => zetPakket("bijgewerkt", waarde)}
      />
    </div>
    <VeldInvoer
      id="vorm-pakket-beschrijving"
      veld={veld(PAKKET_VELDEN, "beschrijving")}
      waarde={pakketWaarde("beschrijving")}
      docs={DOCS_PAKKET}
      onwijzig={(waarde) => zetPakket("beschrijving", waarde)}
    />
  </section>

  <section class="vorm-blok" aria-labelledby="vorm-spelers-kop" data-paneel-standaard="dicht">
    <div class="vorm-koprij paneel-kop">
      <h2 id="vorm-spelers-kop">{t("vorm.spelers")}</h2>
      <button class="knop vorm-paneel-actie" type="button" onclick={voegSpelerToe}>
        {t("vorm.spelerToevoegen")}
      </button>
    </div>

    {#if model.spelers.length === 0}
      <p class="vorm-leeg">{t("vorm.geenSpelers")}</p>
    {/if}

    <div class="vorm-lijst">
      {#each model.spelers as speler, index (index)}
        <fieldset class="vorm-kaart">
          <legend>{t("vorm.speler", { nummer: index + 1 })}</legend>
          <div class="veldrij veldrij--twee">
            <VeldInvoer
              id={`vorm-speler-${index}-naam`}
              veld={NAAM_VELD}
              waarde={speler.naam}
              docs={DOCS_SPELER}
              onwijzig={(waarde) => hernoemSpeler(speler, String(waarde ?? ""))}
            />
            <VeldInvoer
              id={`vorm-speler-${index}-kleur`}
              veld={veld(SPELER_VELDEN, "kleur")}
              waarde={speler.kleur}
              docs={DOCS_SPELER}
              onwijzig={(waarde) => {
                speler.kleur = waarde as string | undefined;
                wijzig();
              }}
            />
            <VeldInvoer
              id={`vorm-speler-${index}-team`}
              veld={veld(SPELER_VELDEN, "team")}
              waarde={speler.team}
              docs={DOCS_SPELER}
              onwijzig={(waarde) => {
                speler.team = waarde as string | undefined;
                wijzig();
              }}
            />
            <VeldInvoer
              id={`vorm-speler-${index}-code`}
              veld={veld(SPELER_VELDEN, "code")}
              waarde={speler.code}
              docs={DOCS_SPELER}
              onwijzig={(waarde) => {
                speler.code = waarde as string | undefined;
                wijzig();
              }}
            />
          </div>
          <button
            class="knop knop--gevaar"
            type="button"
            onclick={() => verwijderSpeler(index)}
          >
            {t("vorm.verwijderen")}
          </button>
        </fieldset>
      {/each}
    </div>

    <div class="vorm-mol">
      <label class="veld-label" for="vorm-mol">{t("vorm.mol")}</label>
      <select
        id="vorm-mol"
        value={model.mol ?? ""}
        onchange={(event) => {
          model.mol = event.currentTarget.value || undefined;
          wijzig();
        }}
      >
        <option value="">{t("vorm.geenMol")}</option>
        {#each model.spelers as speler (speler.naam)}
          <option value={speler.naam}>{speler.naam}</option>
        {/each}
      </select>
    </div>
  </section>

  <section class="vorm-blok" aria-labelledby="vorm-opdrachten-kop" data-paneel-standaard="dicht">
    <div class="vorm-koprij paneel-kop">
      <h2 id="vorm-opdrachten-kop">{t("vorm.opdrachten")}</h2>
      <button class="knop vorm-paneel-actie" type="button" onclick={voegOpdrachtToe}>
        {t("vorm.opdrachtToevoegen")}
      </button>
    </div>

    {#if model.opdrachten.length === 0}
      <p class="vorm-leeg">{t("vorm.geenOpdrachten")}</p>
    {/if}

    {#each model.opdrachten as opdracht, opdrachtIndex (opdracht.id)}
      <fieldset class="vorm-kaart vorm-kaart--opdracht">
        <legend>{t("vorm.opdracht", { nummer: opdrachtIndex + 1 })}</legend>
        <div class="veldrij veldrij--twee">
          <VeldInvoer
            id={`vorm-opdracht-${opdrachtIndex}-naam`}
            veld={NAAM_VELD}
            waarde={opdracht.naam}
            docs={DOCS_OPDRACHT}
            onwijzig={(waarde) => {
              opdracht.naam = String(waarde ?? "");
              wijzig();
            }}
          />
          <VeldInvoer
            id={`vorm-opdracht-${opdrachtIndex}-pot`}
            veld={veld(OPDRACHT_VELDEN, "pot")}
            waarde={opdracht.pot}
            docs={DOCS_OPDRACHT}
            onwijzig={(waarde) => {
              opdracht.pot = waarde as number | undefined;
              wijzig();
            }}
          />
        </div>
        <VeldInvoer
          id={`vorm-opdracht-${opdrachtIndex}-intro`}
          veld={veld(OPDRACHT_VELDEN, "intro")}
          waarde={opdracht.intro}
          docs={DOCS_OPDRACHT}
          onwijzig={(waarde) => {
            opdracht.intro = waarde as string | undefined;
            wijzig();
          }}
        />

        <div class="vorm-tools">
          {#each opdracht.tools as tool, toolIndex (tool.id)}
            {@render toolBlok(opdracht, tool, toolIndex, opdrachtIndex)}
          {/each}
        </div>

        <select
          class="vorm-toevoegen"
          aria-label={t("vorm.toolToevoegen")}
          value=""
          onchange={(event) => {
            voegToolToe(opdracht, event.currentTarget.value);
            event.currentTarget.value = "";
          }}
        >
          <option value="">{t("vorm.toolToevoegen")}</option>
          {#each beschikbareTools as tool (tool.id)}
            <option value={tool.id}>{toolNaam(tool.id)}</option>
          {/each}
        </select>

        <button
          class="knop knop--gevaar"
          type="button"
          onclick={() => verwijderOpdracht(opdrachtIndex)}
        >
          {t("vorm.opdrachtVerwijderen")}
        </button>
      </fieldset>
    {/each}
  </section>
</div>
{/if}

<style>
  .vorm {
    display: grid;
    gap: 1.5rem;
    min-width: 0;
  }

  .vorm-uitleg {
    margin: 0;
    color: var(--thema-tekst-zwak);
    line-height: 1.6;
  }

  .vorm.is-compact {
    gap: 0;
  }

  .vorm.is-compact .vorm-tool {
    padding: 0;
    border: 0;
    background: transparent;
  }

  .vorm-blok {
    display: grid;
    gap: 1rem;
    min-width: 0;
  }

  .vorm-koprij {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
  }

  :global(section.is-ingeklapt) .vorm-paneel-actie {
    display: none;
  }

  h2 {
    margin: 0;
    font-size: 1.15rem;
  }

  h3 {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.5rem;
    margin: 0;
    font-size: 1rem;
  }

  .veldrij {
    display: grid;
    gap: 0.9rem;
    min-width: 0;
  }

  .veldrij--twee {
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
  }

  .vorm-lijst,
  .vorm-tools,
  .vorm-records {
    display: grid;
    gap: 1rem;
    min-width: 0;
  }

  .vorm-kaart,
  .vorm-tool,
  .vorm-record {
    min-width: 0;
    padding: 1rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.6rem;
    background: var(--thema-paneel);
  }

  .vorm-kaart {
    display: grid;
    gap: 0.9rem;
  }

  .vorm-tool,
  .vorm-record {
    display: grid;
    gap: 0.75rem;
  }

  .vorm-record {
    background: var(--thema-achtergrond);
  }

  legend {
    padding: 0 0.35rem;
    color: var(--thema-tekst-zwak);
    font-family: var(--thema-font-cijfers);
    font-size: 0.78rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .vorm-leeg {
    margin: 0;
    color: var(--thema-tekst-zwak);
  }

  .vorm-mol {
    display: grid;
    gap: 0.35rem;
    max-inline-size: 22rem;
  }

  .vorm-mol select,
  .vorm-toevoegen {
    inline-size: 100%;
    padding: 0.55rem 0.65rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.4rem;
    background: var(--thema-achtergrond);
    color: var(--thema-tekst);
    font: inherit;
  }

  .knop--gevaar {
    justify-self: start;
    border-color: var(--thema-gevaar);
    color: var(--thema-gevaar);
  }
</style>
