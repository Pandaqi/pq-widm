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
      <section class="kaart hq-kamer" aria-labelledby={`hq-${p.id}-kop`}>
        <header class="hq-kop">
          <div>
            <span class="meta">{t("hoofdkwartier.speler.titel")}</span>
            <h2 id={`hq-${p.id}-kop`}>{p.naam}</h2>
          </div>
          <span class="chip" class:is-dicht={p.status === "gesloten"}>
            {p.status === "gesloten"
              ? t("hoofdkwartier.speler.dicht")
              : t("hoofdkwartier.speler.verbonden")}
          </span>
        </header>

        {#if p.welkom}
          <p class="welkom">{p.welkom}</p>
        {/if}

        {#if p.mededelingen.length > 0}
          <div class="mededelingen" aria-label={t("hoofdkwartier.speler.mededelingen")}>
            {#each p.mededelingen.slice(-3) as bericht (bericht.id)}
              <p>{bericht.tekst}</p>
            {/each}
          </div>
        {/if}

        {#if p.status === "gesloten"}
          <p class="meta">{t("hoofdkwartier.speler.dicht")}</p>
        {:else if !kanaal}
          <p class="meta">
            {p.zelfkiezen
              ? t("hoofdkwartier.speler.geenKanalen")
              : t("hoofdkwartier.speler.wachtOpPlek")}
          </p>
        {:else}
          {#if actief}
            <div class="voorbeeld" class:is-scherm={actief.bron === "scherm"}>
              <HoofdkwartierBeeld
                stream={actief.stream}
                audio={false}
                label={t("hoofdkwartier.speler.jouwKanaal")}
              />
              {#if p.indicator &&
                (p.opnamesActief.includes(kanaal.id) || p.opnamesActief.includes(null))}
                <span class="rec">{t("hoofdkwartier.speler.opnemen")}</span>
              {/if}
            </div>
            <p class="goed" role="status">
              {actief.bron === "scherm"
                ? t("hoofdkwartier.speler.schermDelen")
                : t("hoofdkwartier.speler.klaar")}
            </p>
            <div class="acties">
              {#if actief.bron === "camera" && p.video}
                <button
                  class="knop"
                  type="button"
                  onclick={() => zetTrack(p, "video")}
                >
                  {trackAan(p, "video")
                    ? t("hoofdkwartier.speler.videoUit")
                    : t("hoofdkwartier.speler.videoAan")}
                </button>
              {/if}
              {#if actief.stream.getAudioTracks().length > 0}
                <button
                  class="knop"
                  type="button"
                  onclick={() => zetTrack(p, "audio")}
                >
                  {trackAan(p, "audio")
                    ? t("hoofdkwartier.speler.audioUit")
                    : t("hoofdkwartier.speler.audioAan")}
                </button>
              {/if}
              <button
                class="knop gevaar"
                type="button"
                onclick={() => stopEigen(p.id)}
              >
                {t("hoofdkwartier.speler.stoppen")}
              </button>
            </div>
          {:else}
            <div class="acties">
              {#if p.video &&
                kanaal.camera &&
                (kanaal.bron === "camera" || kanaal.bron === "beide")}
                <button
                  class="knop knop--primair"
                  type="button"
                  disabled={bezig[p.id]}
                  onclick={() => startCamera(p)}
                >
                  {t("hoofdkwartier.speler.cameraAan")}
                </button>
              {/if}
              {#if kanaal.bron === "scherm" || kanaal.bron === "beide"}
                <button
                  class="knop"
                  type="button"
                  disabled={bezig[p.id]}
                  onclick={() => startScherm(p)}
                >
                  {t("hoofdkwartier.speler.schermDelen")}
                </button>
              {/if}
            </div>
          {/if}

          <div class="hq-deel">
            <p class="hq-label">{t("hoofdkwartier.speler.jouwKanaal")}</p>
            <div class="kanalen">
              {#each bruikbaar(p) as item (item.id)}
                <button
                  class="kanaal"
                  class:is-aktief={item.id === kanaal.id}
                  type="button"
                  style={`--kanaal-kleur:${item.kleur}`}
                  disabled={!p.zelfkiezen && Boolean(p.jij)}
                  onclick={() => wisselKanaal(p, item.id)}
                >
                  <span class="stip"></span>
                  {item.naam}
                </button>
              {/each}
            </div>
            {#if kanaal.notitie && p.notities}
              <p class="notitie">{kanaal.notitie}</p>
            {/if}
            {#if kanaal.status}
              <p class="kanaal-status">{kanaal.status}</p>
            {/if}
          </div>

          {#if kanaal.statussen.length > 0 && p.toonStatus && actief}
            <div class="hq-deel">
              <p class="hq-label">{t("hoofdkwartier.speler.status")}</p>
              <div class="statussen">
                {#each kanaal.statussen as status (status)}
                  <button
                    class="status"
                    class:is-aktief={(p.jij?.status ?? "") === status}
                    type="button"
                    onclick={() => stuurStatus(p, status, kanaal)}
                  >
                    {status}
                  </button>
                {/each}
              </div>
            </div>
          {/if}

          {#if p.chat && kanaal.chat}
            <div class="hq-deel">
              <p class="hq-label">{t("hoofdkwartier.speler.chat")}</p>
              <div class="berichten">
                {#each kanaal.berichten.slice(-8) as bericht (bericht.id)}
                  <p class:is-eigen={bericht.eigen}>
                    <span class="van">{afzenderNaam(bericht.van, t("hoofdkwartier.speler.titel"))}</span>
                    {bericht.tekst}
                  </p>
                {:else}
                  <p class="meta">{t("hoofdkwartier.paneel.geenBerichten")}</p>
                {/each}
              </div>
              <div class="chat-invoer">
                <input
                  type="text"
                  maxlength={p.maxTekens > 0 ? p.maxTekens : undefined}
                  placeholder={t("hoofdkwartier.speler.chatPlaceholder")}
                  bind:value={chatInvoer[p.id]}
                  onkeydown={(event) => {
                    if (event.key === "Enter") stuurBericht(p, kanaal);
                  }}
                />
                <button class="knop" type="button" onclick={() => stuurBericht(p, kanaal)}>
                  {t("hoofdkwartier.speler.stuur")}
                </button>
              </div>
            </div>
          {/if}
        {/if}

        {#if melding[p.id]}
          <p class="waarschuwing" role="status">{melding[p.id]}</p>
        {/if}
      </section>
    {/each}
  </div>
{/if}

<style>
  .hq-speler {
    display: grid;
    gap: 1.75rem;
    min-inline-size: 0;
  }

  .hq-kamer {
    display: grid;
    gap: 1.25rem;
    min-inline-size: 0;
  }

  .hq-kop {
    display: flex;
    flex-wrap: wrap;
    align-items: start;
    justify-content: space-between;
    gap: 0.75rem;
  }

  h2 {
    margin: 0.2rem 0 0;
    font-size: 1.5rem;
  }

  .meta {
    color: var(--thema-accent);
    font-family: var(--thema-font-cijfers);
    font-size: 0.75rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  .welkom {
    margin: 0;
    max-inline-size: 40rem;
    line-height: 1.6;
  }

  .mededelingen {
    display: grid;
    gap: 0.5rem;
    padding: 0.9rem 1rem;
    border-left: 4px solid var(--thema-accent);
    border-radius: 0.6rem;
    background: color-mix(in srgb, var(--thema-accent) 12%, transparent);
  }

  .mededelingen p {
    margin: 0;
    overflow-wrap: anywhere;
  }

  .voorbeeld {
    position: relative;
    overflow: hidden;
    aspect-ratio: 4 / 3;
    border-radius: 0.8rem;
    background: #0a0c0a;
  }

  .voorbeeld.is-scherm {
    aspect-ratio: 16 / 9;
  }

  .rec {
    position: absolute;
    top: 0.6rem;
    left: 0.6rem;
    padding: 0.2rem 0.5rem;
    border-radius: 999px;
    background: #c22;
    color: white;
    font-family: var(--thema-font-cijfers);
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.06em;
  }

  .acties,
  .kanalen,
  .statussen,
  .chat-invoer {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    min-inline-size: 0;
  }

  .hq-deel {
    display: grid;
    gap: 0.6rem;
    padding: 1rem;
    border-radius: 0.8rem;
    background: var(--thema-paneel-2);
    min-inline-size: 0;
  }

  .hq-label {
    margin: 0;
    font-weight: 700;
  }

  .kanaal,
  .status {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    min-block-size: 2.75rem;
    padding: 0.5rem 0.85rem;
    border: 1px solid color-mix(in srgb, var(--thema-tekst) 22%, transparent);
    border-radius: 999px;
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }

  .kanaal.is-aktief,
  .status.is-aktief {
    border-color: var(--kanaal-kleur, var(--thema-accent));
    background: color-mix(
      in srgb,
      var(--kanaal-kleur, var(--thema-accent)) 18%,
      transparent
    );
  }

  .kanaal:disabled {
    cursor: default;
    opacity: 0.8;
  }

  .stip {
    inline-size: 0.6rem;
    block-size: 0.6rem;
    border-radius: 999px;
    background: var(--kanaal-kleur, var(--thema-accent));
  }

  .notitie {
    margin: 0;
    padding: 0.6rem 0.8rem;
    border-left: 3px solid var(--thema-accent);
    background: color-mix(in srgb, var(--thema-accent) 8%, transparent);
    overflow-wrap: anywhere;
  }

  .kanaal-status {
    margin: 0;
    padding: 0.6rem 0.8rem;
    border-radius: 0.6rem;
    background: color-mix(in srgb, var(--thema-accent) 16%, transparent);
    font-weight: 700;
    overflow-wrap: anywhere;
  }

  .berichten {
    display: grid;
    gap: 0.5rem;
    max-block-size: 14rem;
    overflow-y: auto;
  }

  .berichten p {
    margin: 0;
    padding: 0.5rem 0.7rem;
    border-radius: 0.6rem;
    background: var(--thema-paneel);
    overflow-wrap: anywhere;
  }

  .berichten p.is-eigen {
    border-left: 3px solid var(--thema-accent);
  }

  .van {
    display: block;
    font-size: 0.75rem;
    font-weight: 700;
    color: var(--thema-tekst-zwak);
  }

  .chat-invoer input {
    flex: 1 1 12rem;
    min-inline-size: 0;
  }

  .chip {
    display: inline-flex;
    align-items: center;
    padding: 0.25rem 0.6rem;
    border-radius: 999px;
    background: color-mix(in srgb, var(--thema-accent) 14%, transparent);
    font-size: 0.8rem;
  }

  .chip.is-dicht {
    background: color-mix(in srgb, var(--thema-waarschuwing) 18%, transparent);
  }

  .goed {
    margin: 0;
    color: var(--thema-accent);
  }

  .gevaar {
    border-color: color-mix(in srgb, var(--thema-waarschuwing) 55%, transparent);
    color: var(--thema-waarschuwing);
  }

  .waarschuwing {
    margin: 0;
    color: var(--thema-waarschuwing);
  }
</style>
