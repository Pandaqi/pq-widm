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
  import Icoon from "./Icoon.svelte";
  import SpelersLijst from "./SpelersLijst.svelte";
  import TestPaneelUitslag from "./TestPaneelUitslag.svelte";
  import Paneel from "./Paneel.svelte";
  import ToolIcoon from "./ToolIcoon.svelte";
  import "./teksten/test";
  import "./teksten/test-en-lader";
  import "./styles/test-paneel.css";
  import "./styles/test-paneel-uitslag.css";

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
  let losMelding = $state("");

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

</script>

{#snippet testActies()}
  {#if testSessie}
    <span class="status" class:actief={testSessie.status === "actief"}>
      {t(STATUS_SLEUTEL[testSessie.status])}
    </span>
  {/if}
{/snippet}

<Paneel
  klasse="test-paneel"
  titel={t("test.titel")}
  boven={t("test.meta")}
  icoon="check"
  acties={testActies}
>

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
          <span>
            {gekozenDefinitie.vragen.length === 1
              ? t("test.config.vragen.een")
              : t("test.config.vragen", {
                  aantal: gekozenDefinitie.vragen.length,
                })}
          </span>
          {#if gekozenDefinitie.maxTijd}
            <span>{t("test.config.tijd", { tijd: klok(gekozenDefinitie.maxTijd) })}</span>
          {:else}
            <span>{t("test.config.geenTijd")}</span>
          {/if}
          <span>{t("test.config.punten", { aantal: gekozenDefinitie.punten })}</span>
          {#if gekozenDefinitie.straf > 0}
            <span>{t("test.config.straf", { aantal: gekozenDefinitie.straf })}</span>
          {/if}
          {#if gekozenDefinitie.troeven.length && gekozenDefinitie.troefPerSpeler > 0}
            <span>
              {gekozenDefinitie.troefPerSpeler === 1
                ? t("test.config.troeven.een")
                : t("test.config.troeven", {
                    aantal: gekozenDefinitie.troefPerSpeler,
                  })}
            </span>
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
          class="knop knop--primair knop--groot"
          disabled={gekozenDefinitie.vragen.length === 0}
          onclick={start}
        >
          {testen.length > 1 ? t("test.kies.start") : t("test.start")}
        </button>
        <div class="hulp">
          {#if modus === "los"}
            <p class="zacht klein">{t("test.los.startHint")}</p>
          {:else if gedeeld}
            <button class="knop knop--rustig" onclick={() => onOpenSpeler(true)}>
              {t("test.openGedeeld")}
            </button>
          {:else}
            <button class="knop knop--rustig" onclick={() => onOpenSpeler(false)}>
              {t("test.openSpeler")}
            </button>
          {/if}
          <button class="knop knop--rustig" onclick={onOpenScherm}>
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

    {#if sessie.spelers.length === 0}
      <p class="zacht">{t("test.actief.geenSpelers")}</p>
    {:else}
      <SpelersLijst
        variant="compact"
        spelers={sessie.spelers.map((speler) => {
          const status = statusVan(speler.naam);
          return {
            naam: speler.naam,
            detail: t(SPELER_STATUS_SLEUTEL[status]),
            badges: [
              {
                tekst: `${beantwoord(speler.naam)} / ${vraagAantal}`,
                toon: status === "klaar" ? ("goed" as const) : ("neutraal" as const),
              },
            ],
            klasse: status === "klaar" ? "is-klaar" : "",
          };
        })}
      />
    {/if}

    {#if testSessie.status === "actief"}
      <p class="zacht">{t("test.actief.uitleg")}</p>
      {#if bevestigSluit}
        <div class="bevestig">
          <p>{t("test.sluit.bevestig")}</p>
          <div class="acties">
            <button class="knop knop--rustig" onclick={() => (bevestigSluit = false)}>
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
          <a class="knop knop--rustig" href={losLink} target="_blank" rel="noopener">
            {t("test.los.open")}
          </a>
          <button class="knop knop--rustig" onclick={kopieerLos}>
            {t("test.los.kopieer")}
          </button>
        </div>
        <p class="zacht klein">{t("test.los.uitleg")}</p>
        {#if losMelding}<p class="ok">{losMelding}</p>{/if}
      {/if}
    {:else}
      {#if uitslag}
        <TestPaneelUitslag
          {testSessie}
          {uitslag}
          {onKiesAfvaller}
          {onKiesGeen}
          {onExecutie}
          {onNieuwe}
          {onImport}
          onOnthul={onthul}
        />
      {/if}
    {/if}

    <div class="hulp">
      {#if modus === "los"}
        <span></span>
      {:else if gedeeld}
        <button class="knop knop--rustig" onclick={() => onOpenSpeler(true)}>
          {t("test.openGedeeld")}
        </button>
      {:else}
        <button class="knop knop--rustig" onclick={() => onOpenSpeler(false)}>
          {t("test.openSpeler")}
        </button>
      {/if}
      <button class="knop knop--rustig" onclick={onOpenScherm}>
        {t("test.openScherm")}
      </button>
    </div>
  {/if}
</Paneel>

