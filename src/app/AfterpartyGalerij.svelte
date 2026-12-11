<script lang="ts">
  import { onDestroy, tick, untrack } from "svelte";
  import { formatteerDatum, t } from "../core/i18n";
  import type { WidmSessieBestand } from "../core/formaten/sessie";
  import {
    verzamelAfterpartyMedia,
    type AfterpartyMediaItem,
  } from "./afterparty-media";
  import { leesInzendingBytes } from "./inzending-opslag";
  import { downloadBlob } from "./pakket-import";
  import "./teksten/herinneringen";
  import "./teksten/herinneringen-en-lader";

  interface Props {
    sessie: WidmSessieBestand;
  }

  let { sessie }: Props = $props();

  const items = $derived(verzamelAfterpartyMedia(sessie));
  const soortTekst = {
    foto: "afterparty.galerij.soort.foto",
    video: "afterparty.galerij.soort.video",
    audio: "afterparty.galerij.soort.audio",
  } as const;

  let adressen = $state<Record<string, string>>({});
  let presentatie = $state(false);
  let index = $state(0);
  let melding = $state("");
  let exportBezig = $state(false);
  let dialoog = $state<HTMLElement | null>(null);
  let terugNaar: HTMLElement | null = null;
  const eigenUrls: string[] = [];

  const huidig = $derived(items[index]);

  $effect(() => {
    const lijst = items;
    let levend = true;
    void laadMedia(lijst, () => levend);
    return () => {
      levend = false;
    };
  });

  $effect(() => {
    if (!presentatie) return;
    if (index > items.length - 1) index = Math.max(0, items.length - 1);
  });

  $effect(() => {
    if (!presentatie) return;
    const opToets = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        event.preventDefault();
        sluit();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        volgende();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        vorige();
      } else if (event.key === "Tab" && dialoog) {
        const knoppen = [
          ...dialoog.querySelectorAll<HTMLElement>("button:not([disabled])"),
        ];
        const eerste = knoppen[0];
        const laatste = knoppen.at(-1);
        if (!eerste || !laatste) return;
        if (event.shiftKey && document.activeElement === eerste) {
          event.preventDefault();
          laatste.focus();
        } else if (!event.shiftKey && document.activeElement === laatste) {
          event.preventDefault();
          eerste.focus();
        }
      }
    };
    window.addEventListener("keydown", opToets);
    document.body.style.overflow = "hidden";
    void tick().then(() => {
      const eerste = dialoog?.querySelector<HTMLElement>(
        "button:not([disabled])",
      );
      (eerste ?? dialoog)?.focus();
    });
    return () => {
      window.removeEventListener("keydown", opToets);
      document.body.style.overflow = "";
    };
  });

  onDestroy(() => {
    for (const url of eigenUrls) URL.revokeObjectURL(url);
  });

  async function laadMedia(
    lijst: AfterpartyMediaItem[],
    isLevend: () => boolean,
  ): Promise<void> {
    const bestaand = untrack(() => adressen);
    const nieuw: Record<string, string> = {};
    for (const item of lijst) {
      if (!isLevend()) return;
      if (bestaand[item.key]) continue;
      try {
        const blob = await leesInzendingBytes(item.id);
        if (!blob || !isLevend()) continue;
        const url = URL.createObjectURL(blob);
        eigenUrls.push(url);
        nieuw[item.key] = url;
      } catch {
        // Zonder bytes blijft de metadata zichtbaar.
      }
    }
    if (isLevend() && Object.keys(nieuw).length > 0) {
      adressen = { ...adressen, ...nieuw };
    }
  }

  function onthoudFocus(): void {
    terugNaar =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
  }

  function startPresentatie(): void {
    if (items.length === 0) return;
    onthoudFocus();
    index = 0;
    presentatie = true;
  }

  function open(item: AfterpartyMediaItem): void {
    if (items.length === 0) return;
    onthoudFocus();
    index = Math.max(
      0,
      items.findIndex((kandidaat) => kandidaat.key === item.key),
    );
    presentatie = true;
  }

  function sluit(): void {
    presentatie = false;
    terugNaar?.focus();
    terugNaar = null;
  }

  function volgende(): void {
    if (index < items.length - 1) index += 1;
  }

  function vorige(): void {
    if (index > 0) index -= 1;
  }

  function downloadNaam(item: AfterpartyMediaItem): string {
    const schoon = `${item.speler}-${item.bestandsnaam}`
      .replace(/[\\/:*?"<>|\u0000-\u001f]+/g, "-")
      .replace(/\s+/g, " ")
      .trim();
    return schoon || "media";
  }

  async function download(item: AfterpartyMediaItem): Promise<void> {
    try {
      const blob = await leesInzendingBytes(item.id);
      if (!blob) {
        melding = t("afterparty.galerij.geenBestand");
        return;
      }
      downloadBlob(blob, downloadNaam(item));
      melding = t("afterparty.galerij.klaarEen");
    } catch {
      melding = t("afterparty.galerij.geenBestand");
    }
  }

  async function downloadAlles(): Promise<void> {
    if (exportBezig) return;
    exportBezig = true;
    melding = t("afterparty.galerij.bezig");
    let gelukt = 0;
    for (const item of items) {
      try {
        const blob = await leesInzendingBytes(item.id);
        if (blob) {
          downloadBlob(blob, downloadNaam(item));
          gelukt += 1;
        }
      } catch {
        // De telling laat zien hoeveel bestanden misten.
      }
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    melding =
      gelukt === items.length
        ? t("afterparty.galerij.klaar", { aantal: gelukt })
        : t("afterparty.galerij.mist");
    exportBezig = false;
  }

  function tijd(waarde: number): string {
    const datum = new Date(waarde);
    if (Number.isNaN(datum.getTime())) return "";
    return formatteerDatum(waarde, {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  }
</script>

<section class="galerij" aria-labelledby="afterparty-galerij-kop">
  <div class="kop">
    <div class="kop-tekst">
      <span class="meta">{t("afterparty.galerij.meta")}</span>
      <h2 id="afterparty-galerij-kop">{t("afterparty.galerij.titel")}</h2>
      <p>{t("afterparty.galerij.intro")}</p>
    </div>
    {#if items.length > 0}
      <span class="meta teller">
        {items.length === 1
          ? t("afterparty.galerij.tellerEen")
          : t("afterparty.galerij.teller", { aantal: items.length })}
      </span>
    {/if}
  </div>

  {#if items.length === 0}
    <p class="leeg">{t("afterparty.galerij.leeg")}</p>
  {:else}
    <div class="acties">
      <button
        class="knop knop--primair"
        type="button"
        onclick={startPresentatie}
      >
        {t("afterparty.galerij.presentatie")}
      </button>
      <button
        class="knop"
        type="button"
        disabled={exportBezig}
        onclick={downloadAlles}
      >
        {exportBezig
          ? t("afterparty.galerij.bezig")
          : t("afterparty.galerij.downloadAlles")}
      </button>
    </div>

    {#if melding}
      <p class="melding" role="status">{melding}</p>
    {/if}

    <ul class="media-lijst">
      {#each items as item (item.key)}
        <li class="media-kaart" class:is-opname={item.bron === "opname"}>
          <button
            class="beeld-knop"
            type="button"
            onclick={() => open(item)}
            aria-label={t("afterparty.galerij.open", {
              naam: item.bestandsnaam,
            })}
          >
            {#if adressen[item.key]}
              {#if item.soort === "foto"}
                <img
                  src={adressen[item.key]}
                  alt={t("afterparty.galerij.alt", {
                    naam: item.bestandsnaam,
                    speler: item.speler,
                  })}
                  loading="lazy"
                />
              {:else if item.soort === "video"}
                <!-- svelte-ignore a11y_media_has_caption -->
                <video
                  src={adressen[item.key]}
                  muted
                  preload="metadata"
                ></video>
              {:else}
                <span class="audio-vlak" aria-hidden="true">♪</span>
              {/if}
            {:else}
              <span class="geen-beeld"
                >{t("afterparty.galerij.nietBeschikbaar")}</span
              >
            {/if}
            <span class="soort-badge">{t(soortTekst[item.soort])}</span>
          </button>

          <div class="media-tekst">
            <p class="naam">{item.bestandsnaam}</p>
            <p class="meta">
              {t("afterparty.galerij.van", { naam: item.speler })} · {tijd(
                item.tijd,
              )}
            </p>
            <p class="detail">
              {item.bron === "opname"
                ? `${t("afterparty.galerij.opname")} · `
                : ""}{item.detail ||
                t("afterparty.galerij.inzending")}
            </p>
            {#if item.cijfer !== null || item.winnaar}
              <p class="beoordeling">
                {#if item.cijfer !== null}
                  <span
                    >{t("afterparty.galerij.cijfer", {
                      cijfer: item.cijfer,
                    })}</span
                  >
                {/if}
                {#if item.winnaar}
                  <span class="winnaar"
                    >{t("afterparty.galerij.winnaar")}</span
                  >
                {/if}
              </p>
            {/if}
          </div>

          <div class="kaart-acties">
            <button class="knop" type="button" onclick={() => download(item)}>
              {t("afterparty.galerij.download")}
            </button>
          </div>
        </li>
      {/each}
    </ul>
  {/if}
</section>

{#if presentatie && huidig}
  <div
    class="presentatie"
    role="dialog"
    aria-modal="true"
    aria-labelledby="afterparty-presentatie-kop"
    tabindex="-1"
  >
    <div class="presentatie-inhoud" bind:this={dialoog} tabindex="-1">
      <header class="presentatie-kop">
        <span class="meta"
          >{index + 1} / {items.length} · {t(
            "afterparty.galerij.presentatieTitel",
          )}</span
        >
        <h2 id="afterparty-presentatie-kop">{huidig.bestandsnaam}</h2>
        <p class="presentatie-meta">
          {t("afterparty.galerij.van", { naam: huidig.speler })} ·
          {huidig.bron === "opname"
            ? `${t("afterparty.galerij.opname")} · `
            : ""}{huidig.detail || t("afterparty.galerij.inzending")}
        </p>
      </header>

      <div class="presentatie-media">
        {#if adressen[huidig.key]}
          {#if huidig.soort === "foto"}
            <img
              src={adressen[huidig.key]}
              alt={t("afterparty.galerij.alt", {
                naam: huidig.bestandsnaam,
                speler: huidig.speler,
              })}
            />
          {:else if huidig.soort === "video"}
            <!-- svelte-ignore a11y_media_has_caption -->
            <video src={adressen[huidig.key]} controls autoplay></video>
          {:else}
            <!-- svelte-ignore a11y_media_has_caption -->
            <audio src={adressen[huidig.key]} controls autoplay></audio>
          {/if}
        {:else}
          <p class="geen-beeld">{t("afterparty.galerij.geenBestand")}</p>
        {/if}
      </div>

      <div class="presentatie-acties">
        <button
          class="knop"
          type="button"
          onclick={vorige}
          disabled={index === 0}
        >
          {t("afterparty.galerij.vorige")}
        </button>
        <button
          class="knop knop--primair"
          type="button"
          onclick={volgende}
          disabled={index >= items.length - 1}
        >
          {t("afterparty.galerij.volgende")}
        </button>
        <button class="knop knop--gevaar" type="button" onclick={sluit}>
          {t("afterparty.galerij.sluit")}
        </button>
      </div>
      <p class="presentatie-hint">{t("afterparty.galerij.hint")}</p>
    </div>
  </div>
{/if}

<style>
  .galerij {
    display: grid;
    gap: 1.25rem;
    min-inline-size: 0;
  }

  .kop {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 0.75rem 1.5rem;
  }

  .kop-tekst {
    display: grid;
    gap: 0.4rem;
    min-inline-size: 0;
    max-inline-size: 48rem;
  }

  h2 {
    margin: 0;
    font-size: clamp(1.45rem, 3vw, 1.9rem);
  }

  .kop p {
    margin: 0;
    color: var(--thema-tekst-zwak);
    line-height: 1.6;
  }

  .teller {
    flex: none;
  }

  .leeg {
    margin: 0;
    color: var(--thema-tekst-zwak);
    line-height: 1.6;
  }

  .acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
  }

  .melding {
    margin: 0;
    color: var(--thema-tekst-zwak);
    font-weight: 600;
  }

  .media-lijst {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 15rem), 1fr));
    gap: 1.1rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .media-kaart {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr) auto;
    gap: 0.75rem;
    min-inline-size: 0;
    padding: 0.8rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.8rem;
    background: var(--thema-paneel);
  }

  .media-kaart.is-opname {
    border-left: 3px solid var(--thema-accent);
  }

  .beeld-knop {
    position: relative;
    display: grid;
    place-items: center;
    inline-size: 100%;
    aspect-ratio: 4 / 3;
    padding: 0;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.6rem;
    background: var(--thema-achtergrond);
    color: var(--thema-tekst);
    font: inherit;
    overflow: hidden;
    cursor: pointer;
  }

  .beeld-knop img,
  .beeld-knop video {
    inline-size: 100%;
    block-size: 100%;
    object-fit: cover;
    background: #000;
  }

  .audio-vlak {
    display: grid;
    place-items: center;
    inline-size: 4.5rem;
    block-size: 4.5rem;
    border-radius: 50%;
    background: var(--thema-accent-zacht);
    color: var(--thema-accent);
    font-size: 2rem;
  }

  .geen-beeld {
    padding: 1.5rem 1rem;
    color: var(--thema-tekst-zwak);
    text-align: center;
    font-size: 0.9rem;
  }

  .soort-badge {
    position: absolute;
    inset-block-start: 0.5rem;
    inset-inline-start: 0.5rem;
    padding: 0.2rem 0.55rem;
    border-radius: 999px;
    background: rgb(0 0 0 / 72%);
    color: #fff;
    font-size: 0.72rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .media-tekst {
    display: grid;
    gap: 0.2rem;
    align-content: start;
    min-inline-size: 0;
  }

  .naam {
    margin: 0;
    font-weight: 700;
    overflow-wrap: anywhere;
  }

  .media-tekst .meta,
  .detail {
    margin: 0;
    color: var(--thema-tekst-zwak);
    font-size: 0.82rem;
    overflow-wrap: anywhere;
  }

  .beoordeling {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin: 0.2rem 0 0;
    font-size: 0.82rem;
    font-weight: 600;
  }

  .winnaar {
    padding: 0.1rem 0.5rem;
    border-radius: 999px;
    background: var(--thema-accent);
    color: var(--thema-op-accent, #fff);
  }

  .kaart-acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .kaart-acties .knop {
    flex: 1 1 8rem;
  }

  .knop {
    min-block-size: 3rem;
  }

  .knop--gevaar {
    border-color: var(--thema-gevaar);
    color: var(--thema-gevaar);
  }

  .presentatie {
    position: fixed;
    inset: 0;
    z-index: 90;
    display: grid;
    place-items: center;
    padding: 0.75rem;
    background: color-mix(in srgb, #000 88%, transparent);
    color: #fff;
  }

  .presentatie-inhoud {
    display: grid;
    gap: 1rem;
    inline-size: min(64rem, 100%);
    max-block-size: calc(100dvh - 1.5rem);
    overflow-y: auto;
    padding: clamp(1rem, 3vw, 2rem);
    border: 1px solid rgb(255 255 255 / 22%);
    border-radius: 1rem;
    background: #121212;
    text-align: center;
  }

  .presentatie-kop {
    display: grid;
    gap: 0.35rem;
    min-inline-size: 0;
  }

  .presentatie-kop h2 {
    margin: 0;
    font-size: clamp(1.4rem, 5vw, 2.6rem);
    line-height: 1.1;
    overflow-wrap: anywhere;
  }

  .presentatie-kop .meta,
  .presentatie-meta,
  .presentatie-hint {
    margin: 0;
    color: rgb(255 255 255 / 72%);
  }

  .presentatie-media {
    display: grid;
    place-items: center;
    min-inline-size: 0;
  }

  .presentatie-media img,
  .presentatie-media video {
    max-inline-size: 100%;
    max-block-size: min(60dvh, 40rem);
    border-radius: 0.5rem;
    background: #000;
    object-fit: contain;
  }

  .presentatie-media audio {
    inline-size: 100%;
  }

  .presentatie-acties {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.6rem;
  }

  .presentatie .knop {
    min-block-size: 3rem;
    border-color: rgb(255 255 255 / 30%);
    background: transparent;
    color: #fff;
  }

  .presentatie .knop--primair {
    background: var(--thema-accent);
    color: #111;
  }

  .presentatie .knop--gevaar {
    border-color: #ff8a7a;
    color: #ff8a7a;
  }

  .presentatie .knop:disabled {
    opacity: 0.4;
  }

  .presentatie-hint {
    font-size: 0.85rem;
  }

  @media (max-width: 480px) {
    .presentatie-acties .knop {
      flex: 1 1 7rem;
    }
  }
</style>
