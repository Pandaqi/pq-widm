<script lang="ts">
  import { t } from "../core/i18n";
  import type { WidmSessieBestand } from "../core/formaten/sessie";
  import type { WidmResultaatBestand } from "../core/formaten/resultaat";
  import {
    berekenUitslag,
    type TestDefinitie,
    type TestImportUitkomst,
    type TestSessie,
  } from "../core/test";
  import { downloadBytes, downloadTekst } from "./pakket-import";
  import Icoon from "./Icoon.svelte";
  import ToolIcoon from "./ToolIcoon.svelte";
  import "./teksten/test";
  import "./teksten/test-en-lader";

  interface Props {
    testen: TestDefinitie[];
    testSessie: TestSessie | null;
    sessie: WidmSessieBestand | null;
    onStart: (definitie: TestDefinitie) => void;
    onSluit: () => void;
    onOnthul: () => void;
    onKiesAfvaller: (naam: string) => void;
    onKiesGeen: () => void;
    onExecutie: () => void;
    onNieuwe: () => void;
    onImport: (resultaat: WidmResultaatBestand) => TestImportUitkomst;
    onOpenSpeler: (gedeeld: boolean) => void;
    onOpenScherm: () => void;
    losLink?: string;
  }

  let {
    testen,
    testSessie,
    sessie,
    onStart,
    onSluit,
    onOnthul,
    onKiesAfvaller,
    onKiesGeen,
    onExecutie,
    onNieuwe,
    onImport,
    onOpenSpeler,
    onOpenScherm,
    losLink = "",
  }: Props = $props();

  let gekozen = $state(0);
  let bevestigSluit = $state(false);
  let bevestigOnthul = $state(false);
  let losMelding = $state("");
  let importMelding = $state("");
  let importFout = $state("");
  let invoer: HTMLInputElement | undefined = $state();
  let bevestigNieuw = $state(false);

  const STATUS_SLEUTEL = {
    actief: "test.status.actief",
    gesloten: "test.status.gesloten",
    onthuld: "test.status.onthuld",
  } as const;

  const SPELER_STATUS_SLEUTEL = {
    klaar: "test.actief.klaar",
    bezig: "test.actief.bezig",
    wacht: "test.actief.wacht",
  } as const;

  const gekozenDefinitie = $derived(testen[Math.min(gekozen, testen.length - 1)]);
  const actieveDefinitie = $derived(
    testSessie
      ? testen.find((test) => test.toolId === testSessie.toolId)
      : undefined,
  );
  const uitslag = $derived(
    testSessie && actieveDefinitie && sessie
      ? berekenUitslag(
          actieveDefinitie,
          testSessie,
          sessie.spelers,
          sessie.mol,
        )
      : undefined,
  );
  const klaarAantal = $derived(
    testSessie
      ? sessie?.spelers.filter(
          (speler) => testSessie.antwoorden[speler.naam]?.klaar,
        ).length ?? 0
      : 0,
  );
  const vraagAantal = $derived(actieveDefinitie?.vragen.length ?? 0);
  const gedeeld = $derived(
    testSessie
      ? testSessie.gedeeld === true
      : gekozenDefinitie?.modus === "gedeeld",
  );
  const modus = $derived(
    testSessie ? actieveDefinitie?.modus : gekozenDefinitie?.modus,
  );

  function klok(ms: number | undefined): string {
    if (!ms || ms <= 0) return "0:00";
    const totaal = Math.floor(ms / 1000);
    return `${Math.floor(totaal / 60)}:${String(totaal % 60).padStart(2, "0")}`;
  }

  function statusVan(speler: string): "klaar" | "bezig" | "wacht" {
    const stand = testSessie?.antwoorden[speler];
    if (!stand) return "wacht";
    if (stand.klaar) return "klaar";
    return Object.values(stand.antwoorden).some((antwoord) =>
      antwoord.waarde.trim(),
    )
      ? "bezig"
      : "wacht";
  }

  function beantwoord(speler: string): number {
    const stand = testSessie?.antwoorden[speler];
    if (!stand) return 0;
    return Object.values(stand.antwoorden).filter((antwoord) =>
      antwoord.waarde.trim(),
    ).length;
  }

  function start(): void {
    if (!gekozenDefinitie || gekozenDefinitie.vragen.length === 0) return;
    onStart(gekozenDefinitie);
  }

  function sluit(): void {
    bevestigSluit = false;
    onSluit();
  }

  function onthul(): void {
    bevestigOnthul = false;
    onOnthul();
  }

  async function kopieerLos(): Promise<void> {
    if (!losLink) return;
    try {
      await navigator.clipboard.writeText(losLink);
      losMelding = t("test.los.gekopieerd");
    } catch {
      losMelding = t("test.los.kopieerFout");
    }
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
    if (!uitslag) return "";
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
    if (!uitslag) return;
    downloadBytes(
      new TextEncoder().encode(csv()),
      `uitslag-${uitslag.naam}.csv`,
      "text/csv;charset=utf-8",
    );
  }

  function downloadJson(): void {
    if (!uitslag) return;
    downloadBytes(
      new TextEncoder().encode(JSON.stringify(uitslag, null, 2)),
      `uitslag-${uitslag.naam}.json`,
      "application/json",
    );
  }
