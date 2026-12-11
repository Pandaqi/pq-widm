<script lang="ts">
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
  import { linkVoor, volgLink } from "./router";
  import { leesRol } from "./rol";
  import "./teksten/kern-ui";
  import "./teksten/kern-ui-en-lader";
  import type { PakketRecord } from "./types";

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
  }

  interface CodeOverrideProps {
    pakket: GeladenPakket;
    tool: ToolMeta;
    waarden: Record<string, unknown>;
    records: readonly WidmRecord[];
    registry: ToolRegistry;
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
  let spellenTool = $derived(
    id === "spellen"
      ? pakketten
          .map((pakket) => vindTool(pakket, "spellen"))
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
  let biechtTool = $derived(toolVoor("biecht"));
  let molboekjeTool = $derived(toolVoor("molboekje"));
  let hintsTool = $derived(toolVoor("hints"));
  let mediaTool = $derived(toolVoor("media"));
  let productieTool = $derived(toolVoor("productie"));
  let speurtochtWaarden = $derived(speurtochtTool?.waarden ?? {});
  let speurtochtRecords = $derived(speurtochtTool?.records ?? []);
  let inzendingWaarden = $derived(inzendingTool?.waarden ?? {});
  let inzendingRecords = $derived(inzendingTool?.records ?? []);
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
  let TimerView = $state<Component<{ waarden: Record<string, unknown> }> | null>(
    null,
  );
  let CodeView = $state<Component<{
    waarden: Record<string, unknown>;
    records: readonly WidmRecord[];
    magReset?: boolean;
  }> | null>(null);
  let PortofoonView = $state<Component<{
    waarden: Record<string, unknown>;
  }> | null>(null);
  let HoofdkwartierView = $state<Component<{
    waarden: Record<string, unknown>;
  }> | null>(null);
  let MolView = $state<Component<{
    waarden: Record<string, unknown>;
    records: readonly WidmRecord[];
  }> | null>(null);
  let SpellenView = $state<Component<{
    waarden: Record<string, unknown>;
    records: readonly WidmRecord[];
  }> | null>(null);
  let SpeurtochtView = $state<Component<{
    waarden: Record<string, unknown>;
    records: readonly WidmRecord[];
  }> | null>(null);
  let InzendingView = $state<Component<{
    waarden: Record<string, unknown>;
    records: readonly WidmRecord[];
    soort: "foto" | "video";
  }> | null>(null);
  let KnopView = $state<Component<{
    waarden: Record<string, unknown>;
    records: readonly WidmRecord[];
  }> | null>(null);
  let BiechtView = $state<Component<{
    waarden: Record<string, unknown>;
    records: readonly WidmRecord[];
  }> | null>(null);
  let MolboekjeView = $state<Component<{
    waarden: Record<string, unknown>;
    records: readonly WidmRecord[];
  }> | null>(null);
  let HintsView = $state<Component<{
    waarden: Record<string, unknown>;
    records: readonly WidmRecord[];
  }> | null>(null);
  let MediaView = $state<Component<{
    waarden: Record<string, unknown>;
    records: readonly WidmRecord[];
  }> | null>(null);
  let OpdrachtenView = $state<Component | null>(null);
  let ProductieView = $state<Component<{
    waarden: Record<string, unknown>;
    records: readonly WidmRecord[];
    pakketTekst: string;
  }> | null>(null);
  let CodeOverrideView = $state<Component<CodeOverrideProps> | null>(null);
  let laadFout = $state("");

  function laad<T>(
    lader: () => Promise<{ default: T }>,
    zet: (component: T) => void,
  ): void {
    void lader()
      .then((module) => {
        zet(module.default);
        focusKop();
      })
      .catch(() => {
        laadFout = t("app.laden.fout");
      });
  }

  $effect(() => {
    laadFout = "";
    if (__PQ_TIMER__ && builtin?.id === "timer" && !TimerView) {
      laad(() => import("./TimerView.svelte"), (component) => {
        TimerView = component;
      });
    }
    if (
      __PQ_CODE__ &&
      builtin?.id === "code" &&
      !codeOverridePakket &&
      !CodeView
    ) {
      laad(() => import("./CodeView.svelte"), (component) => {
        CodeView = component;
      });
    }
    if (
      __PQ_PORTOFOON__ &&
      builtin?.id === "portofoon" &&
      !PortofoonView
    ) {
      laad(() => import("./PortofoonView.svelte"), (component) => {
        PortofoonView = component;
      });
    }
    if (
      __PQ_HOOFDKWARTIER__ &&
      builtin?.id === "hoofdkwartier" &&
      !HoofdkwartierView
    ) {
      laad(() => import("./HoofdkwartierView.svelte"), (component) => {
        HoofdkwartierView = component;
      });
    }
    if (__PQ_MOL__ && builtin?.id === "mol" && !MolView) {
      laad(() => import("./MolView.svelte"), (component) => {
        MolView = component;
      });
    }
    if (__PQ_SPELLEN__ && builtin?.id === "spellen" && !SpellenView) {
      laad(() => import("./SpellenView.svelte"), (component) => {
        SpellenView = component;
      });
    }
    if (__PQ_SPEURTOCHT__ && builtin?.id === "speurtocht" && !SpeurtochtView) {
      laad(() => import("./SpeurtochtView.svelte"), (component) => {
        SpeurtochtView = component;
      });
    }
    if (
      (__PQ_FOTO__ && builtin?.id === "foto") ||
      (__PQ_VIDEO__ && builtin?.id === "video")
    ) {
      if (!InzendingView) {
        laad(() => import("./InzendingView.svelte"), (component) => {
          InzendingView = component;
        });
      }
    }
    if (__PQ_KNOP__ && builtin?.id === "knop" && !KnopView) {
      laad(() => import("./KnopView.svelte"), (component) => {
        KnopView = component;
      });
    }
    if (__PQ_BIECHT__ && builtin?.id === "biecht" && !BiechtView) {
      laad(() => import("./BiechtView.svelte"), (component) => {
        BiechtView = component;
      });
    }
    if (__PQ_MOLBOEKJE__ && builtin?.id === "molboekje" && !MolboekjeView) {
      laad(() => import("./MolboekjeView.svelte"), (component) => {
        MolboekjeView = component;
      });
    }
    if (__PQ_HINTS__ && builtin?.id === "hints" && !HintsView) {
      laad(() => import("./HintsView.svelte"), (component) => {
        HintsView = component;
      });
    }
    if (__PQ_MEDIA__ && builtin?.id === "media" && !MediaView) {
      laad(() => import("./MediaView.svelte"), (component) => {
        MediaView = component;
      });
    }
    if (__PQ_OPDRACHTEN__ && builtin?.id === "opdrachten" && !OpdrachtenView) {
      laad(() => import("./OpdrachtenView.svelte"), (component) => {
        OpdrachtenView = component;
      });
    }
    if (__PQ_PRODUCTIE__ && builtin?.id === "productie" && !ProductieView) {
      laad(() => import("./ProductieView.svelte"), (component) => {
        ProductieView = component;
      });
    }
    if (
      __PQ_CODE__ &&
      builtin?.id === "code" &&
      codeOverridePakket &&
      !CodeOverrideView
    ) {
      laad(() => import("./CodeOverrideView.svelte"), (component) => {
        CodeOverrideView = component;
      });
    }
  });
</script>

{#if laadFout}
  <p class="fout" role="alert">{laadFout}</p>
{:else}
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
  {#if conceptId}
    {#if onWijzigPakket}
      <button
        class="knop knop--primair"
        type="button"
        aria-expanded={instellenOpen}
        aria-controls="tool-instellingen"
        onclick={() => (instellenOpen = !instellenOpen)}
      >
        <Icoon naam="instellingen" maat={16} />{t("tool.modus.instellen")}
      </button>
    {/if}
    <a
      class="knop"
      href={linkVoor({ naam: "pakket", id: conceptId })}
      onclick={(event) => volgLink(event, { naam: "pakket", id: conceptId })}
    ><Icoon naam="pakket" maat={16} />{t("tool.modus.open")}</a>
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

{#if conceptId && conceptTekst && onWijzigPakket}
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
  {#if CodeOverrideView}
    {#key pakket.packageId}
      <CodeOverrideView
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
  {#if CodeView}
    <CodeView
      waarden={codeWaarden}
      records={codeRecords}
      magReset={leesRol() === "spelleider"}
    />
  {:else}
    <p>{t("app.laden")}</p>
  {/if}
{:else if __PQ_TIMER__ && builtin?.id === "timer"}
  {#if TimerView}
    <TimerView waarden={timerWaarden} />
  {:else}
    <p>{t("app.laden")}</p>
  {/if}
{:else if __PQ_PORTOFOON__ && builtin?.id === "portofoon"}
  {#if PortofoonView}
    <PortofoonView waarden={portofoonWaarden} />
  {:else}
    <p>{t("app.laden")}</p>
  {/if}
{:else if __PQ_HOOFDKWARTIER__ && builtin?.id === "hoofdkwartier"}
  {#if HoofdkwartierView}
    <HoofdkwartierView waarden={hoofdkwartierWaarden} />
  {:else}
    <p>{t("app.laden")}</p>
  {/if}
{:else if __PQ_MOL__ && builtin?.id === "mol"}
  {#if MolView}
    <MolView waarden={molWaarden} records={molRecords} />
  {:else}
    <p>{t("app.laden")}</p>
  {/if}
{:else if __PQ_SPELLEN__ && builtin?.id === "spellen"}
  {#if SpellenView}
    <SpellenView waarden={spellenWaarden} records={spellenRecords} />
  {:else}
    <p>{t("app.laden")}</p>
  {/if}
{:else if __PQ_SPEURTOCHT__ && builtin?.id === "speurtocht"}
  {#if SpeurtochtView}
    <SpeurtochtView
      waarden={speurtochtWaarden}
      records={speurtochtRecords}
    />
  {:else}
    <p>{t("app.laden")}</p>
  {/if}
{:else if (__PQ_FOTO__ && builtin?.id === "foto") || (__PQ_VIDEO__ && builtin?.id === "video")}
  {#if InzendingView}
    {#key id}
      <InzendingView
        waarden={inzendingWaarden}
        records={inzendingRecords}
        soort={id === "video" ? "video" : "foto"}
      />
    {/key}
  {:else}
    <p>{t("app.laden")}</p>
  {/if}
{:else if __PQ_KNOP__ && builtin?.id === "knop"}
  {#if KnopView}
    <KnopView waarden={knopWaarden} records={knopRecords} />
  {:else}
    <p>{t("app.laden")}</p>
  {/if}
{:else if __PQ_BIECHT__ && builtin?.id === "biecht"}
  {#if BiechtView}
    <BiechtView waarden={biechtWaarden} records={biechtRecords} />
  {:else}
    <p>{t("app.laden")}</p>
  {/if}
{:else if __PQ_MOLBOEKJE__ && builtin?.id === "molboekje"}
  {#if MolboekjeView}
    <MolboekjeView
      waarden={molboekjeWaarden}
      records={molboekjeRecords}
    />
  {:else}
    <p>{t("app.laden")}</p>
  {/if}
{:else if __PQ_HINTS__ && builtin?.id === "hints"}
  {#if HintsView}
    <HintsView waarden={hintsWaarden} records={hintsRecords} />
  {:else}
    <p>{t("app.laden")}</p>
  {/if}
{:else if __PQ_MEDIA__ && builtin?.id === "media"}
  {#if MediaView}
    <MediaView waarden={mediaWaarden} records={mediaRecords} />
  {:else}
    <p>{t("app.laden")}</p>
  {/if}
{:else if __PQ_OPDRACHTEN__ && builtin?.id === "opdrachten"}
  {#if OpdrachtenView}
    <OpdrachtenView />
  {:else}
    <p>{t("app.laden")}</p>
  {/if}
{:else if __PQ_PRODUCTIE__ && builtin?.id === "productie"}
  {#if ProductieView}
    <ProductieView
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
{/if}

<style>
  .tool-modus {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.85rem 1rem;
    margin: 0 0 1.75rem;
    padding: 1rem 1.15rem;
    border: 1px solid var(--thema-lijn);
    border-left: 3px solid var(--thema-accent);
    border-radius: 0.65rem;
    background: var(--thema-paneel);
  }

  .tool-modus.is-actief {
    border-left-color: var(--thema-accent);
    background: var(--thema-accent-zacht);
  }

  .tool-modus.is-los {
    border-left-color: var(--thema-waarschuwing);
  }

  .tool-modus-icoon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: 2.3rem;
    block-size: 2.3rem;
    border-radius: 0.5rem;
    background: var(--thema-paneel-2);
    color: var(--thema-accent);
  }

  .tool-modus-tekst {
    flex: 1 1 18rem;
    min-width: 0;
  }

  .tool-modus h2 {
    margin: 0 0 0.25rem;
    font-size: 1.1rem;
  }

  .tool-modus p {
    margin: 0;
    color: var(--thema-tekst-zwak);
    line-height: 1.5;
  }

  .tool-instellingen {
    display: grid;
    gap: 1.25rem;
    margin: 0 0 1.75rem;
    padding: clamp(1rem, 3vw, 1.5rem);
    border: 1px solid var(--thema-accent);
    border-radius: 0.65rem;
    background: var(--thema-paneel);
  }

  .tool-instellingen-kop {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.9rem 1rem;
  }

  .tool-instellingen-icoon {
    display: inline-flex;
    flex: 0 0 auto;
    align-items: center;
    justify-content: center;
    inline-size: 2.3rem;
    block-size: 2.3rem;
    border-radius: 0.5rem;
    background: var(--thema-paneel-2);
    color: var(--thema-accent);
  }

  .tool-instellingen-tekst {
    flex: 1 1 18rem;
    min-width: 0;
  }

  .tool-instellingen-inhoud {
    padding-block-start: 1.25rem;
    border-block-start: 1px solid var(--thema-lijn);
  }

  .tool-instellingen h2 {
    margin: 0 0 0.3rem;
    font-size: 1.15rem;
  }

  .tool-instellingen p {
    margin: 0;
    color: var(--thema-tekst-zwak);
    line-height: 1.5;
  }
</style>
