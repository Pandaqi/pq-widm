<script lang="ts">
  import { t } from "../core/i18n";
  import type {
    HoofdkwartierKanaalProjectie,
    HoofdkwartierProjectie,
  } from "../core/hoofdkwartier";
  import HoofdkwartierBeeld from "./HoofdkwartierBeeld.svelte";
  import { afzenderNaam } from "./afzender";

  interface EigenStream {
    stream: MediaStream;
    bron: "camera" | "scherm";
    kanaalId: string;
  }

  interface Props {
    p: HoofdkwartierProjectie;
    kanaal: HoofdkwartierKanaalProjectie | undefined;
    actief: EigenStream | undefined;
    bezig: boolean;
    melding: string;
    chatWaarde: string;
    kanalen: HoofdkwartierKanaalProjectie[];
    onChat: (waarde: string) => void;
    onCamera: () => void;
    onScherm: () => void;
    onStop: () => void;
    onTrack: (soort: "video" | "audio") => void;
    onWissel: (kanaalId: string) => void;
    onStatus: (status: string) => void;
    onBericht: () => void;
    onTrackAan: (soort: "video" | "audio") => boolean;
  }

  let {
    p,
    kanaal,
    actief,
    bezig,
    melding,
    chatWaarde,
    kanalen,
    onChat,
    onCamera,
    onScherm,
    onStop,
    onTrack,
    onWissel,
    onStatus,
    onBericht,
    onTrackAan,
  }: Props = $props();
</script>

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
                  onclick={() => onTrack("video")}
                >
                  {onTrackAan("video")
                    ? t("hoofdkwartier.speler.videoUit")
                    : t("hoofdkwartier.speler.videoAan")}
                </button>
              {/if}
              {#if actief.stream.getAudioTracks().length > 0}
                <button
                  class="knop"
                  type="button"
                  onclick={() => onTrack("audio")}
                >
                  {onTrackAan("audio")
                    ? t("hoofdkwartier.speler.audioUit")
                    : t("hoofdkwartier.speler.audioAan")}
                </button>
              {/if}
              <button
                class="knop knop--gevaar"
                type="button"
                onclick={onStop}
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
                  disabled={bezig}
                  onclick={onCamera}
                >
                  {t("hoofdkwartier.speler.cameraAan")}
                </button>
              {/if}
              {#if kanaal.bron === "scherm" || kanaal.bron === "beide"}
                <button
                  class="knop"
                  type="button"
                  disabled={bezig}
                  onclick={onScherm}
                >
                  {t("hoofdkwartier.speler.schermDelen")}
                </button>
              {/if}
            </div>
          {/if}

          <div class="hq-deel">
            <p class="hq-label">{t("hoofdkwartier.speler.jouwKanaal")}</p>
            <div class="kanalen">
              {#each kanalen as item (item.id)}
                <button
                  class="kanaal"
                  class:is-aktief={item.id === kanaal.id}
                  type="button"
                  style={`--kanaal-kleur:${item.kleur}`}
                  disabled={!p.zelfkiezen && Boolean(p.jij)}
                  onclick={() => onWissel(item.id)}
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
                    onclick={() => onStatus(status)}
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
                  value={chatWaarde}
                  oninput={(event) => onChat(event.currentTarget.value)}
                  onkeydown={(event) => {
                    if (event.key === "Enter") onBericht();
                  }}
                />
                <button class="knop" type="button" onclick={onBericht}>
                  {t("hoofdkwartier.speler.stuur")}
                </button>
              </div>
            </div>
          {/if}
        {/if}

        {#if melding}
          <p class="waarschuwing" role="status">{melding}</p>
        {/if}
      </section>
