<script lang="ts">
  import "./styles/executie-paneel.css";
  import { t } from "../core/i18n";
  import {
    executieProjectie,
    laatTerugkomen,
    ongedaan,
    onthulKandidaat,
    onthulMol,
    schakelPauze,
    schakelZwart,
    slaOver,
    tikExecutie,
    volgendeStap,
    vrijstellingMogelijk,
    bepaalExecutiePlan,
    executieDefinitieVanWaarden,
    rijenVanUitslag,
    type ExecutieDefinitie,
    type ExecutiePlan,
    type ExecutieSessie,
    type ExecutieState,
  } from "../core/executie";
  import type { VrijstellingSoort } from "../core/spellen";
  import type { TestUitslag } from "../core/test";
  import ExecutieStart from "./ExecutieStart.svelte";
  import ExecutieLoop from "./ExecutieLoop.svelte";
  import Paneel from "./Paneel.svelte";
  import "./teksten/executie";
  import "./teksten/executie-en-lader";

  type VrijstellingKeuze = {
    speler: string;
    soort?: VrijstellingSoort;
  };

  interface Props {
    executies: ExecutieDefinitie[];
    executie: ExecutieSessie | null;
    spelers: string[];
    mol?: string;
    testUitslag?: TestUitslag;
    projectieLink: string;
    verbonden: boolean;
    vrijstellingen?: Record<string, number>;
    teams?: Record<string, string[]>;
    vrijstellingSoorten?: Record<string, VrijstellingSoort[]>;
    gedwongenAfvaller?: string;
    onStart: (
      toolId: string,
      plan: ExecutiePlan,
      veilig: string[],
      vrijstellingen: VrijstellingKeuze[],
    ) => void;
    onState: (ceremonie: ExecutieState) => void;
    onAfronden: () => void;
    onStop: () => void;
    onOpenScherm: () => boolean;
  }

  let {
    executies,
    executie,
    spelers,
    mol,
    testUitslag,
    projectieLink,
    verbonden,
    vrijstellingen = {},
    teams = {},
    vrijstellingSoorten = {},
    gedwongenAfvaller,
    onStart,
    onState,
    onAfronden,
    onStop,
    onOpenScherm,
  }: Props = $props();

  let gekozen = $state("");
  let gekozenAfvaller = $state<string[]>([]);
  let veilig = $state<string[]>([]);
  let vrijstellingGekozen = $state<VrijstellingKeuze[]>([]);
  let zwartDoel = $state("");
  let melding = $state("");

  /** Een lege definitie houdt de template vrij van null-controles. */
  const LEGE: ExecutieDefinitie = executieDefinitieVanWaarden(
    {},
    {
      toolId: "executie",
      toolNaam: t("kernui.executie.titel"),
      naam: t("kernui.executie.titel"),
    },
  );
  const actief = $derived(
    executie && executies.some((item) => item.toolId === executie.toolId)
      ? executie
      : null,
  );
  const gekozenDefinitie = $derived(
    executies.find((item) => item.toolId === gekozen) ?? executies[0] ?? LEGE,
  );
  const definitie = $derived(
    actief
      ? (executies.find((item) => item.toolId === actief.toolId) ?? LEGE)
      : gekozenDefinitie,
  );
  const ceremonie = $derived(actief?.state ?? null);
  const rijen = $derived(
    testUitslag
      ? rijenVanUitslag(testUitslag)
      : spelers.map((naam, index) => ({ speler: naam, rang: index + 1 })),
  );
  function keuzeSleutel(keuze: VrijstellingKeuze): string {
    return `${keuze.soort ?? "m13"}:${keuze.speler}`;
  }

  function isGekozen(naam: string, soort?: VrijstellingSoort): boolean {
    return vrijstellingGekozen.some(
      (keuze) => keuzeSleutel(keuze) === keuzeSleutel({ speler: naam, soort }),
    );
  }

  const veiligSamen = $derived([
    ...new Set([
      ...veilig,
      ...vrijstellingGekozen.map((keuze) => keuze.speler),
      ...vrijstellingGekozen
        .filter((keuze) => keuze.soort === "groep")
        .flatMap((keuze) => [keuze.speler, ...(teams[keuze.speler] ?? [])]),
    ]),
  ]);
  const zwartGekozen = $derived(
    vrijstellingGekozen.find((keuze) => keuze.soort === "zwart")?.speler ?? "",
  );
  const plan = $derived(
    bepaalExecutiePlan(definitie, rijen, {
      mol,
      veilig: veiligSamen,
      gekozen: gekozenAfvaller,
      ...(zwartDoel || gedwongenAfvaller
        ? { gedwongenAfvaller: zwartDoel || gedwongenAfvaller }
        : {}),
    }),
  );
  const projectie = $derived(
    actief ? executieProjectie(definitie, actief.state) : null,
  );
  const startMogelijk = $derived(
    !plan.gedeeld && (!zwartGekozen || Boolean(zwartDoel)),
  );
  const heeftTeams = $derived(Object.keys(teams).length > 0);
  const groepZonderTeams = $derived(
    definitie.vrijstelling === "groep" &&
      !vrijstellingMogelijk(definitie, heeftTeams),
  );
  function start(): void {
    if (plan.gedeeld) return;
    onStart(
      definitie.toolId,
      plan,
      vrijstellingGekozen.map((keuze) => keuze.speler),
      vrijstellingGekozen.map((keuze) => ({ ...keuze })),
    );
  }

  function wisselVrijstelling(naam: string, soort?: VrijstellingSoort): void {
    const keuze: VrijstellingKeuze = { speler: naam, soort };
    const toevoegen = !isGekozen(naam, soort);
    vrijstellingGekozen = toevoegen
      ? [...vrijstellingGekozen, keuze]
      : vrijstellingGekozen.filter(
          (item) => keuzeSleutel(item) !== keuzeSleutel(keuze),
        );
    if (soort === "zwart") {
      zwartDoel = toevoegen
        ? spelers.find((speler) => speler !== naam && speler !== mol) ?? ""
        : "";
    }
  }

  function kiesAfvaller(naam: string): void {
    if (gekozenAfvaller.includes(naam)) {
      gekozenAfvaller = gekozenAfvaller.filter((item) => item !== naam);
      return;
    }
    const maximum = Math.max(1, definitie.afvallers);
    gekozenAfvaller = [...gekozenAfvaller, naam].slice(-maximum);
  }

  function wisselVeilig(naam: string): void {
    veilig = veilig.includes(naam)
      ? veilig.filter((item) => item !== naam)
      : [naam];
  }

  function openProjectie(): void {
    melding = onOpenScherm()
      ? ""
      : t("executie.projectie.geen");
  }

