<script lang="ts">
  import { onMount, type Component } from "svelte";
  import { BRAND } from "../brand";
  import { bestandsnaamVoor } from "../core/bestandsnamen";
  import type { GeladenPakket } from "../core/package-runtime";
  import { t } from "../core/i18n";
  import { ToolRegistry } from "../core/tool-registry";
  import { decodeerDeel } from "../core/widm/delen";
  import { timerModule } from "../tools/timer";
  import Hub from "./Hub.svelte";
  import Placeholder from "./Placeholder.svelte";
  import TrustDialog from "./TrustDialog.svelte";
  import { leesConcept, wisConceptOpties } from "./editor-opslag";
  import {
    hashVoor,
    leesRoute,
    routeVanPad,
    type Route,
  } from "./routes";
  import type { PakketRecord } from "./types";

  const registry = new ToolRegistry();
  registry.registerBuiltin(timerModule);
  const builtins = registry.listBuiltins();

  let route = $state<Route>(leesRoute());
  let pakketten = $state.raw<PakketRecord[]>([]);
  let melding = $state("");
  let importBezig = $state(false);
  let importFout = $state<{ naam: string; bericht: string } | null>(null);
  let mislukteFile = $state.raw<File | null>(null);
  let trustVraag = $state<string | null>(null);
  let trustResolver: ((antwoord: boolean) => void) | null = null;
  let meldingTimer: ReturnType<typeof setTimeout> | undefined;

  let Editor = $state<Component<{ startTekst?: string }> | null>(null);
  let PakketView = $state<
    Component<{ record: PakketRecord; onVerwijder: (id: string) => void }> | null
  >(null);
  let Wizard = $state<
    Component<{ onStart: (tekst: string, naam: string) => void }> | null
  >(null);
  let ToolRoute = $state<
    Component<{
      id: string;
      pakketten: PakketRecord[];
      builtins: typeof builtins;
      registry: ToolRegistry;
    }> | null
  >(null);
  let laadFout = $state("");

  $effect(() => {
    if (route.naam === "editor" && !Editor) {
      void import("./Editor.svelte")
        .then((module) => (Editor = module.default))
        .catch(() => (laadFout = t("app.laden.fout")));
    }
    if (route.naam === "pakket" && !PakketView) {
      void import("./PakketView.svelte")
        .then((module) => (PakketView = module.default))
        .catch(() => (laadFout = t("app.laden.fout")));
    }
    if (route.naam === "tool" && !ToolRoute) {
      void import("./ToolRoute.svelte")
        .then((module) => (ToolRoute = module.default))
        .catch(() => (laadFout = t("app.laden.fout")));
    }
    if (route.naam === "nieuw" && !Wizard) {
      void import("./Wizard.svelte")
        .then((module) => (Wizard = module.default))
        .catch(() => (laadFout = t("app.laden.fout")));
    }
  });

  onMount(() => {
    const sync = () => {
      route = leesRoute();
    };
    window.addEventListener("hashchange", sync);

    const startRoute = document.body.dataset.startRoute;
    const dataRoute = document.body.dataset.route;
    if (startRoute) {
      window.location.hash = `#${startRoute}`;
    } else if (!window.location.hash && dataRoute) {
      window.location.hash = hashVoor(leesRoute(`#${dataRoute}`));
    } else if (!window.location.hash && window.location.protocol !== "file:") {
      const padRoute = routeVanPad(window.location.pathname);
      if (padRoute.naam !== "hub") {
        window.location.hash = hashVoor(padRoute);
      }
    }

    if (!window.location.hash) {
      window.location.hash = "#/";
    }

    const stopDrag = (event: DragEvent) => event.preventDefault();
    window.addEventListener("paste", plak);
    window.addEventListener("dragover", stopDrag);
    window.addEventListener("drop", stopDrag);

    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("paste", plak);
      window.removeEventListener("dragover", stopDrag);
      window.removeEventListener("drop", stopDrag);
    };
  });

  function toonMelding(tekst: string): void {
    melding = tekst;
    if (meldingTimer) clearTimeout(meldingTimer);
    meldingTimer = setTimeout(() => {
      melding = "";
    }, 8000);
  }

  function bevestig(vraag: string): Promise<boolean> {
    trustResolver?.(false);
    trustVraag = vraag;
    return new Promise<boolean>((resolve) => {
      trustResolver = resolve;
    });
  }

  function antwoordTrust(antwoord: boolean): void {
    const resolver = trustResolver;
    trustResolver = null;
    trustVraag = null;
    resolver?.(antwoord);
  }

  function voegCssToe(geladen: GeladenPakket): void {
    for (const css of geladen.css) {
      if (
        document.querySelector(
          `style[data-pakket-hash="${geladen.codeHash}"]`,
        )
      ) {
        continue;
      }
      const stijl = document.createElement("style");
      stijl.dataset.pakketHash = geladen.codeHash;
      stijl.dataset.pakketId = geladen.packageId;
      stijl.textContent = css;
      document.head.append(stijl);
    }
  }

  function verwijderCss(id: string): void {
    for (const stijl of document.querySelectorAll(
      `style[data-pakket-id="${id}"]`,
    )) {
      stijl.remove();
    }
  }

  async function importeer(file: File): Promise<void> {
    importBezig = true;
    try {
      importFout = null;
      mislukteFile = null;
      const { importeerBestand } = await import("./importer");
      const resultaat = await importeerBestand({
        file,
        toonMelding,
        bevestig,
      });
      if (!resultaat?.record) return;

	  if (resultaat.geladen) {
        const nieuweIds = new Set(resultaat.geladen.toolIds);
        const botsing = pakketten.find(
          (item) =>
            item.geladen &&
            item.geladen.toolIds.some((id) => nieuweIds.has(id)),
        );
        if (botsing?.geladen) {
          registry.removePackage(botsing.geladen.packageId);
          verwijderCss(botsing.geladen.packageId);
          pakketten = pakketten.filter((item) => item !== botsing);
        }
        registry.addPackage(resultaat.geladen);
        voegCssToe(resultaat.geladen);
      }

      pakketten = [...pakketten, resultaat.record];
      window.location.hash = `#/pakket/${resultaat.record.id}`;
    } catch (fout) {
      const bericht =
        fout instanceof Error ? fout.message : t("app.import.failed");
      importFout = { naam: file.name, bericht };
      mislukteFile = file;
      toonMelding(bericht);
    } finally {
      importBezig = false;
    }
  }

  function startVanTekst(tekst: string, naam: string): void {
    void importeer(
      new File([tekst], bestandsnaamVoor(naam, "tekst"), {
        type: "text/plain",
      }),
    );
  }

  function plak(event: ClipboardEvent): void {
    const doel = event.target;
    if (
      doel instanceof HTMLElement &&
      doel.closest("input, textarea, select, [contenteditable='true']")
    ) {
      return;
    }
    const bestand = event.clipboardData?.files?.[0];
    if (bestand) {
      event.preventDefault();
      void importeer(bestand);
      return;
    }
    const tekst = event.clipboardData?.getData("text/plain");
    if (tekst && tekst.trim()) {
      event.preventDefault();
      void importeer(
        new File([tekst], "geplakt.widm", { type: "text/plain" }),
      );
    }
  }

  function vindPakket(id: string): PakketRecord | undefined {
    return pakketten.find((pakket) => pakket.id === id);
  }

  function verwijderPakket(id: string): void {
    const record = vindPakket(id);
    if (!record) return;
    if (!window.confirm(t("app.delete.confirm", { naam: record.naam }))) {
      return;
    }
    if (record.geladen) registry.removePackage(record.geladen.packageId);
    verwijderCss(id);
    if (leesConcept() === record.tekst) wisConceptOpties();
    pakketten = pakketten.filter((item) => item.id !== id);
    toonMelding(t("app.delete.done", { naam: record.naam }));
    window.location.hash = "#/";
  }

  function herprobeerImport(): void {
    const bestand = mislukteFile;
    importFout = null;
    mislukteFile = null;
    if (bestand) void importeer(bestand);
  }

  function titelVoorRoute(pad: Route): string {
    if (pad.naam === "hub") return BRAND.name;
    return `${BRAND.name} · ${t(`route.${pad.naam}`)}`;
  }

  $effect(() => {
    document.title = titelVoorRoute(route);
  });