</script>

<section class="test-paneel">
  <header class="kop">
    <div>
      <p class="boven">{t("test.meta")}</p>
      <h2>{t("test.titel")}</h2>
    </div>
    {#if testSessie}
      <span class="status" class:actief={testSessie.status === "actief"}>
        {t(STATUS_SLEUTEL[testSessie.status])}
      </span>
    {/if}
  </header>

  {#if !sessie}
    <div class="leeg">
      <h3>{t("test.geenSessie.titel")}</h3>
      <p>{t("test.geenSessie.tekst")}</p>
    </div>
  {:else if testen.length === 0}
    <div class="leeg">
      <h3>{t("test.geenTest.titel")}</h3>
      <p>{t("test.geenTest.tekst")}</p>
    </div>
  {:else if !testSessie}
    <div class="intro">
      <p>{t("test.intro")}</p>
      {#if testen.length > 1}
        <h3>{t("test.kies.titel")}</h3>
        <p class="zacht">{t("test.kies.uitleg")}</p>
        <div class="keuzes">
          {#each testen as test, index (test.toolId)}
            <button
              class="keuze"
              class:gekozen={index === gekozen}
              onclick={() => (gekozen = index)}
            >
              <strong>{test.naam}</strong>
              <span>{t("test.config.vragen", { aantal: test.vragen.length })}</span>
            </button>
          {/each}
        </div>
      {/if}
      {#if gekozenDefinitie}
        <div class="config">
          <span>{t("test.config.vragen", { aantal: gekozenDefinitie.vragen.length })}</span>
          {#if gekozenDefinitie.maxTijd}
            <span>{t("test.config.tijd", { tijd: klok(gekozenDefinitie.maxTijd) })}</span>
          {:else}
            <span>{t("test.config.geenTijd")}</span>
          {/if}
          <span>{t("test.config.punten", { aantal: gekozenDefinitie.punten })}</span>
          {#if gekozenDefinitie.straf > 0}
            <span>{t("test.config.straf", { aantal: gekozenDefinitie.straf })}</span>
          {/if}
          {#if gekozenDefinitie.troeven.length}
            <span>{t("test.config.troeven", { aantal: gekozenDefinitie.troefPerSpeler })}</span>
          {/if}
        </div>
        {#if gekozenDefinitie.problemen.length}
          <div class="problemen">
            <strong>{t("test.problemen.titel")}</strong>
            <p>{t("test.problemen.uitleg")}</p>
            <ul>
              {#each gekozenDefinitie.problemen as probleem (probleem)}
                <li>{probleem}</li>
              {/each}
            </ul>
          </div>
        {/if}
        {#if gekozenDefinitie.vragen.length}
          <details class="controle">
            <summary>{t("test.controle.titel")}</summary>
            <ol>
              {#each gekozenDefinitie.vragen as vraag (vraag.id)}
                <li>
                  <p class="controle-vraag">{vraag.tekst}</p>
                  {#if vraag.opties.length}
                    <p class="zacht klein">{vraag.opties.join(" · ")}</p>
                  {/if}
                  <p class="controle-goed">
                    {t("test.controle.goed", {
                      antwoord: vraag.correct.length
                        ? vraag.correct.join(" | ")
                        : t("test.controle.geen"),
                    })}
                  </p>
                  {#if vraag.uitleg}
                    <p class="zacht klein">{vraag.uitleg}</p>
                  {/if}
                </li>
              {/each}
            </ol>
          </details>
        {/if}
        <button
          class="knop groot"
          disabled={gekozenDefinitie.vragen.length === 0}
          onclick={start}
        >
          {testen.length > 1 ? t("test.kies.start") : t("test.start")}
        </button>
        <div class="hulp">
          {#if modus === "los"}
            <p class="zacht klein">{t("test.los.startHint")}</p>
          {:else if gedeeld}
            <button class="knop stil" onclick={() => onOpenSpeler(true)}>
              {t("test.openGedeeld")}
            </button>
          {:else}
            <button class="knop stil" onclick={() => onOpenSpeler(false)}>
              {t("test.openSpeler")}
            </button>
          {/if}
          <button class="knop stil" onclick={onOpenScherm}>
            {t("test.openScherm")}
          </button>
        </div>
      {/if}
    </div>
  {:else if testSessie && actieveDefinitie}
    <div class="actief-kop">
      <div>
        <h3>{testSessie.naam}</h3>
        <p class="zacht">
          {t("test.actief.voortgang", {
            klaar: klaarAantal,
            aantal: sessie.spelers.length,
          })}
        </p>
      </div>
      <div class="voortgang" aria-hidden="true">
        <span
          style={`width: ${sessie.spelers.length ? (klaarAantal / sessie.spelers.length) * 100 : 0}%`}
        ></span>
      </div>
    </div>

    <div class="spelers">
      {#each sessie.spelers as speler (speler.naam)}
        <div class="speler" class:af={statusVan(speler.naam) === "klaar"}>
          <span class="naam">{speler.naam}</span>
          <span class="stand">{t(SPELER_STATUS_SLEUTEL[statusVan(speler.naam)])}</span>
          <span class="aantal">
            {beantwoord(speler.naam)} / {vraagAantal}
          </span>
        </div>
      {/each}
      {#if sessie.spelers.length === 0}
        <p class="zacht">{t("test.actief.geenSpelers")}</p>
      {/if}
    </div>

    {#if testSessie.status === "actief"}
      <p class="zacht">{t("test.actief.uitleg")}</p>
      {#if bevestigSluit}
        <div class="bevestig">
          <p>{t("test.sluit.bevestig")}</p>
          <div class="acties">
            <button class="knop stil" onclick={() => (bevestigSluit = false)}>
              {t("test.speler.annuleer")}
            </button>
            <button class="knop" onclick={sluit}>{t("test.sluit")}</button>
          </div>
        </div>
      {:else}
        <button class="knop" onclick={() => (bevestigSluit = true)}>
          {t("test.sluit")}
        </button>
      {/if}
      {#if losLink}
        <div class="hulp">
          <a class="knop stil" href={losLink} target="_blank" rel="noopener">
            {t("test.los.open")}
          </a>
          <button class="knop stil" onclick={kopieerLos}>
            {t("test.los.kopieer")}
          </button>
        </div>
        <p class="zacht klein">{t("test.los.uitleg")}</p>
        {#if losMelding}<p class="ok">{losMelding}</p>{/if}
      {/if}
    {:else}
      <div class="uitslag">
        <div class="uitslag-kop">
          <div>
            <h2>{t("test.uitslag.titel")}</h2>
            <p class="zacht">
              {t("test.gesloten.uitleg")}
            </p>
          </div>
        </div>

        {#if uitslag}
          <section class="resultaatblok" aria-labelledby="ranglijst-kop">
            <div class="blok-kop">
              <span class="blok-icoon"><Icoon naam="trofee" maat={22} /></span>
              <div>
                <h3 id="ranglijst-kop">{t("test.uitslag.ranglijst")}</h3>
                <p class="zacht">
                  {t("test.uitslag.ranglijst.uitleg")}
                </p>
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
                    <tr
                      class:mol={regel.mol}
                      class:winnaar={regel.rang === 1 && regel.klaar}
                    >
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
                  class:midden={vraag.scorebaar && vraag.percentage >= 40 && vraag.percentage < 70}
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
                      <span class="analyse-percentage niet">{t("test.uitslag.teltNiet")}</span>
                    {/if}
                  </div>
                  <div
                    class="analyse-balk"
                    role="img"
                    aria-label={t("test.uitslag.balkLabel", {
                      aantal: vraag.scorebaar ? vraag.percentage : 0,
                    })}
                  >
                    <span style={`width: ${vraag.scorebaar ? vraag.percentage : 0}%`}></span>
                  </div>
                  <div class="analyse-cijfers">
                    <span>{t("test.uitslag.leegAantal", { aantal: vraag.leeg })}</span>
                    {#if vraag.meestFout}
                      <span>{t("test.uitslag.meestFout", { antwoord: vraag.meestFout })}</span>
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
                      <span class="keuze-vink" aria-hidden="true"><Icoon naam="check" maat={17} /></span>
                    {/if}
                  </button>
                {/each}
                <button
                  class="keuze geen"
                  class:gekozen={testSessie.geenAfvaller}
                  onclick={onKiesGeen}
                >
                  <span class="keuze-icoon" aria-hidden="true"><Icoon naam="kruis" maat={18} /></span>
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
            <button class="knop stil" onclick={() => invoer?.click()}>
              <Icoon naam="upload" maat={18} />
              {t("test.import")}
            </button>
            <button class="knop stil" onclick={downloadCsv}>
              <Icoon naam="download" maat={18} />
              {t("test.download.csv")}
            </button>
            <button class="knop stil" onclick={downloadJson}>
              <Icoon naam="download" maat={18} />
              {t("test.download.json")}
            </button>
            <button class="knop stil" onclick={() => window.print()}>
              <Icoon naam="printer" maat={18} />
              {t("test.print")}
            </button>
            {#if bevestigNieuw}
              <button class="knop stil" onclick={onNieuwe}>
                <Icoon naam="reset" maat={18} />
                {t("test.executie.opnieuw")}
              </button>
            {:else}
              <button class="knop stil" onclick={() => (bevestigNieuw = true)}>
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
                <button class="knop stil" onclick={() => (bevestigOnthul = false)}>
                  {t("test.speler.annuleer")}
                </button>
                <button class="knop" onclick={onthul}>{t("test.onthul")}</button>
              </div>
            </div>
          {:else}
            <button
              class="knop groot"
              disabled={uitslag.gedeeld && !testSessie.afvaller && !testSessie.geenAfvaller}
              onclick={() => (bevestigOnthul = true)}
            >
              <Icoon naam="oog" maat={19} />
              {t("test.onthul")}
            </button>
            {#if uitslag.gedeeld && !testSessie.afvaller && !testSessie.geenAfvaller}
              <p class="zacht klein">{t("test.afvaller.eerst")}</p>
            {/if}
          {/if}
        {/if}
      </div>
    {/if}

    {#if testSessie.status === "onthuld" && uitslag}
      <section class="resultaatblok executie">
        <div class="blok-kop">
          <span class="blok-icoon"><Icoon naam="play" maat={22} /></span>
          <div>
            <h3>{t("test.executie.titel")}</h3>
            <p class="zacht">{t("test.executie.uitleg")}</p>
          </div>
        </div>
        <button class="knop groot" onclick={onExecutie}>
          <Icoon naam="play" maat={18} />
          {t("test.executie.knop")}
        </button>
        <p class="zacht klein">{t("test.executie.opnieuw.uitleg")}</p>
      </section>
    {/if}

    <div class="hulp">
      {#if modus === "los"}
        <span></span>
      {:else if gedeeld}
        <button class="knop stil" onclick={() => onOpenSpeler(true)}>
          {t("test.openGedeeld")}
        </button>
      {:else}
        <button class="knop stil" onclick={() => onOpenSpeler(false)}>
          {t("test.openSpeler")}
        </button>
      {/if}
      <button class="knop stil" onclick={onOpenScherm}>
        {t("test.openScherm")}
      </button>
    </div>
  {/if}
</section>

<style>
  .test-paneel {
    display: flex;
    flex-direction: column;
    gap: clamp(2rem, 4vw, 2.75rem);
    background: var(--thema-paneel, #fff);
    border: 1px solid var(--thema-lijn, #e2e1dd);
    border-radius: 1.25rem;
    padding: clamp(1.25rem, 3.5vw, 2.25rem);
  }

  .kop,
  .uitslag-kop,
  .actief-kop {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
  }

  .kop {
    align-items: center;
    padding-bottom: clamp(1.25rem, 3vw, 1.75rem);
    border-bottom: 1px solid var(--thema-lijn, #e2e1dd);
  }

  .actief-kop {
    flex-direction: column;
    gap: 0.9rem;
  }

  .boven {
    margin: 0 0 0.45rem;
    color: var(--thema-accent, #1d5c4d);
    font-size: 0.74rem;
    font-weight: 800;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }

  h2,
  h3 {
    margin: 0;
    line-height: 1.08;
    letter-spacing: -0.025em;
  }

  h2 {
    font-size: clamp(2rem, 5vw, 2.6rem);
    font-weight: 800;
  }

  h3 {
    font-size: clamp(1.4rem, 3vw, 1.65rem);
    font-weight: 800;
  }

  p {
    margin: 0.55rem 0;
    line-height: 1.55;
  }

  .zacht {
    color: var(--thema-tekst-zwak, #6f6d66);
  }

  .klein {
    font-size: 0.82rem;
  }

  .status {
    border-radius: 999px;
    background: var(--thema-paneel-2, #f3f1ec);
    padding: 0.4rem 0.8rem;
    font-size: 0.8rem;
    font-weight: 750;
    white-space: nowrap;
  }

  .status.actief {
    background: var(--thema-accent-zacht);
    color: var(--thema-accent);
  }

  .leeg,
  .intro {
    display: flex;
    flex-direction: column;
    gap: 1.75rem;
  }

  .leeg {
    padding: 1rem 0;
  }

  .config {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1.1rem;
    margin: 0.4rem 0 1.2rem;
    color: var(--thema-tekst-zwak, #6f6d66);
    font-size: 0.9rem;
  }

  .config span {
    padding: 0;
  }

  .config span:not(:first-child)::before {
    content: "·";
    margin-right: 0.6rem;
  }

  .problemen {
    border-left: 3px solid var(--thema-waarschuwing);
    background: color-mix(in srgb, var(--thema-waarschuwing) 16%, var(--thema-paneel));
    border-radius: 0.5rem;
    padding: 0.7rem 0.9rem;
  }

  .problemen ul {
    margin: 0.3rem 0 0;
    padding-left: 1.2rem;
    font-size: 0.86rem;
  }

  .controle {
    padding-top: 0.35rem;
  }

  .controle summary {
    padding: 1rem 1.1rem;
    background: var(--thema-paneel-2, #f7f5f0);
    border-radius: 0.8rem;
    cursor: pointer;
    font-weight: 750;
  }

  .controle ol {
    display: grid;
    gap: 1rem;
    margin: 1.2rem 0 0;
    padding-left: 1.5rem;
  }

  .controle li {
    padding: 0.9rem 1rem;
    background: var(--thema-paneel-2, #f7f5f0);
    border-radius: 0.8rem;
  }

  .controle p {
    margin: 0.2rem 0;
  }

  .controle-vraag {
    font-weight: 650;
  }

  .controle-goed {
    color: var(--thema-succes, #1d5c4d);
    font-size: 0.86rem;
    font-weight: 650;
  }

  .keuzes {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
    gap: 0.85rem;
  }

  .keuze {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.4rem;
    width: 100%;
    max-width: 100%;
    background: var(--thema-paneel-2, #f7f5f0);
    border: 0;
    border-radius: 0.85rem;
    padding: 1rem 1.15rem;
    font: inherit;
    text-align: left;
    overflow-wrap: anywhere;
    white-space: normal;
    cursor: pointer;
  }

  .keuze.gekozen {
    background: var(--thema-accent-zacht);
  }

  .intro .keuze span {
    color: var(--thema-tekst-zwak, #6f6d66);
    font-size: 0.8rem;
  }

  .knop {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.55rem;
    min-height: 3rem;
    background: var(--thema-accent, #1d5c4d);
    color: var(--thema-accent-tekst);
    border: 0;
    border-radius: 0.75rem;
    padding: 0.75rem 1.1rem;
    font: inherit;
    font-weight: 750;
    line-height: 1.25;
    cursor: pointer;
  }

  .knop.groot {
    width: 100%;
    min-height: 3.4rem;
    padding: 1rem 1.2rem;
    border-radius: 0.85rem;
    font-size: 1.05rem;
  }

  .knop:hover {
    filter: brightness(1.06);
  }

  .knop:disabled {
    opacity: 0.45;
    cursor: default;
  }

  .knop.stil {
    background: var(--thema-paneel, #fff);
    color: var(--thema-tekst);
    border: 1px solid var(--thema-lijn, #d8d6cf);
  }

  .hulp {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
  }

  .hulp .knop {
    flex: 1 1 11rem;
  }

  .voortgang {
    width: 100%;
    height: 0.35rem;
    background: var(--thema-paneel-2, #eeece6);
    border-radius: 999px;
    overflow: hidden;
  }

  .voortgang span {
    display: block;
    height: 100%;
    background: var(--thema-accent, #1d5c4d);
    transition: width 180ms ease;
  }

  .spelers {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
  }

  .speler {
    display: grid;
    grid-template-columns: 1fr auto auto;
    align-items: baseline;
    gap: 0.8rem;
    background: var(--thema-paneel-2, #f7f5f0);
    border-radius: 0.75rem;
    padding: 0.9rem 1.1rem;
    font-size: 0.92rem;
  }

  .speler.af {
    background: var(--thema-accent-zacht);
  }

  .speler .naam {
    font-weight: 600;
    overflow-wrap: anywhere;
  }

  .speler .stand {
    color: var(--thema-tekst-zwak, #6f6d66);
    font-size: 0.8rem;
  }

  .speler .aantal {
    color: var(--thema-tekst-zwak, #6f6d66);
    font-size: 0.8rem;
    font-variant-numeric: tabular-nums;
  }

  .tabel-wrap {
    overflow-x: visible;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.88rem;
    table-layout: fixed;
  }

  th,
  td {
    text-align: left;
    padding: 0.8rem 0.55rem;
    border-bottom: 1px solid var(--thema-lijn, #eeece6);
    overflow-wrap: anywhere;
  }

  th:first-child,
  td:first-child {
    width: 4rem;
  }

  th:nth-child(3),
  td:nth-child(3) {
    width: 4rem;
  }

  th {
    color: var(--thema-tekst-zwak, #6f6d66);
    font-size: 0.76rem;
    font-weight: 650;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  tr.winnaar td {
    background: var(--thema-accent-zacht);
  }

  tr.mol td {
    background: var(--thema-accent-zacht);
  }

  td.cijfer {
    font-variant-numeric: tabular-nums;
  }

  .tabel-naam {
    overflow-wrap: anywhere;
  }

  .badge {
    display: inline-block;
    margin-left: 0.35rem;
    border-radius: 999px;
    background: var(--thema-accent);
    color: var(--thema-accent-tekst);
    padding: 0.05rem 0.4rem;
    font-size: 0.66rem;
    font-weight: 700;
    vertical-align: 0.1em;
  }

  .badge.stil {
    background: var(--thema-paneel-2, #eeece6);
    color: var(--thema-tekst-zwak, #6f6d66);
  }

  .analyse {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .analyse-rij {
    --vraag-accent: var(--thema-tekst-zwak, #6f6d66);
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
    background: var(--thema-paneel, #fff);
    border-left: 0.35rem solid var(--vraag-accent);
    border-radius: 0.85rem;
    padding: 1rem 1.1rem 1.05rem;
  }

  .analyse-rij.sterk {
    --vraag-accent: var(--thema-succes);
  }

  .analyse-rij.midden {
    --vraag-accent: var(--thema-waarschuwing);
  }

  .analyse-rij.zwak {
    --vraag-accent: var(--thema-gevaar);
  }

  .analyse-rij.niet {
    --vraag-accent: var(--thema-lijn);
  }

  .analyse-kop {
    display: grid;
    grid-template-columns: 2rem minmax(0, 1fr) auto;
    align-items: start;
    gap: 0.75rem;
  }

  .analyse-icoon {
    display: grid;
    place-items: center;
    width: 2rem;
    height: 2rem;
    border-radius: 999px;
    background: color-mix(in srgb, var(--vraag-accent) 16%, var(--thema-paneel));
    color: var(--vraag-accent);
    font-size: 0.86rem;
    font-weight: 800;
    font-variant-numeric: tabular-nums;
  }

  .analyse-vraag {
    margin: 0.2rem 0 0;
    font-size: 0.98rem;
    font-weight: 650;
    line-height: 1.45;
    overflow-wrap: anywhere;
  }

  .analyse-percentage {
    margin-top: 0.2rem;
    color: var(--vraag-accent);
    font-size: 0.8rem;
    font-weight: 800;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .analyse-percentage.niet {
    color: var(--thema-tekst-zwak, #6f6d66);
    font-size: 0.72rem;
    font-weight: 650;
  }

  .analyse-balk {
    width: 100%;
    height: 0.5rem;
    overflow: hidden;
    border-radius: 999px;
    background: color-mix(in srgb, var(--vraag-accent) 16%, var(--thema-paneel-2));
  }

  .analyse-balk span {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: var(--vraag-accent);
    transition: width 220ms ease;
  }

  .analyse-cijfers {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem 0.9rem;
    color: var(--thema-tekst-zwak, #6f6d66);
    font-size: 0.75rem;
  }

  .afvaller {
    display: flex;
    flex-direction: column;
    gap: 1.1rem;
  }

  .afvaller .keuzes {
    display: flex;
    flex-wrap: wrap;
    gap: 0.8rem;
  }

  .afvaller .keuze {
    display: flex;
    flex: 1 1 11rem;
    flex-direction: row;
    align-items: center;
    gap: 0.7rem;
    width: 100%;
    min-height: 3.5rem;
    padding: 0.75rem 0.9rem;
    background: var(--thema-paneel, #fff);
    border: 1px solid var(--thema-lijn, #d8d6cf);
    border-radius: 0.8rem;
    font-weight: 650;
  }

  .afvaller .keuze.kandidaat:hover {
    border-color: var(--thema-accent, #1d5c4d);
    background: var(--thema-accent-zacht);
  }

  .afvaller .keuze.kandidaat.gekozen {
    border-color: var(--thema-accent, #1d5c4d);
    background: var(--thema-accent, #1d5c4d);
    color: var(--thema-accent-tekst);
  }

  .avatar {
    display: grid;
    flex: none;
    place-items: center;
    width: 2rem;
    height: 2rem;
    border-radius: 999px;
    background: var(--thema-accent-zacht);
    color: var(--thema-accent, #1d5c4d);
    font-size: 0.8rem;
    font-weight: 800;
    text-transform: uppercase;
  }

  .keuze.kandidaat.gekozen .avatar {
    background: color-mix(in srgb, var(--thema-accent-tekst) 18%, transparent);
    color: inherit;
  }

  .keuze-naam {
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .keuze-vink {
    display: grid;
    flex: none;
    place-items: center;
    margin-left: auto;
  }

  .keuze.geen {
    background: color-mix(in srgb, var(--thema-gevaar) 9%, var(--thema-paneel));
    border-color: color-mix(in srgb, var(--thema-gevaar) 32%, var(--thema-lijn));
    color: var(--thema-gevaar);
  }

  .keuze.geen.gekozen {
    box-shadow: inset 0 0 0 2px var(--thema-gevaar);
  }

  .keuze-icoon {
    display: grid;
    flex: none;
    place-items: center;
    width: 1.9rem;
    height: 1.9rem;
    border-radius: 999px;
    background: color-mix(in srgb, var(--thema-gevaar) 14%, transparent);
  }

  .afvaller-naam {
    margin: 0;
    color: var(--thema-accent, #1d5c4d);
    font-size: clamp(2rem, 6vw, 3rem);
    font-weight: 800;
    line-height: 1;
    letter-spacing: -0.04em;
  }

  .waarschuwing {
    color: var(--thema-gevaar);
    font-size: 0.88rem;
  }

  .ok {
    color: var(--thema-succes);
    font-size: 0.88rem;
    font-weight: 600;
  }

  .bevestig {
    background: color-mix(in srgb, var(--thema-waarschuwing) 16%, var(--thema-paneel));
    border-radius: 0.9rem;
    padding: 1.2rem 1.35rem;
  }

  .acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
  }

  .acties .knop {
    flex: 1 1 10rem;
  }

  .uitslag {
    display: flex;
    flex-direction: column;
    gap: 2rem;
  }

  .uitslag-kop h2 {
    font-size: clamp(1.8rem, 4vw, 2.2rem);
  }

  .resultaatblok {
    display: flex;
    flex-direction: column;
    gap: 1.35rem;
    min-width: 0;
    background: var(--thema-paneel-2, #f7f5f0);
    border-radius: 1rem;
    padding: clamp(1.15rem, 2.8vw, 1.75rem);
  }

  .blok-kop {
    display: flex;
    align-items: flex-start;
    gap: 0.9rem;
  }

  .blok-kop h3 {
    margin-top: 0.15rem;
  }

  .blok-kop p {
    margin: 0.45rem 0 0;
    font-size: 0.9rem;
  }

  .blok-icoon {
    display: grid;
    flex: none;
    place-items: center;
    width: 2.75rem;
    height: 2.75rem;
    border-radius: 0.8rem;
    background: var(--thema-accent-zacht);
    color: var(--thema-accent, #1d5c4d);
  }

  .resultaat-acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
  }

  .resultaat-acties .knop {
    flex: 1 1 11rem;
  }

  .executie {
    background: color-mix(in srgb, var(--thema-accent) 12%, var(--thema-paneel-2));
    border-left: 0.35rem solid var(--thema-accent);
  }

  .verborgen {
    display: none;
  }

  @media (max-width: 47.99rem) {
    .kolom-optioneel {
      display: none;
    }

    .kolom-klein {
      display: none;
    }

    table,
    tbody,
    tr,
    td {
      display: block;
      width: auto;
    }

    thead {
      display: none;
    }

    tbody {
      display: grid;
      gap: 0.55rem;
    }

    tr {
      display: grid;
      grid-template-columns: 1.5rem minmax(0, 1fr) auto;
      align-items: center;
      gap: 0.6rem;
      background: var(--thema-paneel, #fff);
      border-radius: 0.65rem;
      padding: 0.75rem 0.8rem;
    }

    tr.winnaar,
    tr.mol {
      background: var(--thema-accent-zacht);
    }

    td {
      padding: 0;
      border: 0;
    }

    td:first-child {
      width: auto;
      color: var(--thema-tekst-zwak, #6f6d66);
      font-size: 0.8rem;
    }

    td:nth-child(3) {
      width: auto;
      text-align: right;
      font-weight: 750;
    }

    td:nth-child(2) .badge {
      display: block;
      width: fit-content;
      max-width: 100%;
      margin: 0.25rem 0 0;
      white-space: normal;
      overflow-wrap: anywhere;
    }
  }

  @media (max-width: 30rem) {
    .speler {
      grid-template-columns: 1fr auto;
    }

    .speler .aantal {
      display: none;
    }

    .analyse-kop {
      grid-template-columns: 2rem minmax(0, 1fr);
    }

    .analyse-percentage {
      grid-column: 2;
      margin-top: -0.3rem;
    }

    .blok-kop {
      flex-direction: column;
      gap: 0.65rem;
    }

    .blok-icoon {
      width: 2.4rem;
      height: 2.4rem;
    }
  }
</style>
