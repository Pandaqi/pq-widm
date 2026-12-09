<script lang="ts">
  import { onMount, untrack } from "svelte";
  import {
    fotomuurItems,
    isExterneMedia,
    leesVtt,
    mediaSamenvatting,
    tickMedia,
    type MediaProjectie,
  } from "../core/media";
  import { pakketMediaAdressen } from "./pakket-assets";
  import MediaStage from "./MediaStage.svelte";

  interface Props {
    projectie: MediaProjectie;
    /** De id van hetzelfde pakket op dit apparaat. */
    installatieId?: string;
    /** Bestanden die dit scherm over de kamer heeft ontvangen. */
    bestanden?: Record<string, string>;
  }

  let { projectie, installatieId, bestanden = {} }: Props = $props();

  let stand = $state(untrack(() => projectie.stand));
  let videoEl = $state<HTMLVideoElement | null>(null);
  let adressen = $state<Record<string, string>>({});
  let vttTekst = $state("");

  const paden = $derived.by(() => {
    const uit = new Set<string>();
    const definitie = projectie.definitie;
    for (const pad of [
      definitie.leader,
      definitie.muziek,
      definitie.geluid,
      definitie.ondertitels,
    ]) {
      if (pad) uit.add(pad);
    }
    for (const moment of definitie.momenten) {
      if (moment.beeld) uit.add(moment.beeld);
      if (moment.video) uit.add(moment.video);
    }
    return [...uit];
  });

  const vtt = $derived(vttTekst ? leesVtt(vttTekst) : { cues: [], fouten: [] });
  const fotomuur = $derived(
    projectie.fotomuur ?? fotomuurItems([], Object.keys(adressen)),
  );
  const ondertitelUrl = $derived(
    projectie.definitie.ondertitels
      ? (bestanden[`pakket:${projectie.definitie.ondertitels}`] ??
        adressen[projectie.definitie.ondertitels])
      : undefined,
  );

  function mediaUrl(pad: string): string | undefined {
    if (!pad) return undefined;
    if (isExterneMedia(pad)) return pad;
    return bestanden[`pakket:${pad}`] ?? adressen[pad];
  }

  function fotomuurUrl(item: { id: string; bron: string }): string | undefined {
    if (item.bron === "inzending") {
      return bestanden[`inzending:${item.id}`];
    }
    return bestanden[`pakket:${item.bron}`] ?? adressen[item.bron];
  }
  const samenvatting = $derived(
    mediaSamenvatting(stand, projectie.definitie, vtt.cues),
  );

  let laatsteProjectieRevisie = untrack(() => projectie.stand.revisie);

  $effect(() => {
    if (projectie.stand.revisie === laatsteProjectieRevisie) return;
    laatsteProjectieRevisie = projectie.stand.revisie;
    stand = projectie.stand;
  });

  $effect(() => {
    const id = installatieId ?? projectie.installatieId;
    const padenNu = paden;
    if (!id) {
      adressen = {};
      return;
    }
    let actief = true;
    void (async () => {
      const nieuw = await pakketMediaAdressen(id, padenNu);
      if (!actief) return;
      adressen = nieuw;
    })();
    return () => {
      actief = false;
    };
  });

  $effect(() => {
    const url = ondertitelUrl;
    if (!url) return;
    let actief = true;
    void fetch(url)
      .then((antwoord) => antwoord.text())
      .then((tekst) => {
        if (actief) vttTekst = tekst;
      })
      .catch(() => undefined);
    return () => {
      actief = false;
    };
  });

  $effect(() => {
    const video = videoEl;
    if (!video) return;
    if (stand.bezig && !stand.gepauzeerd) {
      const doel = stand.tijd / 1000;
      if (Math.abs(video.currentTime - doel) > 1.2) {
        video.currentTime = Math.max(0, doel);
      }
      void video.play().catch(() => {});
    } else if (!video.paused) {
      video.pause();
    }
  });

  onMount(() => {
    const timer = window.setInterval(() => {
      const volgende = tickMedia(stand, projectie.definitie, Date.now());
      if (volgende !== stand) stand = volgende;
    }, 250);
    return () => clearInterval(timer);
  });
</script>

<div class="media-scherm">
  <MediaStage
    definitie={projectie.definitie}
    {stand}
    {samenvatting}
    bind:videoEl
    {fotomuur}
    fotomuurTotaal={projectie.fotomuurTotaal ?? 0}
    bedienbaar={false}
    gedempt
    url={mediaUrl}
    fotomuurUrl={fotomuurUrl}
    onOpen={() => {}}
  />
</div>

<style>
  .media-scherm {
    position: absolute;
    inset: 0;
  }

  .media-scherm :global(.stage) {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    min-height: 0;
    max-height: none;
    aspect-ratio: auto;
    border: 0;
    border-radius: 0;
  }
</style>
