<script lang="ts">
  import { onMount } from "svelte";
  import { t } from "../core/i18n";
  import {
    MediaOntvanger,
    isMediaChunk,
    magMediaBestandVan,
  } from "../core/media";
  import {
    isKamerId,
    isKamerSnapshot,
    maakKamer,
    normaliseerKamerId,
    type Bericht,
    type Kamer,
    type KamerSnapshot,
    type Verbindingsstatus,
  } from "../core/verbinding";
  import { apparaatId, kamerUitUrl } from "./kamer-opslag";
  import {
    berichtData,
    sessieStatusLabel,
    verbindingsStatusLabel,
  } from "./verbinding-weergave";
  import TestScherm from "./TestScherm.svelte";
  import SchermWeergave from "./SchermWeergave.svelte";
  import ExecutieWeergave from "./ExecutieWeergave.svelte";
  import TimerWeergave from "./TimerWeergave.svelte";
  import CodeWeergave from "./CodeWeergave.svelte";
  import SpelleiderWeergave from "./SpelleiderWeergave.svelte";
  import MediaWeergave from "./MediaWeergave.svelte";
  import type { PakketRecord } from "./types";
  import { ontgrendelGeluid, stopGeluid } from "./geluid";
  import "./teksten/sessie";
  import "./teksten/verbinding";
  import "./teksten/schermen";
  import "./teksten/executie";

  interface Props {
    alleenLokaal: boolean;
    mediaVanSpelers?: boolean;
    pakketten?: PakketRecord[];
  }

  let {
    alleenLokaal,
    mediaVanSpelers = false,
    pakketten = [],
  }: Props = $props();

  type Fase = "code" | "verbinden" | "wacht" | "binnen" | "fout";

  let fase = $state<Fase>("code");
  let code = $state("");
  let codeInvoer = $state("");
  let codeFout = $state("");
  let sessie = $state<KamerSnapshot | null>(null);
  let fout = $state("");
  let status = $state<Verbindingsstatus>("offline");
  let verbinding = $state<Kamer | null>(null);
  let opschonen: Array<() => void> = [];
  let timer: ReturnType<typeof setTimeout> | null = null;
  let herverbindTimer: ReturnType<typeof setTimeout> | null = null;
  let halloTimer: ReturnType<typeof setInterval> | null = null;
  let vernietigd = false;
  let volledig = $state(false);
  let executieQuery = $state(false);
  const toonExecutie = $derived(executieQuery || sessie?.testExecutie === true);
  let wakker: { release(): Promise<void> } | null = null;
  let bestandUrls = $state<Record<string, string>>({});
  let hostPeerId = $state("");
  const mediaOntvanger = new MediaOntvanger();

  let statusLabel = $derived(verbindingsStatusLabel(status));
  let sessieStatus = $derived(sessie ? sessieStatusLabel(sessie.status) : "");
  let inShow = $derived(
    Boolean(
      sessie?.show ||
        sessie?.executie ||
        sessie?.timer ||
        sessie?.code ||
        sessie?.codeScherm ||
        sessie?.spelleider ||
        sessie?.media,
    ),
  );

  const mediaPakket = $derived(
    sessie?.media
      ? pakketten.find((pakket) => pakket.naam === sessie?.pakketNaam)
      : undefined,
  );

  onMount(() => {
    executieQuery =
      new URLSearchParams(window.location.search).get("executie") === "1";
    const uitUrl = kamerUitUrl();
    const ruw = new URLSearchParams(window.location.search).get("kamer");
    if (ruw && !uitUrl) codeFout = t("verbinding.scherm.codeFout");
    if (uitUrl) {
      code = uitUrl;
      verbind(uitUrl);
    }
    const opVolledig = () => {
      volledig = Boolean(document.fullscreenElement);
    };
    const opZichtbaar = () => {
      if (document.visibilityState === "visible" && fase === "binnen") {
        void houdWakker();
      }
    };
    document.addEventListener("fullscreenchange", opVolledig);
    document.addEventListener("visibilitychange", opZichtbaar);
    return () => {
      vernietigd = true;
      document.removeEventListener("fullscreenchange", opVolledig);
      document.removeEventListener("visibilitychange", opZichtbaar);
      stop();
    };
  });

  function stop(): void {
    stopHalloHerhaling();
    if (timer) clearTimeout(timer);
    timer = null;
    if (herverbindTimer) clearTimeout(herverbindTimer);
    herverbindTimer = null;
    for (const fn of opschonen) fn();
    opschonen = [];
    verbinding?.sluit();
    verbinding = null;
    status = "offline";
    hostPeerId = "";
    for (const url of Object.values(bestandUrls)) URL.revokeObjectURL(url);
    bestandUrls = {};
    mediaOntvanger.wis();
    stopGeluid();
    void laatWakker();
  }

  function verbind(kamerCode: string): void {
    stop();
    const schoon = normaliseerKamerId(kamerCode);
    if (!isKamerId(schoon)) {
      fase = "code";
      codeFout = t("verbinding.scherm.codeFout");
      return;
    }
    code = schoon;
    codeFout = "";
    fout = "";
    fase = "verbinden";
    const kamer = maakKamer({
      id: schoon,
      rol: "scherm",
      apparaat: apparaatId(),
      alleenLokaal,
    });
    verbinding = kamer;
    status = kamer.status();
    let halloKlaar = false;
    opschonen.push(
      kamer.opStatus((nieuw) => {
        status = nieuw;
        // Wacht tot een transport luistert. Anders gaat de hallo verloren.
        if (!halloKlaar && nieuw !== "offline") {
          halloKlaar = true;
          kamer.stuur("hallo", {});
        }
        if (nieuw === "verbroken") {
          planHerverbinden();
        } else if (herverbindTimer) {
          clearTimeout(herverbindTimer);
          herverbindTimer = null;
        }
      }),
    );
    opschonen.push(kamer.opBericht(verwerk));
    startHalloHerhaling();
    timer = setTimeout(() => {
      if (fase === "verbinden") {
        fase = "fout";
        fout = t("verbinding.scherm.wacht");
      }
    }, 8000);
  }

  function stopHalloHerhaling(): void {
    if (halloTimer) clearInterval(halloTimer);
    halloTimer = null;
  }

  /**
   * Het scherm herhaalt zijn hallo zolang het wacht. Een verloren welkom of
   * een host die net herlaadt mag het scherm niet laten hangen.
   */
  function startHalloHerhaling(): void {
    stopHalloHerhaling();
    halloTimer = setInterval(() => {
      if (!verbinding) {
        stopHalloHerhaling();
        return;
      }
      if (fase !== "verbinden" && fase !== "wacht") {
        stopHalloHerhaling();
        return;
      }
      verbinding.stuur("hallo", {});
    }, 1500);
  }

  /**
   * Een verloren verbinding herstelt zichzelf. De kamer hergebruikt dezelfde
   * code en de spelleider stuurt meteen de huidige scène weer mee.
   */
  function planHerverbinden(): void {
    if (vernietigd || herverbindTimer || fase !== "binnen") return;
    herverbindTimer = setTimeout(() => {
      herverbindTimer = null;
      if (!vernietigd && fase === "binnen") verbind(code);
    }, 4000);
  }

  function verwerk(bericht: Bericht): void {
    const data = berichtData(bericht);

    if (bericht.soort === "gebeurtenis") {
      if (data.actie === "media:bestand") {
        if (!magMediaBestandVan(bericht.van, hostPeerId, mediaVanSpelers)) {
          return;
        }
        ontvangMediaBestand(data);
      }
      return;
    }

    if (bericht.soort === "welkom") {
      if (data.ok === false) {
        stopHalloHerhaling();
        if (timer) clearTimeout(timer);
        timer = null;
        fase = "fout";
        fout = t("verbinding.scherm.wachtGoedkeuring");
        return;
      }
      if (data.wacht === true) {
        if (timer) clearTimeout(timer);
        timer = null;
        fase = "wacht";
        return;
      }
      if (data.ok === true) {
        stopHalloHerhaling();
        if (isKamerSnapshot(data.sessie)) {
          sessie = data.sessie;
          hostPeerId = bericht.van;
        }
        if (timer) clearTimeout(timer);
        timer = null;
        fase = "binnen";
        void houdWakker();
        return;
      }
    }

    if (bericht.soort === "stand" && isKamerSnapshot(bericht.data)) {
      stopHalloHerhaling();
      sessie = bericht.data;
      if (fase !== "binnen") {
        fase = "binnen";
        void houdWakker();
      }
    }
  }

  function kiesCode(event: SubmitEvent): void {
    event.preventDefault();
    verbind(codeInvoer);
  }

  async function houdWakker(): Promise<void> {
    if (typeof navigator === "undefined") return;
    const wakeLock = (
      navigator as unknown as {
        wakeLock?: { request(type: "screen"): Promise<{ release(): Promise<void> }> };
      }
    ).wakeLock;
    if (!wakeLock || wakker) return;
    try {
      wakker = await wakeLock.request("screen");
    } catch {
      // De browser mag de aanvraag weigeren; het scherm blijft gewoon staan.
    }
  }

  async function laatWakker(): Promise<void> {
    const oud = wakker;
    wakker = null;
    await oud?.release().catch(() => {});
  }

  async function volledigScherm(): Promise<void> {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // De browser mag fullscreen weigeren; het scherm blijft gewoon staan.
    }
  }

  function ontvangMediaBestand(data: Record<string, unknown>): void {
    if (!isMediaChunk(data)) return;
    if (bestandUrls[data.id]) return;
    const bytes = mediaOntvanger.voegToe(data);
    if (!bytes) return;
    const url = URL.createObjectURL(
      new Blob([bytes as BlobPart], { type: data.mime }),
    );
    bestandUrls = { ...bestandUrls, [data.id]: url };
  }

  $effect(() => {
    if (sessie?.media) return;
    if (Object.keys(bestandUrls).length === 0) return;
    for (const url of Object.values(bestandUrls)) URL.revokeObjectURL(url);
    bestandUrls = {};
    mediaOntvanger.wis();
  });

  function projectieKlik(): void {
    // De eerste klik ontgrendelt geluid en zet het scherm in volledig beeld.
    void ontgrendelGeluid();
    if (!document.fullscreenElement) void volledigScherm();
  }

  function startProjectie(): void {
    void ontgrendelGeluid();
    void volledigScherm();
  }
