<script lang="ts">
  import type { WidmSessieBestand } from "../core/formaten/sessie";
  import { untrack } from "svelte";
  import { t } from "../core/i18n";
  import {
    STANDAARD_IDS,
    STANDAARD_THEMA_ID,
    huidigThema,
    kiesThema,
    standaardThemaData,
  } from "../core/thema";
  import {
    heeftDubbeleSpeler,
    kiesWillekeurigeSpeler,
  } from "../core/sessie/cyclus";
  import type { PakketRecord } from "./types";
  import type { SessieStartConfig } from "./sessie-start";
  import "./teksten/sessie";
  import "./teksten/sessie-en-lader";

  interface Props {
    record: PakketRecord;
    onStart: (config: SessieStartConfig) => void;
    onAnnuleer: () => void;
    onDigitaleTools?: (aan: boolean) => void;
  }

  let { record, onStart, onAnnuleer, onDigitaleTools }: Props = $props();

  const STAPPEN = [
    "sessie.start.stap.pakket",
    "sessie.start.stap.spelers",
    "sessie.start.stap.mol",
    "sessie.start.stap.thema",
    "sessie.start.stap.controle",
  ] as const;

  let stap = $state(1);
  let spelers = $state<string[]>(
    untrack(() => record.pakket.spelers.map((speler) => speler.naam)),
  );
  let nieuweSpeler = $state("");
  let mol = $state(
    untrack(() => record.pakket.mol ?? spelers[0] ?? ""),
  );
  let thema = $state(
    untrack(() =>
      record.themaVoorstel
        ? record.themaVoorstel.id
        : STANDAARD_IDS.includes(record.pakket.thema)
          ? record.pakket.thema
          : STANDAARD_THEMA_ID,
    ),
  );
  let themaFout = $state("");
  let digitaleTools = $derived(record.pakket.digitaleTools === true);

  const THEMAS = $derived.by(() => {
    const keuzes = STANDAARD_IDS.map((id) => ({
      id,
      naam: standaardThemaData(id)?.naam ?? id,
    }));
    if (
      record.themaVoorstel &&
      !keuzes.some((keuze) => keuze.id === record.themaVoorstel?.id)
    ) {
      keuzes.unshift({
        id: record.themaVoorstel.id,
        naam: record.themaVoorstel.naam,
      });
    }
    const actief = huidigThema();
    if (actief && !keuzes.some((keuze) => keuze.id === actief.id)) {
      keuzes.push({ id: actief.id, naam: actief.thema.naam });
    }
    return keuzes;
  });

  let dubbele = $derived(
    spelers.filter((naam, index) => spelers.indexOf(naam) !== index),
  );
  let fouten = $derived(
    record.diagnoses.filter((diagnose) => diagnose.ernst === "fout"),
  );
  const codeKlaar = $derived(!record.code || Boolean(record.geladen));

  let stapOk = $derived(
    stap === 1
      ? true
      : stap === 2
        ? spelers.length >= 4 &&
          spelers.length <= 20 &&
          dubbele.length === 0 &&
          spelers.every((naam) => naam.trim().length > 0)
        : stap === 3
          ? spelers.includes(mol)
          : true,
  );

  function voegSpelerToe(): void {
    const naam = nieuweSpeler.trim();
    if (!naam || spelers.length >= 20) return;
    if (heeftDubbeleSpeler(spelers, naam)) return;
    spelers = [...spelers, naam];
    if (!mol) mol = naam;
    nieuweSpeler = "";
  }

  function verwijderSpeler(naam: string): void {
    spelers = spelers.filter((speler) => speler !== naam);
    if (mol === naam) mol = spelers[0] ?? "";
  }

  function willekeurigeMol(): void {
    mol = kiesWillekeurigeSpeler(spelers) ?? "";
  }

  async function start(): Promise<void> {
    themaFout = "";
    try {
      await kiesThema(thema);
    } catch {
      themaFout = t("sessie.start.themaFout");
      return;
    }
    onStart({ spelers: [...spelers], mol: mol || undefined, thema });
  }

  let pakketTitel = $derived(record.naam);
