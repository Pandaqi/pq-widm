<script lang="ts">
  import { onMount } from "svelte";
  import { t } from "../core/i18n";
  import {
    isKamerId,
    maakKamer,
    normaliseerKamerId,
    type Bericht,
    type Kamer,
    type Verbindingsstatus,
  } from "../core/verbinding";
  import {
    parseRolBestand,
    rolVanJson,
    type Spelrol,
  } from "../core/formaten";
  import { berichtData } from "./verbinding-weergave";
  import { apparaatId, kamerUitUrl, leesDeelname } from "./kamer-opslag";
  import { maakRolhoud } from "./rolhoud.svelte";
  import "../tools/mol/teksten-lader";

  interface Props {
    alleenLokaal: boolean;
  }

  let { alleenLokaal }: Props = $props();

  type Fase = "formulier" | "wachten" | "resultaat";

  let fase = $state<Fase>("formulier");
  let kamerCode = $state("");
  let code = $state("");
  let fout = $state("");
  let bestandFout = $state("");
  let bestandInvoer = $state<HTMLInputElement | null>(null);
  let bezig = $state(false);
  let rol = $state<Spelrol | null>(null);
  let rolInfo = $state("");
  let rolSpeler = $state("");
  let sessieId = $state("");
  const rolhoud = maakRolhoud();
  let status = $state<Verbindingsstatus>("offline");
  let verbinding = $state.raw<Kamer | null>(null);
  let opschonen: Array<() => void> = [];
  let wachtTimer: ReturnType<typeof setTimeout> | null = null;
  let herhaalTimer: ReturnType<typeof setInterval> | null = null;

  const rolTekst = $derived(
    rol === "Mol"
      ? t("mol.rol.resultaat.mol")
      : t("mol.rol.resultaat.kandidaat"),
  );

  onMount(() => {
    const uitUrl = kamerUitUrl();
    const bewaard = leesDeelname();
    kamerCode = uitUrl ?? bewaard?.kamer ?? "";
    return stop;
  });

  function stop(): void {
    if (wachtTimer) clearTimeout(wachtTimer);
    if (herhaalTimer) clearInterval(herhaalTimer);
    wachtTimer = null;
    herhaalTimer = null;
    for (const fn of opschonen) fn();
    opschonen = [];
    verbinding?.sluit();
    verbinding = null;
    status = "offline";
    bezig = false;
  }

  function controleer(event: SubmitEvent): void {
    event.preventDefault();
    fout = "";
    rol = null;
    rolInfo = "";
    rolSpeler = "";
    sessieId = "";
    rolhoud.verberg();
    const kamer = normaliseerKamerId(kamerCode);
    if (!kamer) {
      fout = t("mol.rol.geenKamer");
      return;
    }
    if (!isKamerId(kamer)) {
      fout = t("mol.rol.geenKamer");
      return;
    }
    if (!code.trim()) {
      fout = t("mol.rol.geenCode");
      return;
    }
    kamerCode = kamer;
    stop();
    bezig = true;
    fase = "wachten";
    const verbindingNu = maakKamer({
      id: kamer,
      rol: "speler",
      apparaat: apparaatId(),
      alleenLokaal,
    });
    verbinding = verbindingNu;
    status = verbindingNu.status();
    let verstuurd = false;
    const stuur = (): void => {
      if (!verbinding) return;
      // De start van een kanaal is pas even later klaar. Vraag de stand
      // opnieuw op in plaats van te vertrouwen op de eerste meting.
      status = verbinding.status();
      verbinding.stuur("intentie", { actie: "mol:rolcheck", code });
      verstuurd = true;
    };
    opschonen.push(
      verbindingNu.opStatus((nieuw) => {
        status = nieuw;
        if (!verstuurd && nieuw !== "offline" && nieuw !== "verbroken") {
          stuur();
        }
      }),
    );
    opschonen.push(verbindingNu.opBericht(verwerk));
    herhaalTimer = setInterval(() => {
      if (fase !== "wachten") return;
      if (verbinding) stuur();
    }, 1500);
    wachtTimer = setTimeout(() => {
      if (fase !== "wachten") return;
      fout = t("mol.rol.geenAntwoord");
      fase = "formulier";
      stop();
    }, 10_000);
  }

  function verwerk(bericht: Bericht): void {
    if (bericht.soort !== "gebeurtenis") return;
    const data = berichtData(bericht);
    if (data.actie !== "mol:rol") return;
    if (wachtTimer) clearTimeout(wachtTimer);
    wachtTimer = null;
    if (data.molRol === "mol" || data.molRol === "kandidaat") {
      rol = data.molRol === "mol" ? "Mol" : "Kandidaat";
      rolInfo = typeof data.molinfo === "string" ? data.molinfo : "";
      fase = "resultaat";
      rolhoud.verberg();
      const naam = typeof data.speler === "string" ? data.speler : "";
      rolSpeler = naam;
      const sessie = typeof data.sessie === "string" ? data.sessie : "";
      sessieId = sessie;
      stop();
      bezig = false;
      return;
    }
    fout = t("mol.rol.fout");
    fase = "formulier";
    stop();
  }

  async function kiesBestand(event: Event): Promise<void> {
    bestandFout = "";
    rol = null;
    rolInfo = "";
    rolSpeler = "";
    sessieId = "";
    rolhoud.verberg();
    const invoer = event.currentTarget as HTMLInputElement;
    const bestand = invoer.files?.[0];
    if (!bestand) return;
    try {
      const tekst = await bestand.text();
      const gelezen = tekst.trim().startsWith("{")
        ? rolVanJson(tekst)
        : parseRolBestand(tekst);
      const hardeFout = gelezen.diagnoses.find(
        (diagnose) => diagnose.ernst === "fout",
      );
      if (hardeFout) {
        bestandFout = hardeFout.bericht || t("mol.rol.bestandFout");
        return;
      }
      rol = gelezen.rol.rol;
      rolInfo =
        typeof gelezen.rol.extra?.molinfo === "string"
          ? gelezen.rol.extra.molinfo
          : "";
      rolSpeler = gelezen.rol.speler;
      sessieId = gelezen.rol.sessieId;
      fase = "resultaat";
    } catch {
      bestandFout = t("mol.rol.bestandFout");
    } finally {
      invoer.value = "";
    }
  }

  function opnieuw(): void {
    stop();
    fase = "formulier";
    code = "";
    rol = null;
    rolInfo = "";
    rolSpeler = "";
    sessieId = "";
    rolhoud.verberg();
    fout = "";
  }
