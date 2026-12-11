<script lang="ts">
  import { IMPORT_ACCEPT } from "../core/bestandsnamen";
  import type { WidmSessieBestand } from "../core/formaten/sessie";
  import { t } from "../core/i18n";
  import type { Modus } from "../core/modus";
  import { linkVoor, volgLink } from "./router";
  import type { ToolMeta } from "../core/types";
  import type { PakketKaart } from "../core/pakketten/meta";
  import { telTools } from "./pakket-import";
  import {
    toolBlurb,
    toolFamilie,
    toolNaam,
    toolTags,
  } from "../tools/meta-teksten";
  import type { PakketRecord } from "./types";
  import Galerij from "./Galerij.svelte";
  import Onboarding from "./Onboarding.svelte";
  import Icoon from "./Icoon.svelte";
  import ToolIcoon from "./ToolIcoon.svelte";
  import SessiePaneel from "./SessiePaneel.svelte";
  import type { SessieActie } from "./sessie-acties";
  import "./teksten/sessie";
  import "./teksten/sessie-en-lader";
  import "./teksten/kern-ui";
  import "./teksten/kern-ui-en-lader";

  interface Props {
    pakketten: PakketRecord[];
    builtins: ToolMeta[];
    /** De hulpmiddelen die in een geladen pakket zitten. */
    pakketToolIds?: string[];
    /** De naam van de lopende sessie, als die er is. */
    sessieNaam?: string | null;
    sessies: WidmSessieBestand[];
    actieveSessieId: string | null;
    importBezig: boolean;
    toonOnboarding: boolean;
    galerijKaarten: PakketKaart[];
    galerijGeopend: Set<string>;
    modus?: Modus;
    actiefPakket?: PakketRecord | null;
    codeOntbreekt: (sessie: WidmSessieBestand) => boolean;
    onImport: (file: File) => void;
    onSessieActie: (actie: SessieActie, id: string) => void;
    onDemo: () => void;
    onOnboardingSluit: () => void;
    onGalerijBekijk: (id: string) => void;
    onGalerijStart: (id: string) => void;
    onGalerijKopieer: (id: string) => void;
    onStopEditen: () => void;
  }

  let {
    pakketten = [],
    builtins = [],
    pakketToolIds = [],
    sessieNaam = null,
    sessies = [],
    actieveSessieId = null,
    importBezig = false,
    toonOnboarding = false,
    galerijKaarten = [],
    galerijGeopend = new Set<string>(),
    modus = "start",
    actiefPakket = null,
    codeOntbreekt,
    onImport,
    onSessieActie,
    onDemo,
    onOnboardingSluit,
    onGalerijBekijk,
    onGalerijStart,
    onGalerijKopieer,
    onStopEditen,
  }: Props = $props();

  let bestandInvoer = $state<HTMLInputElement | null>(null);
  let sleepActief = $state(false);
  let zoek = $state("");
  let toonAlle = $state(false);

  let bewerken = $derived(modus === "editen" && actiefPakket !== null);

  let eigenToolIds = $derived.by(() => {
    const ids = new Set<string>();
    for (const opdracht of actiefPakket?.pakket.opdrachten ?? []) {
      for (const tool of opdracht.tools) ids.add(tool.type);
    }
    return [...ids];
  });

  let eigenTools = $derived(
    builtins.filter((tool) => eigenToolIds.includes(tool.id)),
  );

  // Alleen hulpmiddelen uit een geladen pakket zijn meteen bruikbaar. Losse
  // hulpmiddelen staan achter "Alle hulpmiddelen", zodat de timer niet
  // opdringerig in beeld komt.
  let bruikbareTools = $derived(
    builtins.filter((tool) => pakketToolIds.includes(tool.id)),
  );

  let zichtbareTools = $derived.by(() => {
    const bron = toonAlle ? builtins : bruikbareTools;
    const term = zoek.trim().toLowerCase();
    if (!term) return bron;
    return bron.filter((tool) =>
      `${toolNaam(tool.id)} ${toolBlurb(tool.id)} ${toolFamilie(tool.id)} ${toolTags(tool.id).join(" ")}`
        .toLowerCase()
        .includes(term),
    );
  });

  let doorgaan = $derived.by(() => {
    const actief = sessies.find((sessie) => sessie.id === actieveSessieId);
    if (actief) return actief;
    return [...sessies]
      .filter((sessie) => sessie.status !== "gearchiveerd")
      .sort((a, b) => b.bijgewerkt.localeCompare(a.bijgewerkt))[0];
  });

  let archief = $derived(
    sessies.filter((sessie) => sessie.status === "gearchiveerd"),
  );

  function kiesBestand(event: Event): void {
    const invoer = event.currentTarget as HTMLInputElement;
    const bestand = invoer.files?.[0];
    if (bestand) onImport(bestand);
    invoer.value = "";
  }

  function opDragOver(event: DragEvent): void {
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
    sleepActief = true;
  }

  function opDragLeave(event: DragEvent): void {
    if (event.relatedTarget === null) sleepActief = false;
  }

  function opDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    sleepActief = false;
    const bestand = event.dataTransfer?.files?.[0];
    if (bestand) onImport(bestand);
  }