</script>

<a class="skip-link" href="#main">{t("app.skip")}</a>

<div class="app-shell">
  <header class="site-header">
    <a class="merk" href="#/" aria-label={t("app.home", { naam: BRAND.name })}>
      PQ <span>WIDM</span>
    </a>
    <nav class="site-nav" aria-label={t("app.nav.label")}>
      <a href="#/" aria-current={route.naam === "hub" ? "page" : undefined}>{t("app.nav.hub")}</a>
      <a href="#/editor" aria-current={route.naam === "editor" ? "page" : undefined}>{t("app.nav.editor")}</a>
      <a href="#/tool/timer" aria-current={route.naam === "tool" && route.id === "timer" ? "page" : undefined}>{t("app.nav.timer")}</a>
      <a href="#/help" aria-current={route.naam === "help" ? "page" : undefined}>{t("app.nav.help")}</a>
      <a href="#/instellingen" aria-current={route.naam === "instellingen" ? "page" : undefined}>{t("app.nav.settings")}</a>
    </nav>
  </header>

  <main id="main" tabindex="-1">
    {#if melding}
      <p class="melding" role="status">{melding}</p>
    {/if}

    {#if importFout}
      <section class="diagnoseblok" aria-labelledby="importfout-kop">
        <h2 id="importfout-kop">{t("app.import.errorTitle")}</h2>
        <p><strong>{importFout.naam}</strong>: {importFout.bericht}</p>
        <div class="acties">
          {#if mislukteFile}
            <button class="knop" type="button" onclick={herprobeerImport}>
              {t("app.import.retry")}
            </button>
          {/if}
          <button
            class="knop"
            type="button"
            onclick={() => {
              importFout = null;
              mislukteFile = null;
            }}
          >
            {t("app.import.close")}
          </button>
        </div>
      </section>
    {/if}

    {#if route.naam === "hub"}
      <Hub
        {pakketten}
        {builtins}
        {importBezig}
        onImport={importeer}
      />
    {:else if route.naam === "tool"}
      {#if ToolRoute}
        <ToolRoute id={route.id} {pakketten} {builtins} {registry} />
      {:else}
        <p>{laadFout || t("app.laden")}</p>
      {/if}
    {:else if route.naam === "pakket"}
      {#if !vindPakket(route.id)}
        <Placeholder
          titel={t("app.pakket.nietGevonden.titel")}
          tekst={t("app.pakket.nietGevonden.tekst")}
        />
      {:else if PakketView}
        <PakketView
          record={vindPakket(route.id)!}
          onVerwijder={verwijderPakket}
        />
      {:else}
        <p>{laadFout || t("app.laden")}</p>
      {/if}
    {:else if route.naam === "editor"}
      {#if Editor}
        {#key route.deel ?? "leeg"}
          <Editor startTekst={route.deel ? (decodeerDeel(route.deel) ?? "") : ""} />
        {/key}
      {:else}
        <p>{laadFout || t("app.laden")}</p>
      {/if}
    {:else if route.naam === "nieuw"}
      {#if Wizard}
        <Wizard onStart={startVanTekst} />
      {:else}
        <p>{laadFout || t("app.laden")}</p>
      {/if}
    {:else if route.naam === "help"}
      <Placeholder
        titel={t("app.help.titel")}
        tekst={t("app.help.tekst")}
      />
    {:else if route.naam === "instellingen"}
      <Placeholder
        titel={t("app.instellingen.titel")}
        tekst={t("app.instellingen.tekst")}
      />
    {:else if route.naam === "spelleider"}
      <Placeholder
        titel={t("app.spelleider.titel")}
        tekst={t("app.spelleider.tekst")}
      />
    {:else if route.naam === "speler"}
      <Placeholder
        titel={t("app.speler.titel")}
        tekst={t("app.speler.tekst")}
      />
    {:else if route.naam === "scherm"}
      <Placeholder
        titel={t("app.scherm.titel")}
        tekst={t("app.scherm.tekst")}
      />
    {:else if route.naam === "rol"}
      <Placeholder
        titel={t("app.rol.titel")}
        tekst={t("app.rol.tekst")}
      />
    {:else}
      <Placeholder
        titel={t("app.onbekend.titel")}
        tekst={t("app.onbekend.tekst", { pad: route.pad })}
      />
    {/if}
  </main>

  <footer class="site-footer">
    <span>{t("app.footer.version", { naam: BRAND.name })}</span>
    <span>
      <a href="#/help">{t("app.footer.help")}</a>
      ·
      <a href="https://github.com/pandaqi/pq-widm">{t("app.footer.source")}</a>
    </span>
  </footer>
</div>

{#if trustVraag}
  <TrustDialog vraag={trustVraag} onAntwoord={antwoordTrust} />
{/if}