</script>

<section class="sessie-start" aria-labelledby="sessie-start-kop">
  <header class="pagina-toneel op-nacht">
    <span class="meta">{t("sessie.paneel.meta")}</span>
    <h1 id="sessie-start-kop">{t("sessie.start.titel")}</h1>
    <p class="tool-intro">{t("sessie.start.intro")}</p>
  </header>

  <ol class="sessie-stappen">
    {#each STAPPEN as sleutel, index (sleutel)}
      <li class:is-actief={stap === index + 1} class:is-geweest={stap > index + 1}>
        <span>{index + 1}</span>
        {t(sleutel)}
      </li>
    {/each}
  </ol>

  <div class="sessie-paneel">
    {#if stap === 1}
      <h2>{t("sessie.start.stap.pakket")}</h2>
      <p class="sessie-pakket">{pakketTitel}</p>
      <p class="sessie-help">
        {t("eenheid.speler", { aantal: spelers.length })} ·
        {t("eenheid.opdracht", { aantal: record.pakket.opdrachten.length })}
      </p>
      {#if record.diagnoses.length > 0}
        <p class="sessie-waarschuwing">
          {t("hub.pakket.controle", { aantal: record.diagnoses.length })}
        </p>
      {/if}
      <label class="sessie-digitaal">
        <input
          type="checkbox"
          aria-label={t("sessie.start.digitaal")}
          checked={digitaleTools}
          onchange={(event) =>
            onDigitaleTools?.(event.currentTarget.checked)}
        />
        <span class="sessie-digitaal-tekst">
          <strong>{t("sessie.start.digitaal")}</strong>
          <span>{t("sessie.start.digitaal.uitleg")}</span>
        </span>
      </label>
    {:else if stap === 2}
      <h2>{t("sessie.start.stap.spelers")}</h2>
      <p class="sessie-help">{t("sessie.start.spelersHelp")}</p>
      <ul class="sessie-spelers">
        {#each spelers as naam (naam)}
          <li>
            <span>{naam}</span>
            <button
              class="knop sessie-verwijder"
              type="button"
              aria-label={t("sessie.start.spelerVerwijderen", { naam })}
              onclick={() => verwijderSpeler(naam)}
            >×</button>
          </li>
        {/each}
      </ul>
      <div class="sessie-toevoegen">
        <input
          type="text"
          bind:value={nieuweSpeler}
          placeholder={t("sessie.start.naam")}
          aria-label={t("sessie.start.naam")}
          autocomplete="off"
          onkeydown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              voegSpelerToe();
            }
          }}
        />
        <button class="knop" type="button" onclick={voegSpelerToe}>
          {t("sessie.start.spelerToevoegen")}
        </button>
      </div>
      {#if spelers.length < 4}
        <p class="sessie-fout" role="alert">{t("sessie.start.minSpelers")}</p>
      {:else if spelers.length >= 20}
        <p class="sessie-fout" role="alert">{t("sessie.start.maxSpelers")}</p>
      {:else if dubbele.length > 0}
        <p class="sessie-fout" role="alert">
          {t("sessie.start.dubbeleSpeler", { naam: dubbele[0] ?? "" })}
        </p>
      {/if}
    {:else if stap === 3}
      <h2>{t("sessie.start.stap.mol")}</h2>
      <p class="sessie-help">{t("sessie.start.molHelp")}</p>
      <fieldset class="sessie-mol">
        <legend>{t("sessie.start.molKies")}</legend>
        {#each spelers as naam (naam)}
          <label>
            <input type="radio" name="mol" value={naam} bind:group={mol} />
            <span>{naam}</span>
          </label>
        {/each}
      </fieldset>
      <button class="knop" type="button" onclick={willekeurigeMol}>
        {t("sessie.start.molWillekeurig")}
      </button>
    {:else if stap === 4}
      <h2>{t("sessie.start.stap.thema")}</h2>
      <p class="sessie-help">{t("sessie.start.themaHelp")}</p>
      <fieldset class="sessie-thema">
        <legend>{t("instellingen.thema")}</legend>
        {#each THEMAS as keuze (keuze.id)}
          <label>
            <input type="radio" name="thema" value={keuze.id} bind:group={thema} />
            <span>{keuze.naam}</span>
          </label>
        {/each}
      </fieldset>
    {:else}
      <h2>{t("sessie.start.stap.controle")}</h2>
      <p class="sessie-help">{t("sessie.start.controleHelp")}</p>
      <ul class="sessie-controle">
        <li>
          {t("sessie.start.controle.spelers", { aantal: spelers.length })}
          <span class="sessie-namen">{spelers.join(", ")}</span>
        </li>
        <li>{t("sessie.start.controle.mol", { naam: mol })}</li>
        <li>{t("sessie.start.controle.thema", { naam: THEMAS.find((keuze) => keuze.id === thema)?.naam ?? thema })}</li>
        <li>{t("sessie.start.controle.opdrachten", { aantal: record.pakket.opdrachten.length })}</li>
        <li>
          {t("sessie.start.controle.digitaal", {
            status: digitaleTools
              ? t("sessie.start.digitaal.aan")
              : t("sessie.start.digitaal.uit"),
          })}
        </li>
        <li>
          {record.geladen
            ? t("sessie.start.controle.code")
            : record.code ||
                record.pakket.opdrachten.some((opdracht) =>
                  opdracht.tools.some((tool) => tool.typeNaam === "Onbekend"),
                )
              ? t("sessie.start.controle.codeOntbreekt")
              : t("hub.pakket.geldig")}
        </li>
      </ul>
      {#if record.pakket.opdrachten.length > 0}
        <div class="sessie-opdrachten">
          <h3>{t("dashboard.opdrachten")}</h3>
          <ol>
            {#each record.pakket.opdrachten as opdracht (opdracht.id)}
              <li>
                <strong>{opdracht.naam}</strong>
                {#if opdracht.tools.length > 0}
                  <span class="sessie-tools">
                    {opdracht.tools
                      .map((tool) => tool.naam || tool.typeNaam)
                      .join(", ")}
                  </span>
                {:else}
                  <span class="sessie-tools">
                    {t("sessie.start.controle.geenTools")}
                  </span>
                {/if}
              </li>
            {/each}
          </ol>
        </div>
      {/if}
      {#if fouten.length > 0}
        <p class="sessie-fout" role="alert">{t("sessie.start.controle.fouten")}</p>
      {:else}
        <p class="sessie-goed" role="status">{t("sessie.start.klaar")}</p>
      {/if}
      {#if themaFout}<p class="sessie-fout" role="alert">{themaFout}</p>{/if}
    {/if}
  </div>

  <div class="sessie-acties">
    <button class="knop" type="button" onclick={onAnnuleer}>
      {t("sessie.start.annuleer")}
    </button>
    {#if stap > 1}
      <button class="knop" type="button" onclick={() => (stap -= 1)}>
        {t("sessie.start.terug")}
      </button>
    {/if}
    {#if stap < 5}
      <button
        class="knop knop--primair"
        type="button"
        disabled={!stapOk}
        onclick={() => (stap += 1)}
      >
        {t("sessie.start.volgende")}
      </button>
    {:else}
      <button
        class="knop knop--primair sessie-start-knop"
        type="button"
        disabled={!stapOk || fouten.length > 0 || !codeKlaar}
        onclick={start}
      >
        {t("sessie.start.start")}
      </button>
    {/if}
  </div>
</section>

<style>
  .sessie-start {
    display: grid;
    gap: 1rem;
    max-inline-size: 58rem;
    min-width: 0;
  }

  .sessie-start h1 {
    margin: 0;
    font-size: clamp(1.7rem, 5vw, 2.5rem);
  }

  .sessie-stappen {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .sessie-stappen li {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.35rem 0.65rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 999px;
    color: var(--thema-tekst-zwak);
    font-size: 0.85rem;
  }

  .sessie-stappen li.is-actief {
    border-color: var(--thema-accent);
    color: var(--thema-tekst);
  }

  .sessie-stappen li.is-geweest {
    color: var(--thema-accent);
  }

  .sessie-paneel {
    display: grid;
    gap: 0.9rem;
    min-width: 0;
    padding: 1.25rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.75rem;
    background: var(--thema-paneel);
  }

  h2 {
    margin: 0;
    font-size: 1.15rem;
  }

  .sessie-pakket {
    margin: 0;
    font-size: 1.2rem;
    overflow-wrap: anywhere;
  }

  .sessie-help,
  .sessie-waarschuwing {
    margin: 0;
    color: var(--thema-tekst-zwak);
    line-height: 1.5;
  }

  .sessie-waarschuwing {
    padding: 0.6rem 0.8rem;
    border-left: 3px solid var(--thema-waarschuwing);
    background: var(--thema-paneel-2);
  }

  .sessie-digitaal {
    display: flex;
    align-items: flex-start;
    gap: 0.65rem;
    min-inline-size: 0;
    cursor: pointer;
  }

  .sessie-digitaal input {
    flex: 0 0 auto;
    inline-size: 1.15rem;
    block-size: 1.15rem;
    margin: 0.15rem 0 0;
    accent-color: var(--thema-accent);
  }

  .sessie-digitaal-tekst {
    display: grid;
    gap: 0.15rem;
    min-inline-size: 0;
    line-height: 1.5;
  }

  .sessie-digitaal-tekst span {
    color: var(--thema-tekst-zwak);
    font-size: 0.9rem;
  }

  .sessie-spelers {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .sessie-spelers li {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.3rem 0.4rem 0.3rem 0.7rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 999px;
    background: var(--thema-achtergrond);
  }

  .sessie-verwijder {
    min-height: 1.8rem;
    padding: 0 0.45rem;
    border-radius: 50%;
  }

  .sessie-toevoegen {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .sessie-toevoegen input {
    flex: 1 1 14rem;
    min-width: 0;
    padding: 0.6rem 0.7rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.4rem;
    background: var(--thema-achtergrond);
    color: var(--thema-tekst);
    font: inherit;
  }

  .sessie-mol,
  .sessie-thema {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem 1rem;
    margin: 0;
    padding: 0.9rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.5rem;
    background: var(--thema-achtergrond);
  }

  .sessie-mol label,
  .sessie-thema label {
    display: flex;
    align-items: center;
    gap: 0.4rem;
  }

  .sessie-mol input,
  .sessie-thema input {
    inline-size: 1.1rem;
    block-size: 1.1rem;
    accent-color: var(--thema-accent);
  }

  .sessie-controle {
    margin: 0;
    padding-inline-start: 1.2rem;
    line-height: 1.7;
  }

  .sessie-namen {
    display: block;
    color: var(--thema-tekst-zwak);
    font-size: 0.9rem;
    overflow-wrap: anywhere;
  }

  .sessie-opdrachten {
    display: grid;
    gap: 0.5rem;
    padding: 0.9rem 1rem;
    border-left: 3px solid var(--thema-accent);
    border-radius: 0 0.5rem 0.5rem 0;
    background: var(--thema-paneel-2);
  }

  .sessie-opdrachten h3 {
    margin: 0;
    font-size: 1rem;
  }

  .sessie-opdrachten ol {
    display: grid;
    gap: 0.45rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .sessie-opdrachten li {
    display: grid;
    gap: 0.15rem;
    min-inline-size: 0;
  }

  .sessie-tools {
    color: var(--thema-tekst-zwak);
    font-size: 0.9rem;
    overflow-wrap: anywhere;
  }

  .sessie-fout {
    margin: 0;
    color: var(--thema-gevaar);
    line-height: 1.5;
  }

  .sessie-goed {
    margin: 0;
    color: var(--thema-accent);
  }

  .sessie-acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    justify-content: flex-end;
  }

  .sessie-start-knop {
    flex: 1 1 100%;
    inline-size: 100%;
    min-block-size: 3.5rem;
    font-size: 1.05rem;
  }
</style>
