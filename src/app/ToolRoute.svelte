<script lang="ts">
  import type { Component } from "svelte";
  import { t } from "../core/i18n";
  import type { ToolMeta } from "../core/types";
  import type { ToolRegistry } from "../core/tool-registry";
  import { vindToolWaarden } from "./pakket-import";
  import PackageToolView from "./PackageToolView.svelte";
  import Placeholder from "./Placeholder.svelte";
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
  let timerWaarden = $derived(
    id === "timer"
      ? (pakketten
          .map((pakket) => vindToolWaarden(pakket, "timer"))
          .find((waarden) => Object.keys(waarden).length > 0) ?? {})
      : {},
  );

  // De timerweergave hoort bij de timer-tool. Staat die uit, dan wordt dit
  // bestand nooit geladen en blijven zijn code en teksten uit de bundel.
  let TimerView = $state<Component<{ waarden: Record<string, unknown> }> | null>(
    null,
  );
  $effect(() => {
    if (__PQ_TIMER__ && builtin?.id === "timer" && !TimerView) {
      void import("./TimerView.svelte").then((module) => {
        TimerView = module.default;
      });
    }
  });
</script>

{#if __PQ_TIMER__ && builtin?.id === "timer"}
  {#if TimerView}
    <TimerView waarden={timerWaarden} />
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
