  <script lang="ts">
  import { t } from "../core/i18n";
  import {
    PRODUCTIE_PRINT_SOORTEN,
    PRODUCTIE_TAAK_STATUSSEN,
    proefKlaar,
    type ProductieDefinitie,
    type ProductiePrintSoort,
    type ProductieState,
    type ProductieTaakStatus,
  } from "../core/productie";
  import Paneel from "./Paneel.svelte";

  const PRINT_SLEUTELS = {
    draaiboek: "spel.productie.print.draaiboek.label",
    pocket: "spel.productie.print.pocket",
    briefgeld: "spel.productie.print.briefgeld",
    jokers: "spel.productie.print.jokers",
    vrijstellingen: "spel.productie.print.vrijstellingen",
    enveloppen: "spel.productie.print.enveloppen",
    molboekjes: "spel.productie.print.molboekjes",
    testformulieren: "spel.productie.print.testformulieren",
    naamkaartjes: "spel.productie.print.naamkaartjes",
    bordjes: "spel.productie.print.bordjes",
    checklist: "spel.productie.print.checklist",
  } as const;

  function printLabel(soort: ProductiePrintSoort): string {
    return t(PRINT_SLEUTELS[soort]);
  }

  interface Props {
    tab: string;
    definitie: ProductieDefinitie;
    stand: ProductieState;
    printNamen: boolean;
    papierGroep: string;
    papierScore: number;
    papierNotitie: string;
    stappen: readonly { id: string; label: string }[];
    statusLabel: (status: ProductieTaakStatus) => string;
    print: (soort: ProductiePrintSoort) => void;
    startDeProef: () => void;
    vinkProef: (id: string, aan: boolean) => void;
    vinkChecklist: (naam: string, aan: boolean) => void;
    kiesTaak: (naam: string, waarde: string) => void;
    bewaarTerugblik: (
      veld: "duurder" | "werkteNiet" | "volgendeKeer",
      waarde: string,
    ) => void;
    exportLog: () => void;
    exportTerugblik: () => void;
    voegGroepToe: () => void;
    voegSamen: () => void;
  }

  let {
    tab,
    definitie,
    stand,
    printNamen = $bindable(),
    papierGroep = $bindable(),
    papierScore = $bindable(),
    papierNotitie = $bindable(),
    stappen,
    statusLabel,
    print,
    startDeProef,
    vinkProef,
    vinkChecklist,
    kiesTaak,
    bewaarTerugblik,
    exportLog,
    exportTerugblik,
    voegGroepToe,
    voegSamen,
  }: Props = $props();
</script>

