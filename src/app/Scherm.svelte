<script lang="ts">
  import "./styles/scherm.css";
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
  import SpelleiderProjectie from "./SpelleiderProjectie.svelte";
  import MediaWeergave from "./MediaWeergave.svelte";
  import ProjectieFrame from "./ProjectieFrame.svelte";
  import type { PakketRecord } from "./types";
  import { ontgrendelGeluid, stopGeluid } from "./geluid";
  import { maakSchermWakker } from "./scherm-wakker";
  import "./teksten/sessie";
  import "./teksten/sessie-en-lader";
  import "./teksten/verbinding";
  import "./teksten/verbinding-en-lader";
  import "./teksten/executie";
  import "./teksten/executie-en-lader";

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
  let wacht = $derived(
    status === "verbroken" || status === "verzwakt" || status === "offline",
  );
  let verbinding = $state<Kamer | null>(null);
  let opschonen: Array<() => void> = [];
  let timer: ReturnType<typeof setTimeout> | null = null;
  let herverbindTimer: ReturnType<typeof setTimeout> | null = null;
  let halloTimer: ReturnType<typeof setInterval> | null = null;
  let vernietigd = false;
  let volledig = $state(false);
  let executieQuery = $state(false);
  const toonExecutie = $derived(executieQuery || sessie?.testExecutie === true);
  let bestandUrls = $state<Record<string, string>>({});
  let hostPeerId = $state("");
  const mediaOntvanger = new MediaOntvanger();
  const schermWakker = maakSchermWakker();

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
        void schermWakker.houd();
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
    void schermWakker.laat();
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
        void schermWakker.houd();
        return;
      }
    }

    if (bericht.soort === "stand" && isKamerSnapshot(bericht.data)) {
      stopHalloHerhaling();
      sessie = bericht.data;
      if (fase !== "binnen") {
        fase = "binnen";
        void schermWakker.houd();
      }
    }
  }

  function kiesCode(event: SubmitEvent): void {
    event.preventDefault();
    verbind(codeInvoer);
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
    if (!document.fullscreenElement) void schermWakker.volledigScherm();
  }

  function startProjectie(): void {
    void ontgrendelGeluid();
    void schermWakker.volledigScherm();
  }
</script>

<section
  class="scherm-pagina"
  class:in-show={inShow}
  aria-labelledby={inShow ? undefined : "scherm-kop"}
>
  {#if fase === "binnen" && sessie}
    {#if sessie.media}
      <ProjectieFrame
        {volledig}
        {wacht}
        onKlik={projectieKlik}
        onVolledig={startProjectie}
      >
        <MediaWeergave
          projectie={sessie.media}
          installatieId={mediaPakket?.id}
          bestanden={bestandUrls}
        />
      </ProjectieFrame>
    {:else if sessie.spelleider}
      <ProjectieFrame
        {volledig}
        {wacht}
        onKlik={projectieKlik}
        onVolledig={startProjectie}
      >
        <SpelleiderProjectie projectie={sessie.spelleider} />
      </ProjectieFrame>
    {:else if sessie.executie}
      <ProjectieFrame
        {volledig}
        {wacht}
        onKlik={projectieKlik}
        onVolledig={startProjectie}
      >
        <ExecutieWeergave projectie={sessie.executie} />
      </ProjectieFrame>
    {:else if sessie.codeScherm}
      <ProjectieFrame
        {volledig}
        {wacht}
        onKlik={projectieKlik}
        onVolledig={startProjectie}
      >
        <SchermWeergave show={sessie.codeScherm} timer={sessie.timer} />
      </ProjectieFrame>
    {:else if sessie.code}
      <ProjectieFrame
        {volledig}
        {wacht}
        onKlik={projectieKlik}
        onVolledig={startProjectie}
      >
        <CodeWeergave projectie={sessie.code} />
      </ProjectieFrame>
    {:else if sessie.timer}
      <ProjectieFrame
        {volledig}
        {wacht}
        onKlik={projectieKlik}
        onVolledig={startProjectie}
      >
        <TimerWeergave projectie={sessie.timer} />
      </ProjectieFrame>
    {:else if sessie.show}
      <ProjectieFrame
        {volledig}
        {wacht}
        onKlik={projectieKlik}
        onVolledig={startProjectie}
      >
        <SchermWeergave
          show={sessie.show}
          uitslag={sessie.uitslag}
          timer={sessie.timer}
        />
      </ProjectieFrame>
    {:else}
      <div class="scherm-balk">
        <span class="meta">{statusLabel}</span>
        <button class="knop knop--klein" type="button" onclick={schermWakker.volledigScherm}>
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
