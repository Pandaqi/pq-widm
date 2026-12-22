<script lang="ts">
  import Mascotte from "./Mascotte.svelte";
  import { t } from "../core/i18n";
  import { toolBlurb, toolNaam } from "../tools/meta-teksten";
  import "./teksten/wizard";
  import "./teksten/wizard-en-lader";
  import {
    STANDAARD_IDS,
    STANDAARD_THEMA_ID,
    standaardThemaData,
  } from "../core/thema";
  import {
    FORMAAT_TOOLS,
    leegPakket,
    maakOpdracht,
    maakSpeler,
    maakTool,
    parseWidm,
    serialiseerWidm,
  } from "../core/widm";
  import { bewaarConcept } from "./editor-opslag";
  import { downloadTekst } from "./pakket-import";
  import { navigeer } from "./router";
  import WizardControle from "./WizardControle.svelte";
  import { maakControle } from "./wizard-controle";

  interface Props {
    onStart: (tekst: string, naam: string) => void;
  }

  interface OpdrachtRegel {
    naam: string;
    tools: string[];
  }

  let { onStart }: Props = $props();

  const STAPPEN = [
    "wizard.stap.1",
    "wizard.stap.2",
    "wizard.stap.3",
    "wizard.stap.4",
    "wizard.stap.5",
  ] as const;

  // Alleen de thema's die deze build meebrengt; de naam komt uit het thema
  // zelf, zodat een nieuw thema hier niets extra's nodig heeft.
  const THEMAS = STANDAARD_IDS.map((id) => ({
    id,
    naam: standaardThemaData(id)?.naam ?? id,
  }));

  // Deze heb je bijna altijd genoeg aan. De rest staat achter een uitklapper.
  const GEWOON = ["timer", "test", "executie", "code", "schermen", "portofoon"];
  const gewoneTools = GEWOON.flatMap(
    (id) => FORMAAT_TOOLS.find((tool) => tool.id === id) ?? [],
  );
  const andereTools = FORMAAT_TOOLS.filter((tool) => !GEWOON.includes(tool.id));

  let stap = $state(1);
  let naam = $state(t("wizard.standaardNaam"));
  let duur = $state(90);
  let spelersTekst = $state("Tiamo\nNoor\nBram\nJada");
  let thema = $state(STANDAARD_THEMA_ID);
  let opdrachten = $state<OpdrachtRegel[]>([
    { naam: t("wizard.eersteOpdracht"), tools: ["timer"] },
  ]);

  let spelers = $derived(
    spelersTekst
      .split(/\r?\n/)
      .map((regel) => regel.trim())
      .filter(Boolean),
  );
  let dubbeleSpelers = $derived(
    spelers.filter((speler, index) => spelers.indexOf(speler) !== index),
  );

  let resultaat = $derived.by(() => {
    const pakket = leegPakket();
    pakket.naam = naam.trim() || t("wizard.standaardNaam");
    pakket.thema = thema;
    pakket.duur = Math.max(1, Math.round(duur)) * 60_000;
    pakket.spelers = spelers.map((spelerNaam) => maakSpeler(spelerNaam));
    pakket.opdrachten = opdrachten.map((regel, index) => {
      const opdracht = maakOpdracht(
        regel.naam.trim() ||
          t("wizard.opdrachtStandaard", { nummer: index + 1 }),
        `opdracht-${index + 1}`,
      );
      for (const type of regel.tools) {
        const tool = maakTool(
          type,
          new Set(opdracht.tools.map((item) => item.id)),
        );
        if (tool) opdracht.tools.push(tool);
      }
      return opdracht;
    });
    const tekst = serialiseerWidm(pakket);
    return { tekst, parse: parseWidm(tekst) };
  });

  let fouten = $derived(
    resultaat.parse.diagnoses.filter((item) => item.ernst === "fout"),
  );

  let controle = $derived.by(() =>
    maakControle(
      resultaat.parse.pakket,
      spelers,
      dubbeleSpelers,
      duur * 60_000,
    ),
  );

  let stapOk = $derived(
    stap === 1
      ? naam.trim().length > 0 && duur >= 1
      : stap === 2
        ? spelers.length >= 2 && dubbeleSpelers.length === 0
        : stap === 3
          ? opdrachten.length > 0 &&
            opdrachten.every((regel) => regel.naam.trim().length > 0)
          : true,
  );

  function wisselTool(regel: OpdrachtRegel, id: string, aan: boolean): void {
    regel.tools = aan
      ? [...regel.tools, id]
      : regel.tools.filter((tool) => tool !== id);
  }

  function voegOpdrachtToe(): void {
    const nummer = opdrachten.length + 1;
    opdrachten.push({
      naam: nummer === 1 ? t("wizard.eersteOpdracht") : `Opdracht ${nummer}`,
      tools: ["timer"],
    });
  }

  function verwijderOpdracht(index: number): void {
    opdrachten.splice(index, 1);
  }

  function download(): void {
    downloadTekst(resultaat.tekst, naam);
  }

  function naarEditor(): void {
    bewaarConcept(resultaat.tekst);
    navigeer({ naam: "editor" });
  }

  function start(): void {
    onStart(resultaat.tekst, naam);
  }
