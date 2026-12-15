<script lang="ts">
  import "./teksten/media-ui-lader";
  import "./styles/hoofdkwartier-paneel.css";
  import { onMount } from "svelte";
  import { t } from "../core/i18n";
  import type { MediaStreamInfo } from "../core/verbinding";
  import {
    ALGEMEEN_KANAAL,
    kwaliteitAfmetingen,
    type HoofdkwartierDefinitie,
    type HoofdkwartierInstellingen,
    type HoofdkwartierKanaalStand,
    type HoofdkwartierKanaalToevoer,
    type HoofdkwartierSessie,
  } from "../core/hoofdkwartier";
  import { downloadBlob } from "./pakket-import";
  import { bewaarInzendingBytes } from "./inzending-opslag";
  import HoofdkwartierPaneelKamer from "./HoofdkwartierPaneelKamer.svelte";
  import Paneel from "./Paneel.svelte";
  import type {
    HoofdkwartierPaneelProps as Props,
    HqStream,
    Loper,
  } from "./hoofdkwartier-paneel-types";
  import "../tools/hoofdkwartier/teksten";
  let {
    definities,
    sessies,
    verbinding,
    verbonden,
    onStart,
    onStop,
    onSluit,
    onOpen,
    onWis,
    onExport,
    onBericht,
    onVerwijderBericht,
    onKanaalStatus,
    onKanaalNotitie,
    onApparaatStatus,
    onApparaatKanaal,
    onKanaalToevoegen,
    onKanaalWijzigen,
    onKanaalVerwijderen,
    onKanalenHerschikken,
    onInstellingen,
    onOpnameStart,
    onOpnameStop,
    onOpnameVerwijderen,
  }: Props = $props();
  let streams = $state<HqStream[]>([]);
  let gedempt = $state<Record<string, boolean>>({});
  let vergroot = $state<string | null>(null);
  let chatInvoer = $state<Record<string, string>>({});
  let mededeling = $state<Record<string, string>>({});
  let bewerken = $state<string | null>(null);
  let nu = $state(Date.now());
  let bewaarMelding = $state<Record<string, string>>({});
  let opnameActief = $state<string[]>([]);
  let nieuwKanaal = $state({
    naam: "",
    bron: "camera",
    camera: true,
    audio: true,
    chat: true,
    opnemen: true,
  });
  const lopers = new Map<string, Loper>();
  const beelden = new Map<string, HTMLVideoElement>();
  const kaarten = new Map<string, HTMLElement>();
  const sessiePerTool = $derived(
    new Map(sessies.map((sessie) => [sessie.toolId, sessie])),
  );
  function meld(toolId: string, tekst: string): void {
    bewaarMelding = { ...bewaarMelding, [toolId]: tekst };
    setTimeout(() => {
      if (bewaarMelding[toolId] === tekst) {
        bewaarMelding = { ...bewaarMelding, [toolId]: "" };
      }
    }, 3500);
  }
  function streamVoor(toolId: string, apparaatId: string): MediaStream | null {
    return (
      streams.find((item) => item.toolId === toolId && item.apparaatId === apparaatId)
        ?.stream ?? null
    );
  }
  function verwijderStream(sleutel: string): void {
    streams = streams.filter((item) => item.sleutel !== sleutel);
  }
  function leesMetadata(info: MediaStreamInfo): {
    toolId: string;
    kanaalId: string;
    apparaatId: string;
    naam: string;
    bron: string;
  } | null {
    const ruw = info.metadata;
    if (!ruw || typeof ruw !== "object" || Array.isArray(ruw)) return null;
    const meta = ruw as Record<string, unknown>;
    if (typeof meta.toolId !== "string" || typeof meta.apparaatId !== "string") {
      return null;
    }
    return {
      toolId: meta.toolId,
      kanaalId: typeof meta.kanaalId === "string" ? meta.kanaalId : "",
      apparaatId: meta.apparaatId,
      naam: typeof meta.naam === "string" ? meta.naam : "Camera",
      bron: typeof meta.bron === "string" ? meta.bron : "camera",
    };
  }
  $effect(() => {
    const kamer = verbinding;
    const media = kamer?.media() ?? null;
    streams = [];
    if (!media) return;
    const stop = media.opStream((stream, info) => {
      const meta = leesMetadata(info);
      if (!meta) return;
      const sleutel = `${meta.toolId}:${meta.apparaatId}`;
      streams = [
        ...streams.filter((item) => item.sleutel !== sleutel),
        { ...meta, sleutel, stream },
      ];
      for (const track of stream.getTracks()) {
        track.addEventListener("ended", () => verwijderStream(sleutel));
      }
    });
    return () => stop();
  });
  function registreerBeeld(sleutel: string, element: HTMLVideoElement | null): void {
    if (element) beelden.set(sleutel, element);
    else beelden.delete(sleutel);
  }
  function downloadSnapshot(toolId: string, sleutel: string, naam: string): void {
    const video = beelden.get(sleutel);
    if (!video || video.videoWidth === 0) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (!context) return;
    context.drawImage(video, 0, 0);
    canvas.toBlob((blob) => {
      if (!blob) return;
      downloadBlob(blob, `hoofdkwartier-${toolId}-${veilig(naam)}.png`);
      meld(toolId, t("hoofdkwartier.paneel.snapshotKlaar"));
    }, "image/png");
  }
  function veilig(naam: string): string {
    return (
      naam
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 48) || "opname"
    );
  }
  function stopLoper(sleutel: string): void {
    const loper = lopers.get(sleutel);
    if (!loper) return;
    loper.stopExtra();
    if (loper.timer) clearTimeout(loper.timer);
    if (loper.recorder.state !== "inactive") loper.recorder.stop();
    opnameActief = opnameActief.filter((item) => item !== sleutel);
  }
  function startOpname(
    toolId: string,
    kanaalId: string | null,
    stream: MediaStream,
    sleutel: string,
    naam: string,
    stopExtra: () => void = () => undefined,
  ): void {
    if (typeof MediaRecorder === "undefined") {
      meld(toolId, t("hoofdkwartier.paneel.opnameFout"));
      return;
    }
    const opnameId = onOpnameStart(toolId, kanaalId, "Spelleider");
    if (!opnameId) {
      meld(toolId, t("hoofdkwartier.paneel.opnameFout"));
      return;
    }
    const type =
      [
        "video/webm;codecs=vp9",
        "video/webm;codecs=vp8",
        "video/webm",
        "video/mp4",
      ].find((item) => MediaRecorder.isTypeSupported(item)) ?? "";
    let recorder: MediaRecorder;
    try {
      recorder = type
        ? new MediaRecorder(stream, { mimeType: type })
        : new MediaRecorder(stream);
    } catch {
      onOpnameVerwijderen(toolId, opnameId);
      meld(toolId, t("hoofdkwartier.paneel.opnameFout"));
      return;
    }
    const chunks: Blob[] = [];
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };
    recorder.onstop = () => {
      const blobType = recorder.mimeType || type;
      const blob = new Blob(chunks, { type: blobType });
      const extensie = blobType.includes("mp4") ? "mp4" : "webm";
      const bestandsnaam = `hoofdkwartier-${toolId}-${veilig(naam)}-${opnameId}.${extensie}`;
      // De afterparty leest dezelfde blob uit de inzendingopslag.
      void bewaarInzendingBytes(opnameId, blob).catch(() => undefined);
      downloadBlob(blob, bestandsnaam);
      onOpnameStop(toolId, opnameId, blob.size, bestandsnaam);
      lopers.delete(sleutel);
      opnameActief = opnameActief.filter((item) => item !== sleutel);
      meld(toolId, t("hoofdkwartier.paneel.opnameKlaar"));
    };
    const definitie = definities.find((item) => item.toolId === toolId);
    const sessie = sessiePerTool.get(toolId);
    const maxDuur = sessie?.state.instellingen.maxDuur ?? definitie?.maxDuur ?? 0;
    const timer =
      maxDuur > 0
        ? setTimeout(() => stopLoper(sleutel), maxDuur)
        : null;
    try {
      recorder.start(1000);
    } catch {
      if (timer) clearTimeout(timer);
      onOpnameVerwijderen(toolId, opnameId);
      meld(toolId, t("hoofdkwartier.paneel.opnameFout"));
      return;
    }
    lopers.set(sleutel, {
      recorder,
      chunks,
      toolId,
      opnameId,
      kanaalId,
      naam,
      timer,
      stopExtra,
    });
    opnameActief = [...opnameActief, sleutel];
  }
  function neemOpname(
    toolId: string,
    kanaalId: string,
    apparaatId: string,
    naam: string,
  ): void {
    const stream = streamVoor(toolId, apparaatId);
    if (!stream) return;
    const sleutel = `${toolId}:${apparaatId}`;
    if (lopers.has(sleutel)) {
      stopLoper(sleutel);
      return;
    }
    startOpname(toolId, kanaalId, stream, sleutel, naam);
  }
  function neemRasterOp(
    toolId: string,
    kanaalId: string | null,
    p: HoofdkwartierSessie,
  ): void {
    const element = kaarten.get(toolId);
    if (!element) return;
    const videos = [...element.querySelectorAll<HTMLVideoElement>("video")].filter(
      (video) => video.videoWidth > 0,
    );
    if (videos.length === 0) {
      meld(toolId, t("hoofdkwartier.paneel.wachtOpBeeld"));
      return;
    }
    const canvas = document.createElement("canvas");
    const maat = kwaliteitAfmetingen(
      p.state.instellingen.kwaliteit,
      p.state.instellingen.breedte,
      p.state.instellingen.hoogte,
    );
    canvas.width = maat.width;
    canvas.height = maat.height;
    const context = canvas.getContext("2d");
    if (!context) return;
    const kolommen = Math.max(1, p.state.instellingen.kolommen || Math.ceil(Math.sqrt(videos.length)));
    const rijen = Math.ceil(videos.length / kolommen);
    const breedte = canvas.width / kolommen;
    const hoogte = canvas.height / rijen;
    let frame = 0;
    const teken = (): void => {
      context.fillStyle = "#0a0c0a";
      context.fillRect(0, 0, canvas.width, canvas.height);
      videos.forEach((video, index) => {
        if (video.videoWidth === 0) return;
        const x = (index % kolommen) * breedte;
        const y = Math.floor(index / kolommen) * hoogte;
        context.drawImage(video, x, y, breedte, hoogte);
      });
      frame = requestAnimationFrame(teken);
    };
    teken();
    const stream = canvas.captureStream(p.state.instellingen.fps || 15);
    startOpname(
      toolId,
      kanaalId,
      stream,
      `${toolId}:raster`,
      "raster",
      () => cancelAnimationFrame(frame),
    );
  }
  function stuurMededeling(toolId: string): void {
    const tekst = (mededeling[toolId] ?? "").trim();
    if (!tekst) return;
    onBericht(toolId, ALGEMEEN_KANAAL, tekst);
    mededeling = { ...mededeling, [toolId]: "" };
  }
  function stuurChat(toolId: string, kanaalId: string): void {
    const sleutel = `${toolId}:${kanaalId}`;
    const tekst = (chatInvoer[sleutel] ?? "").trim();
    if (!tekst) return;
    onBericht(toolId, kanaalId, tekst);
    chatInvoer = { ...chatInvoer, [sleutel]: "" };
  }
  function notitieBewaren(toolId: string, kanaalId: string, waarde: string): void {
    onKanaalNotitie(toolId, kanaalId, waarde);
    bewerken = null;
  }
  function kanaalInstellen(
    toolId: string,
    kanaal: HoofdkwartierKanaalStand,
    wijziging: Partial<Omit<HoofdkwartierKanaalStand, "id">>,
  ): void {
    onKanaalWijzigen(toolId, kanaal.id, wijziging);
  }
  function verplaats(toolId: string, volgorde: string[], id: string, richting: -1 | 1): void {
    const index = volgorde.indexOf(id);
    const doel = index + richting;
    if (index < 0 || doel < 0 || doel >= volgorde.length) return;
    const kopie = [...volgorde];
    const [item] = kopie.splice(index, 1);
    if (!item) return;
    kopie.splice(doel, 0, item);
    onKanalenHerschikken(toolId, kopie);
  }
  function apparatenLimiet(kanaal: HoofdkwartierKanaalStand): number {
    return kanaal.apparaten;
  }
  function rasterStijl(sessie: HoofdkwartierSessie): string {
    const instellingen = sessie.state.instellingen;
    if (instellingen.tegel === "vol") {
      return "grid-template-columns: minmax(0, 1fr)";
    }
    if (instellingen.kolommen > 0) {
      return `grid-template-columns: repeat(${instellingen.kolommen}, minmax(0, 1fr))`;
    }
    const minimum =
      instellingen.tegel === "klein"
        ? "11rem"
        : instellingen.tegel === "groot"
          ? "20rem"
          : "15rem";
    return `grid-template-columns: repeat(auto-fit, minmax(min(100%, ${minimum}), 1fr))`;
  }
  function registreerKaart(node: HTMLElement, toolId: string): { destroy: () => void } {
    kaarten.set(toolId, node);
    return {
      destroy() {
        if (kaarten.get(toolId) === node) kaarten.delete(toolId);
      },
    };
  }
  function voegKanaalToe(toolId: string): void {
    const naam = nieuwKanaal.naam.trim();
    if (!naam) return;
    onKanaalToevoegen(toolId, {
      naam,
      bron: nieuwKanaal.bron as HoofdkwartierKanaalToevoer["bron"],
      camera: nieuwKanaal.camera,
      audio: nieuwKanaal.audio,
      chat: nieuwKanaal.chat,
      opnemen: nieuwKanaal.opnemen,
    });
    nieuwKanaal = {
      naam: "",
      bron: "camera",
      camera: true,
      audio: true,
      chat: true,
      opnemen: true,
    };
  }
  onMount(() => {
    const id = setInterval(() => (nu = Date.now()), 10000);
    return () => clearInterval(id);
  });
  onMount(() => () => {
    for (const sleutel of [...lopers.keys()]) stopLoper(sleutel);
  });
  $effect(() => {
    const actief = new Set(sessies.map((item) => item.toolId));
    for (const sleutel of [...lopers.keys()]) {
      if (!actief.has(sleutel.split(":")[0] ?? "")) stopLoper(sleutel);
    }
  });
  function tijd(waarde: number): string {
    return new Date(waarde).toLocaleTimeString("nl-NL", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }
</script>
<Paneel
  klasse="hq-paneel"
  id="hq-paneel-kop"
  titel={t("hoofdkwartier.paneel.titel")}
  boven={t("hoofdkwartier.meta")}
  icoon="verbinding"
>
  {#if definities.length === 0}
    <p class="meta">{t("hoofdkwartier.paneel.leeg")}</p>
  {:else}
    <div class="hq-kamers">
      {#each definities as definitie (definitie.toolId)}
        {@const sessie = sessiePerTool.get(definitie.toolId) ?? null}
        {@const open = sessie?.state.status === "open"}
        <HoofdkwartierPaneelKamer
          {definitie}
          {sessie}
          {open}
          {verbonden}
          {nu}
          bind:opnameActief
          bind:mededeling
          bind:gedempt
          bind:vergroot
          bind:chatInvoer
          bind:bewerken
          bind:bewaarMelding
          bind:nieuwKanaal
          {onStart}
          {onStop}
          {onSluit}
          {onOpen}
          {onWis}
          {onExport}
          {stuurMededeling}
          {voegKanaalToe}
          {registreerKaart}
          {apparatenLimiet}
          {rasterStijl}
          {streamVoor}
          {registreerBeeld}
          {downloadSnapshot}
          {neemRasterOp}
          {neemOpname}
          {kanaalInstellen}
          {verplaats}
          {stuurChat}
          {notitieBewaren}
          {veilig}
          {tijd}
          {meld}
          {onKanaalWijzigen}
          {onKanaalVerwijderen}
          {onKanaalStatus}
          {onKanaalNotitie}
          {onApparaatStatus}
          {onApparaatKanaal}
          {onKanaalToevoegen}
          {onInstellingen}
          {onOpnameVerwijderen}
          {onVerwijderBericht}
        />
      {/each}
    </div>
  {/if}
</Paneel>
