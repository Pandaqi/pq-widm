<script lang="ts">
  import "./teksten/media-ui-lader";
  import { t } from "../core/i18n";
  import type {
    FotomuurItem,
    MediaDefinitie,
    MediaMoment,
    MediaSamenvatting,
    MediaState,
  } from "../core/media";

  interface Props {
    definitie: MediaDefinitie;
    stand: MediaState;
    samenvatting: MediaSamenvatting;
    fotomuur: FotomuurItem[];
    fotomuurTotaal?: number;
    projectie?: boolean;
    /** Het scherm toont alleen; de host bedient. */
    bedienbaar?: boolean;
    /** Het scherm speelt geen geluid; de host houdt het geluid. */
    gedempt?: boolean;
    voorbeeld?: boolean;
    videoEl?: HTMLVideoElement | null;
    url: (pad: string) => string | undefined;
    fotomuurUrl: (item: FotomuurItem) => string | undefined;
    onOpen: (moment: MediaMoment) => void;
  }

  let {
    definitie,
    stand,
    samenvatting,
    fotomuur,
    fotomuurTotaal = 0,
    projectie = false,
    bedienbaar = true,
    gedempt = false,
    voorbeeld = false,
    videoEl = $bindable(null),
    url,
    fotomuurUrl,
    onOpen,
  }: Props = $props();

  const leaderUrl = $derived(url(definitie.leader));
  const muziekUrl = $derived(url(definitie.muziek));
  const ondertitelUrl = $derived(url(definitie.ondertitels));
  let videoFouten = $state<Record<string, boolean>>({});
  let momentVideo = $state<HTMLVideoElement | null>(null);
  let laatsteVideoSleutel = "";

  $effect(() => {
    const sleutel = `${definitie.leader}|${stand.actief ?? ""}`;
    if (sleutel === laatsteVideoSleutel) return;
    laatsteVideoSleutel = sleutel;
    videoFouten = {};
  });

  $effect(() => {
    if (!gedempt || !momentVideo) return;
    if (stand.bezig && !stand.gepauzeerd) {
      void momentVideo.play().catch(() => {});
    }
  });

  function videoFout(id: string): void {
    videoFouten = { ...videoFouten, [id]: true };
  }

  function klok(ms: number): string {
    const totaal = Math.max(0, Math.floor(ms / 1000));
    const minuten = Math.floor(totaal / 60);
    const seconden = totaal % 60;
    return `${String(minuten).padStart(2, "0")}:${String(seconden).padStart(2, "0")}`;
  }

  function countdown(moment: MediaMoment): string {
    if (!moment.duur) return klok(0);
    const verstreken = Math.max(0, stand.tijd - moment.op);
    return klok(Math.max(0, moment.duur - verstreken));
  }
</script>

<div
  class="stage"
  class:zwart={stand.zwart}
  class:vol={samenvatting.moment?.soort === "RoodGroen"}
  class:projectie
  class:voorbeeld
  style:--bg={samenvatting.kleuren.achtergrond}
  style:--fg={samenvatting.kleuren.tekst}
  style:--accent={samenvatting.kleuren.accent}
