<script lang="ts">
  import { toolIcoon } from "./tool-iconen";

  let { id, maat = 20 }: { id: string; maat?: number } = $props();

  const vormen = $derived(toolIcoon(id));
</script>

<svg
  width={maat}
  height={maat}
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
  focusable="false"
>
  {#each vormen as vorm}
    {#if vorm.soort === "pad"}
      <path d={vorm.d} />
    {:else if vorm.soort === "cirkel"}
      <circle cx={vorm.cx} cy={vorm.cy} r={vorm.r} />
    {:else}
      <rect
        x={vorm.x}
        y={vorm.y}
        width={vorm.breedte}
        height={vorm.hoogte}
        rx={vorm.rx}
      />
    {/if}
  {/each}
</svg>
