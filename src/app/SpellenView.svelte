<script lang="ts">
  import type { WidmRecord } from "../core/widm";
  import SpellenDeel from "./SpellenDeel.svelte";

  interface Props {
    waarden?: Record<string, unknown>;
    records?: readonly WidmRecord[];
    /** Welk los onderdeel deze pagina toont. `spellen` toont alles. */
    deel?: string;
  }

  let { waarden = {}, records = [], deel = "spellen" }: Props = $props();

  // Elk onderdeel is een eigen scherm met eigen invoer. Een nieuwe sleutel
  // zorgt dat de stand, de invoervelden en de gekozen tab opnieuw beginnen.
  const sleutel = $derived(
    `${deel}|${JSON.stringify(waarden)}|${records.length}`,
  );
</script>

{#key sleutel}
  <SpellenDeel {waarden} {records} {deel} />
{/key}
