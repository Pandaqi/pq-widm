<script lang="ts">
  import { onMount } from "svelte";
  import { t } from "../core/i18n";
  import {
    isKamerId,
    isKamerSnapshot,
    maakKamer,
    type Bericht,
    type Kamer,
    type KamerSnapshot,
    type Verbindingsstatus,
  } from "../core/verbinding";
  import { apparaatId, kamerUitUrl } from "./kamer-opslag";
  import "./teksten/sessie";
  import "./teksten/verbinding";

  interface Props {
    alleenLokaal: boolean;
  }

  let { alleenLokaal }: Props = $props();

  const STATUS_SLEUTEL = {
    offline: "verbinding.status.offline",
    zoeken: "verbinding.status.zoeken",
    verbonden: "verbinding.status.verbonden",
    verzwakt: "verbinding.status.verzwakt",
    verbroken: "verbinding.status.verbroken",
    opnieuw: "verbinding.status.opnieuw",
  } as const;

  const SESSIE_SLEUTEL = {
    nieuw: "sessie.status.nieuw",
    lobby: "sessie.status.lobby",
    actief: "sessie.status.actief",
    gepauzeerd: "sessie.status.gepauzeerd",
    afgerond: "sessie.status.afgerond",
    gearchiveerd: "sessie.status.gearchiveerd",
  } as const;

  type Fase = "code" | "verbinden" | "wacht" | "binnen" | "fout";

  let fase = $state<Fase>("code");
  let code = $state("");
  let codeInvoer = $state("");
  let codeFout = $state("");
  let sessie = $state<KamerSnapshot | null>(null);
  let fout = $state("");
  let status = $state<Verbindingsstatus>("offline");
  let verbinding: Kamer | null = null;
  let opschonen: Array<() => void> = [];
  let timer: ReturnType<typeof setTimeout> | null = null;

  let statusLabel = $derived(t(STATUS_SLEUTEL[status]));
  let sessieStatus = $derived(
    sessie ? t(SESSIE_SLEUTEL[sessie.status]) : "",
  );

  onMount(() => {
    const uitUrl = kamerUitUrl();
    const ruw = new URLSearchParams(window.location.search).get("kamer");
    if (ruw && !uitUrl) codeFout = t("verbinding.scherm.codeFout");
    if (uitUrl) {
      code = uitUrl;
      verbind(uitUrl);
    }
    return stop;
  });

  function stop(): void {
    if (timer) clearTimeout(timer);
    timer = null;
    for (const fn of opschonen) fn();
    opschonen = [];
    verbinding?.sluit();
    verbinding = null;
    status = "offline";
  }

  function verbind(kamerCode: string): void {
    stop();
    const schoon = kamerCode
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 6);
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
      }),
    );
    opschonen.push(kamer.opBericht(verwerk));
    timer = setTimeout(() => {
      if (fase === "verbinden") {
        fase = "fout";
        fout = t("verbinding.scherm.wacht");
      }
    }, 8000);
  }

  function dataVan(bericht: Bericht): Record<string, unknown> {
    return bericht.data &&
      typeof bericht.data === "object" &&
      !Array.isArray(bericht.data)
      ? (bericht.data as Record<string, unknown>)
      : {};
  }

  function verwerk(bericht: Bericht): void {
    const data = dataVan(bericht);

    if (bericht.soort === "welkom") {
      if (data.ok === false) {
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
        if (isKamerSnapshot(data.sessie)) sessie = data.sessie;
        if (timer) clearTimeout(timer);
        timer = null;
        fase = "binnen";
        return;
      }
    }

    if (bericht.soort === "stand" && isKamerSnapshot(bericht.data)) {
      sessie = bericht.data;
      if (fase !== "binnen") fase = "binnen";
    }
  }

  function kiesCode(event: SubmitEvent): void {
    event.preventDefault();
    verbind(codeInvoer);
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
</script>

<section class="scherm-pagina" aria-labelledby="scherm-kop">
  {#if fase === "binnen" && sessie}
    <div class="scherm-balk">
      <span class="meta">{statusLabel}</span>
      <button class="knop knop--klein" type="button" onclick={volledigScherm}>
        {t("verbinding.scherm.volledig")}
      </button>
    </div>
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
    <p class="scherm-voet">{t("verbinding.privacy")}</p>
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
      <p class="scherm-voet">{t("verbinding.privacy")}</p>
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

  .scherm-balk {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
  }

  .knop--klein {
    min-height: 2.2rem;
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

  .scherm-voet {
    margin: 0;
    color: var(--thema-tekst-zwak);
    font-size: 0.78rem;
    line-height: 1.5;
  }
</style>
