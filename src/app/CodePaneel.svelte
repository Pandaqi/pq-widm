<script lang="ts">
  import { t } from "../core/i18n";
  import {
    codeProjectie,
    type CodeDefinitie,
    type CodeSessie,
    type CodeState,
  } from "../core/code";
  import { ontgrendelGeluid, speelCue } from "./geluid";
  import "../tools/code/teksten";

  interface Props {
    codes: CodeDefinitie[];
    code: CodeSessie | null;
    log: Array<{ tijd: string; regel: string }>;
    verbonden: boolean;
    geluidVolume: number;
    onStart: (toolId: string) => void;
    onVolgende: () => void;
    onOntgrendel: () => void;
    onResetSlot: () => void;
    onReset: () => void;
    onStop: () => void;
    onMaster: (waarde: string) => boolean;
    onOpenScherm: () => boolean;
  }

  let {
    codes,
    code,
    log,
    verbonden,
    geluidVolume,
    onStart,
    onVolgende,
    onOntgrendel,
    onResetSlot,
    onReset,
    onStop,
    onMaster,
    onOpenScherm,
  }: Props = $props();

  let gekozen = $state("");
  let masterWaarde = $state("");
  let masterMelding = $state("");
  let projectieMelding = $state("");
  let autoSleutel = "";
  let geluidVoor = -1;

  const actief = $derived(
    code && codes.some((item) => item.toolId === code.toolId) ? code : null,
  );
  const gekozenDefinitie = $derived(
    codes.find((item) => item.toolId === gekozen) ?? codes[0],
  );
  const definitie = $derived(
    actief
      ? codes.find((item) => item.toolId === actief.toolId)
      : gekozenDefinitie,
  );
  const stand = $derived<CodeState | null>(actief?.state ?? null);
  const projectie = $derived(
    definitie && stand ? codeProjectie(definitie, stand) : null,
  );
  const slot = $derived(projectie?.slot ?? null);
  const klaar = $derived(
    Boolean(projectie && (projectie.status === "klaar" || projectie.fase === "klaar")),
  );

  const pogingTekst = $derived.by(() => {
    if (!slot) return "";
    return slot.pogingen > 0
      ? t("code.pogingVan", {
          gebruikt: slot.pogingenGebruikt,
          max: slot.pogingen,
        })
      : t("code.poging", { gebruikt: slot.pogingenGebruikt });
  });

  const logRegels = $derived(
    log.filter(
      (regel) =>
        regel.regel.includes('Code "') ||
        regel.regel.startsWith("Spelleider heeft slot"),
    ),
  );

  function naamVan(id: string): string {
    return definitie?.slots.find((item) => item.id === id)?.naam ?? id;
  }

  /**
   * Oude sessies bewaren logregels in de taal van toen. Op het scherm volgen
   * de vaste regels de actieve taal. Onbekende regels blijven ongewijzigd.
   */
  function logTekst(tekst: string): string {
    let m = tekst.match(/^Code "(.+)": (.+) heeft slot "(.+)" geopend\.$/);
    if (m) {
      return t("code.log.geopend", {
        code: m[1] ?? "",
        speler: m[2] ?? "",
        slot: m[3] ?? "",
      });
    }
    m = tekst.match(/^Code "(.+)": slot "(.+)" is mislukt\.$/);
    if (m) {
      return t("code.log.mislukt", { code: m[1] ?? "", slot: m[2] ?? "" });
    }
    m = tekst.match(/^Code "(.+)" is klaar\.$/);
    if (m) return t("code.log.klaar", { code: m[1] ?? "" });
    m = tekst.match(/^Spelleider heeft slot "(.+)" ontgrendeld\.$/);
    if (m) return t("code.log.ontgrendeld", { slot: m[1] ?? "" });
    m = tekst.match(
      /^Spelleider heeft slot "(.+)" met de mastercode ontgrendeld\.$/,
    );
    if (m) return t("code.log.master", { slot: m[1] ?? "" });
    m = tekst.match(/^Spelleider heeft slot "(.+)" gereset\.$/);
    if (m) return t("code.log.reset", { slot: m[1] ?? "" });
    m = tekst.match(/^Code "(.+)" gereset\.$/);
    if (m) return t("code.log.resetAlles", { code: m[1] ?? "" });
    return tekst;
  }

  function start(): void {
    if (!definitie || definitie.problemen.length > 0) return;
    void ontgrendelGeluid();
    gekozen = definitie.toolId;
    masterWaarde = "";
    masterMelding = "";
    projectieMelding = "";
    onStart(definitie.toolId);
  }

  function master(): void {
    if (!definitie) return;
    void ontgrendelGeluid();
    const gelukt = onMaster(masterWaarde);
    if (gelukt) {
      masterWaarde = "";
      masterMelding = "";
      return;
    }
    masterMelding = t("code.masterFout");
  }

  function openProjectie(): void {
    projectieMelding = onOpenScherm() ? "" : t("code.projectie.geen");
  }

  $effect(() => {
    const s = stand;
    const d = definitie;
    if (!s || !d || d.afsluiten !== "automatisch" || s.fase !== "vrijgave") {
      return;
    }
    const sleutel = `${d.toolId}:${s.revisie}`;
    if (autoSleutel === sleutel) return;
    autoSleutel = sleutel;
    const id = window.setTimeout(() => onVolgende(), 2400);
    return () => window.clearTimeout(id);
  });

  $effect(() => {
    const s = stand;
    const d = definitie;
    if (!s || !d || !d.geluid || !s.laatsteUitslag) return;
    if (s.revisie === geluidVoor) return;
    geluidVoor = s.revisie;
    const huidig = d.slots.find((item) => item.id === s.actief);
    const keuze =
      huidig?.geluid ?? (s.laatsteUitslag === "goed" ? "goed" : "fout");
    if (keuze === "geen") return;
    speelCue(keuze === "alarm" ? "alarm" : keuze, geluidVolume);
  });
