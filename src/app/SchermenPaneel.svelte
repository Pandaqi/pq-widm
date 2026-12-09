<script lang="ts">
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

<section class="schermen-paneel" aria-labelledby="schermen-kop">
  <div class="paneel-kop">
    <div>
      <span class="meta">{t("schermen.meta")}</span>
      <h2 id="schermen-kop">{t("schermen.titel")}</h2>
      <p class="intro">{t("schermen.intro")}</p>
    </div>
    {#if actief}
      <span class="chip" class:is-warn={!verbonden}>
        {verbonden
          ? t("schermen.projectie.verbonden")
          : t("schermen.projectie.geen")}
      </span>
    {/if}
  </div>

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
          <button class="knop gevaar-knop" type="button" onclick={stop}>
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
</section>

<style>
  .schermen-paneel {
    display: grid;
    gap: 2rem;
    padding: clamp(1.25rem, 3vw, 2rem);
    border: 1px solid var(--thema-lijn);
    border-radius: 1rem;
    background: var(--thema-paneel);
    min-inline-size: 0;
  }

  .schermen-paneel > * {
    min-inline-size: 0;
  }

  .paneel-kop {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
  }

  h2 {
    margin: 0.15rem 0 0.4rem;
    font-size: clamp(1.6rem, 3.4vw, 2rem);
  }

  h3 {
    margin: 0 0 0.6rem;
    font-size: 1.15rem;
  }

  p {
    margin: 0;
    line-height: 1.55;
  }

  .intro {
    max-inline-size: 44ch;
    color: var(--thema-tekst-zwak);
  }

  .chip {
    padding: 0.35rem 0.7rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 999px;
    color: var(--thema-tekst-zwak);
    font-size: 0.82rem;
    white-space: nowrap;
  }

  .chip.is-warn {
    border-color: var(--thema-waarschuwing);
    color: var(--thema-waarschuwing);
  }

  .leeg-blok,
  .start-blok,
  .notitie,
  .geluid,
  .auto,
  .lijst,
  .popup {
    display: grid;
    gap: 0.9rem;
    padding: 1.25rem;
    border-radius: 0.75rem;
    background: var(--thema-paneel-2);
    min-inline-size: 0;
  }

  .start-knop {
    justify-self: start;
    min-block-size: 3.2rem;
    padding-inline: 1.6rem;
    font-size: 1.05rem;
  }

  .keuze {
    display: grid;
    gap: 0.4rem;
    max-inline-size: 28rem;
    font-weight: 700;
  }

  .keuze select {
    min-block-size: 2.75rem;
    padding: 0.45rem 0.6rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.5rem;
    background: var(--thema-veld);
    color: var(--thema-tekst);
    font: inherit;
  }

  .problemen {
    display: grid;
    gap: 0.5rem;
    padding: 1rem 1.25rem;
    border-left: 3px solid var(--thema-waarschuwing);
    background: color-mix(in srgb, var(--thema-waarschuwing) 10%, transparent);
    border-radius: 0.5rem;
  }

  .problemen ul {
    margin: 0;
    padding-inline-start: 1.2rem;
    display: grid;
    gap: 0.35rem;
  }

  .show-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.3fr) minmax(min(100%, 20rem), 1fr);
    gap: 2rem;
    align-items: start;
  }

  .beeld-kolom,
  .zij-kolom {
    display: grid;
    gap: 1.75rem;
    min-inline-size: 0;
  }

  .status {
    display: grid;
    gap: 0.5rem;
    padding: 1.25rem;
    border-radius: 0.75rem;
    background: var(--thema-paneel-2);
  }

  .nu,
  .hierna {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.5rem 0.75rem;
  }

  .nu strong {
    font-size: 1.35rem;
    overflow-wrap: anywhere;
  }

  .label {
    color: var(--thema-tekst-zwak);
    font-family: var(--thema-font-cijfers);
    font-size: 0.72rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .markeer {
    padding: 0.15rem 0.5rem;
    border-radius: 999px;
    background: color-mix(in srgb, var(--thema-gevaar) 16%, transparent);
    color: var(--thema-gevaar);
    font-size: 0.8rem;
    font-weight: 700;
  }

  .auto {
    color: var(--thema-tekst-zwak);
  }

  .bediening {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 9rem), 1fr));
    gap: 0.75rem;
  }

  .volgende-knop {
    min-block-size: 3.4rem;
    font-size: 1.1rem;
  }

  .zwart-knop {
    border-color: var(--thema-tekst);
    background: #111411;
    color: #ffffff;
  }

  .knop.is-aan {
    border-color: var(--thema-accent);
    box-shadow: inset 0 0 0 2px var(--thema-accent);
  }

  .gevaar-knop {
    border-color: var(--thema-gevaar);
    color: var(--thema-gevaar);
  }

  .gevaar-knop:hover {
    background: color-mix(in srgb, var(--thema-gevaar) 12%, transparent);
    color: var(--thema-gevaar);
  }

  .toetsen,
  .tip {
    color: var(--thema-tekst-zwak);
    font-size: 0.82rem;
  }

  .projectie-acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
  }

  .popup {
    border-left: 3px solid var(--thema-waarschuwing);
  }

  .popup-acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
  }

  .qr {
    display: block;
    inline-size: min(200px, 100%);
    block-size: auto;
    padding: 0.5rem;
    border-radius: 0.5rem;
    background: #ffffff;
  }

  .deel-link {
    overflow-wrap: anywhere;
    font-size: 0.78rem;
    color: var(--thema-tekst-zwak);
  }

  .deel-link code {
    font-family: var(--thema-font-cijfers);
  }

  .goed {
    color: var(--thema-succes);
  }

  .geluid-acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
  }

  .vinkje {
    display: flex;
    align-items: flex-start;
    gap: 0.6rem;
    line-height: 1.45;
  }

  .vinkje input {
    inline-size: 1.25rem;
    block-size: 1.25rem;
    margin-top: 0.1rem;
    accent-color: var(--thema-accent);
  }

  .scenelijst {
    display: grid;
    gap: 0.5rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .scenelijst > li {
    border: 1px solid var(--thema-lijn);
    border-radius: 0.5rem;
    background: var(--thema-veld);
    min-inline-size: 0;
    overflow: hidden;
  }

  .scenelijst > li.huidig {
    border-color: var(--thema-accent);
    box-shadow: inset 3px 0 0 var(--thema-accent);
  }

  .scenelijst.overzicht > li {
    display: grid;
    grid-template-columns: 2rem minmax(0, 1fr) auto auto;
    align-items: center;
    gap: 0.6rem;
    padding: 0.55rem 0.7rem;
  }

  .scenelijst .nummer {
    color: var(--thema-tekst-zwak);
    font-family: var(--thema-font-cijfers);
    font-size: 0.8rem;
  }

  .scenelijst .naam {
    font-weight: 650;
    overflow-wrap: anywhere;
    min-inline-size: 0;
  }

  .scenelijst .soort {
    color: var(--thema-tekst-zwak);
    font-size: 0.75rem;
    white-space: nowrap;
  }

  .handmatig {
    padding: 0.1rem 0.4rem;
    border-radius: 999px;
    background: color-mix(in srgb, var(--thema-accent) 14%, transparent);
    color: var(--thema-accent);
    font-size: 0.68rem;
    font-weight: 700;
    white-space: nowrap;
  }

  .scène-knop {
    display: grid;
    grid-template-columns: 2rem minmax(0, 1fr) auto auto;
    align-items: center;
    gap: 0.6rem;
    inline-size: 100%;
    padding: 0.55rem 0.7rem;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }

  .scène-knop:focus-visible {
    outline: 3px solid var(--thema-focus);
    outline-offset: -3px;
  }

  @media (max-width: 64rem) {
    .show-grid {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  @media (max-width: 30rem) {
    .scenelijst.overzicht > li,
    .scène-knop {
      grid-template-columns: 1.6rem minmax(0, 1fr);
    }

    .scenelijst .soort,
    .scenelijst .handmatig {
      grid-column: 2;
      justify-self: start;
    }
  }
</style>