>
  {#if stand.zwart}
    <div class="zwartvlak" aria-hidden="true"></div>
  {:else if samenvatting.moment}
    {@const moment = samenvatting.moment}
    {#if moment.soort === "RoodGroen"}
      <div class="uitslag">
        <p class="meta">{t("media.stage.uitslag")}</p>
        <h3>{moment.tekst || t("media.stage.roodGroenVraag")}</h3>
        <p>{t("media.stage.roodGroenUitleg")}</p>
      </div>
    {:else if moment.soort === "Countdown"}
      <div class="aftelling">
        <p class="meta">{moment.naam}</p>
        <p class="cijfers" aria-live="polite">{countdown(moment)}</p>
        {#if moment.tekst}<p>{moment.tekst}</p>{/if}
      </div>
    {:else if moment.soort === "Fotomuur"}
      <div class="fotomuur">
        <p class="meta">{moment.naam}</p>
        {#if fotomuur.length === 0}
          <p class="leeg">{t("media.stage.geenFotos")}</p>
        {:else}
          <ul>
            {#each fotomuur as item (item.id)}
              {@const bron = fotomuurUrl(item)}
              <li>
                <figure>
                  {#if !bron || videoFouten[`foto-${item.id}`]}
                    <div class="plaats" role="img" aria-label={item.alt}>
                      <span>{item.bestandsnaam}</span>
                      {#if videoFouten[`foto-${item.id}`]}
                        <span>{t("media.stage.videoFout")}</span>
                      {/if}
                    </div>
                  {:else if item.soort === "video"}
                    <!-- De figcaption hieronder is het tekstalternatief. -->
                    <!-- svelte-ignore a11y_media_has_caption -->
                    <video
                      src={bron}
                      controls
                      playsinline
                      muted={gedempt}
                      aria-label={item.alt}
                      onerror={() => videoFout(`foto-${item.id}`)}
                    ></video>
                  {:else}
                    <img src={bron} alt={item.alt} />
                  {/if}
                  <figcaption>{item.alt}</figcaption>
                </figure>
              </li>
            {/each}
          </ul>
        {/if}
        {#if fotomuurTotaal > fotomuur.length}
          <p class="leeg">
            {t("media.stage.fotomuurTeller", {
              aantal: fotomuur.length,
              totaal: fotomuurTotaal,
            })}
          </p>
        {/if}
      </div>
    {:else if !stand.geopend.includes(moment.id)}
      <div class="dicht">
        <p class="meta">{t("media.stage.nogDicht")}</p>
        <h3>{moment.naam}</h3>
        <p>
          {moment.op >= 0
            ? t("media.stage.briefOpent", {
                aantal: Math.max(1, Math.ceil(moment.op / 1000)),
              })
            : t("media.stage.briefHandmatig")}
        </p>
        {#if bedienbaar}
          <button class="knop knop--primair" type="button" onclick={() => onOpen(moment)}>
            {t("media.stage.openBrief")}
          </button>
        {/if}
      </div>
    {:else}
      <figure class="brief">
        {#if url(moment.video) && !videoFouten[moment.id]}
          <!-- De figcaption hieronder is het tekstalternatief. -->
          <!-- svelte-ignore a11y_media_has_caption -->
          <video
            bind:this={momentVideo}
            src={url(moment.video)}
            controls
            playsinline
            muted={gedempt}
            aria-label={moment.alt}
            onerror={() => videoFout(moment.id)}
          ></video>
        {:else if url(moment.beeld)}
          <img src={url(moment.beeld)} alt={moment.alt} />
        {:else}
          <div class="plaats" role="img" aria-label={moment.alt || moment.naam}>
            <span>{moment.beeld || moment.video || moment.naam}</span>
            {#if moment.video && videoFouten[moment.id]}
              <span>{t("media.stage.videoFout")}</span>
            {/if}
          </div>
        {/if}
        <figcaption>{moment.alt || moment.tekst || moment.naam}</figcaption>
      </figure>
    {/if}
  {:else if leaderUrl && !videoFouten.leader}
    <div class="leader">
      <!-- De ondertitels en het tekstalternatief staan in dit blok. -->
      <!-- svelte-ignore a11y_media_has_caption -->
      <video
        bind:this={videoEl}
        src={leaderUrl}
        playsinline
        preload="metadata"
        muted={projectie || gedempt}
        aria-label={t("media.stage.leaderAria", { naam: definitie.naam })}
        onerror={() => videoFout("leader")}
      >
        {#if ondertitelUrl}
          <track
            kind="captions"
            src={ondertitelUrl}
            srclang="nl"
            label="Nederlands"
          />
        {/if}
      </video>
      {#if stand.ondertitels && samenvatting.ondertitel}
        <p class="ondertitel">{samenvatting.ondertitel}</p>
      {/if}
    </div>
  {:else if leaderUrl}
    <div class="plaats" role="img" aria-label={t("media.stage.leaderFoutAria")}>
      <p class="meta">{t("media.stage.videoNietGeladen")}</p>
      <p>{definitie.leader.split("/").pop()}</p>
      <p>{t("media.stage.videoFoutUitleg")}</p>
    </div>
  {:else if muziekUrl}
    <div class="muziek">
      <p class="meta">{t("media.stage.muziek")}</p>
      <h3>{definitie.naam}</h3>
      <p>{definitie.muziek.split("/").pop()}</p>
      <p class="bezig">{t("media.stage.muziekSpeelt")}</p>
    </div>
  {:else}
    <div class="plaats" role="img" aria-label={t("media.stage.geenLeaderAria")}>
      <p class="meta">{t("media.stage.geenLeader")}</p>
      <p>
        {definitie.leader
          ? definitie.leader.split("/").pop()
          : t("media.stage.leaderTip")}
      </p>
    </div>
  {/if}
</div>

<style>
  .stage {
    position: relative;
    display: grid;
    place-items: center;
    min-height: 16rem;
    aspect-ratio: 16 / 9;
    max-height: 70vh;
    overflow: hidden;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.75rem;
    background: var(--bg);
    color: var(--fg);
    text-align: center;
  }

  .stage.voorbeeld {
    max-height: 44vh;
  }

  .stage.projectie {
    position: fixed;
    inset: 0;
    min-height: 0;
    max-height: none;
    aspect-ratio: auto;
    border: 0;
    border-radius: 0;
  }

  .stage.zwart {
    background: #000;
  }

  .stage.vol {
    aspect-ratio: auto;
    min-height: 22rem;
  }

  .leader {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
  }

  .leader video {
    width: 100%;
    height: 100%;
    object-fit: contain;
    background: #000;
  }

  .ondertitel {
    position: absolute;
    bottom: 1rem;
    left: 50%;
    max-width: min(90%, 52rem);
    margin: 0;
    padding: 0.45rem 0.8rem;
    transform: translateX(-50%);
    border-radius: 0.45rem;
    background: rgb(0 0 0 / 80%);
    color: #fff;
    font-size: clamp(0.95rem, 2vw, 1.35rem);
    line-height: 1.4;
  }

  .muziek,
  .dicht,
  .uitslag,
  .aftelling,
  .fotomuur,
  .brief,
  .plaats {
    padding: 1.5rem;
    max-width: 100%;
  }

  .stage h3 {
    margin: 0.3rem 0 0.8rem;
    font-size: clamp(1.4rem, 4vw, 2.6rem);
  }

  .uitslag h3 {
    font-size: clamp(2rem, 7vw, 4.5rem);
  }

  .aftelling .cijfers {
    margin: 0.2rem 0;
    font-family: var(--thema-font-cijfers);
    font-size: clamp(3rem, 14vw, 9rem);
    font-weight: 700;
    line-height: 1;
  }

  .meta {
    margin: 0;
    color: var(--accent);
    font-family: var(--thema-font-cijfers);
    font-size: 0.8rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  .plaats {
    display: grid;
    gap: 0.4rem;
    place-items: center;
    width: min(100%, 34rem);
    border: 1px dashed var(--accent);
    border-radius: 0.6rem;
    color: var(--fg);
  }

  .plaats span {
    overflow-wrap: anywhere;
  }

  .brief img,
  .brief video {
    display: block;
    max-width: 100%;
    max-height: 60vh;
    margin: 0 auto;
    border-radius: 0.5rem;
  }

  .brief figcaption {
    margin-top: 0.7rem;
    color: var(--fg);
  }

  .fotomuur {
    width: 100%;
  }

  .fotomuur ul {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
    gap: 1rem;
    margin: 0.8rem 0 0;
    padding: 0;
    list-style: none;
  }

  .fotomuur figure {
    margin: 0;
  }

  .fotomuur img,
  .fotomuur video {
    display: block;
    width: 100%;
    aspect-ratio: 4 / 3;
    object-fit: cover;
    border-radius: 0.5rem;
    background: #000;
  }

  .fotomuur figcaption {
    margin-top: 0.35rem;
    font-size: 0.85rem;
  }

  .fotomuur .plaats {
    width: 100%;
    aspect-ratio: 4 / 3;
  }

  .leeg {
    color: var(--fg);
  }

  @media (max-width: 720px) {
    .stage {
      aspect-ratio: auto;
      min-height: 15rem;
      padding: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .ondertitel {
      transition: none;
    }
  }
</style>
