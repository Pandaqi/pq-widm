<script lang="ts">
  import { t } from "../core/i18n";
  import type { WidmResultaatBestand } from "../core/formaten/resultaat";
  import type {
    TestImportUitkomst,
    TestSessie,
    TestUitslag,
  } from "../core/test";
  import { downloadBytes } from "./pakket-import";
  import Icoon from "./Icoon.svelte";
  import ToolIcoon from "./ToolIcoon.svelte";

  interface Props {
    testSessie: TestSessie;
    uitslag: TestUitslag;
    onKiesAfvaller: (naam: string) => void;
    onKiesGeen: () => void;
    onExecutie: () => void;
    onOnthul: () => void;
    onNieuwe: () => void;
    onImport: (resultaat: WidmResultaatBestand) => TestImportUitkomst;
  }

  let {
    testSessie,
    uitslag,
    onKiesAfvaller,
    onKiesGeen,
    onExecutie,
    onOnthul,
    onNieuwe,
    onImport,
  }: Props = $props();

  let bevestigOnthul = $state(false);
  let importMelding = $state("");
  let importFout = $state("");
  let invoer: HTMLInputElement | undefined = $state();
  let bevestigNieuw = $state(false);

  function klok(ms: number | undefined): string {
    if (!ms || ms <= 0) return "0:00";
    const totaal = Math.floor(ms / 1000);
    return `${Math.floor(totaal / 60)}:${String(totaal % 60).padStart(2, "0")}`;
  }

  async function leesBestand(event: Event): Promise<void> {
    const input = event.currentTarget as HTMLInputElement;
    const bestand = input.files?.[0];
    input.value = "";
    if (!bestand) return;
    importMelding = "";
    importFout = "";
    const tekst = await bestand.text();
    const { parseResultaatBestand } = await import("../core/formaten/resultaat");
    const gelezen = parseResultaatBestand(tekst);
    if (gelezen.diagnoses.some((diagnose) => diagnose.ernst === "fout")) {
      importFout = t("test.import.fout");
      return;
    }
    const uitkomst = onImport(gelezen.resultaat);
    if (uitkomst.ok && uitkomst.speler) {
      importMelding = t("test.import.klaar", { naam: uitkomst.speler });
    } else {
      importFout = uitkomst.probleem ?? t("test.import.fout");
    }
  }

  function csv(): string {
    const regels = [
      [
        t("test.csv.rang"),
        t("test.csv.speler"),
        t("test.csv.score"),
        t("test.csv.goed"),
        t("test.csv.fout"),
        t("test.csv.leeg"),
        t("test.csv.tijd"),
        t("test.csv.troeven"),
      ],
      ...uitslag.regels.map((regel) => [
        String(regel.rang),
        regel.speler,
        String(regel.score),
        String(regel.goed),
        String(regel.fout),
        String(regel.leeg),
        klok(regel.tijd),
        String(regel.troeven),
      ]),
    ];
    return regels
      .map((regel) =>
        regel.map((cel) => `"${cel.replaceAll('"', '""')}"`).join(";"),
      )
      .join("\r\n");
  }

  function downloadCsv(): void {
    downloadBytes(
      new TextEncoder().encode(csv()),
      `uitslag-${uitslag.naam}.csv`,
      "text/csv;charset=utf-8",
    );
  }

  function downloadJson(): void {
    downloadBytes(
      new TextEncoder().encode(JSON.stringify(uitslag, null, 2)),
      `uitslag-${uitslag.naam}.json`,
      "application/json",
    );
  }

  function onthul(): void {
    bevestigOnthul = false;
    onOnthul();
  }
</script>