</script>

{#snippet keuze(regel: OpdrachtRegel, id: string)}
  <label class="wizard-keuze">
    <input
      type="checkbox"
      aria-label={toolNaam(id)}
      checked={regel.tools.includes(id)}
      onchange={(event) => wisselTool(regel, id, event.currentTarget.checked)}
    />
    <span><strong>{toolNaam(id)}</strong><span>{toolBlurb(id)}</span></span>
  </label>
{/snippet}

<section class="wizard" aria-labelledby="wizard-kop">
  <header class="wizard-kop">
    <div>
      <h1 id="wizard-kop">{t("wizard.titel")}</h1>
      <p class="tool-intro">{t("wizard.intro")}</p>
    </div>
    <div class="wizard-mol"><Mascotte /></div>
  </header>
  <div class="wizard-voortgang" aria-hidden="true">
    <span style:width={`${(stap / STAPPEN.length) * 100}%`}></span>
  </div>

  <ol class="wizard-stappen">
    {#each STAPPEN as sleutel, index (sleutel)}
      <li class:is-actief={stap === index + 1} class:is-geweest={stap > index + 1}>
        <span class="wizard-nummer">{index + 1}</span>
        <span>{t(sleutel)}</span>
      </li>
    {/each}
  </ol>

  <div class="wizard-paneel">
    {#if stap === 1}
      <h2>{t("wizard.stap.1")}</h2>
      <label class="wizard-veld" for="wizard-naam">
        <span>{t("wizard.naam")}</span>
        <input id="wizard-naam" type="text" bind:value={naam} autocomplete="off" />
        <span class="wizard-help">{t("wizard.naamHelp")}</span>
      </label>
      <label class="wizard-veld" for="wizard-duur">
        <span>{t("wizard.duur")}</span>
        <input id="wizard-duur" type="number" min="1" bind:value={duur} />
        <span class="wizard-help">{t("wizard.duurHelp")}</span>
      </label>
      {#if !stapOk}
        <p class="wizard-fout" role="alert">{t("wizard.stap1Fout")}</p>
      {/if}
    {:else if stap === 2}
      <h2>{t("wizard.stap.2")}</h2>
      <label class="wizard-veld" for="wizard-spelers">
        <span>{t("wizard.spelers")}</span>
        <textarea id="wizard-spelers" rows="7" bind:value={spelersTekst}></textarea>
        <span class="wizard-help">{t("wizard.spelersHelp")}</span>
      </label>
      {#if spelers.length < 2}
        <p class="wizard-fout" role="alert">{t("wizard.spelersFout")}</p>
      {:else if dubbeleSpelers.length > 0}
        <p class="wizard-fout" role="alert">
          {t("wizard.dubbeleSpelers", { namen: dubbeleSpelers.join(", ") })}
        </p>
      {/if}
    {:else if stap === 3}
      <h2>{t("wizard.stap.3")}</h2>
      <p class="wizard-help">{t("wizard.opdrachtenHelp")}</p>

      {#each opdrachten as regel, index (index)}
        <fieldset class="wizard-opdracht">
          <legend>{t("wizard.opdrachtNaam")}</legend>
          <input
            type="text"
            aria-label={t("wizard.opdrachtNaam")}
            bind:value={regel.naam}
            autocomplete="off"
          />
          <div class="wizard-tools">
            {#each gewoneTools as tool (tool.id)}
              {@render keuze(regel, tool.id)}
            {/each}
          </div>
          <details class="wizard-meer">
            <summary>{t("wizard.meerTools")}</summary>
            <div class="wizard-tools">
              {#each andereTools as tool (tool.id)}
                {@render keuze(regel, tool.id)}
              {/each}
            </div>
          </details>
          <button
            class="knop knop--gevaar"
            type="button"
            onclick={() => verwijderOpdracht(index)}
          >
            {t("wizard.opdrachtVerwijderen")}
          </button>
        </fieldset>
      {/each}

      <button class="knop" type="button" onclick={voegOpdrachtToe}>
        {t("wizard.opdrachtToevoegen")}
      </button>
      {#if !stapOk}
        <p class="wizard-fout" role="alert">{t("wizard.stap3Fout")}</p>
      {/if}
    {:else if stap === 4}
      <h2>{t("wizard.stap.4")}</h2>
      <fieldset class="wizard-thema">
        <legend>{t("wizard.thema")}</legend>
        {#each THEMAS as keuze (keuze.id)}
          <label class="wizard-tool">
            <input type="radio" name="thema" value={keuze.id} bind:group={thema} />
            <span>{keuze.naam}</span>
          </label>
        {/each}
      </fieldset>
      <p class="wizard-help">{t("wizard.themaHelp")}</p>
    {:else}
      <WizardControle {controle} {fouten} voorbeeld={resultaat.tekst} />
    {/if}
  </div>

  <div class="wizard-acties">
    {#if stap > 1}
      <button class="knop" type="button" onclick={() => (stap -= 1)}>
        {t("wizard.terug")}
      </button>
    {/if}
    {#if stap < 5}
      <button
        class="knop knop--primair"
        type="button"
        disabled={!stapOk}
        onclick={() => (stap += 1)}
      >
        {t("wizard.volgende")}
      </button>
    {:else}
      <button class="knop" type="button" onclick={download}>
        {t("wizard.download")}
      </button>
      {#if __PQ_EDITOR__}
        <button class="knop" type="button" onclick={naarEditor}>
          {t("wizard.naarEditor")}
        </button>
      {/if}
      <button
        class="knop knop--primair"
        type="button"
        disabled={fouten.length > 0}
        onclick={start}
      >
        {t("wizard.start")}
      </button>
    {/if}
  </div>
</section>

<style>
  .wizard {
    display: grid;
    gap: 1.25rem;
    max-inline-size: 58rem;
    min-width: 0;
  }

  h1 {
    margin: 0;
    font-size: clamp(1.7rem, 5vw, 2.5rem);
  }

  .wizard-stappen {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .wizard-stappen li {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.35rem 0.65rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 999px;
    color: var(--thema-tekst-zwak);
    font-size: 0.85rem;
  }

  .wizard-stappen li.is-actief {
    border-color: var(--thema-accent);
    color: var(--thema-tekst);
  }

  .wizard-stappen li.is-geweest {
    color: var(--thema-accent);
  }

  .wizard-nummer {
    font-family: var(--thema-font-cijfers);
    font-size: 0.78rem;
  }

  .wizard-paneel {
    display: grid;
    gap: 1rem;
    min-width: 0;
    padding: 1.25rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.75rem;
    background: var(--thema-paneel);
  }

  h2 {
    margin: 0;
    font-size: 1.2rem;
  }

  .wizard-veld {
    display: grid;
    gap: 0.35rem;
    max-inline-size: 34rem;
  }

  .wizard-veld > span:first-child {
    font-weight: 600;
  }

  input[type="text"],
  input[type="number"],
  textarea {
    inline-size: 100%;
    padding: 0.6rem 0.7rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.4rem;
    background: var(--thema-achtergrond);
    color: var(--thema-tekst);
    font: inherit;
  }

  textarea {
    resize: vertical;
    font-family: var(--thema-font-cijfers);
  }

  .wizard-help {
    margin: 0;
    color: var(--thema-tekst-zwak);
    font-size: 0.88rem;
    line-height: 1.5;
  }

  .wizard-fout {
    margin: 0;
    color: var(--thema-gevaar);
    line-height: 1.5;
  }

  .wizard-opdracht,
  .wizard-thema {
    display: grid;
    gap: 0.75rem;
    min-width: 0;
    padding: 1rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.6rem;
    background: var(--thema-achtergrond);
  }

  legend {
    padding: 0 0.35rem;
    color: var(--thema-tekst-zwak);
    font-family: var(--thema-font-cijfers);
    font-size: 0.78rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .wizard-tools {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 15rem), 1fr));
    gap: 0.6rem;
  }

  .wizard-meer .wizard-tools {
    padding-block-start: 0.6rem;
  }

  .wizard-keuze {
    display: flex;
    align-items: flex-start;
    gap: 0.6rem;
    padding: 0.7rem 0.8rem;
    border: 1.5px solid var(--thema-lijn);
    border-radius: var(--rond-s);
    cursor: pointer;
  }

  .wizard-keuze:has(input:checked) {
    border-color: var(--thema-accent);
    background: var(--thema-accent-zacht);
  }

  .wizard-keuze > span {
    display: grid;
    min-inline-size: 0;
    line-height: 1.4;
  }

  .wizard-keuze > span > span {
    color: var(--thema-tekst-zwak);
    font-size: 0.85rem;
  }

  .wizard-tool {
    display: flex;
    align-items: center;
    gap: 0.4rem;
  }

  .wizard-tool input {
    inline-size: 1.1rem;
    block-size: 1.1rem;
    accent-color: var(--thema-accent);
  }

  .wizard-acties {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 0.5rem;
  }

  /* Eén rustige kolom in het midden, met zicht op de voortgang. */
  .wizard {
    max-inline-size: 46rem;
    inline-size: 100%;
    margin-inline: auto;
  }

  .wizard-kop {
    display: flex;
    align-items: flex-end;
    gap: 1.25rem;
    padding: 1.25rem clamp(1.25rem, 4vw, 2rem) 0;
    border-radius: 1.5rem;
    background: linear-gradient(150deg, var(--nacht-licht), var(--nacht));
    color: #fff;
  }

  .wizard-kop > div:first-child {
    flex: 1;
    min-inline-size: 0;
    padding-block-end: 1.25rem;
  }

  .wizard-kop h1 {
    margin: 0;
    color: #fff;
  }

  .wizard-kop .tool-intro {
    color: rgb(255 255 255 / 0.85);
  }

  .wizard-mol {
    flex: 0 0 clamp(5rem, 22vw, 9rem);
  }

  .wizard-voortgang {
    block-size: 0.6rem;
    border-radius: 999px;
    background: var(--thema-paneel-2);
    overflow: hidden;
  }

  .wizard-voortgang span {
    display: block;
    block-size: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, var(--thema-accent), var(--koraal), var(--goud));
    transition: width 0.3s ease;
  }

  .wizard-paneel {
    padding: clamp(1.25rem, 4vw, 2.25rem);
    border-radius: 1.5rem;
    box-shadow: var(--zweef);
  }
</style>
