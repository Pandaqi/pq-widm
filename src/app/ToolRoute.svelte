<script lang="ts">
  import "./styles/tool-route.css";
  import type { Component } from "svelte";
  import { t } from "../core/i18n";
  import type { GeladenPakket } from "../core/package-runtime";
  import type { ToolMeta } from "../core/types";
  import type { ToolRegistry } from "../core/tool-registry";
  import type { WidmRecord } from "../core/widm";
  import { focusKop } from "./focus-kop";
  import { vindTool, vindToolWaarden } from "./pakket-import";
  import PackageToolView from "./PackageToolView.svelte";
  import VormEditor from "./VormEditor.svelte";
  import Placeholder from "./Placeholder.svelte";
  import Icoon from "./Icoon.svelte";
  import ToolIcoon from "./ToolIcoon.svelte";
  import Tooltip from "./Tooltip.svelte";
  import { linkVoor, volgLink } from "./router";
  import { leesRol } from "./rol";
  import "./teksten/kern-ui";
  import "./teksten/kern-ui-en-lader";
  import type { PakketRecord } from "./types";
  import { maakToolRouteLader } from "./tool-route-lader.svelte";

  interface Props {
    id: string;
    pakketten: PakketRecord[];
    builtins: ToolMeta[];
    registry: ToolRegistry;
    /** Is er al een pakket geladen of geimporteerd? */
    heeftPakket?: boolean;
    /** De naam van de lopende sessie, als die er is. */
    sessieNaam?: string | null;
    /** De id van het conceptpakket, als dit pakket nog groeit. */
    conceptId?: string | null;
    /** Maakt een conceptpakket met deze tool. */
    onBeginPakket?: (id: string) => void;
    /** Bewaart het concept als bestand. */
    onBewaarPakket?: () => void;
    /** De tekst van het concept, voor direct instellen. */
    conceptTekst?: string;
    /** Schrijft een aanpassing terug naar het concept. */
    onWijzigPakket?: (tekst: string) => void;
    /** Laadt het concept in de editor. */
    onBewerkConcept?: () => void;
  }

  let {
    id,
    pakketten,
    builtins,
    registry,
    heeftPakket = false,
    sessieNaam = null,
    conceptId = null,
    onBeginPakket,
    onBewaarPakket,
    conceptTekst = "",
    onWijzigPakket,
    onBewerkConcept,
  }: Props = $props();

  let instellenOpen = $state(false);

  let builtin = $derived(builtins.find((tool) => tool.id === id));
  let eigenaar = $derived(
    pakketten.find((pakket) => pakket.geladen?.heeftTool(id)),
  );
  let codeOverrideEigenaar = $derived(
    id === "code"
      ? pakketten.find((pakket) =>
          pakket.geladen?.overrideIds.includes("code"),
        )
      : undefined,
  );
  let codeEigenaar = $derived(
    codeOverrideEigenaar ??
      (id === "code"
        ? pakketten.find((pakket) => Boolean(vindTool(pakket, "code")))
        : undefined),
  );
  let codeTool = $derived(
    codeEigenaar ? vindTool(codeEigenaar, "code") : undefined,
  );
  let codeOverridePakket = $derived(codeOverrideEigenaar?.geladen ?? null);
  let timerWaarden = $derived(
    id === "timer"
      ? (pakketten
          .map((pakket) => vindToolWaarden(pakket, "timer"))
          .find((waarden) => Object.keys(waarden).length > 0) ?? {})
      : {},
  );
  let portofoonWaarden = $derived(
    id === "portofoon"
      ? (pakketten
          .map((pakket) => vindToolWaarden(pakket, "portofoon"))
          .find((waarden) => Object.keys(waarden).length > 0) ?? {})
      : {},
  );
  let hoofdkwartierWaarden = $derived(
    id === "hoofdkwartier"
      ? (pakketten
          .map((pakket) => vindToolWaarden(pakket, "hoofdkwartier"))
          .find((waarden) => Object.keys(waarden).length > 0) ?? {})
      : {},
  );
  let molTool = $derived(
    id === "mol"
      ? pakketten
          .map((pakket) => vindTool(pakket, "mol"))
          .find((tool) => Boolean(tool))
      : undefined,
  );
  let molWaarden = $derived(molTool?.waarden ?? {});
  let molRecords = $derived(molTool?.records ?? []);
  const SPELLEN_DELEN = [
    "pot",
    "troeven",
    "afvallers",
    "veiling",
    "koffers",
    "bommen",
    "dilemma",
    "jury",
    "spellen",
  ];
  let spellenTool = $derived(
    SPELLEN_DELEN.includes(id)
      ? pakketten
          .map((pakket) => vindTool(pakket, id))
          .find((tool) => Boolean(tool))
      : undefined,
  );
  let spellenWaarden = $derived(spellenTool?.waarden ?? {});
  let spellenRecords = $derived(spellenTool?.records ?? []);

  function toolVoor(toolId: string) {
    return pakketten.map((pakket) => vindTool(pakket, toolId)).find(Boolean);
  }
  let speurtochtTool = $derived(toolVoor("speurtocht"));
  let inzendingTool = $derived(toolVoor(id));
  let knopTool = $derived(toolVoor("knop"));
  let biechtTool = $derived(toolVoor(id === "verhoor" ? "verhoor" : "biecht"));
  let molboekjeTool = $derived(toolVoor("molboekje"));
  let hintsTool = $derived(toolVoor("hints"));
  let mediaTool = $derived(toolVoor("media"));
  let productieTool = $derived(toolVoor("productie"));
  let speurtochtWaarden = $derived(speurtochtTool?.waarden ?? {});
  let speurtochtRecords = $derived(speurtochtTool?.records ?? []);
  let inzendingWaarden = $derived(inzendingTool?.waarden ?? {});
  let inzendingRecords = $derived(inzendingTool?.records ?? []);
  // Een oud Foto- of Videopakket houdt zijn eigen soort. Het samengevoegde
  // hulpmiddel leest de soort uit de instellingen.
  let inzendingSoort: "foto" | "video" | "audio" | "alles" = $derived.by(() => {
    if (id === "video") return "video" as const;
    if (id === "foto") return "foto" as const;
    const waarde =
      typeof inzendingWaarden.soort === "string"
        ? inzendingWaarden.soort.toLowerCase()
        : "";
    if (waarde.includes("audio") && !waarde.includes("foto") && !waarde.includes("video")) {
      return "audio" as const;
    }
    if (waarde.includes("video") && !waarde.includes("foto")) {
      return "video" as const;
    }
    return waarde.includes("alles") ? "alles" : "foto";
  });
  let knopWaarden = $derived(knopTool?.waarden ?? {});
  let knopRecords = $derived(knopTool?.records ?? []);
  let biechtWaarden = $derived(biechtTool?.waarden ?? {});
  let biechtRecords = $derived(biechtTool?.records ?? []);
  let molboekjeWaarden = $derived(molboekjeTool?.waarden ?? {});
  let molboekjeRecords = $derived(molboekjeTool?.records ?? []);
  let hintsWaarden = $derived(hintsTool?.waarden ?? {});
  let hintsRecords = $derived(hintsTool?.records ?? []);
  let mediaWaarden = $derived(mediaTool?.waarden ?? {});
  let mediaRecords = $derived(mediaTool?.records ?? []);
  let productieWaarden = $derived(productieTool?.waarden ?? {});
  let productieRecords = $derived(productieTool?.records ?? []);
  let productiePakketTekst = $derived(
    pakketten.find((pakket) => Boolean(vindTool(pakket, "productie")))?.tekst ??
      "",
  );
  let codeWaarden = $derived(codeTool?.waarden ?? {});
  let codeRecords = $derived(codeTool?.records ?? []);

  // De timerweergave hoort bij de timer-tool. Staat die uit, dan wordt dit
  // bestand nooit geladen en blijven zijn code en teksten uit de bundel.
  const lader = maakToolRouteLader(
    () => builtin,
    () => codeOverridePakket,
  );