</script>

<section class="code-paneel" aria-labelledby="code-paneel-kop">
  <div class="paneel-kop">
    <div>
      <span class="meta">{t("code.meta")}</span>
      <h2 id="code-paneel-kop">{t("code.titel")}</h2>
      <p class="intro">{t("code.intro")}</p>
    </div>
    {#if actief}
      <span class="chip" class:is-warn={!verbonden}>
        {verbonden ? t("code.open") : t("code.projectie.geen")}
      </span>
    {/if}
  </div>

  {#if codes.length === 0}
    <div class="vlak leeg">
      <h3>{t("code.geen.titel")}</h3>
      <p>{t("code.geen.tekst")}</p>
    </div>
  {:else if !actief || !stand || !projectie || !definitie}
    <div class="vlak start">
      {#if definitie}
      {#if codes.length > 1}
        <label class="keuze" for="code-keuze">
          <span>{t("code.kies.titel")}</span>
          <select id="code-keuze" bind:value={gekozen}>
            {#each codes as item (item.toolId)}
              <option value={item.toolId}>{item.naam}</option>
            {/each}
          </select>
        </label>
      {/if}

      <div class="config">
        <h3>{definitie.naam}</h3>
        <p>{t("code.startUitleg")}</p>
        <p class="zacht">
          {definitie.volgorde.length === 1
            ? t("code.slot", { aantal: 1 })
            : t("code.slots", { aantal: definitie.volgorde.length })}
          · {definitie.volgorde.map(naamVan).join(" → ")}
        </p>
        {#if definitie.afsluiten === "automatisch"}
          <p class="zacht">{t("code.startKlaar")}</p>
        {/if}
      </div>

      {#if definitie.problemen.length > 0}
        <div class="problemen">
          <h3>{t("code.problemen")}</h3>
          <ul>
            {#each definitie.problemen as probleem}
              <li>{probleem}</li>
            {/each}
          </ul>
        </div>
      {/if}

      <div class="start-acties">
        <button
          class="knop knop--primair groot"
          type="button"
          disabled={definitie.problemen.length > 0}
          onclick={start}
        >
          {t("code.start")}
        </button>
        <button class="knop" type="button" onclick={openProjectie}>
          {t("code.projectie")}
        </button>
      </div>
      {#if projectieMelding}
        <p class="zacht" role="status">{projectieMelding}</p>
      {/if}
      {/if}
    </div>
  {:else}
    <div class="loopt">
      <div class="beeld-kolom">
        <div class="status" role="status" aria-live="polite">
          <p class="mededeling">
            {t("code.slotVan", {
              nummer: projectie.nummer,
              totaal: projectie.totaal,
            })}
          </p>
          {#if slot && !klaar}
            <h3>{slot.kop}</h3>
            {#if slot.tekst}
              <p class="zacht">{slot.tekst}</p>
            {/if}
            <p class="poging">{pogingTekst}</p>
            {#if slot.pogingen > 0 && slot.pogingenOver === 1}
              <p class="laatste">{t("code.laatstePoging")}</p>
            {/if}

            {#if slot.toonLengte && slot.lengtes.length > 0}
              <ul class="lengtes">
                {#each slot.lengtes as lengte}
                  <li>
                    {lengte === 1
                      ? t("code.verwachtEen")
                      : t("code.verwacht", { aantal: lengte })}
                  </li>
                {/each}
              </ul>
            {/if}

            {#if slot.hintZichtbaar}
              <p class="hint"><strong>{t("code.hint")}:</strong> {slot.hint}</p>
            {/if}

            {#if projectie.fase === "vrijgave"}
              <p class="vrijgave">{slot.vrijgave}</p>
            {:else if projectie.fase === "einde"}
              <p class="einde">{slot.einde}</p>
            {:else if projectie.laatsteUitslag === "fout"}
              <p class="fout">{slot.feedbackFout}</p>
            {/if}
          {:else if klaar}
            <h3>{t("code.klaar")}</h3>
            <p class="zacht">{t("code.schermKlaar")}</p>
          {/if}
        </div>

        <div class="bediening">
          {#if projectie.fase === "vrijgave" && !klaar}
            {#if projectie.nummer < projectie.totaal}
              <button class="knop knop--primair groot" type="button" onclick={onVolgende}>
                {t("code.volgende")}
              </button>
            {:else}
              <button class="knop knop--primair groot" type="button" onclick={onVolgende}>
                {t("code.afronden")}
              </button>
            {/if}
          {:else if projectie.fase === "invoer"}
            <button class="knop knop--primair groot" type="button" onclick={onOntgrendel}>
              {t("code.ontgrendel")}
            </button>
            <button class="knop" type="button" onclick={onResetSlot}>
              {t("code.resetSlot")}
            </button>
          {:else if projectie.fase === "einde"}
            <button class="knop knop--primair groot" type="button" onclick={onResetSlot}>
              {t("code.resetSlot")}
            </button>
            <button class="knop" type="button" onclick={onOntgrendel}>
              {t("code.ontgrendel")}
            </button>
          {:else if klaar}
            <button class="knop knop--primair groot" type="button" onclick={onReset}>
              {t("code.reset")}
            </button>
          {/if}
          <button class="knop" type="button" onclick={openProjectie}>
            {t("code.projectie")}
          </button>
          <button class="knop gevaar-knop" type="button" onclick={onStop}>
            {t("code.stop")}
          </button>
        </div>

        {#if projectieMelding}
          <p class="zacht" role="status">{projectieMelding}</p>
        {/if}
      </div>

      <div class="zij-kolom">
        {#if definitie.mastercode}
          <div class="vlak master">
            <h3>{t("code.master")}</h3>
            <p class="zacht">{t("kernui.code.master.uitleg")}</p>
            <label class="master-veld" for="code-master">
              <span>{t("code.master")}</span>
              <input
                id="code-master"
                bind:value={masterWaarde}
                type="text"
                autocomplete="off"
                spellcheck="false"
              />
            </label>
            <button class="knop" type="button" onclick={master}>
              {t("code.masterKnop")}
            </button>
            <p
              class="code-master-melding"
              class:leeg={!masterMelding}
              role="status"
              aria-live="polite"
            >
              {masterMelding}
            </p>
          </div>
        {/if}

        <div class="vlak logvlak">
          <h3>{t("code.log.titel")}</h3>
          <div class="code-log">
            {#if logRegels.length === 0}
              <p class="zacht">{t("code.log.leeg")}</p>
            {:else}
              <ol>
                {#each logRegels as regel}
                  <li>{logTekst(regel.regel)}</li>
                {/each}
              </ol>
            {/if}
          </div>
        </div>
      </div>
    </div>
  {/if}
</section>

<style>
  .code-paneel {
    display: grid;
    gap: 2rem;
    padding: clamp(1.25rem, 3vw, 2rem);
    border: 1px solid var(--thema-lijn);
    border-radius: 1rem;
    background: var(--thema-paneel);
    min-inline-size: 0;
  }

  .code-paneel > * {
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
    max-inline-size: 46ch;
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

  .vlak,
  .config,
  .problemen,
  .status {
    display: grid;
    gap: 0.9rem;
    padding: 1.25rem;
    border-radius: 0.75rem;
    background: var(--thema-paneel-2);
    min-inline-size: 0;
  }

  .problemen {
    border-left: 3px solid var(--thema-waarschuwing);
  }

  .problemen ul {
    display: grid;
    gap: 0.35rem;
    margin: 0;
    padding-inline-start: 1.1rem;
    color: var(--thema-tekst-zwak);
  }

  .keuze {
    display: grid;
    gap: 0.4rem;
    max-inline-size: 28rem;
    font-weight: 700;
  }

  .keuze select,
  .master-veld input {
    min-block-size: 2.75rem;
    padding: 0.45rem 0.6rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.5rem;
    background: var(--thema-veld);
    color: var(--thema-tekst);
    font: inherit;
  }

  .zacht {
    color: var(--thema-tekst-zwak);
  }

  .loopt {
    display: grid;
    grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
    gap: 1.5rem;
    min-inline-size: 0;
  }

  .beeld-kolom,
  .zij-kolom {
    display: grid;
    align-content: start;
    gap: 1.25rem;
    min-inline-size: 0;
  }

  .mededeling {
    color: var(--thema-accent);
    font-family: var(--thema-font-cijfers);
    font-size: 0.85rem;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .poging,
  .lengtes {
    color: var(--thema-tekst-zwak);
    font-variant-numeric: tabular-nums;
  }

  .lengtes {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem 1rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .laatste {
    color: var(--thema-waarschuwing);
    font-weight: 700;
  }

  .hint {
    padding-inline-start: 0.8rem;
    border-left: 3px solid var(--thema-accent);
  }

  .vrijgave {
    font-size: clamp(1.25rem, 3vw, 1.8rem);
    font-weight: 700;
    color: var(--thema-succes);
  }

  .fout {
    color: var(--thema-gevaar);
    font-weight: 700;
  }

  .einde {
    font-weight: 700;
  }

  .bediening,
  .start-acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
  }

  .groot {
    min-block-size: 3.4rem;
    padding-inline: 1.5rem;
    font-size: 1.08rem;
  }

  .gevaar-knop {
    border-color: var(--thema-gevaar);
    color: var(--thema-gevaar);
  }

  .master-veld {
    display: grid;
    gap: 0.35rem;
    font-weight: 700;
  }

  .code-master-melding {
    min-block-size: 1.4rem;
    color: var(--thema-gevaar);
    font-weight: 700;
  }

  .code-master-melding.leeg {
    visibility: hidden;
  }

  .logvlak {
    min-inline-size: 0;
  }

  .code-log {
    min-inline-size: 0;
    max-block-size: 16rem;
    overflow-y: auto;
  }

  .code-log ol {
    display: grid;
    gap: 0.4rem;
    margin: 0;
    padding-inline-start: 1.1rem;
    color: var(--thema-tekst-zwak);
    font-size: 0.88rem;
    overflow-wrap: anywhere;
  }

  @media (max-width: 860px) {
    .loopt {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
