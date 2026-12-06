<script lang="ts">
  import type { ToolMeta } from "../core/types";
  import type { PakketRecord } from "./types";

  interface Props {
    pakketten: PakketRecord[];
    builtins: ToolMeta[];
    importBezig: boolean;
    onImport: (file: File) => void;
    onGa: (pad: string) => void;
  }

  let {
    pakketten = [],
    builtins = [],
    importBezig = false,
    onImport,
    onGa,
  }: Props = $props();

  function aantalTools(pakket: PakketRecord): number {
    return pakket.geladen?.toolIds.length ?? 0;
  }

  let bestandInvoer: HTMLInputElement;

  function kiesBestand(event: Event): void {
    const invoer = event.currentTarget as HTMLInputElement;
    const bestand = invoer.files?.[0];
    if (bestand) onImport(bestand);
    invoer.value = "";
  }
</script>

<section class="hero">
  <h1>Een avond.<br />Eén mol.</h1>
  <p>
    PQ WIDM is een gratis, offline hulp voor een Wie is de Mol?-achtige avond.
    Geen account, geen server, geen tracking. Kies een tool of laad een pakket
    van iemand die je vertrouwt.
  </p>
</section>

<section aria-labelledby="start-kop">
  <div class="sectie-kop">
    <h2 id="start-kop">Begin hier</h2>
    <p>De timer werkt direct, zonder sessie.</p>
  </div>
  <div class="kaarten">
    {#each builtins as tool (tool.id)}
      <article class="kaart">
        <span class="meta">Ingebouwd · {tool.familie}</span>
        <h3>{tool.naam}</h3>
        <p>{tool.blurb}</p>
        <div class="acties">
          <a class="knop knop--primair" href={`#/tool/${tool.id}`}>Open {tool.naam.toLowerCase()}</a>
        </div>
      </article>
    {/each}

    <article class="kaart">
      <span class="meta">Lokaal · zip</span>
      <h3>Pakket importeren</h3>
      <p>
        Open een <code>.widmpakket</code> met een eigen tool. Bevat het code,
        dan vraagt de app eerst of je de maker vertrouwt.
      </p>
      <div class="acties">
        <button
          class="knop"
          type="button"
          disabled={importBezig}
          onclick={() => bestandInvoer?.click()}
        >
          {importBezig ? "Bezig…" : "Kies pakket"}
        </button>
        <input
          bind:this={bestandInvoer}
          class="bestand-invoer"
          type="file"
          accept=".widmpakket,.zip,application/zip"
          tabindex="-1"
          aria-hidden="true"
          onchange={kiesBestand}
        />
      </div>
    </article>

    <article class="kaart">
      <span class="meta">Volgende milestone</span>
      <h3>Een avond opbouwen</h3>
      <p>
        Spelers, mol, opdrachten en het draaiboek komen in M04/M14. Deze shell
        laat al zien hoe een tool en een codepakket samenwerken.
      </p>
      <div class="acties">
        <button class="knop" type="button" onclick={() => onGa("/help")}>
          Hoe werkt het?
        </button>
      </div>
    </article>
  </div>
</section>

<section aria-labelledby="pakketten-kop">
  <div class="sectie-kop">
    <h2 id="pakketten-kop">Geladen pakketten</h2>
    <p>{pakketten.length === 0 ? "Nog niets geïmporteerd." : `${pakketten.length} lokaal`}</p>
  </div>

  {#if pakketten.length === 0}
    <div class="importblok">
      <p>
        Nog geen pakket. Gebruik <code>pakketten/demo/demo.widmpakket</code>
        uit de repository om de end-to-endflow te proberen.
      </p>
      <button class="knop" type="button" onclick={() => bestandInvoer?.click()}>
        Importeer .widmpakket
      </button>
    </div>
  {:else}
    <div class="kaarten">
      {#each pakketten as pakket (pakket.id)}
        <article class="kaart">
          {#if pakket.geladen}
            <span class="meta">Code geladen · {pakket.geladen.codeHash}</span>
          {:else}
            <span class="meta">Datapakket · geen code</span>
          {/if}
          <h3>{pakket.naam}</h3>
          <p>
            {pakket.geladen
              ? `${aantalTools(pakket)} eigen tool(s) geregistreerd.`
              : "Alleen metadata en waarden; er is geen code uitgevoerd."}
          </p>
          <div class="acties">
            <a class="knop" href={`#/pakket/${pakket.id}`}>Bekijk pakket</a>
          </div>
        </article>
      {/each}
    </div>
  {/if}
</section>
