<script lang="ts">
  import "./teksten/media-ui-lader";
  import { onMount } from "svelte";
  import { t } from "../core/i18n";
  import type { Kamer, MediaStreamInfo } from "../core/verbinding";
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
  import HoofdkwartierBeeld from "./HoofdkwartierBeeld.svelte";
  import { afzenderNaam } from "./afzender";
  import "../tools/hoofdkwartier/teksten";

  interface Props {
    definities: HoofdkwartierDefinitie[];
    sessies: HoofdkwartierSessie[];
    verbinding: Kamer | null;
    verbonden: boolean;
    onStart: (toolId: string) => void;
    onStop: (toolId: string) => void;
    onSluit: (toolId: string) => void;
    onOpen: (toolId: string) => void;
    onWis: (toolId: string) => void;
    onExport: (toolId: string) => void;
    onBericht: (toolId: string, kanaalId: string, tekst: string) => void;
    onVerwijderBericht: (toolId: string, berichtId: string) => void;
    onKanaalStatus: (toolId: string, kanaalId: string, status: string) => void;
    onKanaalNotitie: (toolId: string, kanaalId: string, notitie: string) => void;
    onApparaatStatus: (toolId: string, apparaatId: string, status: string) => void;
    onApparaatKanaal: (
      toolId: string,
      apparaatId: string,
      kanaalId: string,
    ) => void;
    onKanaalToevoegen: (
      toolId: string,
      invoer: HoofdkwartierKanaalToevoer,
    ) => void;
    onKanaalWijzigen: (
      toolId: string,
      kanaalId: string,
      wijziging: Partial<Omit<HoofdkwartierKanaalStand, "id">>,
    ) => void;
    onKanaalVerwijderen: (toolId: string, kanaalId: string) => void;
    onKanalenHerschikken: (toolId: string, volgorde: string[]) => void;
    onInstellingen: (
      toolId: string,
      wijziging: Partial<HoofdkwartierInstellingen>,
    ) => void;
    onOpnameStart: (
      toolId: string,
      kanaalId: string | null,
      door: string,
    ) => string | undefined;
    onOpnameStop: (
      toolId: string,
      opnameId: string,
      bytes: number,
      bestandsnaam: string,
    ) => void;
    onOpnameVerwijderen: (toolId: string, opnameId: string) => void;
  }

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

  interface HqStream {
    sleutel: string;
    toolId: string;
    kanaalId: string;
    apparaatId: string;
    naam: string;
    bron: string;
    stream: MediaStream;
  }

  interface Loper {
    recorder: MediaRecorder;
    chunks: Blob[];
    toolId: string;
    opnameId: string;
    kanaalId: string | null;
    naam: string;
    timer: ReturnType<typeof setTimeout> | null;
    stopExtra: () => void;
  }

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