{#if tab === "print"}
    <Paneel
      klasse="vlak"
      id="print-kop"
      titel={t("spel.productie.print.titel")}
    >
      <p class="muted">{t("spel.productie.print.uitleg")}</p>
      <div class="printraster">
        {#each PRODUCTIE_PRINT_SOORTEN as soort}
          <button class="printknop" type="button" onclick={() => print(soort)}>
            <strong>{printLabel(soort)}</strong>
            <span>
              {soort === "molboekjes"
                ? t("spel.productie.print.a5")
                : soort === "pocket"
                  ? t("spel.productie.print.klein")
                  : t("spel.productie.print.a4")}
            </span>
          </button>
        {/each}
      </div>
      <label class="printnamen">
        <input type="checkbox" bind:checked={printNamen} />
        <span>{t("spel.productie.print.namen")}</span>
      </label>
      <p class="muted">{t("spel.productie.print.uitleg2")}</p>
    </Paneel>
  {/if}

  {#if tab === "checklist"}
    <Paneel
      klasse="vlak"
      id="taken-kop"
      titel={t("spel.productie.taken.titel")}
    >
      {#if definitie.taken.length === 0}
        <p class="muted">{t("spel.productie.taken.leeg")}</p>
      {:else}
        <div class="taken">
          {#each definitie.taken as taak}
            <div class="taak">
              <div>
                <strong>{taak.naam}</strong>
                <p class="muted">
                  {taak.wie || t("spel.productie.geen.verantwoordelijke")}
                  {#if taak.wanneer}· {taak.wanneer}{/if}
                </p>
              </div>
              <select
                value={stand.taken[taak.naam] ?? taak.status}
                onchange={(event) =>
                  kiesTaak(taak.naam, event.currentTarget.value)}
              >
                {#each PRODUCTIE_TAAK_STATUSSEN as status}
                  <option value={status}>{statusLabel(status)}</option>
                {/each}
              </select>
            </div>
          {/each}
        </div>
      {/if}
    </Paneel>

    {#snippet uitvoeringChecklistActies()}
      <button class="knop" type="button" onclick={() => print("checklist")}>
        {t("spel.productie.print.checklist.knop")}
      </button>
    {/snippet}

    <Paneel
      klasse="vlak"
      id="afvinken-kop"
      titel={t("spel.productie.afvinken.titel")}
      acties={uitvoeringChecklistActies}
    >
      <p class="muted">
        {t("spel.productie.afvinken.telling", {
          klaar: Object.values(stand.checklist).filter(Boolean).length,
          totaal: Object.keys(stand.checklist).length,
        })}
      </p>
      {#if Object.keys(stand.checklist).length === 0}
        <p class="muted">{t("spel.productie.checklist.leeg")}</p>
      {:else}
        <ul class="checks">
          {#each Object.entries(stand.checklist) as [naam, klaar]}
            <li>
              <label>
                <input
                  type="checkbox"
                  checked={klaar}
                  onchange={(event) =>
                    vinkChecklist(naam, event.currentTarget.checked)}
                />
                <span>{naam}</span>
              </label>
            </li>
          {/each}
        </ul>
      {/if}
    </Paneel>
  {/if}

  {#if tab === "proef"}
    {#snippet uitvoeringProefActies()}
      <button class="knop" type="button" onclick={startDeProef}>
        {t("spel.productie.start.proef")}
      </button>
    {/snippet}

    <Paneel
      klasse="vlak"
      id="proef-kop"
      titel={t("spel.productie.proef.titel")}
      acties={uitvoeringProefActies}
    >
      <p class="muted">{t("spel.productie.proef.uitleg")}</p>
      <p class="muted">
        {stand.proef.gestartOp
          ? t("spel.productie.proef.gestart")
          : t("spel.productie.proef.niet.gestart")}
        {proefKlaar(stand)
          ? t("spel.productie.proef.klaar")
          : t("spel.productie.proef.niet.klaar")}
      </p>
      <ul class="checks">
        {#each stappen as stap}
          <li>
            <label>
              <input
                type="checkbox"
                checked={stand.proef.stappen[stap.id] ?? false}
                onchange={(event) =>
                  vinkProef(stap.id, event.currentTarget.checked)}
              />
              <span>{stap.label}</span>
            </label>
          </li>
        {/each}
      </ul>
    </Paneel>
  {/if}

  {#if tab === "logboek"}
    <Paneel
      klasse="vlak"
      id="terugblik-kop"
      titel={t("spel.productie.terugblik.titel")}
    >
      <p class="muted">{t("spel.productie.terugblik.uitleg")}</p>
      <label>
        {t("spel.productie.duurder")}
        <textarea
          rows="3"
          value={stand.terugblik.duurder}
          onchange={(event) => bewaarTerugblik("duurder", event.currentTarget.value)}
        ></textarea>
      </label>
      <label>
        {t("spel.productie.werkte.niet")}
        <textarea
          rows="3"
          value={stand.terugblik.werkteNiet}
          onchange={(event) =>
            bewaarTerugblik("werkteNiet", event.currentTarget.value)}
        ></textarea>
      </label>
      <label>
        {t("spel.productie.volgende.keer")}
        <textarea
          rows="3"
          value={stand.terugblik.volgendeKeer}
          onchange={(event) =>
            bewaarTerugblik("volgendeKeer", event.currentTarget.value)}
        ></textarea>
      </label>
      <div class="chips">
        <button class="knop" type="button" onclick={exportLog}>
          {t("spel.productie.export.log")}
        </button>
        <button type="button" onclick={exportTerugblik}>
          {t("spel.productie.export.terugblik")}
        </button>
      </div>
    </Paneel>

    <Paneel
      klasse="vlak"
      id="papier-kop"
      titel={t("spel.productie.papier.titel")}
    >
      <p class="muted">{t("spel.productie.papier.uitleg")}</p>
      <div class="velden">
        <label>
          {t("spel.productie.groep")}
          <input bind:value={papierGroep} placeholder={t("spel.groepen.nieuw.placeholder")} />
        </label>
        <label>
          {t("spel.productie.score")}
          <input type="number" min="0" bind:value={papierScore} />
        </label>
        <label>
          {t("spel.productie.notitie")}
          <input bind:value={papierNotitie} placeholder={t("spel.productie.papier.placeholder")} />
        </label>
      </div>
      <div class="chips">
        <button class="knop" type="button" onclick={voegGroepToe}>
          {t("spel.productie.voeg.groep")}
        </button>
        <button type="button" onclick={voegSamen}>{t("spel.productie.voeg.samen")}</button>
      </div>
      {#if stand.papier.length}
        <ul class="lijst">
          {#each stand.papier as groep}
            <li>
              <strong>{groep.groep}</strong>
              <span>{t("spel.productie.punten", { aantal: groep.score })}{groep.notitie ? ` · ${groep.notitie}` : ""}</span>
            </li>
          {/each}
        </ul>
      {/if}
    </Paneel>

    <Paneel
      klasse="vlak"
      id="log-kop"
      titel={t("spel.productie.log.titel")}
    >
      <p class="muted">{t("spel.productie.log.uitleg")}</p>
      <ol class="log">
        {#each stand.log.slice(-20).reverse() as regel}
          <li>{regel.tekst}</li>
        {/each}
      </ol>
      {#if stand.log.length === 0}
        <p class="muted">{t("spel.productie.log.leeg")}</p>
      {/if}
    </Paneel>
  {/if}