<div class="uitslag">
  <div class="uitslag-kop">
    <div>
      <h2>{t("test.uitslag.titel")}</h2>
      <p class="zacht">{t("test.gesloten.uitleg")}</p>
    </div>
  </div>

  <section class="resultaatblok" aria-labelledby="ranglijst-kop">
    <div class="blok-kop">
      <span class="blok-icoon"><Icoon naam="trofee" maat={22} /></span>
      <div>
        <h3 id="ranglijst-kop">{t("test.uitslag.ranglijst")}</h3>
        <p class="zacht">{t("test.uitslag.ranglijst.uitleg")}</p>
      </div>
    </div>
    <div class="tabel-wrap">
      <table>
        <thead>
          <tr>
            <th>{t("test.uitslag.rang")}</th>
            <th>{t("test.uitslag.speler")}</th>
            <th>{t("test.uitslag.score")}</th>
            <th class="kolom-klein">{t("test.uitslag.goed")}</th>
            <th class="kolom-klein">{t("test.uitslag.fout")}</th>
            <th class="kolom-optioneel">{t("test.uitslag.leeg")}</th>
            <th class="kolom-optioneel">{t("test.uitslag.tijd")}</th>
            <th class="kolom-optioneel">{t("test.uitslag.troeven")}</th>
          </tr>
        </thead>
        <tbody>
          {#each uitslag.regels as regel (regel.speler)}
            <tr class:mol={regel.mol} class:winnaar={regel.rang === 1 && regel.klaar}>
              <td class="cijfer">{regel.rang}</td>
              <td>
                <span class="tabel-naam">{regel.speler}</span>
                {#if regel.mol}<span class="badge">{t("test.uitslag.mol")}</span>{/if}
                {#if !regel.klaar}
                  <span class="badge stil">{t("test.uitslag.nietKlaar")}</span>
                {/if}
              </td>
              <td class="cijfer">{regel.score}</td>
              <td class="cijfer kolom-klein">{regel.goed}</td>
              <td class="cijfer kolom-klein">{regel.fout}</td>
              <td class="cijfer kolom-optioneel">{regel.leeg}</td>
              <td class="cijfer kolom-optioneel">{klok(regel.tijd)}</td>
              <td class="cijfer kolom-optioneel">{regel.troeven}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </section>

  <section class="resultaatblok" aria-labelledby="analyse-kop">
    <div class="blok-kop">
      <span class="blok-icoon"><Icoon naam="vraag" maat={22} /></span>
      <div>
        <h3 id="analyse-kop">{t("test.uitslag.perVraag")}</h3>
        <p class="zacht">{t("test.uitslag.perVraag.uitleg")}</p>
      </div>
    </div>
    <div class="analyse">
      {#each uitslag.perVraag as vraag (vraag.vraagId)}
        <article
          class="analyse-rij"
          class:sterk={vraag.scorebaar && vraag.percentage >= 70}
          class:midden={vraag.scorebaar &&
            vraag.percentage >= 40 &&
            vraag.percentage < 70}
          class:zwak={vraag.scorebaar && vraag.percentage < 40}
          class:niet={!vraag.scorebaar}
        >
          <div class="analyse-kop">
            <span class="analyse-icoon" aria-hidden="true">{vraag.nummer}</span>
            <p class="analyse-vraag">{vraag.vraag}</p>
            {#if vraag.scorebaar}
              <span class="analyse-percentage">
                {t("test.uitslag.percentage", { aantal: vraag.percentage })}
              </span>
            {:else}
              <span class="analyse-percentage niet"
                >{t("test.uitslag.teltNiet")}</span
              >
            {/if}
          </div>
          <div
            class="analyse-balk"
            role="img"
            aria-label={t("test.uitslag.balkLabel", {
              aantal: vraag.scorebaar ? vraag.percentage : 0,
            })}
          >
            <span
              style={`width: ${vraag.scorebaar ? vraag.percentage : 0}%`}
            ></span>
          </div>
          <div class="analyse-cijfers">
            <span
              >{t("test.uitslag.leegAantal", { aantal: vraag.leeg })}</span
            >
            {#if vraag.meestFout}
              <span
                >{t("test.uitslag.meestFout", {
                  antwoord: vraag.meestFout,
                })}</span
              >
            {:else}
              <span>{t("test.uitslag.geenFout")}</span>
            {/if}
          </div>
        </article>
      {/each}
    </div>
  </section>

  <section class="resultaatblok afvaller" aria-labelledby="afvaller-kop">
    <div class="blok-kop">
      <span class="blok-icoon"><ToolIcoon id="executie" maat={22} /></span>
      <div>
        <h3 id="afvaller-kop">{t("test.afvaller.titel")}</h3>
        <p class="zacht">{t("test.afvaller.uitleg")}</p>
      </div>
    </div>
    {#if testSessie.status !== "onthuld" && uitslag.kandidaten.length > 1}
      {#if uitslag.gedeeld}
        <p class="waarschuwing">{t("test.afvaller.gedeeld")}</p>
      {:else}
        <p class="zacht">{t("test.afvaller.gekozen")}</p>
      {/if}
      <div class="keuzes">
        {#each uitslag.kandidaten as kandidaat (kandidaat)}
          <button
            class="keuze kandidaat"
            class:gekozen={testSessie.afvaller === kandidaat}
            onclick={() => onKiesAfvaller(kandidaat)}
          >
            <span class="avatar" aria-hidden="true">{kandidaat.slice(0, 1)}</span>
            <span class="keuze-naam">{kandidaat}</span>
            {#if testSessie.afvaller === kandidaat}
              <span class="keuze-vink" aria-hidden="true"
                ><Icoon naam="check" maat={17} /></span
              >
            {/if}
          </button>
        {/each}
        <button
          class="keuze geen"
          class:gekozen={testSessie.geenAfvaller}
          onclick={onKiesGeen}
        >
          <span class="keuze-icoon" aria-hidden="true"
            ><Icoon naam="kruis" maat={18} /></span
          >
          <span>{t("test.afvaller.geen")}</span>
        </button>
      </div>
    {:else if uitslag.afvaller}
      <p class="afvaller-naam">{uitslag.afvaller}</p>
      {#if uitslag.regels.find((regel) => regel.speler === uitslag.afvaller)?.mol}
        <p class="waarschuwing">{t("test.afvaller.molOvergeslagen")}</p>
      {/if}
    {:else}
      <p class="zacht">{t("test.afvaller.geen")}</p>
    {/if}
  </section>

  <div class="resultaat-acties">
    <button class="knop knop--rustig" onclick={() => invoer?.click()}>
      <Icoon naam="upload" maat={18} />
      {t("test.import")}
    </button>
    <button class="knop knop--rustig" onclick={downloadCsv}>
      <Icoon naam="download" maat={18} />
      {t("test.download.csv")}
    </button>
    <button class="knop knop--rustig" onclick={downloadJson}>
      <Icoon naam="download" maat={18} />
      {t("test.download.json")}
    </button>
    <button class="knop knop--rustig" onclick={() => window.print()}>
      <Icoon naam="printer" maat={18} />
      {t("test.print")}
    </button>
    {#if bevestigNieuw}
      <button class="knop knop--rustig" onclick={onNieuwe}>
        <Icoon naam="reset" maat={18} />
        {t("test.executie.opnieuw")}
      </button>
    {:else}
      <button class="knop knop--rustig" onclick={() => (bevestigNieuw = true)}>
        <Icoon naam="reset" maat={18} />
        {t("test.reset")}
      </button>
    {/if}
  </div>
  {#if bevestigNieuw}
    <p class="waarschuwing">{t("test.reset.bevestig")}</p>
  {/if}
  {#if importMelding}<p class="ok">{importMelding}</p>{/if}
  {#if importFout}<p class="waarschuwing">{importFout}</p>{/if}
  <p class="zacht klein">{t("test.import.uitleg")}</p>
  <input
    bind:this={invoer}
    class="verborgen"
    type="file"
    accept=".widm-resultaat,.widmresult,application/json,text/plain"
    onchange={leesBestand}
  />

  {#if testSessie.status === "onthuld"}
    <p class="ok">{t("test.onthuld.klaar")}</p>
  {:else if bevestigOnthul}
    <div class="bevestig">
      <p>{t("test.onthul.bevestig")}</p>
      <div class="acties">
        <button class="knop knop--rustig" onclick={() => (bevestigOnthul = false)}>
          {t("test.speler.annuleer")}
        </button>
        <button class="knop knop--primair" onclick={onthul}>{t("test.onthul")}</button>
      </div>
    </div>
  {:else}
    <button
      class="knop knop--primair knop--groot"
      disabled={uitslag.gedeeld &&
        !testSessie.afvaller &&
        !testSessie.geenAfvaller}
      onclick={() => (bevestigOnthul = true)}
    >
      <Icoon naam="oog" maat={19} />
      {t("test.onthul")}
    </button>
    {#if uitslag.gedeeld && !testSessie.afvaller && !testSessie.geenAfvaller}
      <p class="zacht klein">{t("test.afvaller.eerst")}</p>
    {/if}
  {/if}
</div>

{#if testSessie.status === "onthuld"}
  <section class="resultaatblok executie">
    <div class="blok-kop">
      <span class="blok-icoon"><Icoon naam="play" maat={22} /></span>
      <div>
        <h3>{t("test.executie.titel")}</h3>
        <p class="zacht">{t("test.executie.uitleg")}</p>
      </div>
    </div>
    <button class="knop knop--primair knop--groot" onclick={onExecutie}>
      <Icoon naam="play" maat={18} />
      {t("test.executie.knop")}
    </button>
    <p class="zacht klein">{t("test.executie.opnieuw.uitleg")}</p>
  </section>
{/if}
