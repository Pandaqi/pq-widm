<script lang="ts">
  import { t } from "../core/i18n";
  import type { CodeProjectie } from "../core/code";
  import type { Kamer } from "../core/verbinding";
  import { ontgrendelGeluid, speelCue } from "./geluid";
  import "../tools/code/teksten";

  interface Props {
    projectie: CodeProjectie;
    kamer?: Kamer | null;
    onAntwoord?: (invoer: string[]) => void;
    onVerder?: () => void;
  }

  let { projectie, kamer = null, onAntwoord, onVerder }: Props = $props();

  let waarden = $state<string[]>([]);
  let velden = $state<HTMLInputElement[]>([]);
  let leegMelding = $state("");
  let wacht = $state(false);
  let wachtTimer: ReturnType<typeof setTimeout> | null = null;
  let vorigeSleutel = "";
  let laatsteCue = -1;

  const slot = $derived(projectie.slot);
  const aantal = $derived(slot?.velden ?? 1);
  const klaar = $derived(projectie.status === "klaar" || projectie.fase === "klaar");
  const invoerbaar = $derived(projectie.fase === "invoer" && Boolean(slot));

  const melding = $derived.by(() => {
    if (klaar) return t("code.klaar");
    if (projectie.fase === "vrijgave" && slot) return slot.vrijgave;
    if (projectie.fase === "einde" && slot) return slot.einde;
    if (leegMelding) return leegMelding;
    if (
      projectie.fase === "invoer" &&
      projectie.laatsteUitslag === "fout" &&
      slot
    ) {
      return slot.feedbackFout;
    }
    return "";
  });

  const pogingTekst = $derived.by(() => {
    if (!slot) return "";
    return slot.pogingen > 0
      ? t("code.pogingVan", {
          gebruikt: slot.pogingenGebruikt,
          max: slot.pogingen,
        })
      : t("code.poging", { gebruikt: slot.pogingenGebruikt });
  });

  const lengteTeksten = $derived.by(() => {
    if (!slot?.toonLengte || slot.lengtes.length === 0) return [];
    return slot.lengtes.map((lengte) =>
      lengte === 1
        ? t("code.verwachtEen")
        : t("code.verwacht", { aantal: lengte }),
    );
  });

  $effect(() => {
    const sleutel = `${projectie.id}:${slot?.id ?? ""}:${projectie.revisie}:${
      projectie.status
    }`;
    if (sleutel === vorigeSleutel) return;
    vorigeSleutel = sleutel;
    waarden = Array.from({ length: aantal }, () => "");
    leegMelding = "";
    wacht = false;
    if (wachtTimer) {
      clearTimeout(wachtTimer);
      wachtTimer = null;
    }
    if (projectie.fase === "invoer" && slot) {
      queueMicrotask(() => velden[0]?.focus());
    }
  });

  $effect(() => {
    if (!invoerbaar) return;
    const opVerlaten = (event: BeforeUnloadEvent): void => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", opVerlaten);
    return () => window.removeEventListener("beforeunload", opVerlaten);
  });

  $effect(() => {
    const uitslag = projectie.laatsteUitslag;
    if (!uitslag || projectie.revisie === laatsteCue) return;
    laatsteCue = projectie.revisie;
    if (!projectie.geluidAan) return;
    const keuze = slot?.geluid ?? (uitslag === "goed" ? "goed" : "fout");
    if (keuze === "geen") return;
    speelCue(keuze === "alarm" ? "alarm" : keuze);
  });

  function startWacht(): void {
    wacht = true;
    if (wachtTimer) clearTimeout(wachtTimer);
    wachtTimer = setTimeout(() => {
      wacht = false;
      wachtTimer = null;
    }, 4000);
  }

  function verstuur(event: SubmitEvent): void {
    event.preventDefault();
    if (!slot || !invoerbaar || wacht) return;
    const invoer = Array.from({ length: aantal }, (_, index) =>
      String(waarden[index] ?? ""),
    );
    const leeg = invoer.findIndex((waarde) => !waarde.trim());
    if (leeg >= 0) {
      leegMelding = t("code.leeg");
      queueMicrotask(() => velden[leeg]?.focus());
      return;
    }
    leegMelding = "";
    void ontgrendelGeluid();
    startWacht();
    if (kamer) {
      kamer.stuur("intentie", { actie: "code:antwoord", invoer });
      return;
    }
    onAntwoord?.(invoer);
  }

  function verder(): void {
    void ontgrendelGeluid();
    if (kamer) {
      kamer.stuur("intentie", { actie: "code:verder" });
      return;
    }
    onVerder?.();
  }
</script>

