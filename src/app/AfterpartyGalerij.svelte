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
  import Paneel from "./Paneel.svelte";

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
  import "./styles/afterparty-galerij.css";
</script>

{#snippet afterpartyGalerijActies()}
  {#if items.length > 0}
    <span class="meta teller">
      {items.length === 1
        ? t("afterparty.galerij.tellerEen")
        : t("afterparty.galerij.teller", { aantal: items.length })}
    </span>
  {/if}
{/snippet}

<Paneel
  klasse="galerij"
  id="afterparty-galerij-kop"
  titel={t("afterparty.galerij.titel")}
  boven={t("afterparty.galerij.meta")}
  icoon="oog"
  acties={afterpartyGalerijActies}
>
  <p class="meta">{t("afterparty.galerij.intro")}</p>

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
</Paneel>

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