</script>

{#snippet executieActies()}
  {#if actief}
    <span class="chip" class:is-warn={!verbonden}>
      {verbonden
        ? t("executie.projectie.verbonden")
        : t("executie.projectie.geen")}
    </span>
  {/if}
{/snippet}

<Paneel
  klasse="executie-paneel"
  id="executie-kop"
  titel={t("executie.titel")}
  boven={t("executie.meta")}
  icoon="kruis"
  uitleg={t("executie.intro")}
  acties={executieActies}
>
  {#if executies.length === 0}
    <div class="vlak leeg">
      <h3>{t("executie.geen.titel")}</h3>
      <p>{t("executie.geen.tekst")}</p>
    </div>
  {:else if !actief || !ceremonie}
    <ExecutieStart
      {executies}
      bind:gekozen
      {definitie}
      {plan}
      {spelers}
      {mol}
      {testUitslag}
      {vrijstellingen}
      {vrijstellingSoorten}
      {gekozenAfvaller}
      {veilig}
      {zwartGekozen}
      bind:zwartDoel
      {groepZonderTeams}
      {startMogelijk}
      {melding}
      {isGekozen}
      onStart={start}
      onProjectie={openProjectie}
      onKiesAfvaller={kiesAfvaller}
      onWisselVeilig={wisselVeilig}
      onWisselVrijstelling={wisselVrijstelling}
    />
  {:else}
    <ExecutieLoop
      {definitie}
      {ceremonie}
      {projectie}
      {spelers}
      {melding}
      {projectieLink}
      onState={onState}
      {onAfronden}
      {onStop}
      onProjectie={openProjectie}
    />
  {/if}
</Paneel>
