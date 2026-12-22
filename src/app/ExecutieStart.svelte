<script lang="ts">
  import { t } from "../core/i18n";
  import type { ExecutieDefinitie, ExecutiePlan } from "../core/executie";
  import type { TestUitslag } from "../core/test";
  import type { VrijstellingSoort } from "../core/spellen";
  import SpelersLijst from "./SpelersLijst.svelte";

  interface Props {
    executies: { toolId: string; naam: string }[];
    gekozen: string;
    definitie: ExecutieDefinitie;
    plan: ExecutiePlan;
    spelers: string[];
    mol?: string;
    testUitslag?: TestUitslag;
    vrijstellingen: Record<string, number>;
    vrijstellingSoorten: Record<string, VrijstellingSoort[]>;
    gekozenAfvaller: string[];
    veilig: string[];
    zwartGekozen: string;
    zwartDoel: string;
    groepZonderTeams: boolean;
    startMogelijk: boolean;
    melding: string;
    isGekozen: (naam: string, soort?: VrijstellingSoort) => boolean;
    onStart: () => void;
    onProjectie: () => void;
    onKiesAfvaller: (naam: string) => void;
    onWisselVeilig: (naam: string) => void;
    onWisselVrijstelling: (naam: string, soort?: VrijstellingSoort) => void;
  }

  let {
    executies,
    gekozen = $bindable(),
    definitie,
    plan,
    spelers,
    mol,
    testUitslag,
    vrijstellingen,
    vrijstellingSoorten,
    gekozenAfvaller,
    veilig,
    zwartGekozen,
    zwartDoel = $bindable(),
    groepZonderTeams,
    startMogelijk,
    melding,
    isGekozen,
    onStart,
    onProjectie,
    onKiesAfvaller,
    onWisselVeilig,
    onWisselVrijstelling,
  }: Props = $props();
</script>

{#snippet vrijstellingActie(speler: { naam: string })}
  {#each [...new Set(vrijstellingSoorten[speler.naam] ?? [])] as soort (soort)}
    <button
      class="knop knop--klein"
      class:is-aan={isGekozen(speler.naam, soort)}
      type="button"
      aria-pressed={isGekozen(speler.naam, soort)}
      onclick={() => onWisselVrijstelling(speler.naam, soort)}
    >
      {t("executie.vrijstelling.knop", {
        naam: speler.naam,
        aantal: vrijstellingen[speler.naam] ?? 0,
      })}
      ({soort})
    </button>
  {/each}
  {#if (vrijstellingSoorten[speler.naam] ?? []).length === 0 && (vrijstellingen[speler.naam] ?? 0) > 0}
    <button
      class="knop knop--klein"
      class:is-aan={isGekozen(speler.naam)}
      type="button"
      aria-pressed={isGekozen(speler.naam)}
      onclick={() => onWisselVrijstelling(speler.naam)}
    >
      {t("executie.vrijstelling.knop", {
        naam: speler.naam,
        aantal: vrijstellingen[speler.naam] ?? 0,
      })}
    </button>
  {/if}
{/snippet}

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
    <SpelersLijst
      variant="compact"
      label={t("executie.kandidaten.titel")}
      spelers={plan.volgorde.map((naam, index) => ({
        naam,
        nummer: index + 1,
        badges: plan.afvallers.includes(naam)
          ? [{ tekst: t("executie.kandidaten.afvaller"), toon: "fout" as const }]
          : veilig.includes(naam)
            ? [{ tekst: t("executie.kandidaten.veilig"), toon: "goed" as const }]
            : [],
      }))}
    />
  </div>

  {#if plan.gedeeld}
    <div class="kies-blok">
      <h3>{t("executie.gedeeld.titel")}</h3>
      <p class="zacht">{t("executie.gedeeld.uitleg")}</p>
      <SpelersLijst
        variant="compact"
        label={t("executie.gedeeld.titel")}
        spelers={plan.kandidaten.map((naam) => ({
          naam,
          gekozen: gekozenAfvaller.includes(naam),
        }))}
        onKies={onKiesAfvaller}
      />
    </div>
  {:else if definitie.bron === "handmatig" || definitie.vrijstelling === "zwart"}
    <div class="kies-blok">
      <h3>{t("executie.afvallerKies.titel")}</h3>
      <p class="zacht">{t("executie.afvallerKies.uitleg")}</p>
      <SpelersLijst
        variant="compact"
        label={t("executie.afvallerKies.titel")}
        spelers={spelers
          .filter((naam) => naam !== mol || !definitie.molRegel)
          .map((naam) => ({
            naam,
            mol: naam === mol,
            gekozen: gekozenAfvaller.includes(naam),
          }))}
        onKies={onKiesAfvaller}
      />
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
      <SpelersLijst
        variant="compact"
        label={t("executie.veiligKies.titel")}
        spelers={spelers
          .filter((naam) => naam !== mol || !definitie.molRegel)
          .map((naam) => ({
            naam,
            mol: naam === mol,
            gekozen: veilig.includes(naam),
          }))}
        onKies={onWisselVeilig}
      />
    </div>
  {/if}

  {#if definitie.vrijstelling !== "geen" && Object.values(vrijstellingen).some((aantal) => aantal > 0)}
    <div class="kies-blok">
      <h3>{t("executie.vrijstelling.titel")}</h3>
      <p class="zacht">{t("executie.vrijstelling.uitleg")}</p>
      <SpelersLijst
        variant="compact"
        label={t("executie.vrijstelling.titel")}
        spelers={spelers
          .filter(
            (naam) =>
              (vrijstellingSoorten[naam] ?? []).length > 0 ||
              (vrijstellingen[naam] ?? 0) > 0,
          )
          .map((naam) => ({
            naam,
            badges: [{ tekst: `${vrijstellingen[naam] ?? 0}×`, toon: "let" as const }],
          }))}
        actie={vrijstellingActie}
      />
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
      class="knop knop--primair knop--groot"
      type="button"
      disabled={!startMogelijk}
      onclick={onStart}
    >
      {t("executie.start")}
    </button>
    <button class="knop" type="button" onclick={onProjectie}>
      {t("executie.knop.projectie")}
    </button>
  </div>
  {#if melding}
    <p class="zacht" role="status">{melding}</p>
  {/if}
</div>
