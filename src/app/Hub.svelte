<script lang="ts">
  import "./styles/hub.css";
  import { IMPORT_ACCEPT } from "../core/bestandsnamen";
  import type { WidmSessieBestand } from "../core/formaten/sessie";
  import { t, type BerichtSleutel } from "../core/i18n";
  import type { Modus } from "../core/modus";
  import { linkVoor, volgLink } from "./router";
  import type { ToolMeta } from "../core/types";
  import type { PakketKaart } from "../core/pakketten/meta";
  import { telTools } from "./pakket-import";
  import { toolBlurb, toolFamilie, toolNaam } from "../tools/meta-teksten";
  import { kiesDoorgaandeSessie } from "./hub-sessies";
  import type { PakketRecord } from "./types";
  import Galerij from "./Galerij.svelte";
  import Onboarding from "./Onboarding.svelte";
  import Icoon from "./Icoon.svelte";
  import Mascotte from "./Mascotte.svelte";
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
  let toonMeer = $state(false);
  // In START kun je overal beginnen. Toon daarom meteen alle hulpmiddelen.
  let toonAlle = $state(true);

  // Start toont altijd alle hulpmiddelen. Zodra de modus wisselt, springt de
  // lijst terug naar wat bij die modus hoort.
  $effect(() => {
    toonAlle = modus === "start";
    toonMeer = false;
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
      `${toolNaam(tool.id)} ${toolBlurb(tool.id)} ${toolFamilie(tool.id)}`
        .toLowerCase()
        .includes(term),
    );
  });

  const EERSTE_TOOLS = 4;
  let getoondeTools = $derived(
    toonMeer ? zichtbareTools : zichtbareTools.slice(0, EERSTE_TOOLS),
  );

  let doorgaan = $derived(kiesDoorgaandeSessie(sessies, actieveSessieId));

  let archief = $derived(
    sessies.filter((sessie) => sessie.status === "gearchiveerd"),
  );

  const STAPPEN: { titel: BerichtSleutel; tekst: BerichtSleutel }[] = [
    { titel: "hub.stap.maak.titel", tekst: "hub.stap.maak.tekst" },
    { titel: "hub.stap.start.titel", tekst: "hub.stap.start.tekst" },
    { titel: "hub.stap.speel.titel", tekst: "hub.stap.speel.tekst" },
  ];

  const STATUS_TEKST: Record<string, BerichtSleutel> = {
    nieuw: "sessie.status.nieuw",
    lobby: "sessie.status.lobby",
    actief: "sessie.status.actief",
    gepauzeerd: "sessie.status.gepauzeerd",
    afgerond: "sessie.status.afgerond",
    gearchiveerd: "sessie.status.gearchiveerd",
  };

  const toolsUitleg = $derived(
    modus === "start"
      ? t("hub.tools.uitleg.start")
      : toonAlle
        ? t("hub.tools.uitleg.alles")
        : t("hub.tools.uitleg.bruikbaar"),
  );

  function statusTekst(status: string): string {
    return t(STATUS_TEKST[status] ?? "sessie.status.actief");
  }

  function hervat(): void {
    if (!doorgaan) return;
    onSessieActie(
      doorgaan.status === "afgerond" ? "heropen" : "hervat",
      doorgaan.id,
    );
  }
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

  <Paneel
    id="edit-opdrachten-kop"
    titel={t("hub.editen.opdrachten")}
    icoon="tekst"
    uitleg={t("hub.editen.intro")}
    forceerOpen
  >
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
  </Paneel>

  <Paneel
    id="edit-tools-kop"
    titel={t("hub.tools.titel")}
    icoon="gereedschap"
    uitleg={t("hub.tools.uitleg.bruikbaar")}
  >
    {#if eigenTools.length === 0}
      <p class="meta">{t("hub.editen.geenTools")}</p>
    {:else}
      <div class="kaarten">
        {#each eigenTools as tool (tool.id)}
          <a
            class="kaart kaart--pakket"
            href={linkVoor({ naam: "tool", id: tool.id })}
            onclick={(event) =>
              volgLink(event, { naam: "tool", id: tool.id })}
          >
            <span class="kaart-icoon" aria-hidden="true">
              <ToolIcoon id={tool.id} maat={26} />
            </span>
            <span class="meta">{toolFamilie(tool.id)}</span>
            <h3>{toolNaam(tool.id)}</h3>
            <p>{toolBlurb(tool.id)}</p>
          </a>
        {/each}
      </div>
    {/if}
  </Paneel>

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
    <div class="hero-tekst">
      <p class="hero-vraag">{t("hub.hero.vraag")}</p>
      <h1>{t("hub.hero.titel.1")} {t("hub.hero.titel.2")}</h1>
      <p>{t("hub.hero.intro")}</p>
    </div>
    <div class="hero-mol"><Mascotte /></div>
    <ol class="stappenplan">
      {#each STAPPEN as stap, index (stap.titel)}
        <li>
          <span class="stappenplan-nummer" aria-hidden="true">{index + 1}</span>
          <strong>{t(stap.titel)}</strong>
          <span>{t(stap.tekst)}</span>
        </li>
      {/each}
    </ol>
  </section>

  <Paneel
    klasse="start"
    id="start-kop"
    titel={t("hub.start.titel")}
    icoon="play"
    uitleg={t("hub.start.uitleg")}
  >
    <div class="start-raster">
      {#if __PQ_WIZARD__}
        <a
          class="start-kaart"
          href={linkVoor({ naam: "nieuw" })}
          onclick={(event) => volgLink(event, { naam: "nieuw" })}
        >
          <span class="start-kaart-icoon" aria-hidden="true"
            ><Icoon naam="toevoegen" maat={28} /></span
          >
          <span class="start-kaart-titel">{t("hub.nieuw.open")}</span>
          <span class="meta">{t("hub.nieuw.meta")}</span>
        </a>
      {/if}

      <button
        class="start-kaart"
        type="button"
        class:is-sleep={sleepActief}
        disabled={importBezig}
        onclick={() => bestandInvoer?.click()}
        ondragover={hubBestand.opDragOver}
        ondragleave={hubBestand.opDragLeave}
        ondrop={hubBestand.opDrop}
      >
        <span class="start-kaart-icoon" aria-hidden="true"
          ><Icoon naam="upload" maat={28} /></span
        >
        <span class="start-kaart-titel">
          {importBezig ? t("hub.import.bezig") : t("hub.import.kies")}
        </span>
        <span class="meta">{t("hub.import.sleep")}</span>
      </button>

      <button class="start-kaart start-kaart--demo" type="button" onclick={onDemo}>
        <span class="start-kaart-icoon" aria-hidden="true"
          ><Icoon naam="play" maat={28} /></span
        >
        <span class="start-kaart-label">{t("hub.hero.begin")}</span>
        <span class="start-kaart-titel">{t("hub.demo.titel")}</span>
        <span class="meta">{t("hub.demo.meta")}</span>
      </button>

      {#if doorgaan}
        <button
          class="start-kaart start-kaart--door"
          type="button"
          onclick={hervat}
        >
          <span class="start-kaart-icoon" aria-hidden="true"
            ><Icoon naam="klok" maat={28} /></span
          >
          <span class="start-kaart-titel">{t("hub.doorgaan.titel")}</span>
          <span class="start-kaart-naam">{doorgaan.naam}</span>
          <span class="meta">{statusTekst(doorgaan.status)}</span>
        </button>
      {/if}
    </div>

    <input
      bind:this={bestandInvoer}
      class="bestand-invoer"
      type="file"
      accept={IMPORT_ACCEPT}
      tabindex="-1"
      aria-hidden="true"
      onchange={hubBestand.kiesBestand}
    />

    {#if toonOnboarding}
      <details class="hub-onboarding">
        <summary>{t("hub.onboarding.titel")}</summary>
        <Onboarding {onDemo} onSluit={onOnboardingSluit} />
      </details>
    {/if}

    {#if archief.length > 0}
      <details class="archief">
        <summary>{t("hub.archief.titel")} · {archief.length}</summary>
        <div class="hub-archief">
          {#each archief as sessie (sessie.id)}
            <SessiePaneel
              {sessie}
              codeOntbreekt={codeOntbreekt(sessie)}
              onActie={(actie) => onSessieActie(actie, sessie.id)}
            />
          {/each}
        </div>
      </details>
    {/if}
  </Paneel>

  <Paneel
    id="pakketten-kop"
    titel={t("hub.pakketten.titel")}
    icoon="pakket"
    uitleg={t("hub.pakketten.geen")}
    lokker={t("hub.lokker.pakketten")}
    standaardDicht
  >
    <div class="kaarten">
      {#if __PQ_WIZARD__ || __PQ_EDITOR__}
        <a
          class="kaart kaart--nieuw"
          href={linkVoor(__PQ_WIZARD__ ? { naam: "nieuw" } : { naam: "editor" })}
          onclick={(event) =>
            volgLink(
              event,
              __PQ_WIZARD__ ? { naam: "nieuw" } : { naam: "editor" },
            )}
        >
          <span class="kaart-plus" aria-hidden="true"
            ><Icoon naam="toevoegen" maat={26} /></span
          >
          <h3>{t("hub.pakketten.zelf")}</h3>
          <p>{t("hub.pakketten.zelfUitleg")}</p>
        </a>
      {/if}

      {#each pakketten as pakket (pakket.id)}
        <a
          class="kaart kaart--pakket"
          href={linkVoor({ naam: "pakket", id: pakket.id })}
          onclick={(event) =>
            volgLink(event, { naam: "pakket", id: pakket.id })}
        >
          {#if pakket.geladen}
            <span class="meta">{t("hub.pakket.code", { hash: pakket.geladen.codeHash })}</span>
          {:else}
            <span class="meta">{t("hub.pakket.data")}</span>
          {/if}
          <h3>{pakket.naam}</h3>
          <p>
            {t("eenheid.speler", { aantal: pakket.pakket.spelers.length })} ·
            {t("eenheid.opdracht", { aantal: pakket.pakket.opdrachten.length })} ·
            {t("eenheid.tool", { aantal: telTools(pakket.pakket) })}
          </p>
          {#if pakket.diagnoses.length > 0}
            <span class="kaart-waarschuwing"
              >{t("hub.pakket.controle", { aantal: pakket.diagnoses.length })}</span
            >
          {/if}
        </a>
      {/each}
    </div>
  </Paneel>

  {#snippet hubToolsActies()}
    {#if pakketToolIds.length > 0}
      <button
        class="knop hub-paneel-actie"
        type="button"
        aria-expanded={toonAlle}
        onclick={() => {
          toonAlle = !toonAlle;
          toonMeer = false;
        }}
      >
        {toonAlle ? t("hub.tools.minder") : t("hub.tools.alles")}
      </button>
    {/if}
  {/snippet}

  <Paneel
    id="tools-kop"
    titel={t("hub.tools.titel")}
    icoon="gereedschap"
    uitleg={toolsUitleg}
    lokker={t("hub.lokker.tools")}
    standaardDicht
    acties={hubToolsActies}
  >
    {#if toonMeer}
      <label class="hub-zoek">
        <span class="visueel-verborgen">{t("hub.tools.zoek")}</span>
        <input
          type="search"
          placeholder={t("hub.tools.zoek")}
          bind:value={zoek}
          autocomplete="off"
        />
      </label>
    {/if}

    {#if zichtbareTools.length === 0}
      <p class="meta">{t("hub.tools.geen")}</p>
    {:else}
      <div class="tool-lijst">
        {#each getoondeTools as tool (tool.id)}
          <a
            class="tool-rij"
            href={linkVoor({ naam: "tool", id: tool.id })}
            onclick={(event) => volgLink(event, { naam: "tool", id: tool.id })}
            title={toolFamilie(tool.id)}
          >
            <span class="kaart-icoon" aria-hidden="true">
              <ToolIcoon id={tool.id} maat={26} />
            </span>
            <span class="tool-rij-tekst">
              <span class="tool-rij-naam">{toolNaam(tool.id)}</span>
              <span class="tool-rij-blurb">{toolBlurb(tool.id)}</span>
            </span>
            <span class="tool-rij-pijl" aria-hidden="true">
              <Icoon naam="chevron" maat={18} />
            </span>
          </a>
        {/each}
      </div>
    {/if}

    {#if zichtbareTools.length > EERSTE_TOOLS || toonMeer}
      <button
        class="knop hub-meer"
        type="button"
        onclick={() => (toonMeer = !toonMeer)}
      >
        {toonMeer
          ? t("hub.tools.toonMinder")
          : t("hub.tools.meer", { aantal: zichtbareTools.length - EERSTE_TOOLS })}
      </button>
    {/if}
  </Paneel>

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
{/if}
</div>
