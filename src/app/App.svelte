<script module lang="ts">
  import { koppelTaalSignaal } from "../core/i18n";

  /**
   * De actieve taal als rune. Elk scherm dat `t()` gebruikt leest dit signaal
   * en tekent daardoor opnieuw zonder dat de app opnieuw hoeft te mounten.
   * Dat laatste zou ingevulde formulieren wissen.
   */
  const taalStand = $state({ versie: 0 });

  koppelTaalSignaal(
    () => taalStand.versie,
    () => {
      taalStand.versie += 1;
    },
  );
</script>

<script lang="ts">
  import AppRoutes from "./AppRoutes.svelte";
  import { koppelApp } from "./app-context";
  import { maakStartStaat } from "./app-state";
  import { maakAfgeleiden } from "./app-derived";
  import {
    conceptEffect,
    focusRouteEffect,
    laadRouteComponent,
    paginaMetaEffect,
    routePakketEffect,
    schermLinkEffect,
    startAppMount,
    verlatenEffect,
    wakkerEffect,
  } from "./app-lifecycle";

  let staat = $state(maakStartStaat());
  let afgeleid = $derived(maakAfgeleiden(staat));
  koppelApp(staat, () => afgeleid);

  $effect(() => laadRouteComponent());
  $effect(() => wakkerEffect());
  $effect(() => paginaMetaEffect());
  $effect(() => routePakketEffect());
  $effect(() => conceptEffect());
  $effect(() => verlatenEffect());
  $effect(() => schermLinkEffect());
  $effect(() => focusRouteEffect());

  startAppMount();
</script>

<AppRoutes />