<section class="hq-paneel" aria-labelledby="hq-paneel-kop">
  <span class="meta">{t("hoofdkwartier.meta")}</span>
  <h2 id="hq-paneel-kop">{t("hoofdkwartier.paneel.titel")}</h2>

  {#if definities.length === 0}
    <p class="meta">{t("hoofdkwartier.paneel.leeg")}</p>
  {:else}
    <div class="hq-kamers">
      {#each definities as definitie (definitie.toolId)}
        {@const sessie = sessiePerTool.get(definitie.toolId) ?? null}
        {@const open = sessie?.state.status === "open"}
        <article class="hq-kamer" class:is-dicht={sessie && !open}>
          <header class="hq-kop">
            <div>
              <span class="meta">{t("hoofdkwartier.paneel.titel")}</span>
              <h3>{definitie.naam}</h3>
              <p class="hq-sub">
                {(sessie?.state.volgorde.length ?? definitie.kanalen.length)} kanalen ·
                {definitie.kwaliteit} ·
                {definitie.video ? t("hoofdkwartier.view.video") : t("hoofdkwartier.view.audio")}
              </p>
            </div>
            <div class="hq-kop-acties">
              {#if !sessie}
                <button
                  class="knop knop--primair"
                  type="button"
                  disabled={!verbonden}
                  onclick={() => onStart(definitie.toolId)}
                >
                  {t("hoofdkwartier.paneel.start")}
                </button>
              {:else}
                <span class="chip" class:is-dicht={!open}>
                  {open
                    ? t("hoofdkwartier.paneel.kamerOpen")
                    : t("hoofdkwartier.paneel.kamerDicht")}
                </span>
                {#if open}
                  <button class="knop" type="button" onclick={() => onSluit(definitie.toolId)}>
                    {t("hoofdkwartier.paneel.sluit")}
                  </button>
                {:else}
                  <button class="knop" type="button" onclick={() => onOpen(definitie.toolId)}>
                    {t("hoofdkwartier.paneel.open")}
                  </button>
                {/if}
                <button class="knop" type="button" onclick={() => onStop(definitie.toolId)}>
                  {t("hoofdkwartier.paneel.stop")}
                </button>
              {/if}
            </div>
          </header>

          {#if definitie.problemen.length > 0}
            <p class="waarschuwing">{definitie.problemen[0]}</p>
          {/if}

          {#if !sessie}
            <p class="hq-uitleg">
              {t("hoofdkwartier.paneel.legUit", { naam: definitie.naam })}
            </p>
            {#if !verbonden}
              <p class="meta">{t("hoofdkwartier.paneel.nodig")}</p>
            {/if}
          {:else}
            <div class="hq-acties">
              <button class="knop" type="button" onclick={() => onExport(definitie.toolId)}>
                {t("hoofdkwartier.paneel.export")}
              </button>
              {#if sessie.state.instellingen.raster && sessie.state.instellingen.opslag}
                <button
                  class="knop"
                  type="button"
                  disabled={!sessie.state.instellingen.opnemen || opnameActief.includes(`${definitie.toolId}:raster`)}
                  onclick={() => neemRasterOp(definitie.toolId, null, sessie)}
                >
                  {opnameActief.includes(`${definitie.toolId}:raster`)
                    ? t("hoofdkwartier.paneel.stopOpname")
                    : t("hoofdkwartier.paneel.neemRasterOp")}
                </button>
              {/if}
              <button
                class="knop gevaar"
                type="button"
                onclick={() => {
                  if (confirm(t("hoofdkwartier.paneel.wisVraag"))) {
                    onWis(definitie.toolId);
                  }
                }}
              >
                {t("hoofdkwartier.paneel.wis")}
              </button>
            </div>

            <div class="hq-mededeling">
              <label for={`hq-mededeling-${definitie.toolId}`}>
                {t("hoofdkwartier.paneel.mededeling")}
              </label>
              <div class="hq-invoer-rij">
                <input
                  id={`hq-mededeling-${definitie.toolId}`}
                  type="text"
                  bind:value={mededeling[definitie.toolId]}
                  placeholder={t("hoofdkwartier.paneel.mededelingPlaceholder")}
                  onkeydown={(event) => {
                    if (event.key === "Enter") stuurMededeling(definitie.toolId);
                  }}
                />
                <button
                  class="knop"
                  type="button"
                  onclick={() => stuurMededeling(definitie.toolId)}
                >
                  {t("hoofdkwartier.paneel.stuur")}
                </button>
              </div>
            </div>

            <div class="hq-kanalen" use:registreerKaart={definitie.toolId}>
              {#each sessie.state.volgorde as kanaalId (kanaalId)}
                {@const kanaal = sessie.state.kanalen[kanaalId]}
                {#if kanaal}
                  {@const apparaten = Object.values(sessie.state.apparaten).filter(
                    (item) => item.kanaalId === kanaal.id,
                  )}
                  <section
                    class="hq-kanaal"
                    style={`--kanaal-kleur:${kanaal.kleur}`}
                    aria-labelledby={`hq-${definitie.toolId}-${kanaal.id}`}
                  >
                    <header class="hq-kanaal-kop">
                      <div class="hq-kanaal-titel">
                        <span class="stip"></span>
                        <h4 id={`hq-${definitie.toolId}-${kanaal.id}`}>{kanaal.naam}</h4>
                      </div>
                      <span class="meta">
                        {apparaten.length}
                        {apparatenLimiet(kanaal) > 0
                          ? ` / ${apparatenLimiet(kanaal)}`
                          : ""}
                        {t("hoofdkwartier.paneel.apparaten")}
                      </span>
                    </header>

                    {#if kanaal.notitie}
                      <p class="hq-notitie">{kanaal.notitie}</p>
                    {/if}

                    <div class="hq-tegels" style={rasterStijl(sessie)}>
                      {#each apparaten as apparaat (apparaat.apparaatId)}
                        {@const sleutel = `${definitie.toolId}:${apparaat.apparaatId}`}
                        {@const stream = streamVoor(definitie.toolId, apparaat.apparaatId)}
                        <div class="hq-tegel" class:is-groot={vergroot === sleutel}>
                          <div class="hq-beeldvak">
                            {#if stream}
                              <HoofdkwartierBeeld
                                {stream}
                                audio={!gedempt[sleutel]}
                                label={`${kanaal.naam}: ${apparaat.naam}`}
                                element={(el) => registreerBeeld(sleutel, el)}
                              />
                            {:else}
                              <p class="hq-wacht">
                                {t("hoofdkwartier.paneel.wachtOpBeeld")}
                              </p>
                            {/if}
                            {#if sessie.state.instellingen.toonLabels}
                              <span class="hq-naam">
                                {apparaat.naam}
                                {#if apparaat.bron === "scherm"}
                                  {t("media.hq.schermLabel")}
                                {/if}
                              </span>
                            {/if}
                            {#if sessie.state.instellingen.toonKlok}
                              <span class="hq-tijd">{tijd(nu)}</span>
                            {/if}
                            {#if opnameActief.includes(sleutel) && sessie.state.instellingen.indicator}
                              <span class="hq-rec">{t("hoofdkwartier.paneel.reclame")}</span>
                            {/if}
                          </div>

                          <div class="hq-tegel-acties">
                            <select
                              class="hq-klein"
                              value={apparaat.kanaalId}
                              aria-label={t("hoofdkwartier.paneel.kanaal")}
                              onchange={(event) =>
                                onApparaatKanaal(
                                  definitie.toolId,
                                  apparaat.apparaatId,
                                  (event.currentTarget as HTMLSelectElement).value,
                                )}
                            >
                              {#each sessie.state.volgorde as id (id)}
                                {@const optie = sessie.state.kanalen[id]}
                                {#if optie}
                                  <option value={optie.id}>{optie.naam}</option>
                                {/if}
                              {/each}
                            </select>
                            <button
                              class="knop hq-klein"
                              type="button"
                              onclick={() =>
                                (gedempt = { ...gedempt, [sleutel]: !gedempt[sleutel] })}
                            >
                              {gedempt[sleutel] ? t("hoofdkwartier.speler.audioAan") : t("hoofdkwartier.speler.audioUit")}
                            </button>
                            <button
                              class="knop hq-klein"
                              type="button"
                              onclick={() => downloadSnapshot(definitie.toolId, sleutel, apparaat.naam)}
                            >
                              {t("hoofdkwartier.paneel.snapshot")}
                            </button>
                            {#if sessie.state.instellingen.opnemen && kanaal.opnemen && sessie.state.instellingen.opslag}
                              <button
                                class="knop hq-klein"
                                class:gevaar={opnameActief.includes(sleutel)}
                                type="button"
                                onclick={() =>
                                  neemOpname(
                                    definitie.toolId,
                                    kanaal.id,
                                    apparaat.apparaatId,
                                    apparaat.naam,
                                  )}
                              >
                                {opnameActief.includes(sleutel)
                                  ? t("hoofdkwartier.paneel.stopOpname")
                                  : t("hoofdkwartier.paneel.neemOp")}
                              </button>
                            {/if}
                            <button
                              class="knop hq-klein"
                              type="button"
                              onclick={() => (vergroot = vergroot === sleutel ? null : sleutel)}
                            >
                              {vergroot === sleutel
                                ? t("hoofdkwartier.paneel.verklein")
                                : t("hoofdkwartier.paneel.vergroot")}
                            </button>
                          </div>

                          {#if kanaal.statussen.length > 0 && sessie.state.instellingen.toonStatus}
                            <div class="hq-statussen">
                              {#each kanaal.statussen as status (status)}
                                <button
                                  class="hq-status"
                                  class:is-aktief={apparaat.status === status}
                                  type="button"
                                  onclick={() =>
                                    onApparaatStatus(definitie.toolId, apparaat.apparaatId, status)}
                                >
                                  {status}
                                </button>
                              {/each}
                            </div>
                          {/if}
                        </div>
                      {:else}
                        <p class="meta">{t("hoofdkwartier.paneel.geenApparaten")}</p>
                      {/each}
                    </div>

                    <div class="hq-kanaal-acties">
                      <button
                        class="knop hq-klein"
                        type="button"
                        onclick={() => {
                          const sleutel = `${definitie.toolId}:${kanaal.id}`;
                          bewerken = bewerken === sleutel ? null : sleutel;
                        }}
                      >
                        {t("hoofdkwartier.paneel.instellingen")}
                      </button>
                      <button
                        class="knop hq-klein"
                        type="button"
                        disabled={sessie.state.volgorde.indexOf(kanaal.id) <= 0}
                        onclick={() =>
                          verplaats(
                            definitie.toolId,
                            sessie.state.volgorde,
                            kanaal.id,
                            -1,
                          )}
                      >
                        {t("hoofdkwartier.paneel.op")}
                      </button>
                      <button
                        class="knop hq-klein"
                        type="button"
                        disabled={sessie.state.volgorde.indexOf(kanaal.id) >= sessie.state.volgorde.length - 1}
                        onclick={() =>
                          verplaats(
                            definitie.toolId,
                            sessie.state.volgorde,
                            kanaal.id,
                            1,
                          )}
                      >
                        {t("hoofdkwartier.paneel.neer")}
                      </button>
                      <button
                        class="knop hq-klein gevaar"
                        type="button"
                        onclick={() => {
                          if (
                            confirm(
                              t("hoofdkwartier.paneel.verwijderKanaalVraag", {
                                naam: kanaal.naam,
                              }),
                            )
                          ) {
                            onKanaalVerwijderen(definitie.toolId, kanaal.id);
                          }
                        }}
                      >
                        {t("hoofdkwartier.paneel.verwijderKanaal")}
                      </button>
                    </div>

                    {#if bewerken === `${definitie.toolId}:${kanaal.id}`}
                      <div class="hq-kanaal-form">
                        <label>
                          {t("hoofdkwartier.paneel.kanaalNaam")}
                          <input
                            type="text"
                            value={kanaal.naam}
                            onchange={(event) =>
                              kanaalInstellen(definitie.toolId, kanaal, {
                                naam: (event.currentTarget as HTMLInputElement).value,
                              })}
                          />
                        </label>
                        <label>
                          {t("hoofdkwartier.paneel.kanaalBron")}
                          <select
                            value={kanaal.bron}
                            onchange={(event) =>
                              kanaalInstellen(definitie.toolId, kanaal, {
                                bron: (event.currentTarget as HTMLSelectElement)
                                  .value as HoofdkwartierKanaalStand["bron"],
                              })}
                          >
                            <option value="camera">{t("media.hq.camera")}</option>
                            <option value="scherm">{t("media.hq.scherm")}</option>
                            <option value="beide">{t("media.hq.beide")}</option>
                          </select>
                        </label>
                        <label class="hq-vink">
                          <input
                            type="checkbox"
                            checked={kanaal.camera}
                            onchange={(event) =>
                              kanaalInstellen(definitie.toolId, kanaal, {
                                camera: (event.currentTarget as HTMLInputElement).checked,
                              })}
                          />
                          {t("hoofdkwartier.view.video")}
                        </label>
                        <label class="hq-vink">
                          <input
                            type="checkbox"
                            checked={kanaal.audio}
                            onchange={(event) =>
                              kanaalInstellen(definitie.toolId, kanaal, {
                                audio: (event.currentTarget as HTMLInputElement).checked,
                              })}
                          />
                          {t("hoofdkwartier.view.audio")}
                        </label>
                        <label class="hq-vink">
                          <input
                            type="checkbox"
                            checked={kanaal.chat}
                            onchange={(event) =>
                              kanaalInstellen(definitie.toolId, kanaal, {
                                chat: (event.currentTarget as HTMLInputElement).checked,
                              })}
                          />
                          {t("hoofdkwartier.paneel.chat")}
                        </label>
                        <label class="hq-vink">
                          <input
                            type="checkbox"
                            checked={kanaal.opnemen}
                            onchange={(event) =>
                              kanaalInstellen(definitie.toolId, kanaal, {
                                opnemen: (event.currentTarget as HTMLInputElement).checked,
                              })}
                          />
                          {t("hoofdkwartier.view.opnemen")}
                        </label>
                        <label>
                          {t("hoofdkwartier.paneel.apparaten")}
                          <input
                            type="number"
                            min="0"
                            value={kanaal.apparaten}
                            onchange={(event) =>
                              kanaalInstellen(definitie.toolId, kanaal, {
                                apparaten: Number(
                                  (event.currentTarget as HTMLInputElement).value,
                                ),
                              })}
                          />
                        </label>
                        <label>
                          {t("hoofdkwartier.paneel.kleur")}
                          <input
                            type="color"
                            value={kanaal.kleur}
                            onchange={(event) =>
                              kanaalInstellen(definitie.toolId, kanaal, {
                                kleur: (event.currentTarget as HTMLInputElement).value,
                              })}
                          />
                        </label>
                        <label>
                          {t("hoofdkwartier.paneel.kanaalSpelers")}
                          <input
                            type="text"
                            value={kanaal.spelers.join(", ")}
                            onchange={(event) =>
                              kanaalInstellen(definitie.toolId, kanaal, {
                                spelers: (event.currentTarget as HTMLInputElement).value
                                  .split(",")
                                  .map((item) => item.trim())
                                  .filter(Boolean),
                              })}
                          />
                        </label>
                        <label>
                          {t("hoofdkwartier.paneel.notitie")}
                          <input
                            type="text"
                            value={kanaal.notitie}
                            placeholder={t("hoofdkwartier.paneel.notitiePlaceholder")}
                            onchange={(event) =>
                              notitieBewaren(
                                definitie.toolId,
                                kanaal.id,
                                (event.currentTarget as HTMLInputElement).value,
                              )}
                          />
                        </label>
                        <label>
                          {t("media.hq.status")}
                          <input
                            type="text"
                            value={kanaal.statussen.join(" | ")}
                            onchange={(event) =>
                              kanaalInstellen(definitie.toolId, kanaal, {
                                statussen: (event.currentTarget as HTMLInputElement).value
                                  .split("|")
                                  .map((item) => item.trim())
                                  .filter(Boolean),
                              })}
                          />
                        </label>
                      </div>
                    {/if}

                    {#if kanaal.statussen.length > 0}
                      <div class="hq-kanaal-status">
                        <span class="hq-label">{t("media.hq.status")}</span>
                        <div class="hq-statussen">
                          {#each kanaal.statussen as status (status)}
                            <button
                              class="hq-status"
                              class:is-aktief={kanaal.status === status}
                              type="button"
                              onclick={() =>
                                onKanaalStatus(definitie.toolId, kanaal.id, status)}
                            >
                              {status}
                            </button>
                          {/each}
                        </div>
                      </div>
                    {/if}

                    {#if kanaal.chat && sessie.state.instellingen.chat}
                      <div class="hq-chat">
                        <span class="hq-label">{t("hoofdkwartier.paneel.chat")}</span>
                        <div class="hq-berichten">
                          {#each sessie.state.berichten.filter((item) => item.kanaalId === kanaal.id).slice(-6) as bericht (bericht.id)}
                            <p>
                              <span class="hq-van">{afzenderNaam(bericht.van, t("media.hq.systeem"))}</span>
                              {bericht.tekst}
                              <button
                                class="hq-weg"
                                type="button"
                                aria-label={t("hoofdkwartier.paneel.verwijderOpname")}
                                onclick={() =>
                                  onVerwijderBericht(definitie.toolId, bericht.id)}
                              >
                                ×
                              </button>
                            </p>
                          {:else}
                            <p class="meta">{t("hoofdkwartier.paneel.geenBerichten")}</p>
                          {/each}
                        </div>
                        <div class="hq-invoer-rij">
                          <input
                            type="text"
                            maxlength={sessie.state.instellingen.maxTekens > 0
                              ? sessie.state.instellingen.maxTekens
                              : undefined}
                            placeholder={t("hoofdkwartier.paneel.chatPlaceholder")}
                            bind:value={chatInvoer[`${definitie.toolId}:${kanaal.id}`]}
                            onkeydown={(event) => {
                              if (event.key === "Enter") stuurChat(definitie.toolId, kanaal.id);
                            }}
                          />
                          <button
                            class="knop hq-klein"
                            type="button"
                            onclick={() => stuurChat(definitie.toolId, kanaal.id)}
                          >
                            {t("hoofdkwartier.paneel.stuur")}
                          </button>
                        </div>
                      </div>
                    {/if}
                  </section>
                {/if}
              {/each}
            </div>

            <details class="hq-nieuw">
              <summary>{t("hoofdkwartier.paneel.kanaalToevoegen")}</summary>
              <form
                class="hq-kanaal-form"
                onsubmit={(event) => {
                  event.preventDefault();
                  voegKanaalToe(definitie.toolId);
                }}
              >
                <label>
                  {t("hoofdkwartier.paneel.kanaalNaam")}
                  <input type="text" bind:value={nieuwKanaal.naam} required />
                </label>
                <label>
                  {t("hoofdkwartier.paneel.kanaalBron")}
                  <select bind:value={nieuwKanaal.bron}>
                    <option value="camera">{t("media.hq.camera")}</option>
                    <option value="scherm">{t("media.hq.scherm")}</option>
                    <option value="beide">{t("media.hq.beide")}</option>
                  </select>
                </label>
                <label class="hq-vink">
                  <input type="checkbox" bind:checked={nieuwKanaal.camera} />
                  {t("hoofdkwartier.view.video")}
                </label>
                <label class="hq-vink">
                  <input type="checkbox" bind:checked={nieuwKanaal.audio} />
                  {t("hoofdkwartier.view.audio")}
                </label>
                <label class="hq-vink">
                  <input type="checkbox" bind:checked={nieuwKanaal.chat} />
                  {t("hoofdkwartier.paneel.chat")}
                </label>
                <label class="hq-vink">
                  <input type="checkbox" bind:checked={nieuwKanaal.opnemen} />
                  {t("hoofdkwartier.view.opnemen")}
                </label>
                <button class="knop knop--primair" type="submit">
                  {t("hoofdkwartier.paneel.toevoegen")}
                </button>
              </form>
            </details>

            <details class="hq-instellingen">
              <summary>{t("hoofdkwartier.paneel.instellingen")}</summary>
              <div class="hq-form">
                <label>
                  {t("hoofdkwartier.paneel.kolommen")}
                  <input
                    type="number"
                    min="0"
                    value={sessie.state.instellingen.kolommen}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        kolommen: Number((event.currentTarget as HTMLInputElement).value),
                      })}
                  />
                </label>
                <label>
                  {t("hoofdkwartier.paneel.tegel")}
                  <select
                    value={sessie.state.instellingen.tegel}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        tegel: (event.currentTarget as HTMLSelectElement).value,
                      })}
                  >
                    <option value="klein">{t("hoofdkwartier.paneel.klein")}</option>
                    <option value="normaal">{t("hoofdkwartier.paneel.normaal")}</option>
                    <option value="groot">{t("hoofdkwartier.paneel.groot")}</option>
                    <option value="vol">{t("hoofdkwartier.paneel.vol")}</option>
                  </select>
                </label>
                <label class="hq-vink">
                  <input
                    type="checkbox"
                    checked={sessie.state.instellingen.toonLabels}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        toonLabels: (event.currentTarget as HTMLInputElement).checked,
                      })}
                  />
                  {t("hoofdkwartier.paneel.toonLabels")}
                </label>
                <label class="hq-vink">
                  <input
                    type="checkbox"
                    checked={sessie.state.instellingen.toonKlok}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        toonKlok: (event.currentTarget as HTMLInputElement).checked,
                      })}
                  />
                  {t("hoofdkwartier.paneel.toonKlok")}
                </label>
                <label class="hq-vink">
                  <input
                    type="checkbox"
                    checked={sessie.state.instellingen.toonStatus}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        toonStatus: (event.currentTarget as HTMLInputElement).checked,
                      })}
                  />
                  {t("hoofdkwartier.paneel.toonStatus")}
                </label>
                <label class="hq-vink">
                  <input
                    type="checkbox"
                    checked={sessie.state.instellingen.opnemen}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        opnemen: (event.currentTarget as HTMLInputElement).checked,
                      })}
                  />
                  {t("hoofdkwartier.paneel.opnemenAan")}
                </label>
                <label class="hq-vink">
                  <input
                    type="checkbox"
                    checked={sessie.state.instellingen.indicator}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        indicator: (event.currentTarget as HTMLInputElement).checked,
                      })}
                  />
                  {t("hoofdkwartier.paneel.indicator")}
                </label>
                <label class="hq-vink">
                  <input
                    type="checkbox"
                    checked={sessie.state.instellingen.chat}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        chat: (event.currentTarget as HTMLInputElement).checked,
                      })}
                  />
                  {t("hoofdkwartier.paneel.chatAan")}
                </label>
                <label class="hq-vink">
                  <input
                    type="checkbox"
                    checked={sessie.state.instellingen.notities}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        notities: (event.currentTarget as HTMLInputElement).checked,
                      })}
                  />
                  {t("hoofdkwartier.paneel.toonNotities")}
                </label>
                <label class="hq-vink">
                  <input
                    type="checkbox"
                    checked={sessie.state.instellingen.opslag}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        opslag: (event.currentTarget as HTMLInputElement).checked,
                      })}
                  />
                  {t("hoofdkwartier.paneel.opslag")}
                </label>
                <label class="hq-vink">
                  <input
                    type="checkbox"
                    checked={sessie.state.instellingen.video}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        video: (event.currentTarget as HTMLInputElement).checked,
                      })}
                  />
                  {t("hoofdkwartier.paneel.videoAan")}
                </label>
                <label class="hq-vink">
                  <input
                    type="checkbox"
                    checked={sessie.state.instellingen.audio}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        audio: (event.currentTarget as HTMLInputElement).checked,
                      })}
                  />
                  {t("hoofdkwartier.paneel.audioAan")}
                </label>
                <label class="hq-vink">
                  <input
                    type="checkbox"
                    checked={sessie.state.instellingen.zelfkiezen}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        zelfkiezen: (event.currentTarget as HTMLInputElement).checked,
                      })}
                  />
                  {t("hoofdkwartier.paneel.zelfKiezen")}
                </label>
                <label class="hq-vink">
                  <input
                    type="checkbox"
                    checked={sessie.state.instellingen.raster}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        raster: (event.currentTarget as HTMLInputElement).checked,
                      })}
                  />
                  {t("hoofdkwartier.paneel.raster")}
                </label>
                <label>
                  {t("hoofdkwartier.paneel.welkom")}
                  <input
                    type="text"
                    value={sessie.state.instellingen.welkom}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        welkom: (event.currentTarget as HTMLInputElement).value,
                      })}
                  />
                </label>
                <label>
                  {t("hoofdkwartier.view.kwaliteit")}
                  <select
                    value={sessie.state.instellingen.kwaliteit}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        kwaliteit: (event.currentTarget as HTMLSelectElement).value,
                      })}
                  >
                    <option value="360p">360p</option>
                    <option value="480p">480p</option>
                    <option value="720p">720p</option>
                    <option value="1080p">1080p</option>
                    <option value="eigen">{t("media.hq.eigen")}</option>
                  </select>
                </label>
                {#if sessie.state.instellingen.kwaliteit === "eigen"}
                  <label>
                    {t("hoofdkwartier.view.video")} {t("media.hq.breedte")}
                    <input
                      type="number"
                      min="1"
                      value={sessie.state.instellingen.breedte}
                      onchange={(event) =>
                        onInstellingen(definitie.toolId, {
                          breedte: Number((event.currentTarget as HTMLInputElement).value),
                        })}
                    />
                  </label>
                  <label>
                    {t("media.hq.hoogte")}
                    <input
                      type="number"
                      min="1"
                      value={sessie.state.instellingen.hoogte}
                      onchange={(event) =>
                        onInstellingen(definitie.toolId, {
                          hoogte: Number((event.currentTarget as HTMLInputElement).value),
                        })}
                    />
                  </label>
                {/if}
                <label>
                  Fps
                  <input
                    type="number"
                    min="1"
                    value={sessie.state.instellingen.fps}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        fps: Number((event.currentTarget as HTMLInputElement).value),
                      })}
                  />
                </label>
                <label>
                  {t("hoofdkwartier.paneel.maxTekens")}
                  <input
                    type="number"
                    min="0"
                    value={sessie.state.instellingen.maxTekens}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        maxTekens: Number((event.currentTarget as HTMLInputElement).value),
                      })}
                  />
                </label>
                <label>
                  {t("hoofdkwartier.paneel.geschiedenis")}
                  <input
                    type="number"
                    min="0"
                    value={sessie.state.instellingen.geschiedenis}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        geschiedenis: Number((event.currentTarget as HTMLInputElement).value),
                      })}
                  />
                </label>
                <label>
                  {t("hoofdkwartier.paneel.maxOpnames")}
                  <input
                    type="number"
                    min="0"
                    value={sessie.state.instellingen.maxOpnames}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        maxOpnames: Number((event.currentTarget as HTMLInputElement).value),
                      })}
                  />
                </label>
                <label>
                  {t("media.hq.maxDuur")}
                  <input
                    type="number"
                    min="0"
                    value={Math.round(sessie.state.instellingen.maxDuur / 1000)}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        maxDuur:
                          Number((event.currentTarget as HTMLInputElement).value) * 1000,
                      })}
                  />
                </label>
              </div>
            </details>

            {#if sessie.state.opnames.length > 0}
              <div class="hq-opnames">
                <span class="hq-label">{t("hoofdkwartier.paneel.opnames")}</span>
                {#each sessie.state.opnames.slice().reverse() as opname (opname.id)}
                  <div class="hq-opname">
                    <div>
                      <strong>{opname.bestandsnaam || opname.id}</strong>
                      <span class="meta">
                        {opname.kanaalId
                          ? (sessie.state.kanalen[opname.kanaalId]?.naam ?? opname.kanaalId)
                          : "raster"}
                        · {(opname.duurMs / 1000).toFixed(1)}s ·
                        {Math.round(opname.bytes / 1024)} kB
                      </span>
                    </div>
                    <div class="hq-opname-acties">
                      <button
                        class="knop hq-klein gevaar"
                        type="button"
                        onclick={() =>
                          onOpnameVerwijderen(definitie.toolId, opname.id)}
                      >
                        {t("hoofdkwartier.paneel.verwijderOpname")}
                      </button>
                    </div>
                  </div>
                {/each}
              </div>
            {/if}
          {/if}

          {#if bewaarMelding[definitie.toolId]}
            <p class="goed" role="status">{bewaarMelding[definitie.toolId]}</p>
          {/if}
        </article>
      {/each}
    </div>
  {/if}
</section>

<style>
  .hq-paneel {
    display: grid;
    gap: 1.75rem;
    min-inline-size: 0;
  }

  .hq-paneel > h2 {
    margin: 0;
    font-size: clamp(1.6rem, 4vw, 2.1rem);
  }

  .meta {
    color: var(--thema-accent);
    font-family: var(--thema-font-cijfers);
    font-size: 0.75rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  .hq-kamers {
    display: grid;
    gap: 2rem;
    min-inline-size: 0;
  }

  .hq-kamer {
    display: grid;
    gap: 1.5rem;
    padding: clamp(1.1rem, 3vw, 1.75rem);
    border-radius: 1rem;
    background: var(--thema-paneel);
    box-shadow: 0 1px 0 color-mix(in srgb, var(--thema-tekst) 8%, transparent);
    min-inline-size: 0;
  }

  .hq-kamer.is-dicht {
    border-left: 5px solid var(--thema-waarschuwing);
  }

  .hq-kop {
    display: flex;
    flex-wrap: wrap;
    align-items: start;
    justify-content: space-between;
    gap: 1rem;
  }

  .hq-kop h3 {
    margin: 0.2rem 0 0;
    font-size: clamp(1.4rem, 3.5vw, 1.8rem);
  }

  .hq-sub {
    margin: 0.35rem 0 0;
    color: var(--thema-tekst-zwak);
    font-size: 0.9rem;
  }

  .hq-kop-acties,
  .hq-acties,
  .hq-tegel-acties,
  .hq-kanaal-acties,
  .hq-opname-acties,
  .hq-invoer-rij,
  .hq-statussen {
    display: flex;
    flex-wrap: wrap;
    gap: 0.55rem;
    min-inline-size: 0;
  }

  .hq-uitleg {
    margin: 0;
    max-inline-size: 42rem;
    line-height: 1.65;
    color: var(--thema-tekst-zwak);
  }

  .hq-mededeling {
    display: grid;
    gap: 0.5rem;
    padding: 1rem;
    border-left: 4px solid var(--thema-accent);
    border-radius: 0.7rem;
    background: color-mix(in srgb, var(--thema-accent) 10%, transparent);
    min-inline-size: 0;
  }

  .hq-mededeling label,
  .hq-kanaal-form label {
    display: grid;
    gap: 0.35rem;
    font-size: 0.85rem;
    color: var(--thema-tekst-zwak);
  }

  .hq-invoer-rij input {
    flex: 1 1 14rem;
    min-inline-size: 0;
  }

  .hq-kanalen {
    display: grid;
    gap: 1.5rem;
    min-inline-size: 0;
  }

  .hq-kanaal {
    display: grid;
    gap: 1rem;
    padding: clamp(1rem, 2.5vw, 1.35rem);
    border-left: 5px solid var(--kanaal-kleur, var(--thema-accent));
    border-radius: 0.8rem;
    background: var(--thema-paneel-2);
    min-inline-size: 0;
  }

  .hq-kanaal-kop,
  .hq-kanaal-titel {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.6rem;
    min-inline-size: 0;
  }

  .hq-kanaal-kop {
    justify-content: space-between;
  }

  .hq-kanaal-kop h4 {
    margin: 0;
    font-size: clamp(1.15rem, 3vw, 1.35rem);
    overflow-wrap: anywhere;
  }

  .stip {
    inline-size: 0.7rem;
    block-size: 0.7rem;
    border-radius: 999px;
    background: var(--kanaal-kleur, var(--thema-accent));
  }

  .hq-notitie {
    margin: 0;
    padding: 0.6rem 0.8rem;
    border-left: 3px solid var(--thema-accent);
    background: color-mix(in srgb, var(--thema-accent) 8%, transparent);
    overflow-wrap: anywhere;
  }

  .hq-tegels {
    display: grid;
    gap: 1rem;
    min-inline-size: 0;
  }

  .hq-tegel {
    display: grid;
    gap: 0.6rem;
    align-content: start;
    padding: 0.65rem;
    border: 1px solid color-mix(in srgb, var(--thema-tekst) 14%, transparent);
    border-radius: 0.7rem;
    background: color-mix(in srgb, var(--thema-paneel) 70%, transparent);
    min-inline-size: 0;
  }

  .hq-beeldvak {
    position: relative;
    overflow: hidden;
    aspect-ratio: 4 / 3;
    border-radius: 0.5rem;
    background: #0a0c0a;
  }

  .hq-wacht {
    display: grid;
    place-items: center;
    block-size: 100%;
    margin: 0;
    padding: 0.6rem;
    color: #c9d2c9;
    text-align: center;
    font-size: 0.9rem;
  }

  .hq-naam {
    position: absolute;
    left: 0.5rem;
    bottom: 0.5rem;
    max-inline-size: calc(100% - 1rem);
    padding: 0.2rem 0.5rem;
    border-radius: 999px;
    background: color-mix(in srgb, black 65%, transparent);
    color: white;
    font-size: 0.8rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .hq-tijd {
    position: absolute;
    top: 0.5rem;
    left: 0.5rem;
    padding: 0.2rem 0.5rem;
    border-radius: 999px;
    background: color-mix(in srgb, black 65%, transparent);
    color: white;
    font-size: 0.78rem;
    font-variant-numeric: tabular-nums;
  }

  .hq-rec {
    position: absolute;
    top: 0.5rem;
    right: 0.5rem;
    padding: 0.15rem 0.45rem;
    border-radius: 999px;
    background: #b51d1d;
    color: white;
    font-family: var(--thema-font-cijfers);
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.08em;
  }

  .hq-tegel.is-groot {
    position: fixed;
    inset: 1rem;
    z-index: 60;
    align-content: center;
    padding: 1rem;
    background: #0a0c0a;
    border-color: color-mix(in srgb, white 30%, transparent);
    box-shadow: 0 1.2rem 4rem rgba(0, 0, 0, 0.65);
  }

  .hq-tegel.is-groot .hq-beeldvak {
    aspect-ratio: auto;
    max-block-size: calc(100vh - 11rem);
  }

  .hq-tegel.is-groot :global(.hq-beeld) {
    object-fit: contain;
  }

  .hq-klein {
    padding: 0.45rem 0.7rem;
    font-size: 0.85rem;
  }

  .knop.gevaar,
  .gevaar {
    border-color: color-mix(in srgb, var(--thema-waarschuwing) 55%, transparent);
    color: var(--thema-waarschuwing);
  }

  .hq-statussen {
    gap: 0.4rem;
  }

  .hq-status {
    min-block-size: 2.25rem;
    padding: 0.3rem 0.65rem;
    border: 1px solid color-mix(in srgb, var(--thema-tekst) 22%, transparent);
    border-radius: 999px;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: 0.85rem;
    cursor: pointer;
  }

  .hq-status.is-aktief {
    border-color: var(--thema-accent);
    background: color-mix(in srgb, var(--thema-accent) 20%, transparent);
    font-weight: 700;
  }

  .hq-kanaal-form,
  .hq-form {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 11rem), 1fr));
    gap: 0.9rem;
    padding: 1rem;
    border-radius: 0.7rem;
    background: color-mix(in srgb, var(--thema-paneel) 65%, transparent);
    min-inline-size: 0;
  }

  .hq-vink {
    display: flex !important;
    align-items: center;
    gap: 0.5rem;
    min-block-size: 2.4rem;
    color: var(--thema-tekst) !important;
  }

  .hq-kanaal-form .knop {
    align-self: end;
  }

  .hq-chat,
  .hq-kanaal-status,
  .hq-opnames,
  .hq-opname {
    display: grid;
    gap: 0.55rem;
    min-inline-size: 0;
  }

  .hq-label {
    margin: 0;
    font-weight: 700;
    font-size: 0.95rem;
  }

  .hq-berichten {
    display: grid;
    gap: 0.4rem;
    max-block-size: 12rem;
    overflow-y: auto;
  }

  .hq-berichten p {
    margin: 0;
    padding: 0.45rem 0.6rem;
    border-radius: 0.5rem;
    background: color-mix(in srgb, var(--thema-paneel) 80%, transparent);
    overflow-wrap: anywhere;
  }

  .hq-van {
    display: block;
    font-size: 0.72rem;
    font-weight: 700;
    color: var(--thema-tekst-zwak);
  }

  .hq-weg {
    margin-inline-start: 0.4rem;
    padding: 0 0.25rem;
    border: 0;
    background: transparent;
    color: var(--thema-tekst-zwak);
    font-size: 1.1rem;
    line-height: 1;
    cursor: pointer;
  }

  .hq-instellingen,
  .hq-nieuw {
    display: grid;
    gap: 0.8rem;
  }

  .hq-instellingen summary,
  .hq-nieuw summary {
    min-block-size: 2.75rem;
    padding: 0.6rem 0.8rem;
    border-radius: 0.6rem;
    background: color-mix(in srgb, var(--thema-paneel-2) 80%, transparent);
    cursor: pointer;
    font-weight: 700;
  }

  .hq-opname {
    grid-template-columns: 1fr auto;
    align-items: center;
    gap: 0.75rem;
    padding: 0.6rem 0.8rem;
    border-radius: 0.6rem;
    background: color-mix(in srgb, var(--thema-paneel) 70%, transparent);
  }

  .hq-opname strong {
    overflow-wrap: anywhere;
  }

  .hq-opname .meta {
    display: block;
    margin-top: 0.2rem;
  }

  .chip {
    display: inline-flex;
    align-items: center;
    padding: 0.25rem 0.6rem;
    border-radius: 999px;
    background: color-mix(in srgb, var(--thema-accent) 14%, transparent);
    font-size: 0.82rem;
  }

  .chip.is-dicht {
    background: color-mix(in srgb, var(--thema-waarschuwing) 18%, transparent);
  }

  .waarschuwing {
    margin: 0;
    color: var(--thema-waarschuwing);
  }

  .goed {
    margin: 0;
    color: var(--thema-accent);
  }

  input,
  select {
    min-block-size: 2.5rem;
    min-inline-size: 0;
    inline-size: 100%;
  }

  @media (max-width: 420px) {
    .hq-kop-acties,
    .hq-acties,
    .hq-tegel-acties,
    .hq-kanaal-acties {
      inline-size: 100%;
    }

    .hq-opname {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
