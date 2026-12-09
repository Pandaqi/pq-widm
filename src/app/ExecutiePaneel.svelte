<script lang="ts">
  import { t } from "../core/i18n";
  import {
    eigenUitslag,
    executieProjectie,
    kleurLabel,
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
    type ExecutieKleur,
    type ExecutiePlan,
    type ExecutieSessie,
    type ExecutieState,
  } from "../core/executie";
  import type { VrijstellingSoort } from "../core/spellen";
  import type { TestUitslag } from "../core/test";
  import ExecutieWeergave from "./ExecutieWeergave.svelte";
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
  const loopt = $derived(Boolean(ceremonie && ceremonie.stap !== "terugblik" && ceremonie.stap !== "gestopt"));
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
  const mededeling = $derived.by(() => {
    if (!ceremonie) return "";
    if (ceremonie.stap === "kandidaat") {
      const naam = ceremonie.volgorde[ceremonie.index] ?? "";
      const kleur = ceremonie.onthuld ? (ceremonie.kleuren[naam] ?? "open") : "open";
      return t("kernui.executie.status.kandidaat", {
        nummer: ceremonie.index + 1,
        totaal: ceremonie.volgorde.length,
        naam,
        kleur: kleurLabel(kleur).tekst,
      });
    }
    if (ceremonie.stap === "afvaller") {
      return ceremonie.afvallers.length > 0
        ? t("kernui.executie.status.afvaller", {
            namen: ceremonie.afvallers.join(", "),
          })
        : t("kernui.executie.status.geenAfvaller");
    }
    if (ceremonie.stap === "mol") {
      return ceremonie.mol
        ? t("kernui.executie.status.mol", { naam: ceremonie.mol })
        : "";
    }
    if (ceremonie.stap === "terugblik") return t("executie.terugblik.titel");
    return ceremonie.pauze ? t("executie.status.pauze") : "";
  });
  const terugblik = $derived.by(() => {
    if (!ceremonie) return { afvallers: [], overgebleven: [], terugkomers: [] };
    return {
      afvallers: ceremonie.afvallers,
      overgebleven: spelers.filter((naam) => !ceremonie.afvallers.includes(naam)),
      terugkomers: ceremonie.terugkomers,
    };
  });

  $effect(() => {
    if (!loopt || !definitie || !ceremonie) return;
    const opToets = (event: KeyboardEvent): void => {
      const doel = event.target;
      if (
        doel instanceof HTMLElement &&
        doel.closest("input, textarea, select, [contenteditable='true']")
      ) {
        return;
      }
      const opKnop =
        doel instanceof HTMLElement && Boolean(doel.closest("button, a"));
      if (event.key === " " && !opKnop) {
        event.preventDefault();
        volgendeActie();
        return;
      }
      if (event.key.toLowerCase() === "p" && !event.ctrlKey && !event.metaKey) {
        event.preventDefault();
        pauzeActie();
        return;
      }
      if (event.ctrlKey && event.key === ".") {
        event.preventDefault();
        stopActie();
      }
    };
    window.addEventListener("keydown", opToets);
    return () => window.removeEventListener("keydown", opToets);
  });

  // Alleen bij `Timing => Automatisch` tikt de klok. Pauze en zwart stoppen hem.
  $effect(() => {
    if (!definitie || !ceremonie) return;
    if (definitie.timing !== "automatisch") return;
    if (!loopt || ceremonie.pauze || ceremonie.zwart) return;
    const id = window.setInterval(() => {
      if (!ceremonie) return;
      const nieuw = tikExecutie(definitie, ceremonie, Date.now());
      if (nieuw !== ceremonie) onState(nieuw);
    }, 200);
    return () => window.clearInterval(id);
  });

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

  function volgendeActie(): void {
    if (!ceremonie) return;
    const nieuw = volgendeStap(definitie, ceremonie, Date.now());
    if (nieuw !== ceremonie) onState(nieuw);
  }

  function onthulActie(): void {
    if (!ceremonie) return;
    const nieuw = onthulKandidaat(definitie, ceremonie, Date.now());
    if (nieuw !== ceremonie) onState(nieuw);
  }

  function overslaanActie(): void {
    if (!ceremonie) return;
    const nieuw = slaOver(definitie, ceremonie, Date.now());
    if (nieuw !== ceremonie) onState(nieuw);
  }

  function undoActie(): void {
    if (!ceremonie) return;
    const nieuw = ongedaan(definitie, ceremonie, Date.now());
    if (nieuw !== ceremonie) onState(nieuw);
  }

  function pauzeActie(): void {
    if (!ceremonie) return;
    onState(schakelPauze(definitie, ceremonie, Date.now()));
  }

  function zwartActie(): void {
    if (!ceremonie) return;
    onState(schakelZwart(definitie, ceremonie, Date.now()));
  }

  function molActie(): void {
    if (!ceremonie) return;
    if (!window.confirm(t("executie.knop.mol.bevestig"))) return;
    const nieuw = onthulMol(definitie, ceremonie, Date.now());
    if (nieuw !== ceremonie) onState(nieuw);
  }

  function stopActie(): void {
    if (!window.confirm(t("executie.knop.stop.bevestig"))) return;
    onStop();
  }

  function komenTerug(naam: string): void {
    if (!ceremonie) return;
    const nieuw = laatTerugkomen(definitie, ceremonie, naam, Date.now());
    if (nieuw !== ceremonie) onState(nieuw);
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

  function kleurVoor(naam: string): ExecutieKleur {
    if (!ceremonie) return "open";
    return ceremonie.kleuren[naam] ?? "open";
  }

  function eigenSchermVoor(naam: string): string {
    if (!ceremonie) return "";
    return eigenUitslag(definitie, ceremonie, naam);
  }
</script>

<section class="executie-paneel" aria-labelledby="executie-kop">
  <div class="paneel-kop">
    <div>
      <span class="meta">{t("executie.meta")}</span>
      <h2 id="executie-kop">{t("executie.titel")}</h2>
      <p class="intro">{t("executie.intro")}</p>
    </div>
    {#if actief}
      <span class="chip" class:is-warn={!verbonden}>
        {verbonden
          ? t("executie.projectie.verbonden")
          : t("executie.projectie.geen")}
      </span>
    {/if}
  </div>

  {#if executies.length === 0}
    <div class="vlak leeg">
      <h3>{t("executie.geen.titel")}</h3>
      <p>{t("executie.geen.tekst")}</p>
    </div>
  {:else if !actief || !ceremonie}
    <div class="vlak start">
      {#if executies.length > 1}
        <label class="keuze" for="executie-keuze">
          <span>{t("executie.kies.titel")}</span>
          <select id="executie-keuze" bind:value={gekozen}>
            {#each executies as item (item.toolId)}
              <option value={item.toolId}>{item.naam}</option>
            {/each}
          </select>
        </label>
        <p class="zacht">{t("executie.kies.uitleg")}</p>
      {/if}

      <div class="config">
        <h3>{t("executie.config.titel")}</h3>
        <ul>
          <li>{t("executie.config.weergave", { waarde: t(`executie.weergave.${definitie.weergave}`) })}</li>
          <li>{t("executie.config.timing", { waarde: t(`executie.timing.${definitie.timing}`) })}</li>
          <li>{t("executie.config.afvallers", { aantal: definitie.afvallers })}</li>
          <li>{t("executie.config.bron", { waarde: t(`executie.bron.${definitie.bron}`) })}</li>
          <li>{t(`executie.vrijstelling.${definitie.vrijstelling}`)}</li>
          <li>
            {definitie.molRegel
              ? t("executie.config.molregel")
              : t("executie.config.molregel.uit")}
          </li>
          <li>
            {t("executie.config.tijden", {
              seconden: Math.round(definitie.tijdPerSpeler / 1000),
              onthulling: Math.round(definitie.tijdOnthulling / 1000),
            })}
          </li>
        </ul>
      </div>

      {#if definitie.weergave === "projector"}
        <p class="waarschuwing">{t("executie.privacy.projector")}</p>
      {/if}
      {#if definitie.bron === "test" && !testUitslag}
        <p class="waarschuwing">{t("executie.waarschuwing.bron")}</p>
      {/if}
      {#if plan.waarschuwing}
        <p class="waarschuwing">{plan.waarschuwing}</p>
      {/if}
      {#if groepZonderTeams}
        <p class="waarschuwing">{t("executie.waarschuwing.groep")}</p>
      {/if}

      <div class="kandidaten">
        <h3>{t("executie.kandidaten.titel")}</h3>
        <p class="zacht">{t("executie.kandidaten.uitleg")}</p>
        <ol class="lijst">
          {#each plan.volgorde as naam, index (naam)}
            <li>
              <span class="nummer">{index + 1}</span>
              <span class="naam">{naam}</span>
              {#if plan.afvallers.includes(naam)}
                <span class="markeer fout">{t("executie.kandidaten.afvaller")}</span>
              {:else if veilig.includes(naam)}
                <span class="markeer goed">{t("executie.kandidaten.veilig")}</span>
              {/if}
            </li>
          {/each}
        </ol>
      </div>

      {#if plan.gedeeld}
        <div class="kies-blok">
          <h3>{t("executie.gedeeld.titel")}</h3>
          <p class="zacht">{t("executie.gedeeld.uitleg")}</p>
          <div class="knoppen">
            {#each plan.kandidaten as naam (naam)}
              <button
                class="knop"
                class:is-aan={gekozenAfvaller.includes(naam)}
                type="button"
                aria-pressed={gekozenAfvaller.includes(naam)}
                onclick={() => kiesAfvaller(naam)}
              >
                {naam}
              </button>
            {/each}
          </div>
        </div>
      {:else if definitie.bron === "handmatig" || definitie.vrijstelling === "zwart"}
        <div class="kies-blok">
          <h3>{t("executie.afvallerKies.titel")}</h3>
          <p class="zacht">{t("executie.afvallerKies.uitleg")}</p>
          <div class="knoppen">
            {#each spelers as naam (naam)}
              {#if naam !== mol || !definitie.molRegel}
                <button
                  class="knop"
                  class:is-aan={gekozenAfvaller.includes(naam)}
                  type="button"
                  aria-pressed={gekozenAfvaller.includes(naam)}
                  onclick={() => kiesAfvaller(naam)}
                >
                  {naam}
                </button>
              {/if}
            {/each}
          </div>
          <p class="zacht">
            {gekozenAfvaller.length > 0
              ? t("executie.afvallerKies.gekozen", {
                  naam: gekozenAfvaller.join(", "),
                })
              : t("executie.afvallerKies.geen")}
          </p>
        </div>
      {/if}

      {#if definitie.vrijstelling === "groen" || groepZonderTeams}
        <div class="kies-blok">
          <h3>{t("executie.veiligKies.titel")}</h3>
          <p class="zacht">{t("executie.veiligKies.uitleg")}</p>
          <div class="knoppen">
            {#each spelers as naam (naam)}
              {#if naam !== mol || !definitie.molRegel}
                <button
                  class="knop"
                  class:is-aan={veilig.includes(naam)}
                  type="button"
                  aria-pressed={veilig.includes(naam)}
                  onclick={() => wisselVeilig(naam)}
                >
                  {naam}
                </button>
              {/if}
            {/each}
          </div>
        </div>
      {/if}

      {#if definitie.vrijstelling !== "geen" && Object.values(vrijstellingen).some((aantal) => aantal > 0)}
        <div class="kies-blok">
          <h3>{t("executie.vrijstelling.titel")}</h3>
          <p class="zacht">{t("executie.vrijstelling.uitleg")}</p>
          <div class="knoppen">
            {#each spelers as naam (naam)}
              {#if (vrijstellingSoorten[naam] ?? []).length > 0}
                {#each [...new Set(vrijstellingSoorten[naam] ?? [])] as soort (soort)}
                  <button
                    class="knop"
                    class:is-aan={isGekozen(naam, soort)}
                    type="button"
                    aria-pressed={isGekozen(naam, soort)}
                    onclick={() => wisselVrijstelling(naam, soort)}
                  >
                    {t("executie.vrijstelling.knop", {
                      naam,
                      aantal: vrijstellingen[naam] ?? 0,
                    })}
                    ({soort})
                  </button>
                {/each}
              {:else if (vrijstellingen[naam] ?? 0) > 0}
                <button
                  class="knop"
                  class:is-aan={isGekozen(naam)}
                  type="button"
                  aria-pressed={isGekozen(naam)}
                  onclick={() => wisselVrijstelling(naam)}
                >
                  {t("executie.vrijstelling.knop", {
                    naam,
                    aantal: vrijstellingen[naam] ?? 0,
                  })}
                </button>
              {/if}
            {/each}
          </div>
          <p class="zacht">{t("executie.vrijstelling.note")}</p>
        </div>
      {/if}

      {#if zwartGekozen}
        <div class="kies-blok">
          <h3>{t("kernui.executie.zwart.titel")}</h3>
          <p class="zacht">
            {t("kernui.executie.zwart.uitleg", { naam: zwartGekozen })}
          </p>
          <label>{t("kernui.executie.zwart.doelwit")}
            <select bind:value={zwartDoel}>
              {#each spelers.filter((naam) => naam !== zwartGekozen && naam !== mol) as naam}
                <option>{naam}</option>
              {/each}
            </select>
          </label>
        </div>
      {/if}

      <p class="zacht">{t("executie.start.uitleg")}</p>
      {#if !startMogelijk}
        <p class="waarschuwing">{t("executie.start.geblokkeerd")}</p>
      {/if}
      <div class="start-acties">
        <button
          class="knop knop--primair groot"
          type="button"
          disabled={!startMogelijk}
          onclick={start}
        >
          {t("executie.start")}
        </button>
        <button class="knop" type="button" onclick={openProjectie}>
          {t("executie.knop.projectie")}
        </button>
      </div>
      {#if melding}
        <p class="zacht" role="status">{melding}</p>
      {/if}
    </div>
  {:else}
    <div class="ceremonie">
      <div class="beeld-kolom">
        {#if projectie}
          <ExecutieWeergave {projectie} compact />
        {/if}

        <div class="status" role="status" aria-live="polite">
          <p class="mededeling">{mededeling}</p>
          {#if ceremonie.stap === "kandidaat"}
            <p class="zacht">
              {t("executie.status.kandidaat", {
                nummer: ceremonie.index + 1,
                totaal: ceremonie.volgorde.length,
              })}
            </p>
          {/if}
          {#if ceremonie.afvallers.length > 0}
            <p class="zacht">
              {t("executie.status.afvaller", {
                naam: ceremonie.afvallers.join(", "),
              })}
            </p>
          {:else}
            <p class="zacht">{t("executie.status.geenAfvaller")}</p>
          {/if}
          <p class="zacht">
            {ceremonie.molOnthuld && ceremonie.mol
              ? t("executie.status.mol", { naam: ceremonie.mol })
              : t("executie.status.molGeheim")}
          </p>
          {#if ceremonie.pauze}
            <p class="markeer">{t("executie.status.pauze")}</p>
          {/if}
          {#if ceremonie.zwart}
            <p class="markeer">{t("executie.status.zwart")}</p>
          {/if}
        </div>

        <div class="bediening">
          {#if ceremonie.stap === "kandidaat" && !ceremonie.onthuld}
            <button class="knop knop--primair groot" type="button" onclick={onthulActie}>
              {t("executie.knop.onthul")}
            </button>
          {:else}
            <button class="knop knop--primair groot" type="button" onclick={volgendeActie}>
              {t("executie.knop.volgende")}
            </button>
          {/if}
          <button class="knop" type="button" onclick={pauzeActie}>
            {ceremonie.pauze ? t("executie.knop.hervat") : t("executie.knop.pauze")}
          </button>
          <button class="knop" type="button" onclick={overslaanActie}>
            {t("executie.knop.overslaan")}
          </button>
          <button
            class="knop"
            type="button"
            disabled={!ceremonie.undo}
            onclick={undoActie}
          >
            {t("executie.knop.ongedaan")}
          </button>
          <button class="knop zwart-knop" type="button" aria-pressed={ceremonie.zwart} onclick={zwartActie}>
            {ceremonie.zwart ? t("schermen.knop.herstel") : t("schermen.knop.zwart")}
          </button>
          <button class="knop gevaar-knop" type="button" onclick={stopActie}>
            {t("executie.knop.stop")}
          </button>
        </div>
        <p class="zacht klein">{t("executie.toetsen")}</p>

        {#if definitie.onthulMol !== "nooit" && !ceremonie.molOnthuld && (ceremonie.stap === "afvaller" || ceremonie.stap === "jury" || ceremonie.stap === "terugblik")}
          <button class="knop mol-knop" type="button" onclick={molActie}>
            {t("executie.knop.mol")}
          </button>
        {/if}

        <div class="projectie-acties">
          <button class="knop" type="button" onclick={openProjectie}>
            {t("executie.knop.projectie")}
          </button>
          {#if melding}
            <span class="zacht" role="status">{melding}</span>
          {/if}
        </div>
      </div>

      <div class="zij-kolom">
        <div class="onthullingen">
          <h3>{t("executie.kandidaten.titel")}</h3>
          <ol class="lijst">
            {#each ceremonie.volgorde as naam, index (naam)}
              {#if index <= ceremonie.index}
                <li class:huidig={index === ceremonie.index}>
                  <span class="nummer">{index + 1}</span>
                  <span class="naam">{naam}</span>
                  <span class="kleur {kleurVoor(naam)}">
                    <span aria-hidden="true">{kleurLabel(kleurVoor(naam)).icoon}</span>
                    {kleurLabel(kleurVoor(naam)).tekst}
                  </span>
                </li>
              {/if}
            {/each}
          </ol>
        </div>

        {#if definitie.jury !== "nee"}
          <div class="jury">
            <h3>{t("executie.jury.titel")}</h3>
            <p class="zacht">{t("executie.jury.uitleg")}</p>
            {#if ceremonie.stap === "jury"}
              <button class="knop knop--primair" type="button" onclick={volgendeActie}>
                {t("executie.knop.jury")}
              </button>
            {/if}
            <p class="zacht">
              {t("executie.jury.klaar", {
                aantal: Object.keys(ceremonie.juryStemmen).length,
              })}
            </p>
          </div>
        {/if}

        {#if definitie.weergave === "eigenScherm"}
          <div class="eigen-scherm">
            <h3>{t("executie.speler.titel")}</h3>
            <ul class="lijst">
              {#each spelers as naam (naam)}
                <li>
                  <span class="naam">{naam}</span>
                  <span class="kleur">{eigenSchermVoor(naam)}</span>
                </li>
              {/each}
            </ul>
          </div>
        {/if}
      </div>
    </div>

    {#if ceremonie.stap === "terugblik" || ceremonie.stap === "gestopt"}
      <div class="terugblik">
        <h3>{t("executie.terugblik.titel")}</h3>
        <p class="zacht">
          {ceremonie.stap === "gestopt"
            ? t("executie.terugblik.gestopt")
            : t("executie.terugblik.uitleg")}
        </p>
        <div class="overzicht">
          <div>
            <h4>{t("executie.terugblik.afvallers")}</h4>
            {#if terugblik.afvallers.length > 0}
              <ul>
                {#each terugblik.afvallers as naam (naam)}
                  <li>{naam}</li>
                {/each}
              </ul>
            {:else}
              <p>{t("executie.terugblik.geen")}</p>
            {/if}
          </div>
          <div>
            <h4>{t("executie.terugblik.overgebleven")}</h4>
            <ul>
              {#each terugblik.overgebleven as naam (naam)}
                <li>{naam}</li>
              {/each}
            </ul>
          </div>
          {#if terugblik.terugkomers.length > 0}
            <div>
              <h4>{t("executie.terugblik.terugkomers")}</h4>
              <ul>
                {#each terugblik.terugkomers as naam (naam)}
                  <li>{naam}</li>
                {/each}
              </ul>
            </div>
          {/if}
        </div>
        <p class="mol-tekst">
          {ceremonie.molOnthuld && ceremonie.mol
            ? t("executie.terugblik.mol", { naam: ceremonie.mol })
            : t("executie.terugblik.molGeheim")}
        </p>
        {#if definitie.comeback && terugblik.afvallers.length > 0}
          <div class="knoppen">
            {#each terugblik.afvallers as naam (naam)}
              <button class="knop" type="button" onclick={() => komenTerug(naam)}>
                {t("executie.terugblik.comeback", { naam })}
              </button>
            {/each}
          </div>
        {/if}
        {#if definitie.molbrief}
          <div class="molbrief">
            <h4>{t("executie.molbrief.titel")}</h4>
            <p class="zacht">{t("executie.molbrief.tekst")}</p>
          </div>
        {/if}
        <div class="start-acties">
          {#if ceremonie.stap !== "gestopt"}
            <button class="knop knop--primair" type="button" onclick={onAfronden}>
              {t("executie.knop.afronden")}
            </button>
          {/if}
          <button class="knop" type="button" onclick={onStop}>
            {t("executie.knop.opnieuw")}
          </button>
          <button class="knop" type="button" onclick={openProjectie}>
            {t("executie.knop.projectie")}
          </button>
        </div>
        <p class="zacht klein">{projectieLink}</p>
      </div>
    {/if}
  {/if}
</section>

<style>
  .executie-paneel {
    display: grid;
    gap: 2rem;
    padding: clamp(1.25rem, 3vw, 2rem);
    border: 1px solid var(--thema-lijn);
    border-radius: 1rem;
    background: var(--thema-paneel);
    min-inline-size: 0;
  }

  .executie-paneel > * {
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

  h4 {
    margin: 0 0 0.4rem;
    font-size: 1rem;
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
  .kandidaten,
  .kies-blok,
  .status,
  .onthullingen,
  .jury,
  .eigen-scherm,
  .terugblik,
  .molbrief {
    display: grid;
    gap: 0.9rem;
    padding: 1.25rem;
    border-radius: 0.75rem;
    background: var(--thema-paneel-2);
    min-inline-size: 0;
  }

  .config ul {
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

  .keuze select {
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

  .klein {
    font-size: 0.82rem;
    overflow-wrap: anywhere;
  }

  .waarschuwing {
    padding: 0.8rem 1rem;
    border-left: 3px solid var(--thema-waarschuwing);
    border-radius: 0.5rem;
    background: color-mix(in srgb, var(--thema-waarschuwing) 10%, transparent);
    color: var(--thema-tekst);
  }

  .lijst {
    display: grid;
    gap: 0.5rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .lijst li {
    display: grid;
    grid-template-columns: 2rem minmax(0, 1fr) auto;
    align-items: center;
    gap: 0.6rem;
    padding: 0.55rem 0.7rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.5rem;
    background: var(--thema-veld);
    min-inline-size: 0;
  }

  .lijst li.huidig {
    border-color: var(--thema-accent);
    box-shadow: inset 3px 0 0 var(--thema-accent);
  }

  .nummer {
    color: var(--thema-tekst-zwak);
    font-family: var(--thema-font-cijfers);
    font-size: 0.8rem;
  }

  .naam {
    font-weight: 650;
    overflow-wrap: anywhere;
    min-inline-size: 0;
  }

  .markeer {
    justify-self: end;
    padding: 0.15rem 0.5rem;
    border-radius: 999px;
    background: color-mix(in srgb, var(--thema-accent) 16%, transparent);
    color: var(--thema-accent);
    font-size: 0.72rem;
    font-weight: 700;
    white-space: nowrap;
  }

  .markeer.fout {
    background: color-mix(in srgb, var(--thema-gevaar) 18%, transparent);
    color: var(--thema-gevaar);
  }

  .markeer.goed {
    background: color-mix(in srgb, var(--thema-succes) 18%, transparent);
    color: var(--thema-succes);
  }

  .knoppen {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    min-inline-size: 0;
  }

  .knop.is-aan {
    border-color: var(--thema-accent);
    box-shadow: inset 0 0 0 2px var(--thema-accent);
  }

  .start-acties,
  .bediening,
  .projectie-acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
  }

  .bediening {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 9.5rem), 1fr));
  }

  .groot {
    min-block-size: 3.4rem;
    padding-inline: 1.5rem;
    font-size: 1.08rem;
  }

  .zwart-knop {
    border-color: var(--thema-tekst);
    background: #111411;
    color: #ffffff;
  }

  .gevaar-knop {
    border-color: var(--thema-gevaar);
    color: var(--thema-gevaar);
  }

  .gevaar-knop:hover {
    background: color-mix(in srgb, var(--thema-gevaar) 12%, transparent);
  }

  .mol-knop {
    justify-self: start;
    border-color: var(--thema-accent);
    color: var(--thema-accent);
  }

  .ceremonie {
    display: grid;
    grid-template-columns: minmax(0, 1.3fr) minmax(min(100%, 19rem), 1fr);
    gap: 2rem;
    align-items: start;
  }

  .beeld-kolom,
  .zij-kolom {
    display: grid;
    gap: 1.75rem;
    min-inline-size: 0;
  }

  .mededeling {
    font-size: 1.2rem;
    font-weight: 700;
  }

  .kleur {
    justify-self: end;
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.15rem 0.5rem;
    border-radius: 999px;
    background: color-mix(in srgb, var(--thema-tekst) 8%, transparent);
    font-size: 0.75rem;
    white-space: nowrap;
  }

  .kleur.groen {
    background: color-mix(in srgb, var(--thema-succes) 20%, transparent);
    color: var(--thema-succes);
  }

  .kleur.rood {
    background: color-mix(in srgb, var(--thema-gevaar) 20%, transparent);
    color: var(--thema-gevaar);
  }

  .kleur.passeer {
    background: color-mix(in srgb, var(--thema-waarschuwing) 18%, transparent);
    color: var(--thema-waarschuwing);
  }

  .terugblik {
    gap: 1.25rem;
  }

  .overzicht {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
    gap: 1.25rem;
  }

  .overzicht div {
    padding: 1rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.5rem;
    background: var(--thema-veld);
  }

  .overzicht ul {
    display: grid;
    gap: 0.3rem;
    margin: 0;
    padding-inline-start: 1.1rem;
  }

  .mol-tekst {
    padding: 0.9rem 1.1rem;
    border-left: 3px solid var(--thema-accent);
    border-radius: 0.5rem;
    background: color-mix(in srgb, var(--thema-accent) 12%, transparent);
    font-weight: 700;
  }

  .leeg {
    border-style: dashed;
  }

  @media (max-width: 64rem) {
    .ceremonie {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  @media (max-width: 30rem) {
    .lijst li {
      grid-template-columns: 1.6rem minmax(0, 1fr);
    }

    .kleur,
    .markeer {
      grid-column: 2;
      justify-self: start;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    * {
      transition: none;
      animation: none;
    }
  }
</style>