<section class="code-speler" aria-labelledby="code-speler-kop">
  <div class="kop">
    <span class="meta">{t("code.meta")}</span>
    {#if slot}
      <p class="voortgang">{t("code.slotVan", {
        nummer: projectie.nummer,
        totaal: projectie.totaal,
      })}</p>
    {/if}
    <h2 id="code-speler-kop">{slot?.kop ?? projectie.naam}</h2>
    {#if slot?.tekst}
      <p class="uitleg">{slot.tekst}</p>
    {/if}
  </div>

  {#if slot && !klaar}
    <div class="stand">
      <p class="poging">{pogingTekst}</p>
      {#if slot.pogingen > 0 && slot.pogingenOver === 1 && invoerbaar}
        <p class="laatste">{t("code.laatstePoging")}</p>
      {/if}
      {#if lengteTeksten.length > 0}
        <ul class="lengtes">
          {#each lengteTeksten as tekst}
            <li>{tekst}</li>
          {/each}
        </ul>
      {/if}
      {#if slot.hintZichtbaar}
        <p class="hint"><strong>{t("code.hint")}:</strong> {slot.hint}</p>
      {/if}
    </div>

    {#if invoerbaar}
      <form class="invoer" onsubmit={verstuur}>
        {#each { length: aantal } as _, index (index)}
          <label class="veld" for={`code-veld-${index}`}>
            <span>
              {slot.labels[index] ||
                (aantal === 1
                  ? t("code.code")
                  : t("code.veld", { nummer: index + 1 }))}
            </span>
            <input
              id={`code-veld-${index}`}
              bind:this={velden[index]}
              bind:value={waarden[index]}
              type="text"
              inputmode={slot.type === "getal" ? "numeric" : "text"}
              placeholder={slot.placeholders[index] ?? ""}
              aria-describedby={`code-melding`}
              autocomplete="off"
              autocapitalize="off"
              spellcheck="false"
              enterkeyhint={index === aantal - 1 ? "send" : "next"}
              disabled={wacht}
            />
            {#if slot.opmerkingen[index]}
              <span class="opmerking">{slot.opmerkingen[index]}</span>
            {/if}
          </label>
        {/each}
        <button class="knop knop--primair groot" type="submit" disabled={wacht}>
          {slot.knop || t("code.verstuur")}
        </button>
      </form>
    {:else if projectie.fase === "vrijgave"}
      <button class="knop knop--primair groot" type="button" onclick={verder}>
        {t("code.verder")}
      </button>
    {:else if projectie.fase === "einde"}
      <p class="wacht">{t("code.schermWacht")}</p>
    {/if}
  {/if}

  {#if klaar}
    <p class="einde">{t("code.klaar")}</p>
  {/if}

  <p
    class="code-melding"
    class:leeg={!melding}
    id="code-melding"
    role="status"
    aria-live="polite"
  >
    {melding}
  </p>
</section>

<style>
  .code-speler {
    display: grid;
    gap: 1.75rem;
    padding: 1.25rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 1rem;
    background: var(--thema-paneel);
    min-inline-size: 0;
  }

  .kop {
    display: grid;
    gap: 0.4rem;
    min-inline-size: 0;
  }

  .meta {
    color: var(--thema-accent);
    font-family: var(--thema-font-cijfers);
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .voortgang,
  .poging {
    margin: 0;
    color: var(--thema-tekst-zwak);
    font-size: 0.9rem;
    font-variant-numeric: tabular-nums;
  }

  h2 {
    margin: 0;
    font-size: clamp(1.8rem, 7vw, 2.6rem);
    line-height: 1.05;
    overflow-wrap: anywhere;
  }

  .uitleg {
    margin: 0;
    line-height: 1.6;
    color: var(--thema-tekst-zwak);
  }

  .stand {
    display: grid;
    gap: 0.6rem;
    padding: 1rem;
    border-radius: 0.75rem;
    background: var(--thema-paneel-2);
    min-inline-size: 0;
  }

  .lengtes {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem 1rem;
    margin: 0;
    padding: 0;
    list-style: none;
    color: var(--thema-tekst-zwak);
    font-size: 0.9rem;
  }

  .laatste {
    margin: 0;
    color: var(--thema-waarschuwing);
    font-weight: 700;
  }

  .hint {
    margin: 0;
    padding-inline-start: 0.8rem;
    border-left: 3px solid var(--thema-accent);
    line-height: 1.5;
  }

  .invoer {
    display: grid;
    gap: 1rem;
    min-inline-size: 0;
  }

  .veld {
    display: grid;
    gap: 0.35rem;
    min-inline-size: 0;
    font-weight: 700;
  }

  .veld input {
    inline-size: 100%;
    min-inline-size: 0;
    min-block-size: 3.4rem;
    padding: 0.6rem 0.8rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.6rem;
    background: var(--thema-veld);
    color: var(--thema-tekst);
    font: inherit;
    font-size: 1.35rem;
    font-variant-numeric: tabular-nums;
  }

  .veld input:focus-visible {
    outline: 3px solid var(--thema-accent);
    outline-offset: 2px;
  }

  .opmerking {
    color: var(--thema-tekst-zwak);
    font-size: 0.82rem;
    font-weight: 400;
  }

  .groot {
    min-block-size: 3.4rem;
    padding-inline: 1.5rem;
    font-size: 1.08rem;
  }

  .code-melding {
    margin: 0;
    min-block-size: 1.5rem;
    line-height: 1.5;
    color: var(--thema-tekst);
  }

  .code-melding:not(.leeg) {
    padding: 0.8rem 1rem;
    border-left: 3px solid var(--thema-accent);
    border-radius: 0 0.5rem 0.5rem 0;
    background: var(--thema-paneel-2);
    font-weight: 700;
  }

  .code-melding.leeg {
    visibility: hidden;
  }

  .einde {
    margin: 0;
    font-size: 1.2rem;
    font-weight: 700;
  }

  .wacht {
    margin: 0;
    color: var(--thema-tekst-zwak);
  }

  @media (max-width: 420px) {
    .code-speler {
      padding: 1rem;
    }
  }
</style>