</script>

{#if bewerken && actiefPakket}
  <section class="modus-paneel" aria-labelledby="editen-kop">
    <span class="meta">{t("modus.editen")}</span>
    <h1 id="editen-kop">{t("hub.editen.titel")}</h1>
    <p class="modus-intro">{t("hub.editen.intro")}</p>
    <p class="pakket-naam">{actiefPakket.naam}</p>
    <p class="meta">
      {t("eenheid.speler", { aantal: actiefPakket.pakket.spelers.length })} ·
      {t("eenheid.opdracht", {
        aantal: actiefPakket.pakket.opdrachten.length,
      })} ·
      {t("eenheid.tool", { aantal: telTools(actiefPakket.pakket) })}
    </p>
    <div class="acties">
      <a
        class="knop knop--primair"
        href={linkVoor({ naam: "pakket", id: actiefPakket.id, start: true })}
        onclick={(event) =>
          volgLink(event, {
            naam: "pakket",
            id: actiefPakket!.id,
            start: true,
          })}
      >{t("hub.editen.start")}</a>
      <a
        class="knop"
        href={linkVoor({ naam: "pakket", id: actiefPakket.id })}
        onclick={(event) =>
          volgLink(event, { naam: "pakket", id: actiefPakket!.id })}
      >{t("hub.editen.open")}</a>
      {#if __PQ_EDITOR__}
        <a
          class="knop"
          href={linkVoor({ naam: "editor" })}
          onclick={(event) => volgLink(event, { naam: "editor" })}
        >{t("hub.editen.bewerk")}</a>
      {/if}
      <button class="knop knop--gevaar" type="button" onclick={onStopEditen}>
        {t("hub.editen.stop")}
      </button>
    </div>
  </section>

  <section aria-labelledby="edit-opdrachten-kop">
    <div class="sectie-kop">
      <h2 id="edit-opdrachten-kop">{t("hub.editen.opdrachten")}</h2>
      <p>{t("hub.editen.intro")}</p>
    </div>
    {#if actiefPakket.pakket.opdrachten.length === 0}
      <p class="meta">{t("hub.editen.geenOpdrachten")}</p>
    {:else}
      <ol class="opdracht-lijst">
        {#each actiefPakket.pakket.opdrachten as opdracht, index (opdracht.id || index)}
          <li>
            <span class="nummer" aria-hidden="true">{index + 1}</span>
            <div class="opdracht-tekst">
              <p class="naam">{opdracht.naam}</p>
              {#if opdracht.intro}<p class="meta">{opdracht.intro}</p>{/if}
              {#if opdracht.tools.length > 0}
                <p class="meta">
                  {opdracht.tools.map((tool) => tool.naam || tool.typeNaam).join(", ")}
                </p>
              {/if}
            </div>
            <a
              class="knop knop--klein"
              href={linkVoor({ naam: "pakket", id: actiefPakket!.id })}
              onclick={(event) =>
                volgLink(event, { naam: "pakket", id: actiefPakket!.id })}
            >{t("hub.editen.naarOpdracht")}</a>
          </li>
        {/each}
      </ol>
    {/if}
  </section>

  <section aria-labelledby="edit-tools-kop">
    <div class="sectie-kop">
      <h2 id="edit-tools-kop">{t("hub.tools.titel")}</h2>
      <p>{t("hub.tools.uitleg.bruikbaar")}</p>
    </div>
    {#if eigenTools.length === 0}
      <p class="meta">{t("hub.editen.geenTools")}</p>
    {:else}
      <div class="kaarten">
        {#each eigenTools as tool (tool.id)}
          <article class="kaart">
            <span class="kaart-icoon" aria-hidden="true">
              <ToolIcoon id={tool.id} maat={26} />
            </span>
            <span class="meta">{toolFamilie(tool.id)}</span>
            <h3>{toolNaam(tool.id)}</h3>
            <p>{toolBlurb(tool.id)}</p>
            <div class="acties">
              <a
                class="knop"
                href={linkVoor({ naam: "tool", id: tool.id })}
                onclick={(event) =>
                  volgLink(event, { naam: "tool", id: tool.id })}
              >{t("tool.modus.instellen")}</a>
            </div>
          </article>
        {/each}
      </div>
    {/if}
  </section>

  {#if pakketten.length > 1}
    <details class="andere-pakketten">
      <summary>{t("hub.editen.andere")}</summary>
      <p class="meta">{t("hub.editen.andereUitleg")}</p>
      <ul>
        {#each pakketten.filter((item) => item.id !== actiefPakket!.id) as pakket (pakket.id)}
          <li>
            <a
              class="knop"
              href={linkVoor({ naam: "pakket", id: pakket.id })}
              onclick={(event) =>
                volgLink(event, { naam: "pakket", id: pakket.id })}
            >{pakket.naam}</a>
          </li>
        {/each}
      </ul>
    </details>
  {/if}
{:else}
  <section class="hero">
    <h1>{t("hub.hero.titel.1")}<br />{t("hub.hero.titel.2")}</h1>
    <p>{t("hub.hero.intro")}</p>
  </section>

  {#if toonOnboarding}
    <Onboarding {onDemo} onSluit={onOnboardingSluit} />
  {/if}

  {#if galerijKaarten.length > 0}
    <Galerij
      kaarten={galerijKaarten}
      geopend={galerijGeopend}
      onBekijk={onGalerijBekijk}
      onStart={onGalerijStart}
      onKopieer={onGalerijKopieer}
      onImportKlik={() => bestandInvoer?.click()}
    />
  {/if}

  {#if doorgaan}
    <section aria-labelledby="doorgaan-kop">
      <div class="sectie-kop">
        <h2 id="doorgaan-kop">{t("hub.doorgaan.titel")}</h2>
        <p>{t("hub.doorgaan.intro")}</p>
      </div>
      <SessiePaneel
        sessie={doorgaan}
        codeOntbreekt={codeOntbreekt(doorgaan)}
        onActie={(actie) => onSessieActie(actie, doorgaan!.id)}
      />
    </section>
  {:else}
    <section aria-labelledby="leeg-kop">
      <div class="sectie-kop">
        <h2 id="leeg-kop">{t("hub.doorgaan.titel")}</h2>
        <p>{t("hub.doorgaan.leeg")}</p>
      </div>
    </section>
  {/if}

  <section aria-labelledby="start-kop">
    <div class="sectie-kop">
      <h2 id="start-kop">{t("hub.start.titel")}</h2>
      <p>{t("hub.start.intro")}</p>
    </div>
    <div class="kaarten">
      <article class="kaart">
        <span class="meta">{t("hub.demo.meta")}</span>
        <h3>{t("hub.demo.titel")}</h3>
        <p>{t("hub.demo.tekst")}</p>
        <div class="acties">
          <button class="knop knop--primair" type="button" onclick={onDemo}>
            {t("hub.demo.open")}
          </button>
        </div>
      </article>

      {#if __PQ_WIZARD__}
        <article class="kaart">
          <span class="meta">{t("hub.nieuw.meta")}</span>
          <h3>{t("hub.nieuw.titel")}</h3>
          <p>{t("hub.nieuw.tekst")}</p>
          <div class="acties">
            <a
              class="knop"
              href={linkVoor({ naam: "nieuw" })}
              onclick={(event) => volgLink(event, { naam: "nieuw" })}
            >{t("hub.nieuw.open")}</a>
          </div>
        </article>
      {/if}

      <article
        class="kaart"
        class:is-sleep={sleepActief}
        role="group"
        aria-label={t("hub.import.titel")}
        ondragover={opDragOver}
        ondragleave={opDragLeave}
        ondrop={opDrop}
      >
        <span class="meta">{t("hub.import.meta")}</span>
        <h3>{t("hub.import.titel")}</h3>
        <p>{t("hub.import.tekst")}</p>
        <p class="meta">{t("hub.import.sleep")} {t("hub.import.plak")}</p>
        <div class="acties">
          <button
            class="knop"
            type="button"
            disabled={importBezig}
            onclick={() => bestandInvoer?.click()}
          >
            {importBezig ? t("hub.import.bezig") : t("hub.import.kies")}
          </button>
          <input
            bind:this={bestandInvoer}
            class="bestand-invoer"
            type="file"
            accept={IMPORT_ACCEPT}
            tabindex="-1"
            aria-hidden="true"
            onchange={kiesBestand}
          />
        </div>
      </article>
    </div>
  </section>

  <section aria-labelledby="tools-kop" data-paneel-standaard="dicht">
    <div class="sectie-kop paneel-kop">
      <div>
        <h2 id="tools-kop">{t("hub.tools.titel")}</h2>
        <p>{toonAlle ? t("hub.tools.uitleg.alles") : t("hub.tools.uitleg.bruikbaar")}</p>
      </div>
      <button
        class="knop hub-paneel-actie"
        type="button"
        aria-expanded={toonAlle}
        onclick={() => (toonAlle = !toonAlle)}
      >
        {toonAlle ? t("hub.tools.minder") : t("hub.tools.alles")}
      </button>
    </div>
    <div class="sectie-kop">
      <label class="hub-zoek">
        <span class="visueel-verborgen">{t("hub.tools.zoek")}</span>
        <input
          type="search"
          placeholder={t("hub.tools.zoek")}
          bind:value={zoek}
          autocomplete="off"
        />
      </label>
    </div>
    {#if zichtbareTools.length === 0}
      <p class="meta">{t("hub.tools.geen")}</p>
    {:else}
      <div class="kaarten">
        {#each zichtbareTools as tool (tool.id)}
          <article class="kaart">
            <span class="kaart-icoon" aria-hidden="true">
              <ToolIcoon id={tool.id} maat={26} />
            </span>
            <span class="meta">{t("hub.builtin.meta", { familie: toolFamilie(tool.id) })}</span>
            <h3>{toolNaam(tool.id)}</h3>
            <p>{toolBlurb(tool.id)}</p>
            <div class="acties">
              <a
                class="knop"
                class:knop--primair={pakketToolIds.includes(tool.id)}
                href={linkVoor({ naam: "tool", id: tool.id })}
                onclick={(event) => volgLink(event, { naam: "tool", id: tool.id })}
              >{pakketToolIds.includes(tool.id)
                ? t("hub.builtin.open", { naam: toolNaam(tool.id).toLowerCase() })
                : t("hub.tools.begin", { naam: toolNaam(tool.id) })}</a>
            </div>
          </article>
        {/each}
      </div>
    {/if}
  </section>

  <section aria-labelledby="pakketten-kop">
    <div class="sectie-kop paneel-kop">
      <h2 id="pakketten-kop">{t("hub.pakketten.titel")}</h2>
      <p>{pakketten.length === 0 ? t("hub.pakketten.leeg") : t("hub.pakketten.lokaal", { aantal: pakketten.length })}</p>
    </div>

    {#if pakketten.length === 0}
      <div class="importblok">
        <p>{t("hub.pakketten.geen")}</p>
        <button class="knop" type="button" onclick={() => bestandInvoer?.click()}>
          {t("hub.pakketten.importeer")}
        </button>
      </div>
    {:else}
      <div class="kaarten">
        {#each pakketten as pakket (pakket.id)}
          <article class="kaart">
            {#if pakket.geladen}
              <span class="meta">{t("hub.pakket.code", { hash: pakket.geladen.codeHash })}</span>
            {:else}
              <span class="meta">{t("hub.pakket.data")}</span>
            {/if}
            <h3>{pakket.naam}</h3>
            <p>
              {t("eenheid.speler", { aantal: pakket.pakket.spelers.length })} ·
              {t("eenheid.opdracht", { aantal: pakket.pakket.opdrachten.length })} ·
              {t("eenheid.tool", { aantal: telTools(pakket.pakket) })}.
              {#if pakket.diagnoses.length > 0}
                {t("hub.pakket.controle", { aantal: pakket.diagnoses.length })}
              {:else}
                {t("hub.pakket.geldig")}
              {/if}
            </p>
            <div class="acties">
              <a
                class="knop"
                href={linkVoor({ naam: "pakket", id: pakket.id })}
                onclick={(event) => volgLink(event, { naam: "pakket", id: pakket.id })}
              >{t("hub.pakket.bekijk")}</a>
            </div>
          </article>
        {/each}
      </div>
    {/if}
  </section>

  {#if archief.length > 0}
    <section aria-labelledby="archief-kop">
      <div class="sectie-kop">
        <h2 id="archief-kop">{t("hub.archief.titel")}</h2>
        <p>{t("hub.archief.intro", { aantal: archief.length })}</p>
      </div>
      <div class="hub-archief">
        {#each archief as sessie (sessie.id)}
          <details>
            <summary>{sessie.naam} · {sessie.pakket.naam}</summary>
            <SessiePaneel
              {sessie}
              codeOntbreekt={codeOntbreekt(sessie)}
              onActie={(actie) => onSessieActie(actie, sessie.id)}
            />
          </details>
        {/each}
      </div>
    </section>
  {/if}

  {#if __PQ_EDITOR__}
    <section aria-labelledby="editor-kop">
      <div class="sectie-kop">
        <h2 id="editor-kop">{t("hub.editor.titel")}</h2>
        <p>{t("hub.editor.tekst")}</p>
      </div>
      <a
        class="knop"
        href={linkVoor({ naam: "editor" })}
        onclick={(event) => volgLink(event, { naam: "editor" })}
      >{t("hub.editor.open")}</a>
    </section>
  {/if}
{/if}

<style>
  .kaart.is-sleep {
    border-color: var(--thema-accent);
    box-shadow: 0 0 0 3px var(--thema-accent-zacht);
  }

  :global(section.is-ingeklapt) .hub-paneel-actie {
    display: none;
  }

  .hub-zoek input {
    min-inline-size: 12rem;
    padding: 0.45rem 0.6rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.4rem;
    background: var(--thema-achtergrond);
    color: var(--thema-tekst);
    font: inherit;
  }

  .modus-paneel {
    display: grid;
    gap: 0.75rem;
    margin: 0 0 2.25rem;
    padding: clamp(1.25rem, 3vw, 2rem);
    border: 1px solid var(--thema-accent);
    border-radius: 0.9rem;
    background: var(--thema-accent-zacht);
    min-inline-size: 0;
  }

  .modus-paneel h1 {
    margin: 0;
    font-size: clamp(1.6rem, 4vw, 2.1rem);
    line-height: 1.2;
  }

  .modus-intro {
    max-inline-size: 48rem;
    margin: 0;
    line-height: 1.6;
  }

  .pakket-naam {
    margin: 0.35rem 0 0;
    font-size: clamp(1.25rem, 3vw, 1.6rem);
    font-weight: 700;
    overflow-wrap: anywhere;
  }

  .modus-paneel .acties {
    margin-block-start: 0.75rem;
  }

  .knop--gevaar {
    border-color: var(--thema-gevaar);
    color: var(--thema-gevaar);
  }

  .opdracht-lijst {
    display: grid;
    gap: 0.75rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .opdracht-lijst li {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: 0.9rem;
    padding: 0.9rem 1rem;
    border: 1px solid var(--thema-lijn);
    border-left: 3px solid var(--thema-accent);
    border-radius: 0.65rem;
    background: var(--thema-paneel);
    min-inline-size: 0;
  }

  .nummer {
    display: inline-grid;
    place-items: center;
    inline-size: 2rem;
    block-size: 2rem;
    border-radius: 50%;
    background: var(--thema-paneel-2);
    color: var(--thema-tekst-zwak);
    font-family: var(--thema-font-cijfers);
    font-weight: 700;
  }

  .opdracht-tekst {
    display: grid;
    gap: 0.2rem;
    min-inline-size: 0;
  }

  .naam {
    margin: 0;
    font-weight: 700;
    overflow-wrap: anywhere;
  }

  .knop--klein {
    min-block-size: 3rem;
    padding-inline: 0.85rem;
  }

  .andere-pakketten {
    padding: 1.15rem 1.35rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.75rem;
    background: var(--thema-paneel);
  }

  .andere-pakketten summary {
    cursor: pointer;
    font-weight: 700;
  }

  .andere-pakketten ul {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    margin: 1rem 0 0;
    padding: 0;
    list-style: none;
  }

  .kaart-icoon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: 2.5rem;
    block-size: 2.5rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.55rem;
    color: var(--thema-accent);
  }

  .hub-archief {
    display: grid;
    gap: 0.6rem;
  }

  .hub-archief details {
    border: 1px solid var(--thema-lijn);
    border-radius: 0.6rem;
    background: var(--thema-paneel);
  }

  .hub-archief summary {
    padding: 0.8rem 1rem;
    cursor: pointer;
  }

  .visueel-verborgen {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @media (max-width: 640px) {
    .opdracht-lijst li {
      grid-template-columns: auto minmax(0, 1fr);
    }

    .opdracht-lijst .knop {
      grid-column: 1 / -1;
      justify-self: stretch;
    }
  }
</style>
