<script lang="ts">
  import { onMount } from "svelte";
  import { t } from "../core/i18n";
  import type { GeladenPakket } from "../core/package-runtime";
  import type { ToolMeta } from "../core/types";
  import type { ToolRegistry } from "../core/tool-registry";
  import type { WidmRecord } from "../core/widm";
  import { maakCode } from "../tools/code";
  import "../tools/code/teksten";

  interface Props {
    pakket: GeladenPakket;
    tool: ToolMeta;
    waarden: Record<string, unknown>;
    records: readonly WidmRecord[];
    registry: ToolRegistry;
  }

  let { pakket, tool, waarden, records, registry }: Props = $props();

  let root: HTMLElement;
  let fout = $state("");
  let gestart = false;

  onMount(() => {
    const code = maakCode(waarden, records);
    try {
      registry.startPackageOverride(
        pakket.packageId,
        tool.id,
        registry.maakBridge(code),
        null,
        { ...waarden, records },
        root,
      );
      gestart = true;
    } catch (error) {
      fout = error instanceof Error ? error.message : String(error);
    }

    return () => {
      if (gestart) pakket.stopOverride(tool.id);
      gestart = false;
    };
  });
</script>

<section class="tool-pane" aria-labelledby="code-override-kop">
  <span class="meta">
    {t("code.eigenWeergave", { pakket: pakket.packageName })}
  </span>
  <h1 id="code-override-kop">{tool.naam}</h1>
  {#if fout}
    <p class="fout" role="alert">{fout}</p>
  {/if}
  <div class="pakket-tool-root" bind:this={root}></div>
</section>

<style>
  .tool-pane {
    display: grid;
    gap: 1.5rem;
    min-inline-size: 0;
  }

  .meta {
    color: var(--thema-accent);
    font-family: var(--thema-font-cijfers);
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  h1 {
    margin: 0;
    font-size: clamp(2rem, 6vw, 2.8rem);
  }

  .fout {
    padding: 0.8rem 1rem;
    border-left: 3px solid var(--thema-gevaar);
    background: color-mix(in srgb, var(--thema-gevaar) 20%, var(--thema-paneel));
    color: var(--thema-tekst);
  }

  .pakket-tool-root {
    min-inline-size: 0;
  }
</style>
