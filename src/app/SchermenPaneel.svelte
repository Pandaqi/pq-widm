<script lang="ts">
  import "./styles/schermen-paneel.css";
  import { t } from "../core/i18n";
  import {
    huidigScherm,
    isWachtScène,
    kiesScherm,
    schakelPauze,
    schakelZwart,
    showSnapshot,
    tik,
    volgendeScherm,
    volgendScherm,
    vorigeScherm,
    zetAutomatischDoor,
    zetGeluid,
    type SchermenDefinitie,
    type SchermenSessie,
    type ShowState,
  } from "../core/schermen";
  import type { TestUitslagProjectie } from "../core/test";
  import SchermWeergave from "./SchermWeergave.svelte";
  import Paneel from "./Paneel.svelte";
  import { ontgrendelGeluid, speelCue } from "./geluid";
  import "./teksten/schermen";
  import "./teksten/schermen-en-lader";

  interface Props {
    schermen: SchermenDefinitie[];
    show: SchermenSessie | null;
    schermLink: string;
    geluidVolume: number;
    verbonden: boolean;
    uitslag?: TestUitslagProjectie;
    onStart: (toolId: string) => void;
    onState: (showState: ShowState) => void;
    onStop: () => void;
    onOpenScherm: () => boolean;
  }

  let {
    schermen,
    show,
    schermLink,
    geluidVolume,
    verbonden,
    uitslag,
    onStart,
    onState,
    onStop,
    onOpenScherm,
  }: Props = $props();

  let gekozen = $state("");
  let nu = $state(Date.now());
  let geblokkeerd = $state(false);
  let gekopieerd = $state(false);
  let qr = $state("");
  let melding = $state("");

  const actief = $derived(
    show && schermen.some((item) => item.toolId === show.toolId) ? show : null,
  );
  const gekozenDefinitie = $derived(
    schermen.find((item) => item.toolId === gekozen) ?? schermen[0] ?? null,
  );
  const definitie = $derived(
    actief
      ? (schermen.find((item) => item.toolId === actief.toolId) ?? null)
      : gekozenDefinitie,
  );
  const showState = $derived(actief?.state ?? null);
  const huidig = $derived(
    definitie && showState ? huidigScherm(definitie, showState) : undefined,
  );
  const volgende = $derived(
    definitie && showState ? volgendScherm(definitie, showState) : undefined,
  );
  const voorbeeld = $derived(
    definitie && showState
      ? showSnapshot(definitie, showState, geluidVolume)
      : null,
  );
  const wachtOpPresentator = $derived(
    Boolean(huidig && isWachtScène(huidig) && !showState?.automatischDoor),
  );
  const autoTekst = $derived.by(() => {
    if (!definitie || !showState) return "";
    if (showState.pauze) return t("schermen.status.pauze");
    if (!definitie.automatisch) return t("schermen.auto.uit");
    if (!huidig) return "";
    if (wachtOpPresentator) return t("schermen.status.wacht");
    const start = showState.wachtTot ?? showState.sinds;
    const rest = Math.max(
      0,
      Math.ceil((start + huidig.tijdzichtbaar - nu) / 1000),
    );
    return t("schermen.status.auto", { seconden: rest });
  });
  const heeftWakker = $derived(
    typeof navigator !== "undefined" && "wakeLock" in navigator,
  );

  $effect(() => {
    const timer = setInterval(() => {
      nu = Date.now();
      if (definitie && actief) {
        const nieuw = tik(definitie, actief.state, Date.now());
        if (nieuw !== actief.state) onState(nieuw);
      }
    }, 250);
    return () => clearInterval(timer);
  });

  $effect(() => {
    if (geblokkeerd && schermLink && !qr) void maakQr(schermLink);
  });

  $effect(() => {
    const opToets = (event: KeyboardEvent): void => {
      if (!definitie || !actief) return;
      const doel = event.target;
      if (doel instanceof HTMLElement && doel.closest(
        "input, textarea, select, [contenteditable='true']",
      )) {
        return;
      }
      const opKnop =
        doel instanceof HTMLElement && Boolean(doel.closest("button, a"));
      if (event.key === " " && !opKnop) {
        event.preventDefault();
        volgendeActie();
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        volgendeActie();
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        vorigeActie();
        return;
      }
      if (event.key.toLowerCase() === "b" && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        zwartActie();
      }
    };
    window.addEventListener("keydown", opToets);
    return () => window.removeEventListener("keydown", opToets);
  });

  async function maakQr(link: string): Promise<void> {
    try {
      const { default: QRCode } = await import("qrcode");
      const beeld = await QRCode.toDataURL(link, {
        margin: 1,
        width: 200,
        color: { dark: "#111411", light: "#ffffff" },
      });
      if (geblokkeerd && schermLink === link) qr = beeld;
    } catch {
      qr = "";
    }
  }

  function start(): void {
    if (!definitie || definitie.scenes.length === 0) return;
    onStart(definitie.toolId);
  }

  function volgendeActie(): void {
    if (!definitie || !showState) return;
    const nieuw = volgendeScherm(definitie, showState, Date.now());
    if (nieuw !== showState) onState(nieuw);
  }

  function vorigeActie(): void {
    if (!definitie || !showState) return;
    const nieuw = vorigeScherm(definitie, showState, Date.now());
    if (nieuw !== showState) onState(nieuw);
  }

  function zwartActie(): void {
    if (!definitie || !showState) return;
    onState(schakelZwart(definitie, showState, Date.now()));
  }

  function pauzeActie(): void {
    if (!definitie || !showState) return;
    onState(schakelPauze(definitie, showState, Date.now()));
  }

  function kies(id: string): void {
    if (!definitie || !showState) return;
    const nieuw = kiesScherm(definitie, showState, id, Date.now());
    if (nieuw !== showState) onState(nieuw);
  }

  function wisselGeluid(): void {
    if (showState) onState(zetGeluid(showState, !showState.geluidAan));
  }

  function wisselAutomatischDoor(): void {
    if (showState) onState(zetAutomatischDoor(showState, !showState.automatischDoor));
  }

  async function testGeluid(): Promise<void> {
    const ok = await ontgrendelGeluid();
    if (!ok) {
      melding = t("schermen.geluid.geblokkeerd");
      return;
    }
    speelCue("gong", geluidVolume);
    melding = t("schermen.geluid.klaar");
  }

  function openProjectie(): void {
    geblokkeerd = !onOpenScherm();
    if (geblokkeerd) void maakQr(schermLink);
  }

  async function kopieerLink(): Promise<void> {
    try {
      await navigator.clipboard.writeText(schermLink);
      gekopieerd = true;
      setTimeout(() => (gekopieerd = false), 3000);
    } catch {
      gekopieerd = false;
    }
  }

  function stop(): void {
    if (window.confirm(t("schermen.stop.bevestig"))) onStop();
  }
