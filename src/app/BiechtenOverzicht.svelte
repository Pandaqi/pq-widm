<script lang="ts">
  import { onMount } from "svelte";
  import { t } from "../core/i18n";
  import type { WidmSessieBestand } from "../core/formaten/sessie";
  import {
    biechtenVanSessie,
    leesBiechtBytes,
    type BiechtOpname,
  } from "./biecht-sessie";
  import "./teksten/herinneringen";
  import "./teksten/herinneringen-en-lader";

  interface Props {
    sessie: WidmSessieBestand | null;
  }

  let { sessie }: Props = $props();

  let items = $state<BiechtOpname[]>([]);
  let urls = $state<Record<string, string>>({});
  let bezig = $state(true);
  let onthuld = $state(false);

  // Nooit blijft altijd verborgen. Handmatig wacht op de spelleider.
  const zichtbaar = $derived(
    items.filter(
      (item) =>
        item.onthul !== "Nooit" &&
        (onthuld || item.onthul !== "Handmatig"),
    ),
  );
  const verborgen = $derived(
    items.filter((item) => item.onthul === "Handmatig").length,
  );
  const gemaakteUrls = new Set<string>();

  onMount(() => {
    let levend = true;
    async function laad(): Promise<void> {
      if (!sessie) {
        bezig = false;
        return;
      }
      items = biechtenVanSessie(sessie.id);
      for (const item of items) {
        if (item.soort === "tekst") continue;
        try {
          const blob = await leesBiechtBytes(item.id);
          if (!blob || !levend) continue;
          const url = URL.createObjectURL(blob);
          gemaakteUrls.add(url);
          urls = { ...urls, [item.id]: url };
        } catch {
          // Een ontbrekend bestand laat de regel zonder speler staan.
        }
      }
      bezig = false;
    }
    void laad();
    return () => {
      levend = false;
      for (const url of gemaakteUrls) URL.revokeObjectURL(url);
      gemaakteUrls.clear();
    };
  });

  function tijd(waarde: number): string {
    return new Intl.DateTimeFormat("nl-NL", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(waarde));
  }

  function naam(item: BiechtOpname): string {
    const nogVerborgen =
      item.anoniem && item.onthul === "Handmatig" && !onthuld;
    return nogVerborgen ? t("afterparty.biechten.anoniem") : item.speler;
  }
</script>

<section class="biechten" aria-label={t("afterparty.biechten.titel")}>
  {#if bezig}
    <p class="meta">{t("app.laden")}</p>
  {:else if items.length === 0}
    <p class="meta">{t("afterparty.biechten.leeg")}</p>
  {:else}
    {#if verborgen > 0}
      <div class="onthul">
        <p class="meta">
          {t("afterparty.biechten.verborgen", { aantal: verborgen })}
        </p>
        <button
          class="knop"
          type="button"
          onclick={() => (onthuld = !onthuld)}
        >
          {onthuld
            ? t("afterparty.biechten.verberg")
            : t("afterparty.biechten.toon")}
        </button>
      </div>
    {/if}
    {#if zichtbaar.length === 0}
      <p class="meta">{t("afterparty.biechten.wacht")}</p>
    {:else}
      <ul class="lijst">
        {#each zichtbaar as item (item.id)}
        <li>
          <div class="kop">
            <strong>{naam(item)}</strong>
            <span class="meta">
              {item.soort === "video"
                ? t("afterparty.biechten.soort.video")
                : item.soort === "audio"
                  ? t("afterparty.biechten.soort.audio")
                  : t("afterparty.biechten.soort.tekst")}
              · {tijd(item.tijd)}
            </span>
          </div>
          {#if item.vraag}<p class="vraag">{item.vraag}</p>{/if}
          {#if item.soort === "tekst"}
            <p class="tekst">{item.tekst}</p>
          {:else if urls[item.id]}
            {#if item.soort === "video"}
              <!-- svelte-ignore a11y_media_has_caption -->
              <video src={urls[item.id]} controls preload="metadata"></video>
            {:else}
              <!-- svelte-ignore a11y_media_has_caption -->
              <audio src={urls[item.id]} controls></audio>
            {/if}
          {:else}
            <p class="meta">{t("afterparty.biechten.geenBestand")}</p>
          {/if}
          </li>
        {/each}
      </ul>
    {/if}
  {/if}
</section>

<style>
  .biechten {
    display: grid;
    gap: 1rem;
    min-inline-size: 0;
  }

  .onthul {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
  }

  .onthul .meta {
    margin: 0;
  }

  .lijst {
    display: grid;
    gap: 1rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .lijst li {
    display: grid;
    gap: 0.6rem;
    min-inline-size: 0;
    padding: 1rem 1.15rem;
    border-inline-start: 3px solid var(--thema-accent);
    border-radius: 0 0.6rem 0.6rem 0;
    background: var(--thema-paneel-2);
  }

  .kop {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .vraag {
    margin: 0;
    font-weight: 600;
  }

  .tekst {
    margin: 0;
    line-height: 1.6;
    overflow-wrap: anywhere;
  }

  .meta {
    color: var(--thema-tekst-zwak);
    font-size: 0.88rem;
  }

  video,
  audio {
    inline-size: 100%;
    max-block-size: 22rem;
    border-radius: 0.5rem;
    background: var(--thema-achtergrond);
  }
</style>