</script>

<section class="rolcheck" aria-labelledby="rolcheck-kop">
  <span class="meta">{t("mol.meta")}</span>
  <h1 id="rolcheck-kop">{t("mol.rol.titel")}</h1>
  <p class="tool-intro">{t("mol.rol.intro")}</p>

  {#if fase === "resultaat" && rol}
    <section class="kaart resultaat" aria-labelledby="rol-resultaat-kop">
      <span class="meta">
        {rolSpeler
          ? t("mol.rol.bestandVoor", { naam: rolSpeler })
          : t("mol.rol.titel")}
      </span>
      <h2 id="rol-resultaat-kop">{t("mol.rol.titel")}</h2>
      {#if rolhoud.zichtbaar}
        <p class="rol groot" aria-live="polite">{rolTekst}</p>
        {#if rol === "Mol" && rolInfo}
          <div class="molinfo">
            <span class="meta">{t("mol.rol.molinfo")}</span>
            <p>{rolInfo}</p>
          </div>
        {/if}
        <p class="privacy">{t("mol.rol.privacy")}</p>
      {:else}
        <p>{t("mol.rol.online.uitleg")}</p>
        <p class="privacy">{t("mol.rol.privacy")}</p>
      {/if}
      <button
        class="knop knop--primair groot"
        type="button"
        data-rol-houd
        onpointerdown={rolhoud.toon}
        onpointerup={rolhoud.verberg}
        onpointercancel={rolhoud.verberg}
        onkeydown={rolhoud.toetsOmlaag}
        onkeyup={rolhoud.toetsOmhoog}
      >
        {rolhoud.zichtbaar
          ? t("mol.rol.verberg")
          : t("mol.speler.rolcheck.houd")}
      </button>
      <div class="acties">
        <button class="knop" type="button" onclick={opnieuw}>
          {t("mol.rol.weer")}
        </button>
      </div>
      {#if sessieId}
        <p class="meta">{t("mol.rol.sessie", { id: sessieId })}</p>
      {/if}
    </section>
  {:else}
    <section class="kaart" aria-labelledby="rol-online-kop">
      <span class="meta">{t("mol.paneel.rolcheck.titel")}</span>
      <h2 id="rol-online-kop">{t("mol.rol.online.titel")}</h2>
      <p>{t("mol.rol.online.uitleg")}</p>
      <form class="codeform" onsubmit={controleer}>
        <label for="rol-kamer">{t("mol.rol.kamer")}</label>
        <input
          id="rol-kamer"
          type="text"
          inputmode="text"
          autocomplete="off"
          autocapitalize="characters"
          spellcheck="false"
          maxlength="6"
          bind:value={kamerCode}
          placeholder="ABC123"
        />
        <label for="rol-code">{t("mol.rol.code")}</label>
        <input
          id="rol-code"
          type="text"
          inputmode="text"
          autocomplete="off"
          autocapitalize="characters"
          spellcheck="false"
          maxlength="6"
          bind:value={code}
          placeholder="234567"
        />
        <div class="acties">
          <button
            class="knop knop--primair"
            type="submit"
            disabled={bezig}
          >
            {t("mol.rol.controleer")}
          </button>
        </div>
      </form>
      {#if fase === "wachten"}
        <p class="meta" role="status">{t("mol.rol.wacht")} ({status})</p>
      {/if}
      {#if fout}
        <p class="waarschuwing" role="alert">{fout}</p>
      {/if}
    </section>

    <section class="kaart" aria-labelledby="rol-offline-kop">
      <span class="meta">{t("mol.rol.bestand")}</span>
      <h2 id="rol-offline-kop">{t("mol.rol.offline.titel")}</h2>
      <p>{t("mol.rol.offline.uitleg")}</p>
      <button
        class="knop bestandknop"
        type="button"
        onclick={() => bestandInvoer?.click()}
      >
        {t("mol.rol.bestand")}
      </button>
      <input
        id="rol-bestand"
        class="bestand"
        type="file"
        tabindex="-1"
        aria-hidden="true"
        accept=".widm-rol,.widmrol,application/json,text/plain"
        bind:this={bestandInvoer}
        onchange={kiesBestand}
      />
      {#if bestandFout}
        <p class="waarschuwing" role="alert">{bestandFout}</p>
      {/if}
    </section>

    <p class="uitleg">{t("mol.rol.uitleg")}</p>
  {/if}
</section>

<style>
  .rolcheck {
    display: grid;
    gap: 1.75rem;
    max-inline-size: 46rem;
    min-inline-size: 0;
  }

  h1 {
    margin: 0;
    font-size: clamp(2rem, 5vw, 2.8rem);
  }

  h2 {
    margin: 0;
    font-size: 1.5rem;
  }

  .meta {
    color: var(--thema-accent);
    font-family: var(--thema-font-cijfers);
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .tool-intro {
    margin: 0;
    max-inline-size: 38rem;
    line-height: 1.6;
    color: var(--thema-tekst-zwak);
  }

  .codeform {
    display: grid;
    gap: 0.6rem;
    min-inline-size: 0;
  }

  label {
    font-weight: 600;
  }

  input[type="text"] {
    inline-size: 100%;
    min-inline-size: 0;
    padding: 0.7rem 0.8rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.5rem;
    background: var(--thema-paneel-2);
    color: var(--thema-tekst);
    font-family: var(--thema-font-cijfers);
    font-size: 1.4rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
  }

  .groot {
    min-height: 3.25rem;
    font-size: 1.05rem;
  }

  .rol.groot {
    margin: 0;
    font-size: clamp(1.8rem, 6vw, 2.6rem);
    font-weight: 800;
  }

  .privacy,
  .uitleg {
    margin: 0;
    color: var(--thema-tekst-zwak);
    line-height: 1.6;
  }

  .resultaat {
    border-left: 4px solid var(--thema-accent);
  }

  .molinfo {
    display: grid;
    gap: 0.35rem;
    padding: 0.85rem 1rem;
    border-left: 3px solid var(--thema-accent);
    border-radius: 0 0.5rem 0.5rem 0;
    background: var(--thema-paneel-2);
  }

  .molinfo p {
    margin: 0;
    overflow-wrap: anywhere;
  }

  .bestandknop {
    justify-self: start;
  }

  .bestand {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    opacity: 0;
    pointer-events: none;
  }

  .waarschuwing {
    margin: 0;
    color: var(--thema-waarschuwing);
  }
</style>
