<script lang="ts">
  import { onMount, untrack } from "svelte";
  import type { WidmRecord } from "../core/widm";
  import {
    MEDIA_LEESMIJ,
    fotomuurItems,
    herhaalMedia,
    hervatMedia,
    isExterneMedia,
    isMediaState,
    leesMediaLeesmij,
    leesMediaState,
    leesVtt,
    maakMediaState,
    mediaDefinitieVanWaarden,
    mediaLicentieWaarschuwingen,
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
  import { leesPakketBeeld, pakketMediaUrl } from "./pakket-assets";
  import { leesInzendingBytes } from "./inzending-opslag";
  import { SESSIE_OPSLAG_SLEUTEL } from "./sessie-opslag";
  import MediaStage from "./MediaStage.svelte";
  import MediaControls from "./MediaControls.svelte";
  import MediaInfo from "./MediaInfo.svelte";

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
  const muziekUrl = $derived(mediaUrl(definitie.muziek));
  const gongUrl = $derived(mediaUrl(definitie.geluid));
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
    if (stand.zwart) return "Het scherm staat op zwart.";
    if (stand.wachtOpStart) {
      return "De browser wacht op één klik. Druk op Start met geluid.";
    }
    if (stand.bezig && stand.gepauzeerd) return "De media staat op pauze.";
    if (stand.bezig) {
      return definitie.duur > 0
        ? `Speelt · ${klok(stand.tijd)} van ${klok(definitie.duur)}`
        : `Speelt · ${klok(stand.tijd)}`;
    }
    return "Klaar om te starten.";
  });

  function klok(ms: number): string {
    const totaal = Math.max(0, Math.floor(ms / 1000));
    const minuten = Math.floor(totaal / 60);
    const seconden = totaal % 60;
    return `${String(minuten).padStart(2, "0")}:${String(seconden).padStart(2, "0")}`;
  }

  function mediaUrl(pad: string): string | undefined {
    if (!pad) return undefined;
    if (isExterneMedia(pad)) return pad;
    return adressen[pad];
  }

  function fotomuurUrl(item: { id: string; bron: string }): string | undefined {
    if (item.bron === "inzending") return inzendingAdressen[item.id];
    return adressen[item.bron];
  }

  function bewaarState(nieuw: MediaState): void {
    stand = nieuw;
    if (!sessie) return;
    sessie = bewaarOpdrachtState(sessie, "media", "media", nieuw);
    bewaarSessie(sessie);
  }

  function start(): void {
    const uitkomst = startMediaMetGebaar(stand, definitie, Date.now());
    if (!uitkomst.ok) {
      melding = uitkomst.bericht ?? "De media kan niet starten.";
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
        melding = "De video start niet vanzelf. Druk op Start geluid.";
      });
  }

  function startGeluid(): void {
    melding = "";
    videoGeblokkeerd = false;
    speel();
  }

  function openTweedeVenster(): void {
    if (!toonTweedeVenster) {
      melding = "Deze presentatie is alleen voor de spelleider. Zet Doel op Scherm of Beide.";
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
      melding =
        "De browser blokkeert het tweede venster. Sta pop-ups toe voor deze site.";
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
      melding = uitkomst.bericht ?? "Dat kan nu niet.";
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
      melding = uitkomst.bericht ?? "De media kan niet herhalen.";
      return;
    }
    bewaarState(uitkomst.state);
    if (videoEl) videoEl.currentTime = 0;
    speel();
  }

  function volgende(): void {
    const uitkomst = volgendeMoment(stand, definitie, Date.now());
    if (!uitkomst.ok) {
      melding = uitkomst.bericht ?? "Er is geen volgend moment.";
      return;
    }
    bewaarState(uitkomst.state);
  }

  function openNu(moment: MediaMoment): void {
    const uitkomst = openMoment(stand, definitie, moment.id, Date.now(), true);
    if (!uitkomst.ok) {
      melding = uitkomst.bericht ?? "Het moment kan niet openen.";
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
      melding = "De browser weigert volledig scherm. Gebruik de toets F11.";
    }
  }

  function opToets(event: KeyboardEvent): void {
    if (alsScherm) {
      if (event.key === "f" || event.key === "F") {
        event.preventDefault();
        void volledig();
      }
      return;
    }
    const doel = event.target;
    const opBesturing =
      doel instanceof Element &&
      Boolean(
        doel.closest(
          "button, a, summary, input, select, textarea, [contenteditable='true']",
        ),
      );
    if (opBesturing && (event.key === " " || event.key === "Enter")) return;
    if (event.key === " ") {
      event.preventDefault();
      pauze();
    } else if (event.key === "b" || event.key === "B") {
      event.preventDefault();
      zwart();
    } else if (event.key === "f" || event.key === "F") {
      event.preventDefault();
      void volledig();
    } else if (event.key === "r" || event.key === "R") {
      event.preventDefault();
      herhaal();
    } else if (event.key === "1") {
      event.preventDefault();
      kiesSfeer("rood");
    } else if (event.key === "2") {
      event.preventDefault();
      kiesSfeer("groen");
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      volgende();
    }
  }

  async function laadMedia(): Promise<void> {
    const id = sessie?.pakket.installatieId;
    if (!id) return;
    const paden = [
      definitie.leader,
      definitie.muziek,
      definitie.geluid,
      definitie.ondertitels,
      ...definitie.momenten.flatMap((moment) => [moment.beeld, moment.video]),
    ].filter((pad) => pad && !isExterneMedia(pad));
    const nieuw: Record<string, string> = {};
    for (const pad of paden) {
      const url = await pakketMediaUrl(id, pad);
      if (url) nieuw[pad] = url;
    }
    adressen = nieuw;

    if (definitie.ondertitels && !isExterneMedia(definitie.ondertitels)) {
      const bytes = await leesPakketBeeld(id, definitie.ondertitels).catch(
        () => null,
      );
      if (bytes) vttTekst = new TextDecoder("utf-8").decode(bytes);
    }

    const leesmijBytes = await leesPakketBeeld(id, MEDIA_LEESMIJ).catch(
      () => null,
    );
    const leesmij = leesmijBytes
      ? leesMediaLeesmij(new TextDecoder("utf-8").decode(leesmijBytes))
      : undefined;
    licentie = mediaLicentieWaarschuwingen(paden, leesmij);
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
        <button class="knop" type="button" onclick={volledig}>Volledig scherm</button>
      {/if}
      <button class="knop" type="button" onclick={sluitVenster}>Sluit venster</button>
    </div>
  {/if}

  {#if alsScherm && !toonTweedeVenster}
    <section class="alleen-spelleider">
      <p class="meta">Presentatie</p>
      <h1>{definitie.naam}</h1>
      <p>
        Deze presentatie staat alleen op het scherm van de spelleider. Zet
        <code>Doel => Scherm</code> of <code>Doel => Beide</code> in je pakket
        voor een tweede venster.
      </p>
    </section>
  {:else}
    {#if !alsScherm}
      <header class="kop">
        <p class="meta">Presentatie</p>
        <h1>{definitie.naam}</h1>
        <p class="uitleg">
          Zet dit scherm op de beamer en druk op Start. De media uit je pakket
          blijven lokaal. Gebruik je een extern adres, dan haalt de browser dat
          bestand van internet.
        </p>
      </header>
    {/if}

    <section class="paneel speler" aria-labelledby="media-scherm">
      <div class="balk">
        <h2 id="media-scherm">Het scherm</h2>
        <p class="status" role="status">{statusTekst}</p>
      </div>

      {#if !alsScherm && voorbeeld}
        <p class="voorbeeld-hint">
          Voorbeeld. Open het tweede venster voor het grote scherm.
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
        url={mediaUrl}
        fotomuurUrl={fotomuurUrl}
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
    </section>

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

<style>
  .media {
    display: flex;
    flex-direction: column;
    gap: 2rem;
    margin: 1.5rem 0;
  }

  .media.projectie {
    display: block;
    margin: 0;
  }

  .projectie-balk {
    position: fixed;
    z-index: 20;
    top: 0.75rem;
    right: 0.75rem;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    max-inline-size: calc(100vw - 1.5rem);
    padding: 0.4rem;
    border-radius: 0.6rem;
    background: rgb(0 0 0 / 70%);
    color: #fff;
    opacity: 0.4;
    transition: opacity 150ms ease;
  }

  .projectie-balk:hover,
  .projectie-balk:focus-within {
    opacity: 1;
  }

  .projectie-balk p {
    margin: 0 0.5rem;
    font-size: 0.85rem;
  }

  .projectie-balk .knop {
    min-height: 2.4rem;
  }

  .kop h1 {
    margin: 0.15rem 0 0.4rem;
    font-size: 2rem;
  }

  .kop .uitleg {
    max-width: 46rem;
    margin: 0;
    color: var(--thema-tekst-zwak);
    line-height: 1.55;
  }

  .paneel {
    padding: 1.5rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.9rem;
    background: var(--thema-paneel);
  }

  .balk {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.5rem 1rem;
    margin-bottom: 1rem;
  }

  .balk h2 {
    margin: 0;
  }

  .status {
    margin: 0;
    color: var(--thema-tekst-zwak);
    font-family: var(--thema-font-cijfers);
  }

  .voorbeeld-hint {
    margin: 0 0 1rem;
    color: var(--thema-tekst-zwak);
  }

  .melding {
    margin: 1rem 0 0;
    padding: 0.7rem 0.9rem;
    border-left: 3px solid var(--thema-waarschuwing, #d97706);
    background: var(--thema-accent-zacht);
    color: var(--thema-tekst);
  }

  .alleen-spelleider {
    display: grid;
    place-content: center;
    gap: 1rem;
    min-height: 100vh;
    padding: 2rem;
    text-align: center;
  }

  .alleen-spelleider h1 {
    margin: 0;
    font-size: clamp(2rem, 6vw, 4rem);
  }

  .alleen-spelleider p {
    max-width: 40rem;
    margin: 0 auto;
    line-height: 1.6;
  }

  .alleen-spelleider code {
    white-space: nowrap;
  }

  @media (max-width: 720px) {
    .paneel {
      padding: 1.25rem;
    }

    .knop {
      flex: 1 1 auto;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .projectie-balk {
      transition: none;
    }
  }
</style>
