<script lang="ts">
  import "./styles/media-view.css";
  import "./teksten/media-ui-lader";
  import { onMount, untrack } from "svelte";
  import { t } from "../core/i18n";
  import type { WidmRecord } from "../core/widm";
  import {
    fotomuurItems,
    herhaalMedia,
    hervatMedia,
    isExterneMedia,
    isMediaState,
    leesMediaState,
    leesVtt,
    maakMediaState,
    mediaDefinitieVanWaarden,
    mediaOntbreekt,
    mediaSamenvatting,
    mediaTekstAlternatief,
    openMoment,
    pauzeerMedia,
    sluitMoment,
    startMedia,
    startMediaMetGebaar,
    stopMedia,
    tickMedia,
    volgendeMoment,
    zetOndertitels,
    zetSfeer,
    zetZwart,
    type MediaMoment,
    type MediaSfeer,
    type MediaState,
  } from "../core/media";
  import { isInzendingState } from "../core/inzending";
  import { actieveSessie, bewaarSessie, bronVoor } from "./opdrachten-hulp";
  import { bewaarOpdrachtState, leesOpdrachtSessie } from "./opdrachten-sessie";
  import {
    fotomuurUrl,
    laadMediaBestanden,
    maakMediaToets,
    mediaKlok,
    mediaUrl,
  } from "./media-view-hulp";
  import { leesInzendingBytes } from "./inzending-opslag";
  import { SESSIE_OPSLAG_SLEUTEL } from "./sessie-opslag";
  import MediaStage from "./MediaStage.svelte";
  import MediaControls from "./MediaControls.svelte";
  import MediaInfo from "./MediaInfo.svelte";
  import Paneel from "./Paneel.svelte";

  interface Props {
    waarden?: Record<string, unknown>;
    records?: readonly WidmRecord[];
  }

  let { waarden = {}, records = [] }: Props = $props();

  const alsScherm =
    new URLSearchParams(window.location.search).get("scherm") === "1";

  const eersteSessie = actieveSessie();
  const bron = untrack(() =>
    bronVoor(eersteSessie, "media", waarden, records),
  );
  const definitie = mediaDefinitieVanWaarden(bron.waarden, bron.records, {
    toolId: "media",
    naam: "Media",
  });
  const basis = maakMediaState(definitie);
  const bewaard = eersteSessie
    ? leesOpdrachtSessie(eersteSessie, "media", isMediaState)
    : undefined;

  let sessie = $state(eersteSessie);
  let stand = $state<MediaState>(
    bewaard ? leesMediaState(basis, bewaard.state) : basis,
  );
  let adressen = $state<Record<string, string>>({});
  let vttTekst = $state("");
  let licentie = $state<string[]>([]);
  let inzendingAdressen = $state<Record<string, string>>({});
  let melding = $state("");
  let videoEl = $state<HTMLVideoElement | null>(null);
  let muziekEl = $state<HTMLAudioElement | null>(null);
  let geluidEl = $state<HTMLAudioElement | null>(null);
  let videoGeblokkeerd = $state(false);
  let tweedeVenster = $state<Window | null>(null);
  let vensterOpen = $state(false);
  let vensterTimer: ReturnType<typeof setInterval> | null = null;
  const eigenUrls: string[] = [];

  const vtt = $derived(vttTekst ? leesVtt(vttTekst) : { cues: [], fouten: [] });
  const samenvatting = $derived(mediaSamenvatting(stand, definitie, vtt.cues));
  const plaatsen = $derived(mediaOntbreekt(definitie, Object.keys(adressen)));
  const muziekUrl = $derived(mediaUrl(definitie.muziek, adressen));
  const gongUrl = $derived(mediaUrl(definitie.geluid, adressen));
  const toonTweedeVenster = definitie.doel !== "Spelleider";
  const voorbeeld = definitie.doel === "Scherm";
  const inzendingen = $derived.by(() => {
    const uit: Array<{
      id: string;
      speler: string;
      bestandsnaam: string;
      type: string;
    }> = [];
    for (const slot of ["foto", "video"]) {
      const opgeslagen = leesOpdrachtSessie(sessie, slot, isInzendingState);
      if (!opgeslagen) continue;
      for (const item of opgeslagen.state.inzendingen) {
        uit.push({
          id: item.id,
          speler: item.speler,
          bestandsnaam: item.bestandsnaam,
          type: item.type,
        });
      }
    }
    return uit;
  });
  const fotomuur = $derived(
    fotomuurItems(
      inzendingen,
      Object.keys(adressen).filter((pad) => pad.startsWith("media/")),
    ),
  );

  let problemen = $derived([
    ...definitie.problemen,
    ...definitie.waarschuwingen,
    ...plaatsen.map((plaats) => plaats.melding),
    ...licentie,
    ...vtt.fouten,
  ]);

  let statusTekst = $derived.by(() => {
    if (stand.zwart) return t("media.view.status.zwart");
    if (stand.wachtOpStart) {
      return t("media.view.status.wacht");
    }
    if (stand.bezig && stand.gepauzeerd) return t("media.view.status.pauze");
    if (stand.bezig) {
      return definitie.duur > 0
        ? t("media.view.status.speelt", {
            tijd: mediaKlok(stand.tijd),
            totaal: mediaKlok(definitie.duur),
          })
        : t("media.view.status.speeltZonderTotaal", {
            tijd: mediaKlok(stand.tijd),
          });
    }
    return t("media.view.status.klaar");
  });

  function bewaarState(nieuw: MediaState): void {
    stand = nieuw;
    if (!sessie) return;
    sessie = bewaarOpdrachtState(sessie, "media", "media", nieuw);
    bewaarSessie(sessie);
  }

  function start(): void {
    const uitkomst = startMediaMetGebaar(stand, definitie, Date.now());
    if (!uitkomst.ok) {
      melding = uitkomst.bericht ?? t("media.view.fout.start");
      return;
    }
    melding = "";
    bewaarState(uitkomst.state);
    speel();
  }

  /** Start of hervat het geluid. Een geblokkeerde video vraagt om één klik. */
  function speel(): void {
    if (alsScherm) return;
    if (gongUrl && geluidEl) {
      geluidEl.volume = definitie.volume / 100;
      void geluidEl.play().catch(() => {});
    }
    if (muziekEl) void muziekEl.play().catch(() => {});
    const belofte = videoEl?.play();
    if (!belofte) return;
    void belofte
      .then(() => {
        videoGeblokkeerd = false;
      })
      .catch(() => {
        videoGeblokkeerd = true;
        melding = t("media.view.fout.geluid");
      });
  }

  function startGeluid(): void {
    melding = "";
    videoGeblokkeerd = false;
    speel();
  }

  function openTweedeVenster(): void {
    if (!toonTweedeVenster) {
      melding = t("media.view.fout.alleenSpelleider");
      return;
    }
    if (tweedeVenster && !tweedeVenster.closed) {
      tweedeVenster.focus();
      return;
    }
    const url = new URL(window.location.href);
    url.searchParams.set("scherm", "1");
    const venster = window.open(
      url.toString(),
      "pq-media-scherm",
      "popup=yes,width=1280,height=720",
    );
    if (!venster) {
      melding = t("media.view.fout.popup");
      return;
    }
    tweedeVenster = venster;
    vensterOpen = true;
    melding = "";
    if (vensterTimer) clearInterval(vensterTimer);
    vensterTimer = setInterval(() => {
      if (!tweedeVenster || tweedeVenster.closed) {
        vensterOpen = false;
        tweedeVenster = null;
        if (vensterTimer) clearInterval(vensterTimer);
        vensterTimer = null;
      }
    }, 1000);
  }

  function sluitVenster(): void {
    window.close();
  }

  function sluitTweedeVenster(): void {
    tweedeVenster?.close();
    tweedeVenster = null;
    vensterOpen = false;
    if (vensterTimer) clearInterval(vensterTimer);
    vensterTimer = null;
  }

  function pauze(): void {
    const uitkomst = stand.gepauzeerd
      ? hervatMedia(stand, Date.now())
      : pauzeerMedia(stand, Date.now());
    if (!uitkomst.ok) {
      melding = uitkomst.bericht ?? t("media.view.fout.nuNiet");
      return;
    }
    melding = "";
    bewaarState(uitkomst.state);
  }

  function stop(): void {
    bewaarState(stopMedia(stand, Date.now()).state);
  }

  function zwart(): void {
    bewaarState(zetZwart(stand, !stand.zwart).state);
  }

  function herhaal(): void {
    const uitkomst = herhaalMedia(stand, definitie, Date.now());
    if (!uitkomst.ok) {
      melding = uitkomst.bericht ?? t("media.view.fout.herhaal");
      return;
    }
    bewaarState(uitkomst.state);
    if (videoEl) videoEl.currentTime = 0;
    speel();
  }
  function volgende(): void {
    const uitkomst = volgendeMoment(stand, definitie, Date.now());
    if (!uitkomst.ok) {
      melding = uitkomst.bericht ?? t("media.view.fout.volgende");
      return;
    }
    bewaarState(uitkomst.state);
  }
  function openNu(moment: MediaMoment): void {
    const uitkomst = openMoment(stand, definitie, moment.id, Date.now(), true);
    if (!uitkomst.ok) {
      melding = uitkomst.bericht ?? t("media.view.fout.open");
      return;
    }
    bewaarState(uitkomst.state);
  }
  function sluit(): void {
    bewaarState(sluitMoment(stand, Date.now()).state);
  }
  function kiesSfeer(sfeer: MediaSfeer): void {
    bewaarState(zetSfeer(stand, sfeer).state);
  }
  function ondertitels(): void {
    bewaarState(zetOndertitels(stand, !stand.ondertitels).state);
  }
  async function volledig(): Promise<void> {
    try {
      const stage = document.querySelector<HTMLElement>(".stage");
      if (!document.fullscreenElement) await stage?.requestFullscreen();
      else await document.exitFullscreen();
    } catch {
      melding = t("media.view.fout.volledig");
    }
  }
  const opToets = maakMediaToets({
    alsScherm,
    volledig,
    pauze,
    zwart,
    herhaal,
    kiesSfeer,
    volgende,
  });
  async function laadMedia(): Promise<void> {
    const id = sessie?.pakket.installatieId;
    if (!id) return;
    const uitkomst = await laadMediaBestanden(id, definitie);
    adressen = uitkomst.adressen;
    vttTekst = uitkomst.vttTekst;
    licentie = uitkomst.licentie;
  }

  onMount(() => {
    void laadMedia();

    const opOpslag = (event: StorageEvent) => {
      if (event.key !== SESSIE_OPSLAG_SLEUTEL) return;
      const nieuw = actieveSessie();
      if (!nieuw) return;
      sessie = nieuw;
      const bewaard = leesOpdrachtSessie(nieuw, "media", isMediaState);
      if (bewaard) stand = leesMediaState(basis, bewaard.state);
    };

    if (alsScherm) {
      document.title = definitie.naam;
      window.addEventListener("storage", opOpslag);
    } else if (definitie.automatisch && !stand.bezig && stand.tijd === 0) {
      const uitkomst = startMedia(stand, definitie, false, Date.now());
      if (uitkomst.ok) stand = uitkomst.state;
    }

    const timer = window.setInterval(() => {
      const volgende = tickMedia(stand, definitie, Date.now());
      if (volgende !== stand) stand = volgende;
    }, 250);
    window.addEventListener("keydown", opToets);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener("keydown", opToets);
      window.removeEventListener("storage", opOpslag);
      if (vensterTimer) clearInterval(vensterTimer);
      for (const url of eigenUrls) URL.revokeObjectURL(url);
    };
  });

  $effect(() => {
    const video = videoEl;
    if (!video) return;
    video.volume = definitie.volume / 100;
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

  $effect(() => {
    const audio = muziekEl;
    if (!audio) return;
    audio.volume = definitie.volume / 100;
    if (stand.bezig && !stand.gepauzeerd) void audio.play().catch(() => {});
    else if (!audio.paused) audio.pause();
  });

  $effect(() => {
    if (samenvatting.moment?.soort !== "Fotomuur") return;
    for (const item of fotomuur) {
      if (item.bron !== "inzending" || inzendingAdressen[item.id]) continue;
      void leesInzendingBytes(item.id).then((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        eigenUrls.push(url);
        inzendingAdressen = { ...inzendingAdressen, [item.id]: url };
      });
    }
  });

</script>

<section class="media" class:projectie={alsScherm}>
  {#if alsScherm && !stand.zwart}
    <div class="projectie-balk">
      <p>{definitie.naam} · {statusTekst}</p>
      {#if toonTweedeVenster}
        <button class="knop" type="button" onclick={volledig}>{t("media.volledigScherm")}</button>
      {/if}
      <button class="knop" type="button" onclick={sluitVenster}>{t("media.view.sluitVenster")}</button>
    </div>
  {/if}

  {#if alsScherm && !toonTweedeVenster}
    <section class="alleen-spelleider">
      <p class="meta">{t("media.view.presentatie")}</p>
      <h1>{definitie.naam}</h1>
      <p>{t("media.view.alleenSpelleider")}</p>
    </section>
  {:else}
    {#if !alsScherm}
      <header class="kop pagina-toneel op-nacht">
        <p class="meta">{t("media.view.presentatie")}</p>
        <h1>{definitie.naam}</h1>
        <p class="uitleg">{t("media.view.uitleg")}</p>
      </header>
    {/if}

    {#snippet mediaStatus()}
      <p class="status" role="status">{statusTekst}</p>
    {/snippet}

    <Paneel
      klasse="paneel speler media-paneel"
      id="media-scherm"
      titel={t("media.view.scherm")}
      acties={mediaStatus}
    >
      {#if !alsScherm && voorbeeld}
        <p class="voorbeeld-hint">
          {t("media.view.voorbeeld")}
        </p>
      {/if}

      <MediaStage
        {definitie}
        {stand}
        {samenvatting}
        {fotomuur}
        projectie={alsScherm}
        voorbeeld={!alsScherm && voorbeeld}
        bind:videoEl
        url={(pad) => mediaUrl(pad, adressen)}
        fotomuurUrl={(item) => fotomuurUrl(item, adressen, inzendingAdressen)}
        onOpen={openNu}
      />

      {#if melding}
        <p class="melding" role="alert">{melding}</p>
      {/if}

      {#if !alsScherm}
        {#if muziekUrl}
          <audio bind:this={muziekEl} src={muziekUrl} loop></audio>
        {/if}
        {#if gongUrl}
          <audio bind:this={geluidEl} src={gongUrl}></audio>
        {/if}

        <MediaControls
          {stand}
          {definitie}
          {vensterOpen}
          {videoGeblokkeerd}
          {toonTweedeVenster}
          onStart={start}
          onGeluid={startGeluid}
          onPauze={pauze}
          onZwart={zwart}
          onHerhaal={herhaal}
          onVolgende={volgende}
          onSluit={sluit}
          onVolledig={volledig}
          onOndertitels={ondertitels}
          onStop={stop}
          onSfeer={kiesSfeer}
          onOpenVenster={openTweedeVenster}
          onSluitVenster={sluitTweedeVenster}
        />
      {/if}
    </Paneel>

    {#if !alsScherm}
      <MediaInfo
        {definitie}
        {problemen}
        tekstAlternatief={mediaTekstAlternatief(definitie, vtt.cues)}
        cues={vtt.cues}
      />
    {/if}
  {/if}
</section>
