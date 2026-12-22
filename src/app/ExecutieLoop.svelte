<script lang="ts">
  import { t } from "../core/i18n";
  import {
    eigenUitslag,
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
    type ExecutieDefinitie,
    type ExecutieKleur,
    type ExecutieProjectie,
    type ExecutieState,
  } from "../core/executie";
  import ExecutieWeergave from "./ExecutieWeergave.svelte";
  import SpelersLijst from "./SpelersLijst.svelte";

  interface Props {
    definitie: ExecutieDefinitie;
    ceremonie: ExecutieState;
    projectie: ExecutieProjectie | null;
    spelers: string[];
    melding: string;
    projectieLink: string;
    onState: (state: ExecutieState) => void;
    onAfronden: () => void;
    onStop: () => void;
    onProjectie: () => void;
  }

  let {
    definitie,
    ceremonie,
    projectie,
    spelers,
    melding,
    projectieLink,
    onState,
    onAfronden,
    onStop,
    onProjectie,
  }: Props = $props();

  function volgendeActie(): void {
    const nieuw = volgendeStap(definitie, ceremonie, Date.now());
    if (nieuw !== ceremonie) onState(nieuw);
  }

  function onthulActie(): void {
    const nieuw = onthulKandidaat(definitie, ceremonie, Date.now());
    if (nieuw !== ceremonie) onState(nieuw);
  }

  function overslaanActie(): void {
    const nieuw = slaOver(definitie, ceremonie, Date.now());
    if (nieuw !== ceremonie) onState(nieuw);
  }

  function undoActie(): void {
    const nieuw = ongedaan(definitie, ceremonie, Date.now());
    if (nieuw !== ceremonie) onState(nieuw);
  }

  function pauzeActie(): void {
    onState(schakelPauze(definitie, ceremonie, Date.now()));
  }

  function zwartActie(): void {
    onState(schakelZwart(definitie, ceremonie, Date.now()));
  }

  function molActie(): void {
    if (!window.confirm(t("executie.knop.mol.bevestig"))) return;
    const nieuw = onthulMol(definitie, ceremonie, Date.now());
    if (nieuw !== ceremonie) onState(nieuw);
  }

  function stopActie(): void {
    if (!window.confirm(t("executie.knop.stop.bevestig"))) return;
    onStop();
  }

  function komenTerug(naam: string): void {
    const nieuw = laatTerugkomen(definitie, ceremonie, naam, Date.now());
    if (nieuw !== ceremonie) onState(nieuw);
  }

  function kleurVoor(naam: string): ExecutieKleur {
    return ceremonie.kleuren[naam] ?? "open";
  }

  function eigenSchermVoor(naam: string): string {
    return eigenUitslag(definitie, ceremonie, naam);
  }

  const mededeling = $derived.by(() => {
    if (ceremonie.stap === "kandidaat") {
      const naam = ceremonie.volgorde[ceremonie.index] ?? "";
      const kleur = ceremonie.onthuld
        ? (ceremonie.kleuren[naam] ?? "open")
        : "open";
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

  const terugblik = $derived({
    afvallers: ceremonie.afvallers,
    overgebleven: spelers.filter((naam) => !ceremonie.afvallers.includes(naam)),
    terugkomers: ceremonie.terugkomers,
  });

  const loopt = $derived(
    ceremonie.stap !== "terugblik" && ceremonie.stap !== "gestopt",
  );

  $effect(() => {
    if (!loopt) return;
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

  $effect(() => {
    if (definitie.timing !== "automatisch") return;
    if (!loopt || ceremonie.pauze || ceremonie.zwart) return;
    const id = window.setInterval(() => {
      const nieuw = tikExecutie(definitie, ceremonie, Date.now());
      if (nieuw !== ceremonie) onState(nieuw);
    }, 200);
    return () => window.clearInterval(id);
  });
</script>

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
        <button class="knop knop--primair knop--groot" type="button" onclick={onthulActie}>
          {t("executie.knop.onthul")}
        </button>
      {:else}
        <button class="knop knop--primair knop--groot" type="button" onclick={volgendeActie}>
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
      <button class="knop knop--gevaar" type="button" onclick={stopActie}>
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
      <button class="knop" type="button" onclick={onProjectie}>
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
      <SpelersLijst
        variant="compact"
        label={t("executie.kandidaten.titel")}
        spelers={ceremonie.volgorde
          .map((naam, index) => ({ naam, index }))
          .filter(({ index }) => index <= ceremonie.index)
          .map(({ naam, index }) => ({
            naam,
            nummer: index + 1,
            gekozen: index === ceremonie.index,
            badges: [
              {
                tekst: `${kleurLabel(kleurVoor(naam)).icoon} ${kleurLabel(kleurVoor(naam)).tekst}`,
                toon:
                  kleurVoor(naam) === "groen"
                    ? ("goed" as const)
                    : kleurVoor(naam) === "rood"
                      ? ("fout" as const)
                      : ("let" as const),
              },
            ],
          }))}
      />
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
        <SpelersLijst
          variant="compact"
          label={t("executie.speler.titel")}
          spelers={spelers.map((naam) => ({
            naam,
            detail: eigenSchermVoor(naam),
          }))}
        />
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
          <SpelersLijst
            variant="compact"
            spelers={terugblik.afvallers.map((naam) => ({
              naam,
              afgevallen: true,
            }))}
          />
        {:else}
          <p>{t("executie.terugblik.geen")}</p>
        {/if}
      </div>
      <div>
        <h4>{t("executie.terugblik.overgebleven")}</h4>
        <SpelersLijst
          variant="compact"
          spelers={terugblik.overgebleven.map((naam) => ({ naam }))}
        />
      </div>
      {#if terugblik.terugkomers.length > 0}
        <div>
          <h4>{t("executie.terugblik.terugkomers")}</h4>
          <SpelersLijst
            variant="compact"
            spelers={terugblik.terugkomers.map((naam) => ({ naam }))}
          />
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
      <button class="knop" type="button" onclick={onProjectie}>
        {t("executie.knop.projectie")}
      </button>
    </div>
    <p class="zacht klein">{projectieLink}</p>
  </div>
{/if}