</script>

{#snippet schermenActies()}
  {#if actief}
    <span class="chip" class:is-warn={!verbonden}>
      {verbonden
        ? t("schermen.projectie.verbonden")
        : t("schermen.projectie.geen")}
    </span>
  {/if}
{/snippet}

<Paneel
  klasse="schermen-paneel"
  id="schermen-kop"
  titel={t("schermen.titel")}
  boven={t("schermen.meta")}
  icoon="paneel"
  uitleg={t("schermen.intro")}
  acties={schermenActies}
>
  {#if schermen.length === 0}
    <div class="leeg-blok">
      <h3>{t("schermen.geen.titel")}</h3>
      <p>{t("schermen.geen.tekst")}</p>
    </div>
  {:else if !actief}
    <div class="start-blok">
      {#if schermen.length > 1}
        <label class="keuze" for="schermen-keuze">
          <span>{t("schermen.kies.titel")}</span>
          <select id="schermen-keuze" bind:value={gekozen}>
            {#each schermen as item (item.toolId)}
              <option value={item.toolId}>{item.naam}</option>
            {/each}
          </select>
        </label>
        <p class="meta">{t("schermen.kies.uitleg")}</p>
      {/if}
      {#if definitie}
        <p>
          {t("schermen.start.uitleg")}
        </p>
        <ol class="scenelijst overzicht">
          {#each definitie.scenes as scène, index (scène.id)}
            <li>
              <span class="nummer">{index + 1}</span>
              <span class="naam">{scène.naam}</span>
              <span class="soort">{t(`schermen.soort.${scène.soort}`)}</span>
              {#if !scène.inShow}
                <span class="handmatig">{t("schermen.lijst.handmatig")}</span>
              {/if}
            </li>
          {/each}
        </ol>
        {#if definitie.problemen.length > 0}
          <div class="problemen">
            <h3>{t("schermen.problemen.titel")}</h3>
            <p class="meta">{t("schermen.problemen.uitleg")}</p>
            <ul>
              {#each definitie.problemen as probleem}
                <li>{probleem}</li>
              {/each}
            </ul>
          </div>
        {/if}
        <button
          class="knop knop--primair start-knop"
          type="button"
          disabled={definitie.scenes.length === 0}
          onclick={start}
        >
          {t("schermen.start")}
        </button>
      {/if}
    </div>
  {:else if definitie && showState}
    <div class="show-grid">
      <div class="beeld-kolom">
        {#if voorbeeld}
          <SchermWeergave show={voorbeeld} {uitslag} compact />
        {/if}
        <div class="status" role="status" aria-live="polite">
          <p class="nu">
            <span class="label">{t("schermen.status.nu")}</span>
            <strong>{huidig?.naam ?? t("schermen.status.einde")}</strong>
            {#if showState.zwart}
              <span class="markeer">{t("schermen.status.zwart")}</span>
            {/if}
            {#if showState.pauze}
              <span class="markeer">{t("schermen.status.pauze")}</span>
            {/if}
          </p>
          <p class="hierna">
            <span class="label">{t("schermen.status.hierna")}</span>
            <span>{volgende?.naam ?? t("schermen.status.einde")}</span>
          </p>
          {#if autoTekst}
            <p class="auto">{autoTekst}</p>
          {/if}
        </div>

        <div class="bediening">
          <button
            class="knop knop--primair volgende-knop"
            type="button"
            onclick={volgendeActie}
          >
            {t("schermen.knop.volgende")}
          </button>
          <button class="knop" type="button" onclick={vorigeActie}>
            {t("schermen.knop.vorige")}
          </button>
          <button
            class="knop zwart-knop"
            class:is-aan={showState.zwart}
            type="button"
            aria-pressed={showState.zwart}
            onclick={zwartActie}
          >
            {showState.zwart ? t("schermen.knop.herstel") : t("schermen.knop.zwart")}
          </button>
          <button
            class="knop"
            class:is-aan={showState.pauze}
            type="button"
            aria-pressed={showState.pauze}
            onclick={pauzeActie}
          >
            {showState.pauze ? t("schermen.knop.hervat") : t("schermen.knop.pauze")}
          </button>
        </div>
        <p class="toetsen">{t("schermen.toetsen")}</p>

        <div class="projectie-acties">
          <button class="knop" type="button" onclick={openProjectie}>
            {t("schermen.knop.projectie")}
          </button>
          <button class="knop knop--gevaar" type="button" onclick={stop}>
            {t("schermen.knop.stop")}
          </button>
        </div>

        {#if geblokkeerd}
          <div class="popup">
            <h3>{t("schermen.popup.titel")}</h3>
            <p>{t("schermen.popup.tekst")}</p>
            <div class="popup-acties">
              <a
                class="knop knop--primair"
                href={schermLink}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("schermen.popup.knop")}
              </a>
              <button class="knop" type="button" onclick={kopieerLink}>
                {t("schermen.popup.kopieer")}
              </button>
            </div>
            {#if gekopieerd}
              <p class="goed" role="status">{t("schermen.popup.gekopieerd")}</p>
            {/if}
            {#if qr}
              <p class="meta">{t("schermen.popup.qr")}</p>
              <img
                class="qr"
                src={qr}
                alt={t("schermen.popup.qr")}
                width="200"
                height="200"
              />
            {/if}
            <p class="deel-link"><code>{schermLink}</code></p>
          </div>
        {/if}

        {#if !heeftWakker}
          <p class="tip">{t("schermen.wakker.tip")}</p>
        {/if}
      </div>

      <div class="zij-kolom">
        <div class="notitie">
          <h3>{t("schermen.notitie")}</h3>
          <p>
            {huidig?.notitie
              ? huidig.notitie
              : t("schermen.notitie.geen")}
          </p>
        </div>

        <div class="geluid">
          <h3>{t("schermen.geluid.titel")}</h3>
          <div class="geluid-acties">
            <button
              class="knop"
              type="button"
              aria-pressed={!showState.geluidAan}
              onclick={wisselGeluid}
            >
              {showState.geluidAan
                ? t("schermen.geluid.aan")
                : t("schermen.geluid.uit")}
            </button>
            <button class="knop" type="button" onclick={testGeluid}>
              {t("schermen.geluid.test")}
            </button>
          </div>
          {#if melding}
            <p class="meta" role="status">{melding}</p>
          {/if}
        </div>

        <div class="auto">
          <h3>{t("schermen.auto.titel")}</h3>
          <label class="vinkje">
            <input
              type="checkbox"
              checked={showState.automatischDoor}
              onchange={wisselAutomatischDoor}
            />
            <span>{t("schermen.auto.door")}</span>
          </label>
          {#if !definitie.automatisch}
            <p class="meta">{t("schermen.auto.uit")}</p>
          {/if}
        </div>

        <div class="lijst">
          <h3>{t("schermen.lijst.titel")}</h3>
          <p class="meta">{t("schermen.lijst.uitleg")}</p>
          <ol class="scenelijst">
            {#each definitie.scenes as scène, index (scène.id)}
              <li class:huidig={scène.id === showState.actief}>
                <button
                  class="scène-knop"
                  type="button"
                  aria-current={scène.id === showState.actief ? "true" : undefined}
                  onclick={() => kies(scène.id)}
                >
                  <span class="nummer">{index + 1}</span>
                  <span class="naam">{scène.naam}</span>
                  <span class="soort">{t(`schermen.soort.${scène.soort}`)}</span>
                  {#if !scène.inShow}
                    <span class="handmatig">
                      {t("schermen.lijst.handmatig")}
                    </span>
                  {/if}
                </button>
              </li>
            {/each}
          </ol>
        </div>
      </div>
    </div>
  {/if}
</Paneel>


