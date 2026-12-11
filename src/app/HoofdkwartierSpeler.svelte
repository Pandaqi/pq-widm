<script lang="ts">
  import { onMount } from "svelte";
  import { t } from "../core/i18n";
  import { normaliseer } from "../core/widm/normaliseer";
  import type { Kamer } from "../core/verbinding";
  import {
    hoofdkwartierContext,
    type HoofdkwartierContext,
    type HoofdkwartierKanaalProjectie,
    type HoofdkwartierProjectie,
  } from "../core/hoofdkwartier";
  import HoofdkwartierBeeld from "./HoofdkwartierBeeld.svelte";
  import HoofdkwartierSpelerKamer from "./HoofdkwartierSpelerKamer.svelte";
  import "./styles/hoofdkwartier-speler.css";
  import { afzenderNaam } from "./afzender";
  import "../tools/hoofdkwartier/teksten";

  interface Props {
    projecties: HoofdkwartierProjectie[];
    kamer: Kamer | null;
    naam: string;
    apparaatId: string;
    hostPeer: string;
  }

  let { projecties, kamer, naam, apparaatId, hostPeer }: Props = $props();

  interface EigenStream {
    stream: MediaStream;
    bron: "camera" | "scherm";
    kanaalId: string;
  }

  let eigen = $state<Record<string, EigenStream>>({});
  let gekozen = $state<Record<string, string>>({});
  let laatsteToewijzing = $state<Record<string, string>>({});
  let chatInvoer = $state<Record<string, string>>({});
  let melding = $state<Record<string, string>>({});
  let bezig = $state<Record<string, boolean>>({});
  let vorigeHostPeer = "";
  let hartslag: ReturnType<typeof setInterval> | null = null;

  const eigenNaam = $derived(naam || t("hoofdkwartier.speler.anoniem"));

  $effect(() => {
    for (const p of projecties) {
      const toegewezen = p.jij?.kanaalId;
      if (toegewezen && laatsteToewijzing[p.id] !== toegewezen) {
        laatsteToewijzing = { ...laatsteToewijzing, [p.id]: toegewezen };
        gekozen = { ...gekozen, [p.id]: toegewezen };
      }
    }
  });

  $effect(() => {
    const levend = new Set(projecties.map((p) => p.id));
    for (const toolId of Object.keys(eigen)) {
      if (!levend.has(toolId)) stopEigen(toolId, false);
    }
  });

  $effect(() => {
    // Na een herlaad van de host is er een nieuwe peer. Stuur het beeld opnieuw.
    if (!hostPeer || hostPeer === vorigeHostPeer) return;
    vorigeHostPeer = hostPeer;
    const media = kamer?.media();
    if (!media) return;
    for (const [toolId, item] of Object.entries(eigen)) {
      void media.voegStreamToe(item.stream, {
        target: hostPeer,
        metadata: {
          toolId,
          kanaalId: item.kanaalId,
          apparaatId,
          naam: eigenNaam,
          bron: item.bron,
        },
      });
    }
  });

  function context(): HoofdkwartierContext {
    if (typeof window === "undefined" || typeof navigator === "undefined") {
      return "geenMedia";
    }
    return hoofdkwartierContext({
      protocol: window.location.protocol,
      hostname: window.location.hostname,
      heeftMediaDevices: Boolean(navigator.mediaDevices),
    });
  }

  function stuurDoel(): { target: string | null } {
    return { target: hostPeer || null };
  }

  function afmetingen(p: HoofdkwartierProjectie): {
    breedte: number;
    hoogte: number;
  } {
    switch (p.kwaliteit) {
      case "360p":
        return { breedte: 640, hoogte: 360 };
      case "720p":
        return { breedte: 1280, hoogte: 720 };
      case "1080p":
        return { breedte: 1920, hoogte: 1080 };
      case "eigen":
        return { breedte: p.breedte || 640, hoogte: p.hoogte || 480 };
      default:
        return { breedte: 854, hoogte: 480 };
    }
  }

  function magKanaal(p: HoofdkwartierProjectie, kanaal: HoofdkwartierKanaalProjectie): boolean {
    if (kanaal.spelers.length === 0) return true;
    return kanaal.spelers.some(
      (speler) => normaliseer(speler) === normaliseer(eigenNaam),
    );
  }

  function bruikbaar(p: HoofdkwartierProjectie): HoofdkwartierKanaalProjectie[] {
    return p.kanalen.filter((kanaal) => magKanaal(p, kanaal));
  }

  function kanaalVoor(
    p: HoofdkwartierProjectie,
  ): HoofdkwartierKanaalProjectie | undefined {
    const lijst = bruikbaar(p);
    const gekozenId = gekozen[p.id] ?? p.jij?.kanaalId ?? "";
    const expliciet = lijst.find((kanaal) => kanaal.id === gekozenId);
    if (expliciet) return expliciet;
    if (!p.zelfkiezen && !p.jij) {
      // De spelleider wijst een plek toe via de spelerslijst van een kanaal.
      const toegewezen = lijst.find((kanaal) => kanaal.spelers.length > 0);
      if (toegewezen) return toegewezen;
    }
    return lijst.find((kanaal) => kanaal.camera) ?? lijst[0];
  }

  function meld(p: HoofdkwartierProjectie, tekst: string): void {
    melding = { ...melding, [p.id]: tekst };
    setTimeout(() => {
      if (melding[p.id] === tekst) {
        melding = { ...melding, [p.id]: "" };
      }
    }, 4000);
  }

  function stuurIntent(data: Record<string, unknown>): void {
    kamer?.stuur("intentie", data);
  }

  function stuurHartslag(): void {
    for (const id of Object.keys(eigen)) {
      stuurIntent({
        actie: "hoofdkwartier:hartslag",
        toolId: id,
        apparaatId,
      });
    }
  }

  function stopEigen(toolId: string, meldWeg = true): void {
    const huidig = eigen[toolId];
    if (huidig) {
      for (const track of huidig.stream.getTracks()) {
        track.stop();
      }
      kamer?.media()?.verwijderStream(huidig.stream, stuurDoel());
    }
    if (huidig) {
      const rest = { ...eigen };
      delete rest[toolId];
      eigen = rest;
    }
    if (meldWeg) {
      stuurIntent({
        actie: "hoofdkwartier:weg",
        toolId,
        apparaatId,
      });
    }
  }

  async function startCamera(p: HoofdkwartierProjectie): Promise<void> {
    const kanaal = kanaalVoor(p);
    if (!kanaal || !kanaal.camera) return;
    if (!p.video) {
      meld(p, t("hoofdkwartier.speler.geenMedia"));
      return;
    }
    const media = kamer?.media();
    if (!media || context() !== "ok") {
      meld(
        p,
        t(
          context() === "geenMedia"
            ? "hoofdkwartier.speler.geenMedia"
            : "hoofdkwartier.speler.geenBeveiligdeContext",
        ),
      );
      return;
    }
    if (typeof navigator === "undefined" || !navigator.mediaDevices) {
      meld(p, t("hoofdkwartier.speler.geenMedia"));
      return;
    }
    bezig = { ...bezig, [p.id]: true };
    stopEigen(p.id);
    const { breedte, hoogte } = afmetingen(p);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: breedte },
          height: { ideal: hoogte },
          frameRate: { ideal: p.fps || 15 },
        },
        audio: p.audio && kanaal.audio,
      });
      eigen = { ...eigen, [p.id]: { stream, bron: "camera", kanaalId: kanaal.id } };
      gekozen = { ...gekozen, [p.id]: kanaal.id };
      stuurIntent({
        actie: "hoofdkwartier:apparaat",
        toolId: p.id,
        kanaalId: kanaal.id,
        apparaatId,
        bron: "camera",
        video: true,
        audio: p.audio && kanaal.audio,
      });
      for (const track of stream.getVideoTracks()) {
        track.addEventListener("ended", () => stopEigen(p.id));
      }
      await media.voegStreamToe(stream, {
        ...stuurDoel(),
        metadata: {
          toolId: p.id,
          kanaalId: kanaal.id,
          apparaatId,
          naam: eigenNaam,
          bron: "camera",
        },
      });
      stuurHartslag();
    } catch {
      meld(p, t("hoofdkwartier.speler.geweigerd"));
    } finally {
      bezig = { ...bezig, [p.id]: false };
    }
  }

  async function startScherm(p: HoofdkwartierProjectie): Promise<void> {
    const kanaal = kanaalVoor(p);
    if (!kanaal || (kanaal.bron !== "scherm" && kanaal.bron !== "beide")) {
      return;
    }
    const media = kamer?.media();
    if (!media || context() !== "ok") {
      meld(
        p,
        t(
          context() === "geenMedia"
            ? "hoofdkwartier.speler.geenMedia"
            : "hoofdkwartier.speler.geenBeveiligdeContext",
        ),
      );
      return;
    }
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getDisplayMedia) {
      meld(p, t("hoofdkwartier.speler.geenMedia"));
      return;
    }
    bezig = { ...bezig, [p.id]: true };
    stopEigen(p.id);
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: p.audio && kanaal.audio,
      });
      eigen = { ...eigen, [p.id]: { stream, bron: "scherm", kanaalId: kanaal.id } };
      gekozen = { ...gekozen, [p.id]: kanaal.id };
      stuurIntent({
        actie: "hoofdkwartier:apparaat",
        toolId: p.id,
        kanaalId: kanaal.id,
        apparaatId,
        bron: "scherm",
        video: true,
        audio: p.audio && kanaal.audio,
      });
      for (const track of stream.getVideoTracks()) {
        track.addEventListener("ended", () => stopEigen(p.id));
      }
      await media.voegStreamToe(stream, {
        ...stuurDoel(),
        metadata: {
          toolId: p.id,
          kanaalId: kanaal.id,
          apparaatId,
          naam: eigenNaam,
          bron: "scherm",
        },
      });
      stuurHartslag();
    } catch {
      meld(p, t("hoofdkwartier.speler.geweigerd"));
    } finally {
      bezig = { ...bezig, [p.id]: false };
    }
  }

  function wisselKanaal(p: HoofdkwartierProjectie, kanaalId: string): void {
    if (!p.zelfkiezen) return;
    gekozen = { ...gekozen, [p.id]: kanaalId };
    const actief = eigen[p.id];
    const kanaal = p.kanalen.find((item) => item.id === kanaalId);
    if (!kanaal) return;
    if (!actief) {
      gekozen = { ...gekozen, [p.id]: kanaalId };
      return;
    }
    const bronMag =
      actief.bron === "scherm"
        ? kanaal.bron !== "camera"
        : kanaal.bron !== "scherm";
    if (!kanaal.camera || !bronMag) {
      // Dit kanaal is om te lezen. De camera gaat uit en de speler gaat mee.
      stopEigen(p.id);
      gekozen = { ...gekozen, [p.id]: kanaalId };
      return;
    }
    const stream = actief.stream;
    kamer?.media()?.verwijderStream(stream, stuurDoel());
    eigen = {
      ...eigen,
      [p.id]: { stream, bron: actief.bron, kanaalId },
    };
    stuurIntent({
      actie: "hoofdkwartier:apparaat",
      toolId: p.id,
      kanaalId,
      apparaatId,
      bron: actief.bron,
      video: true,
      audio: p.audio && kanaal.audio,
    });
    void kamer?.media()?.voegStreamToe(stream, {
      ...stuurDoel(),
      metadata: {
        toolId: p.id,
        kanaalId,
        apparaatId,
        naam: eigenNaam,
        bron: actief.bron,
      },
    });
  }

  function zetTrack(p: HoofdkwartierProjectie, soort: "video" | "audio"): void {
    const actief = eigen[p.id];
    if (!actief) return;
    const tracks =
      soort === "video" ? actief.stream.getVideoTracks() : actief.stream.getAudioTracks();
    if (tracks.length === 0) return;
    const aan = !tracks[0]!.enabled;
    for (const track of tracks) track.enabled = aan;
    eigen = { ...eigen };
  }

  function stuurStatus(p: HoofdkwartierProjectie, status: string, kanaal: HoofdkwartierKanaalProjectie): void {
    stuurIntent({
      actie: "hoofdkwartier:status",
      toolId: p.id,
      apparaatId,
      kanaalId: kanaal.id,
      status,
    });
  }

  function stuurBericht(p: HoofdkwartierProjectie, kanaal: HoofdkwartierKanaalProjectie): void {
    const tekst = (chatInvoer[p.id] ?? "").trim();
    if (!tekst) return;
    stuurIntent({
      actie: "hoofdkwartier:bericht",
      toolId: p.id,
      kanaalId: kanaal.id,
      tekst,
    });
    chatInvoer = { ...chatInvoer, [p.id]: "" };
  }

  function trackAan(p: HoofdkwartierProjectie, soort: "video" | "audio"): boolean {
    const actief = eigen[p.id];
    if (!actief) return false;
    const tracks =
      soort === "video" ? actief.stream.getVideoTracks() : actief.stream.getAudioTracks();
    return tracks.length > 0 && tracks[0]!.enabled;
  }

  onMount(() => {
    hartslag = setInterval(stuurHartslag, 5000);
    return () => {
      if (hartslag) clearInterval(hartslag);
      for (const id of Object.keys(eigen)) stopEigen(id);
    };
  });

  // De spelleider kan een kamer sluiten of een kanaal weghalen. Dan stopt de
  // camera vanzelf, zonder dat de speler opnieuw hoeft te verbinden.
  $effect(() => {
    for (const p of projecties) {
      const actief = eigen[p.id];
      if (!actief) continue;
      const kanaal = p.kanalen.find((item) => item.id === actief.kanaalId);
      if (p.status === "gesloten" || !kanaal) {
        stopEigen(p.id, true);
      }
    }
  });
</script>

{#if projecties.length > 0}
  <div class="hq-speler">
    {#each projecties as p (p.id)}
      {@const kanaal = kanaalVoor(p)}
      {@const actief = eigen[p.id]}
      <HoofdkwartierSpelerKamer
        {p}
        {kanaal}
        {actief}
        bezig={bezig[p.id] ?? false}
        melding={melding[p.id] ?? ""}
        chatWaarde={chatInvoer[p.id] ?? ""}
        kanalen={bruikbaar(p)}
        onChat={(waarde) => (chatInvoer = { ...chatInvoer, [p.id]: waarde })}
        onCamera={() => void startCamera(p)}
        onScherm={() => void startScherm(p)}
        onStop={() => stopEigen(p.id)}
        onTrack={(soort) => zetTrack(p, soort)}
        onWissel={(kanaalId) => wisselKanaal(p, kanaalId)}
        onStatus={(status) => {
          if (kanaal) stuurStatus(p, status, kanaal);
        }}
        onBericht={() => {
          if (kanaal) stuurBericht(p, kanaal);
        }}
        onTrackAan={(soort) => trackAan(p, soort)}
      />
    {/each}
  </div>
{/if}

