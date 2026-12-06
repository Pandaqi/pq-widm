<script lang="ts">
  import type { ToolMeta } from "../core/types";
  import type { ToolRegistry } from "../core/tool-registry";
  import PackageToolView from "./PackageToolView.svelte";
  import Placeholder from "./Placeholder.svelte";
  import TimerView from "./TimerView.svelte";
  import type { PakketRecord } from "./types";

  interface Props {
    id: string;
    pakketten: PakketRecord[];
    builtins: ToolMeta[];
    registry: ToolRegistry;
  }

  let { id, pakketten, builtins, registry }: Props = $props();

  let builtin = $derived(builtins.find((tool) => tool.id === id));
  let eigenaar = $derived(
    pakketten.find((pakket) => pakket.geladen?.heeftTool(id)),
  );
</script>

{#if builtin?.id === "timer"}
  <TimerView />
{:else if builtin}
  <Placeholder
    titel="Weergave volgt"
    tekst={`${builtin.naam} is geregistreerd, maar heeft in deze shell nog geen eigen view.`}
  />
{:else if eigenaar?.geladen}
  <PackageToolView
    pakket={eigenaar.geladen}
    tool={eigenaar.geladen.metaFor(id)}
    waarden={eigenaar.mini.tools[id] ?? {}}
    {registry}
  />
{:else}
  <Placeholder
    titel="Tool niet gevonden"
    tekst="Deze tool hoort niet bij een geladen pakket. Importeer het pakket opnieuw via de hub."
  />
{/if}