</script>

{#if lader.laadFout}
  <p class="fout" role="alert">{lader.laadFout}</p>
{:else}
<div class="tool-route">
<div
  class="tool-modus"
  class:is-actief={Boolean(sessieNaam)}
  class:is-los={!sessieNaam && !heeftPakket}
>
  <span class="tool-modus-icoon" aria-hidden="true">
    <Icoon
      naam={sessieNaam
        ? "play"
        : conceptId
          ? "toevoegen"
          : heeftPakket
            ? "pakket"
            : "info"}
      maat={22}
    />
  </span>
  <div class="tool-modus-tekst">
    <h2>
      {sessieNaam
        ? t("tool.modus.sessie.titel", { naam: sessieNaam })
        : conceptId
          ? t("tool.modus.concept.titel")
          : heeftPakket
            ? t("tool.modus.pakket.titel")
            : t("tool.modus.geen.titel")}
    </h2>
    <p>
      {sessieNaam
        ? t("tool.modus.sessie.tekst")
        : conceptId
          ? t("tool.modus.concept.tekst")
          : heeftPakket
            ? t("tool.modus.pakket.tekst")
            : t("tool.modus.geen.tekst")}
    </p>
  </div>
  <div class="tool-modus-acties">
  {#if sessieNaam}
    <a
      class="knop"
      href={linkVoor({ naam: "hub" })}
      onclick={(event) => volgLink(event, { naam: "hub" })}
    ><Icoon naam="thuis" maat={16} />{t("tool.modus.terug")}</a>
  {/if}
  {#if conceptId}
    <Tooltip tekst={t("tool.modus.instellen.uitleg")}>
      <a
        class="knop knop--primair"
        href={linkVoor({ naam: "editor" })}
        onclick={(event) => {
          if (!onBewerkConcept) {
            volgLink(event, { naam: "editor" });
            return;
          }
          event.preventDefault();
          onBewerkConcept();
        }}
      ><Icoon naam="potlood" maat={16} />{t("tool.modus.instellen")}</a>
    </Tooltip>
    <Tooltip tekst={t("tool.modus.open.uitleg")}>
      <a
        class="knop"
        href={linkVoor({ naam: "pakket", id: conceptId, start: true })}
      onclick={(event) =>
        volgLink(event, { naam: "pakket", id: conceptId!, start: true })}
      ><Icoon naam="play" maat={16} />{t("tool.modus.open")}</a>
    </Tooltip>
    <button class="knop" type="button" onclick={onBewaarPakket}>
      <Icoon naam="download" maat={16} />{t("tool.modus.bewaar")}
    </button>
  {:else if !sessieNaam && !heeftPakket}
    <button
      class="knop knop--primair"
      type="button"
      onclick={() => onBeginPakket?.(id)}
    >
      <Icoon naam="toevoegen" maat={16} />{t("tool.modus.begin")}
    </button>
  {/if}
  </div>
</div>

{#if conceptTekst && onWijzigPakket}
  <section
    class="tool-instellingen"
    class:is-open={instellenOpen}
    id="tool-instellingen"
    aria-labelledby="tool-instellingen-kop"
  >
    <div class="tool-instellingen-kop">
      <span class="tool-instellingen-icoon" aria-hidden="true">
        <ToolIcoon id={id} maat={22} />
      </span>
      <div class="tool-instellingen-tekst">
        <h2 id="tool-instellingen-kop">
          {t("tool.modus.instellen.titel", { naam: builtin?.naam ?? id })}
        </h2>
        <p>{t("tool.modus.instellen.uitleg")}</p>
      </div>
      <button
        class="knop"
        type="button"
        aria-expanded={instellenOpen}
        aria-controls="tool-instellingen-inhoud"
        onclick={() => (instellenOpen = !instellenOpen)}
      >
        <Icoon naam={instellenOpen ? "check" : "chevron"} maat={16} />
        {instellenOpen
          ? t("tool.modus.instellen.klaar")
          : t("tool.modus.instellen.open")}
      </button>
    </div>
    {#if instellenOpen}
      <div class="tool-instellingen-inhoud" id="tool-instellingen-inhoud">
        <VormEditor
          startTekst={conceptTekst}
          alleenTool={id}
          onwijzig={onWijzigPakket}
        />
      </div>
    {/if}
  </section>
{/if}

{#if __PQ_CODE__ && builtin?.id === "code" && codeOverridePakket}
  {@const pakket = codeOverridePakket}
  {#if lader.CodeOverrideView}
    {#key pakket.packageId}
      <lader.CodeOverrideView
        {pakket}
        tool={builtin}
        waarden={codeWaarden}
        records={codeRecords}
        {registry}
      />
    {/key}
  {:else}
    <p>{t("app.laden")}</p>
  {/if}
{:else if __PQ_CODE__ && builtin?.id === "code"}
  {#if lader.CodeView}
    <lader.CodeView
      waarden={codeWaarden}
      records={codeRecords}
      magReset={leesRol() === "spelleider"}
    />
  {:else}
    <p>{t("app.laden")}</p>
  {/if}
{:else if __PQ_TIMER__ && builtin?.id === "timer"}
  {#if lader.TimerView}
    <lader.TimerView waarden={timerWaarden} />
  {:else}
    <p>{t("app.laden")}</p>
  {/if}
{:else if __PQ_PORTOFOON__ && builtin?.id === "portofoon"}
  {#if lader.PortofoonView}
    <lader.PortofoonView waarden={portofoonWaarden} />
  {:else}
    <p>{t("app.laden")}</p>
  {/if}
{:else if __PQ_HOOFDKWARTIER__ && builtin?.id === "hoofdkwartier"}
  {#if lader.HoofdkwartierView}
    <lader.HoofdkwartierView waarden={hoofdkwartierWaarden} />
  {:else}
    <p>{t("app.laden")}</p>
  {/if}
{:else if __PQ_MOL__ && builtin?.id === "mol"}
  {#if lader.MolView}
    <lader.MolView waarden={molWaarden} records={molRecords} />
  {:else}
    <p>{t("app.laden")}</p>
  {/if}
{:else if __PQ_SPELLEN__ && builtin && SPELLEN_DELEN.includes(builtin.id)}
  {#if lader.SpellenView}
    <lader.SpellenView
      waarden={spellenWaarden}
      records={spellenRecords}
      deel={builtin.id}
    />
  {:else}
    <p>{t("app.laden")}</p>
  {/if}
{:else if __PQ_SPEURTOCHT__ && builtin?.id === "speurtocht"}
  {#if lader.SpeurtochtView}
    <lader.SpeurtochtView
      waarden={speurtochtWaarden}
      records={speurtochtRecords}
    />
  {:else}
    <p>{t("app.laden")}</p>
  {/if}
{:else if (__PQ_FOTO__ || __PQ_VIDEO__) && builtin && ["inzending", "foto", "video"].includes(builtin.id)}
  {#if lader.InzendingView}
    {#key `${id}|${JSON.stringify(inzendingWaarden)}`}
      <lader.InzendingView
        waarden={inzendingWaarden}
        records={inzendingRecords}
        soort={inzendingSoort}
      />
    {/key}
  {:else}
    <p>{t("app.laden")}</p>
  {/if}
{:else if __PQ_KNOP__ && builtin?.id === "knop"}
  {#if lader.KnopView}
    <lader.KnopView waarden={knopWaarden} records={knopRecords} />
  {:else}
    <p>{t("app.laden")}</p>
  {/if}
{:else if __PQ_BIECHT__ && builtin?.id === "verhoor"}
  {#if lader.BiechtView}
    <lader.BiechtView waarden={biechtWaarden} records={biechtRecords} />
  {:else}
    <p>{t("app.laden")}</p>
  {/if}
{:else if __PQ_BIECHT__ && builtin?.id === "biecht"}
  {#if lader.BiechtOpnameView}
    <lader.BiechtOpnameView
      waarden={biechtWaarden}
      records={biechtRecords}
    />
  {:else}
    <p>{t("app.laden")}</p>
  {/if}
{:else if __PQ_MOLBOEKJE__ && builtin?.id === "molboekje"}
  {#if lader.MolboekjeView}
    <lader.MolboekjeView
      waarden={molboekjeWaarden}
      records={molboekjeRecords}
    />
  {:else}
    <p>{t("app.laden")}</p>
  {/if}
{:else if __PQ_HINTS__ && builtin?.id === "hints"}
  {#if lader.HintsView}
    <lader.HintsView waarden={hintsWaarden} records={hintsRecords} />
  {:else}
    <p>{t("app.laden")}</p>
  {/if}
{:else if __PQ_MEDIA__ && builtin?.id === "media"}
  {#if lader.MediaView}
    <lader.MediaView waarden={mediaWaarden} records={mediaRecords} />
  {:else}
    <p>{t("app.laden")}</p>
  {/if}
{:else if __PQ_OPDRACHTEN__ && builtin?.id === "opdrachten"}
  {#if lader.OpdrachtenView}
    <lader.OpdrachtenView />
  {:else}
    <p>{t("app.laden")}</p>
  {/if}
{:else if __PQ_PRODUCTIE__ && builtin?.id === "productie"}
  {#if lader.ProductieView}
    <lader.ProductieView
      waarden={productieWaarden}
      records={productieRecords}
      pakketTekst={productiePakketTekst}
    />
  {:else}
    <p>{t("app.laden")}</p>
  {/if}
{:else if builtin}
  <Placeholder
    titel={t("tool.weergaveVolgt.titel")}
    tekst={t("tool.weergaveVolgt.tekst", { naam: builtin.naam })}
  />
{:else if eigenaar?.geladen}
  <PackageToolView
    pakket={eigenaar.geladen}
    tool={eigenaar.geladen.metaFor(id)}
    waarden={vindToolWaarden(eigenaar, id)}
    {registry}
  />
{:else}
  <Placeholder
    titel={t("tool.nietGevonden.titel")}
    tekst={t("tool.nietGevonden.tekst")}
  />
{/if}
</div>
{/if}


