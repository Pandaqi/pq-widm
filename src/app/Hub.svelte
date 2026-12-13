<script lang="ts">
  import "./styles/hub.css";
  import { IMPORT_ACCEPT } from "../core/bestandsnamen";
  import type { WidmSessieBestand } from "../core/formaten/sessie";
  import { t } from "../core/i18n";
  import type { Modus } from "../core/modus";
  import { linkVoor, volgLink } from "./router";
  import type { ToolMeta } from "../core/types";
  import type { PakketKaart } from "../core/pakketten/meta";
  import { telTools } from "./pakket-import";
  import { toolBlurb, toolFamilie, toolNaam, toolTags } from "../tools/meta-teksten";
  import { kiesDoorgaandeSessie } from "./hub-sessies";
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
  import { maakHubBestand } from "./hub-bestand.svelte";
  import Paneel from "./Paneel.svelte";
  import Tooltip from "./Tooltip.svelte";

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
  const hubBestand = maakHubBestand(
    (bestand) => onImport(bestand),
    (aan) => (sleepActief = aan),
  );
  let zoek = $state("");
  // In START kun je overal beginnen. Toon daarom meteen alle hulpmiddelen.
  let toonAlle = $state(true);

  // Start toont altijd alle hulpmiddelen. Zodra de modus wisselt, springt de
  // lijst terug naar wat bij die modus hoort.
  $effect(() => {
    toonAlle = modus === "start";
  });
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
    const zichtbaar = builtins.filter((tool) => !tool.verborgen);
    const bron = toonAlle ? zichtbaar : bruikbareTools;
    const term = zoek.trim().toLowerCase();
    if (!term) return bron;
    return bron.filter((tool) =>
      `${toolNaam(tool.id)} ${toolBlurb(tool.id)} ${toolFamilie(tool.id)} ${toolTags(tool.id).join(" ")}`
        .toLowerCase()
        .includes(term),
    );
  });

  let doorgaan = $derived(kiesDoorgaandeSessie(sessies, actieveSessieId));

  let archief = $derived(
    sessies.filter((sessie) => sessie.status === "gearchiveerd"),
  );

</script>

<div class="hub">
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
      <Tooltip tekst={t("tip.stopModus")}>
        <button class="knop knop--gevaar" type="button" onclick={onStopEditen}>
          {t("hub.editen.stop")}
        </button>
      </Tooltip>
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

  <section class="start" aria-labelledby="start-kop">
    <div class="start-kop">
      <h2 id="start-kop">{t("hub.start.titel")}</h2>
      <p>{t("hub.start.intro")}</p>
    </div>

    <article class="start-hoofd">
      <div class="start-hoofd-tekst">
        <span class="meta">{t("hub.demo.meta")}</span>
        <h3>{t("hub.demo.titel")}</h3>
        <p>{t("hub.demo.tekst")}</p>
      </div>
      <button class="knop knop--primair" type="button" onclick={onDemo}>
        {t("hub.demo.open")}
      </button>
    </article>

    <div
      class="start-rustig"
      class:is-sleep={sleepActief}
      role="group"
      aria-label={t("hub.start.andere")}
      ondragover={hubBestand.opDragOver}
      ondragleave={hubBestand.opDragLeave}
      ondrop={hubBestand.opDrop}
    >
      {#if __PQ_WIZARD__}
        <a
          class="start-link"
          href={linkVoor({ naam: "nieuw" })}
          onclick={(event) => volgLink(event, { naam: "nieuw" })}
        >{t("hub.nieuw.open")}</a>
      {/if}
      <button
        class="start-link"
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
        onchange={hubBestand.kiesBestand}
      />
      <p class="meta">{t("hub.import.sleep")} {t("hub.import.plak")}</p>
    </div>
  </section>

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

  {#snippet hubToolsActies()}
    {#if pakketToolIds.length > 0}
      <button
        class="knop hub-paneel-actie"
        type="button"
        aria-expanded={toonAlle}
        onclick={() => (toonAlle = !toonAlle)}
      >
        {toonAlle ? t("hub.tools.minder") : t("hub.tools.alles")}
      </button>
    {/if}
  {/snippet}

  <Paneel
    id="tools-kop"
    titel={t("hub.tools.titel")}
    standaardDicht={modus !== "start"}
    forceerOpen={modus === "start"}
    acties={hubToolsActies}
  >
    <p class="meta">
      {modus === "start"
        ? t("hub.tools.uitleg.start")
        : toonAlle
          ? t("hub.tools.uitleg.alles")
          : t("hub.tools.uitleg.bruikbaar")}
    </p>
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
      <div class="tool-lijst">
        {#each zichtbareTools as tool (tool.id)}
          <article class="tool-rij">
            <span class="kaart-icoon" aria-hidden="true">
              <ToolIcoon id={tool.id} maat={26} />
            </span>
            <div class="tool-rij-tekst">
              <span class="meta">{t("hub.builtin.meta", { familie: toolFamilie(tool.id) })}</span>
              <h3>{toolNaam(tool.id)}</h3>
              <p>{toolBlurb(tool.id)}</p>
            </div>
            <a
              class="tool-actie"
              href={linkVoor({ naam: "tool", id: tool.id })}
              onclick={(event) => volgLink(event, { naam: "tool", id: tool.id })}
            >{pakketToolIds.includes(tool.id)
              ? t("hub.builtin.open", { naam: toolNaam(tool.id).toLowerCase() })
              : t("hub.tools.begin", { naam: toolNaam(tool.id) })}</a>
          </article>
        {/each}
      </div>
    {/if}
  </Paneel>

  <Paneel id="pakketten-kop" titel={t("hub.pakketten.titel")}>
    <p class="meta">
      {pakketten.length === 0
        ? t("hub.pakketten.leeg")
        : t("hub.pakketten.lokaal", { aantal: pakketten.length })}
    </p>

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
  </Paneel>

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
</div>
