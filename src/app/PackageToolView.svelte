<script lang="ts">
  import { onMount } from "svelte";
  import { t } from "../core/i18n";
  import type {
    GeladenPakket,
    GestartePakketTool,
  } from "../core/package-runtime";
  import type { ToolRegistry } from "../core/tool-registry";
  import type { ToolMeta } from "../core/types";

  interface Props {
    pakket: GeladenPakket;
    tool: ToolMeta;
    waarden: Record<string, unknown>;
    registry: ToolRegistry;
  }

  let {
    pakket,
    tool,
    waarden = {},
    registry,
  }: Props = $props();

  let root: HTMLElement;
  let fout = $state("");
  let gestart: GestartePakketTool | null = null;

  onMount(() => {
    try {
      gestart = registry.startPackageTool(
        pakket.packageId,
        tool.id,
        null,
        waarden,
        root,
      );
    } catch (error) {
      fout = error instanceof Error ? error.message : String(error);
    }

    return () => {
      gestart?.stop();
      gestart = null;
    };
  });
</script>

<section class="tool-pane" aria-labelledby="pakket-tool-kop">
  <span class="meta">{t("packageTool.meta", { familie: tool.familie })}</span>
  <h1 id="pakket-tool-kop">{tool.naam}</h1>
  {#if fout}
    <p class="fout" role="alert">{fout}</p>
  {/if}
  <div class="pakket-tool-root" bind:this={root}></div>
</section>

<style>
  .meta {
    color: var(--thema-accent);
    font-family: var(--thema-font-cijfers);
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .fout {
    padding: 0.8rem 1rem;
    border-left: 3px solid var(--thema-gevaar);
    background: color-mix(in srgb, var(--thema-gevaar) 20%, var(--thema-paneel));
    color: var(--thema-tekst);
  }

  .pakket-tool-root {
    margin-top: 1.5rem;
  }
</style>