</script>

<section
  class="scherm-pagina"
  class:in-show={inShow}
  aria-labelledby={inShow ? undefined : "scherm-kop"}
>
  {#if fase === "binnen" && sessie}
    {#if sessie.media}
      <div
        class="projectie"
        class:is-volledig={volledig}
        role="button"
        tabindex="0"
        aria-label={t("schermen.volledig")}
        onclick={projectieKlik}
        onkeydown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            projectieKlik();
          }
        }}
      >
        <MediaWeergave
          projectie={sessie.media}
          installatieId={mediaPakket?.id}
          bestanden={bestandUrls}
        />
        {#if status === "verbroken" || status === "verzwakt" || status === "offline"}
          <p class="projectie-wacht" role="status">{t("schermen.wacht")}</p>
        {/if}
      </div>
      {#if !volledig}
        <div class="projectie-hint">
          <span>{t("schermen.volledig.hint")}</span>
          <button class="knop knop--primair" type="button" onclick={startProjectie}>
            {t("schermen.volledig")}
          </button>
        </div>
      {/if}
    {:else if sessie.spelleider}
      <div
        class="projectie"
        class:is-volledig={volledig}
        role="button"
        tabindex="0"
        aria-label={t("schermen.volledig")}
        onclick={projectieKlik}
        onkeydown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            projectieKlik();
          }
        }}
      >
        <SpelleiderWeergave projectie={sessie.spelleider} />
        {#if status === "verbroken" || status === "verzwakt" || status === "offline"}
          <p class="projectie-wacht" role="status">{t("schermen.wacht")}</p>
        {/if}
      </div>
      {#if !volledig}
        <div class="projectie-hint">
          <span>{t("schermen.volledig.hint")}</span>
          <button class="knop knop--primair" type="button" onclick={startProjectie}>
            {t("schermen.volledig")}
          </button>
        </div>
      {/if}
    {:else if sessie.executie}
      <div
        class="projectie"
        class:is-volledig={volledig}
        role="button"
        tabindex="0"
        aria-label={t("schermen.volledig")}
        onclick={projectieKlik}
        onkeydown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            projectieKlik();
          }
        }}
      >
        <ExecutieWeergave projectie={sessie.executie} />
        {#if status === "verbroken" || status === "verzwakt" || status === "offline"}
          <p class="projectie-wacht" role="status">{t("schermen.wacht")}</p>
        {/if}
      </div>
      {#if !volledig}
        <div class="projectie-hint">
          <span>{t("schermen.volledig.hint")}</span>
          <button class="knop knop--primair" type="button" onclick={startProjectie}>
            {t("schermen.volledig")}
          </button>
        </div>
      {/if}
    {:else if sessie.codeScherm}
      <div
        class="projectie"
        class:is-volledig={volledig}
        role="button"
        tabindex="0"
        aria-label={t("schermen.volledig")}
        onclick={projectieKlik}
        onkeydown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            projectieKlik();
          }
        }}
      >
        <SchermWeergave show={sessie.codeScherm} timer={sessie.timer} />
        {#if status === "verbroken" || status === "verzwakt" || status === "offline"}
          <p class="projectie-wacht" role="status">{t("schermen.wacht")}</p>
        {/if}
      </div>
      {#if !volledig}
        <div class="projectie-hint">
          <span>{t("schermen.volledig.hint")}</span>
          <button class="knop knop--primair" type="button" onclick={startProjectie}>
            {t("schermen.volledig")}
          </button>
        </div>
      {/if}
    {:else if sessie.code}
      <div
        class="projectie"
        class:is-volledig={volledig}
        role="button"
        tabindex="0"
        aria-label={t("schermen.volledig")}
        onclick={projectieKlik}
        onkeydown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            projectieKlik();
          }
        }}
      >
        <CodeWeergave projectie={sessie.code} />
        {#if status === "verbroken" || status === "verzwakt" || status === "offline"}
          <p class="projectie-wacht" role="status">{t("schermen.wacht")}</p>
        {/if}
      </div>
      {#if !volledig}
        <div class="projectie-hint">
          <span>{t("schermen.volledig.hint")}</span>
          <button class="knop knop--primair" type="button" onclick={startProjectie}>
            {t("schermen.volledig")}
          </button>
        </div>
      {/if}
    {:else if sessie.timer}
      <div
        class="projectie"
        class:is-volledig={volledig}
        role="button"
        tabindex="0"
        aria-label={t("schermen.volledig")}
        onclick={projectieKlik}
        onkeydown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            projectieKlik();
          }
        }}
      >
        <TimerWeergave projectie={sessie.timer} />
        {#if status === "verbroken" || status === "verzwakt" || status === "offline"}
          <p class="projectie-wacht" role="status">{t("schermen.wacht")}</p>
        {/if}
      </div>
      {#if !volledig}
        <div class="projectie-hint">
          <span>{t("schermen.volledig.hint")}</span>
          <button class="knop knop--primair" type="button" onclick={startProjectie}>
            {t("schermen.volledig")}
          </button>
        </div>
      {/if}
    {:else if sessie.show}
      <div
        class="projectie"
        class:is-volledig={volledig}
        role="button"
        tabindex="0"
        aria-label={t("schermen.volledig")}
        onclick={projectieKlik}
        onkeydown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            projectieKlik();
          }
        }}
      >
        <SchermWeergave show={sessie.show} uitslag={sessie.uitslag} timer={sessie.timer} />
        {#if status === "verbroken" || status === "verzwakt" || status === "offline"}
          <p class="projectie-wacht" role="status">{t("schermen.wacht")}</p>
        {/if}
      </div>
      {#if !volledig}
        <div class="projectie-hint">
          <span>{t("schermen.volledig.hint")}</span>
          <button class="knop knop--primair" type="button" onclick={startProjectie}>
            {t("schermen.volledig")}
          </button>
        </div>
      {/if}
    {:else}
      <div class="scherm-balk">
        <span class="meta">{statusLabel}</span>
        <button class="knop knop--klein" type="button" onclick={volledigScherm}>
          {t("verbinding.scherm.volledig")}
        </button>
      </div>
      {#if sessie.test}
        <TestScherm
          test={sessie.test}
          uitslag={sessie.uitslag}
          klaar={sessie.testKlaar ?? 0}
          aantal={sessie.spelers.length}
          executie={toonExecutie}
        />
      {:else}
        <div class="scherm-vlak">
          <h1 id="scherm-kop">{sessie.naam}</h1>
          <p class="scherm-status">{sessieStatus}</p>
          <p class="scherm-telling">
            {t("verbinding.scherm.spelers", { aantal: sessie.spelers.length })}
            <span aria-hidden="true">·</span>
            {t("verbinding.scherm.resultaten", { aantal: sessie.resultaten })}
          </p>
          {#if status === "verbroken" || status === "verzwakt"}
            <p class="scherm-waarschuwing" role="status">{statusLabel}</p>
          {/if}
        </div>
      {/if}
    {/if}
  {:else if fase === "code"}
    <div class="scherm-start">
      <span class="meta">{t("verbinding.scherm.meta")}</span>
      <h1 id="scherm-kop">{t("verbinding.scherm.titel")}</h1>
      <p>{t("verbinding.scherm.intro")}</p>
      <form class="scherm-form" onsubmit={kiesCode}>
        <label for="scherm-code">{t("verbinding.scherm.code")}</label>
        <input
          id="scherm-code"
          type="text"
          inputmode="text"
          autocomplete="off"
          autocapitalize="characters"
          maxlength="6"
          bind:value={codeInvoer}
          placeholder="4F7K2M"
        />
        <button class="knop knop--primair" type="submit">
          {t("verbinding.scherm.verbinden")}
        </button>
        {#if codeFout}
          <p class="scherm-waarschuwing" role="status">{codeFout}</p>
        {/if}
      </form>
    </div>
  {:else if fase === "fout"}
    <div class="scherm-start">
      <span class="meta">{t("verbinding.scherm.meta")}</span>
      <h1 id="scherm-kop">{t("verbinding.scherm.titel")}</h1>
      <p class="scherm-waarschuwing">{fout}</p>
      <div class="acties">
        <button class="knop knop--primair" type="button" onclick={() => verbind(code)}>
          {t("verbinding.scherm.opnieuw")}
        </button>
        <button class="knop" type="button" onclick={() => (fase = "code")}>
          {t("verbinding.scherm.code")}
        </button>
      </div>
    </div>
  {:else}
    <div class="scherm-start" aria-live="polite">
      <span class="meta">{t("verbinding.scherm.meta")}</span>
      <h1 id="scherm-kop">{t("verbinding.scherm.wacht")}</h1>
      <p>
        {fase === "wacht"
          ? t("verbinding.scherm.wachtGoedkeuring")
          : statusLabel}
      </p>
      <div class="acties">
        <button class="knop" type="button" onclick={() => verbind(code)}>
          {t("verbinding.scherm.opnieuw")}
        </button>
      </div>
    </div>
  {/if}
</section>

<style>
  .scherm-pagina {
    display: grid;
    gap: 1rem;
    min-height: 72vh;
    min-width: 0;
  }

  .scherm-pagina.in-show {
    min-height: 100vh;
    gap: 0;
  }

  .projectie {
    position: relative;
    display: flex;
    inline-size: 100%;
    min-block-size: 100vh;
    background: var(--thema-scherm-achtergrond);
    cursor: pointer;
  }

  .projectie.is-volledig {
    cursor: none;
  }

  .projectie-wacht {
    position: absolute;
    inset-inline: 0;
    inset-block-end: 1.5rem;
    margin: 0 auto;
    inline-size: fit-content;
    padding: 0.5rem 1.1rem;
    border-radius: 999px;
    background: color-mix(in srgb, var(--thema-scherm-achtergrond) 80%, #ffffff);
    color: var(--thema-scherm-tekst);
    font-size: 0.95rem;
    text-align: center;
  }

  .projectie-hint {
    position: fixed;
    inset-block-end: 1rem;
    inset-inline: 1rem;
    z-index: 5;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    padding: 0.75rem 1rem;
    border-radius: 0.75rem;
    background: color-mix(in srgb, var(--thema-scherm-achtergrond) 88%, #ffffff);
    color: var(--thema-scherm-tekst);
  }

  .projectie-hint span {
    font-size: 0.9rem;
  }

  .scherm-balk {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
  }

  .knop--klein {
    min-height: 2.75rem;
    padding: 0.35rem 0.65rem;
    font-size: 0.82rem;
  }

  .scherm-vlak {
    display: grid;
    place-content: center;
    gap: 0.8rem;
    min-height: 55vh;
    padding: 2rem 1rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 1rem;
    background: var(--thema-paneel);
    text-align: center;
  }

  .scherm-vlak h1 {
    margin: 0;
    font-size: clamp(2.4rem, 9vw, 6rem);
    line-height: 1.02;
    overflow-wrap: anywhere;
  }

  .scherm-status {
    margin: 0;
    color: var(--thema-accent);
    font-family: var(--thema-font-cijfers);
    font-size: clamp(1.1rem, 3vw, 1.8rem);
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }

  .scherm-telling {
    margin: 0;
    color: var(--thema-tekst-zwak);
    font-size: clamp(1rem, 2.4vw, 1.5rem);
  }

  .scherm-telling span {
    margin: 0 0.4rem;
  }

  .scherm-start {
    display: grid;
    gap: 0.8rem;
    align-content: center;
    max-inline-size: 36rem;
    margin: 0 auto;
    padding: 2rem 0;
  }

  .scherm-start h1 {
    margin: 0;
    font-size: clamp(2rem, 7vw, 4.4rem);
  }

  .scherm-form {
    display: grid;
    gap: 0.6rem;
    max-inline-size: 24rem;
  }

  .scherm-form label {
    font-weight: 700;
  }

  .scherm-form input {
    padding: 0.65rem 0.75rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.45rem;
    background: var(--thema-achtergrond);
    color: var(--thema-tekst);
    font-family: var(--thema-font-cijfers);
    font-size: 1.5rem;
    letter-spacing: 0.2em;
    text-transform: uppercase;
  }

  .scherm-waarschuwing {
    margin: 0;
    color: var(--thema-waarschuwing);
  }

  @media (max-width: 30rem) {
    .projectie-hint {
      inset-inline: 0.5rem;
      inset-block-end: 0.5rem;
    }
  }
</style>
