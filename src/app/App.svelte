<script lang="ts">
  import { onMount } from "svelte";
  import { BRAND } from "../brand";
  import {
    laadPakketMetVraag,
    PakketTrustError,
  } from "../core/package-runtime";
  import { ToolRegistry } from "../core/tool-registry";
  import { leesWidmpakket } from "../core/widmpakket";
  import { timerModule } from "../tools/timer";
  import Hub from "./Hub.svelte";
  import PakketView from "./PakketView.svelte";
  import PackageToolView from "./PackageToolView.svelte";
  import Placeholder from "./Placeholder.svelte";
  import TimerView from "./TimerView.svelte";
  import ToolRoute from "./ToolRoute.svelte";
  import TrustDialog from "./TrustDialog.svelte";
  import { maakBrowserOpslag } from "./opslag";
  import {
    leesMiniPakket,
    maakInstallatieId,
  } from "./pakket-import";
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
  let trustVraag = $state<string | null>(null);
  let trustResolver: ((antwoord: boolean) => void) | null = null;
  let meldingTimer: ReturnType<typeof setTimeout> | undefined;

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
    return () => window.removeEventListener("hashchange", sync);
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

  async function importeer(file: File): Promise<void> {
    importBezig = true;
    try {
      const inhoud = leesWidmpakket(new Uint8Array(await file.arrayBuffer()));
      const mini = leesMiniPakket(inhoud.tekst);

      if (!inhoud.code) {
        const record: PakketRecord = {
          id: maakInstallatieId(),
          naam: mini.naam,
          bestand: file.name,
          mini,
        };
        pakketten = [...pakketten, record];
        toonMelding(
          `Datapakket "${mini.naam}" is geladen. Er is geen code uitgevoerd.`,
        );
        window.location.hash = `#/pakket/${record.id}`;
        return;
      }

      const pakket = await laadPakketMetVraag({
        packageId: maakInstallatieId(),
        packageName: mini.naam,
        bestand: file.name,
        code: inhoud.code,
        root: document.createElement("div"),
        opslag: maakBrowserOpslag(),
        ui: {
          melding: toonMelding,
          bevestig,
        },
        log: (tekst) => {
          if (import.meta.env.DEV) console.info("[pakket]", tekst);
        },
      });

      registry.addPackage(pakket);
      for (const css of pakket.css) {
        const bestaatAl = document.querySelector(
          `style[data-pakket-hash="${pakket.codeHash}"]`,
        );
        if (!bestaatAl) {
          const stijl = document.createElement("style");
          stijl.dataset.pakketHash = pakket.codeHash;
          stijl.textContent = css;
          document.head.append(stijl);
        }
      }
      const record: PakketRecord = {
        id: pakket.packageId,
        naam: mini.naam,
        bestand: file.name,
        mini,
        geladen: pakket,
      };
      pakketten = [...pakketten, record];
      toonMelding(`Pakket "${mini.naam}" is geladen.`);
      window.location.hash = `#/pakket/${pakket.packageId}`;
    } catch (fout) {
      if (fout instanceof PakketTrustError) {
        toonMelding("Import geannuleerd. Er is geen code uitgevoerd.");
      } else {
        toonMelding(
          fout instanceof Error ? fout.message : "Het pakket kon niet worden geladen.",
        );
      }
    } finally {
      importBezig = false;
    }
  }

  function vindPakket(id: string): PakketRecord | undefined {
    return pakketten.find((pakket) => pakket.id === id);
  }
</script>

<svelte:head>
  <title>{route.naam === "hub" ? BRAND.name : `${BRAND.name} · ${route.naam}`}</title>
</svelte:head>

<a class="skip-link" href="#main">Naar de inhoud</a>

<div class="app-shell">
  <header class="site-header">
    <a class="merk" href="#/" aria-label="{BRAND.name} home">
      PQ <span>WIDM</span>
    </a>
    <nav class="site-nav" aria-label="Hoofdnavigatie">
      <a href="#/" aria-current={route.naam === "hub" ? "page" : undefined}>Hub</a>
      <a href="#/tool/timer" aria-current={route.naam === "tool" && route.id === "timer" ? "page" : undefined}>Timer</a>
      <a href="#/help" aria-current={route.naam === "help" ? "page" : undefined}>Hulp</a>
      <a href="#/instellingen" aria-current={route.naam === "instellingen" ? "page" : undefined}>Instellingen</a>
    </nav>
  </header>

  <main id="main" tabindex="-1">
    {#if melding}
      <p class="melding" role="status">{melding}</p>
    {/if}

    {#if route.naam === "hub"}
      <Hub
        {pakketten}
        {builtins}
        {importBezig}
        onImport={importeer}
        onGa={(pad: string) => (window.location.hash = `#${pad}`)}
      />
    {:else if route.naam === "tool"}
      <ToolRoute id={route.id} {pakketten} {builtins} {registry} />
    {:else if route.naam === "pakket"}
      {#if vindPakket(route.id)}
        <PakketView record={vindPakket(route.id)!} />
      {:else}
        <Placeholder
          titel="Pakket niet gevonden"
          tekst="Dit pakket is niet in deze sessie geladen. Importeer de .widmpakket opnieuw via de hub."
        />
      {/if}
    {:else if route.naam === "help"}
      <Placeholder
        titel="Hulp"
        tekst="De hub opent de timer en geladen pakketten. Importeer een .widmpakket via de hub; bij code volgt eerst de vertrouwensvraag. De volledige handleiding komt in M16."
      />
    {:else if route.naam === "instellingen"}
      <Placeholder
        titel="Instellingen"
        tekst="Thema, geluid en opslag krijgen hun eigen pagina in M03/M04. Deze M01-shell bewaart alleen de actieve pakketten in dit tabblad."
      />
    {:else if route.naam === "spelleider"}
      <Placeholder
        titel="Spelleider"
        tekst="Het draaiboek en de bediening volgen in M14. De timer is nu los te openen via de hub."
      />
    {:else if route.naam === "speler"}
      <Placeholder
        titel="Speler"
        tekst="Joinen en spelerstools volgen in M04/M05. Deze versie heeft nog geen lobby."
      />
    {:else if route.naam === "scherm"}
      <Placeholder
        titel="Scherm"
        tekst="De projectieweergave volgt in M07. De timer is al zichtbaar op /tool/timer."
      />
    {:else if route.naam === "rol"}
      <Placeholder
        titel="Rolcheck"
        tekst="De privérolcheck volgt in M13. Er is nog geen rol of mol in deze demo."
      />
    {:else}
      <Placeholder
        titel="Onbekende route"
        tekst={`${route.pad} bestaat nog niet. Ga terug naar de hub om de timer of een geïmporteerd pakket te openen.`}
      />
    {/if}
  </main>

  <footer class="site-footer">
    <span>{BRAND.name} · v0.1 · offline-first</span>
    <span>
      <a href="#/help">Hulp</a>
      ·
      <a href="https://github.com/pandaqi/pq-widm">Bron</a>
    </span>
  </footer>
</div>

{#if trustVraag}
  <TrustDialog vraag={trustVraag} onAntwoord={antwoordTrust} />
{/if}
