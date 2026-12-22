<script lang="ts">
  import "./styles/groepen-paneel.css";
  import "./teksten/spel-ui-lader";
  import { t } from "../core/i18n";
  import SpelersLijst from "./SpelersLijst.svelte";
  import Paneel from "./Paneel.svelte";
  import {
    MAX_GROEPEN,
    groepenStand,
    groepVanSpeler,
    koploper,
    spelersVanGroep,
    type GroepenState,
  } from "../core/groepen";

  interface Props {
    groepen: GroepenState | null;
    spelers: readonly string[];
    teams: number;
    onStart: () => void;
    onVoeg: (naam: string, kanaal: string) => boolean;
    onHernoem: (id: string, naam: string) => boolean;
    onKoppel: (id: string, kanaal: string) => boolean;
    onStand: (id: string, punten: number) => void;
    onStap: (id: string, punten: number) => void;
    onPapier: (id: string, opPapier: boolean) => void;
    onSamenvoegen: (id: string, punten: number) => boolean;
    onVerwijder: (id: string) => void;
    onWijsSpeler: (naam: string, groepId: string | null) => void;
  }

  let {
    groepen,
    spelers,
    teams,
    onStart,
    onVoeg,
    onHernoem,
    onKoppel,
    onStand,
    onStap,
    onPapier,
    onSamenvoegen,
    onVerwijder,
    onWijsSpeler,
  }: Props = $props();

  let nieuweGroepNaam = $state("");
  let nieuweGroepKanaal = $state("");
  let papierPunten = $state<Record<string, number>>({});
  const koploperNu = $derived(groepen ? koploper(groepen) : undefined);
  const standNu = $derived(groepen ? groepenStand(groepen) : []);
  const aantalTeMaken = $derived(Math.max(1, teams));

  function voeg(): void {
    if (onVoeg(nieuweGroepNaam, nieuweGroepKanaal)) {
      nieuweGroepNaam = "";
      nieuweGroepKanaal = "";
    }
  }

  function hernoem(event: Event, id: string): void {
    const veld = event.currentTarget as HTMLInputElement;
    if (!onHernoem(id, veld.value)) {
      veld.value = groepen?.groepen.find((groep) => groep.id === id)?.naam ?? "";
    }
  }

  function koppel(event: Event, id: string): void {
    const veld = event.currentTarget as HTMLInputElement;
    if (!onKoppel(id, veld.value)) {
      veld.value =
        groepen?.groepen.find((groep) => groep.id === id)?.kanaal ?? "";
    }
  }

  function samenvoegen(id: string): void {
    if (onSamenvoegen(id, papierPunten[id] ?? 0)) {
      papierPunten = { ...papierPunten, [id]: 0 };
    }
  }

  function verwijder(id: string, naam: string): void {
    if (
      window.confirm(t("spel.groepen.confirm.verwijder", { naam }))
    ) {
      onVerwijder(id);
    }
  }

  function wijs(event: Event, speler: string): void {
    const veld = event.currentTarget as HTMLSelectElement;
    onWijsSpeler(speler, veld.value || null);
  }
</script>

{#snippet groepActies()}
  {#if !groepen}
    <button class="knop knop--primair" type="button" onclick={onStart}>
      {t("spel.groepen.maak", { aantal: aantalTeMaken })}
    </button>
  {/if}
{/snippet}

<Paneel
  klasse="vlak groepen-paneel"
  id="groepen-kop"
  titel={t("spel.groepen.titel")}
  icoon="personen"
  acties={groepActies}
>
  <p class="muted">{t("spel.groepen.intro")}</p>

  {#if !groepen}
    <p class="muted">
      {t("spel.groepen.planning", { teams: teams || 0 })}
    </p>
  {:else}
    <div class="toewijzing">
      <div>
        <h3>{t("spel.groepen.spelers.titel")}</h3>
        <p class="muted">{t("spel.groepen.spelers.uitleg")}</p>
      </div>
      {#if spelers.length === 0}
        <p class="muted">{t("spel.groepen.geen.spelers")}</p>
      {:else}
        <SpelersLijst
          variant="compact"
          label={t("spel.groepen.spelers.titel")}
          spelers={spelers.map((naam) => ({ naam }))}
        >
          {#snippet actie(speler)}
            <select
              aria-label={t("spel.groepen.aria.speler", { naam: speler.naam })}
              value={groepVanSpeler(groepen, speler.naam)?.id ?? ""}
              onchange={(event) => wijs(event, speler.naam)}
            >
              <option value="">{t("spel.groepen.geen")}</option>
              {#each groepen.groepen as groep (groep.id)}
                <option value={groep.id}>{groep.naam}</option>
              {/each}
            </select>
          {/snippet}
        </SpelersLijst>
      {/if}
    </div>

    <div class="velden">
      <label>
        {t("spel.groepen.nieuw")}
        <input
          type="text"
          bind:value={nieuweGroepNaam}
          placeholder={t("spel.groepen.nieuw.placeholder")}
        />
      </label>
      <label>
        {t("spel.groepen.kanaalnaam")}
        <input
          type="text"
          bind:value={nieuweGroepKanaal}
          placeholder={t("spel.groepen.kanaal.placeholder")}
        />
      </label>
      <button class="knop knop--primair" type="button" onclick={voeg}>
        {t("spel.groepen.voeg")}
      </button>
    </div>

    <div class="kaarten">
      {#each groepen.groepen as groep, index (groep.id)}
        <article
          class="kaart"
          data-groep={groep.id}
          aria-label={t("spel.groepen.aria.groep", {
            nummer: index + 1,
            naam: groep.naam,
          })}
        >
          <div class="groep-kop">
            <p class="nummer">{t("spel.groepen.groep", { nummer: index + 1 })}</p>
            {#if groep.opPapier}<span class="chip">{t("spel.groepen.papier")}</span>{/if}
          </div>
          <h3>{groep.naam}</h3>
          <p class="kanaal">{t("spel.groepen.kanaal", { kanaal: groep.kanaal })}</p>

          <div class="leden">
            <h4>{t("spel.groepen.spelers")}</h4>
            {#if spelersVanGroep(groepen, groep.id).length === 0}
              <p class="muted">{t("spel.groepen.nog.geen")}</p>
            {:else}
              <div class="spelerchips">
                {#each spelersVanGroep(groepen, groep.id) as speler (speler)}
                  <span class="chip">{speler}</span>
                {/each}
              </div>
            {/if}
          </div>

          <div class="stand">
            <button
              class="knop knop--rustig"
              type="button"
              aria-label={t("spel.groepen.aria.min", { nummer: index + 1 })}
              onclick={() => onStap(groep.id, -1)}>−1</button
            >
            <strong>{groepen.standen[groep.id] ?? 0}</strong>
            <button
              class="knop knop--rustig"
              type="button"
              aria-label={t("spel.groepen.aria.plus", { nummer: index + 1 })}
              onclick={() => onStap(groep.id, 1)}>+1</button
            >
          </div>
          <label>
            {t("spel.groepen.stand", { nummer: index + 1 })}
            <input
              type="number"
              value={groepen.standen[groep.id] ?? 0}
              onchange={(event) =>
                onStand(groep.id, event.currentTarget.valueAsNumber)}
            />
          </label>
          <details class="wijzig">
            <summary>{t("spel.groepen.wijzig")}</summary>
            <label>
              {t("spel.groepen.naam", { nummer: index + 1 })}
              <input
                type="text"
                value={groep.naam}
                onchange={(event) => hernoem(event, groep.id)}
              />
            </label>
            <label>
              {t("spel.groepen.kanaal.van", { nummer: index + 1 })}
              <input
                type="text"
                value={groep.kanaal}
                onchange={(event) => koppel(event, groep.id)}
              />
            </label>
          </details>
          <div class="papier">
            <label>
              {t("spel.groepen.papier.punten", { nummer: index + 1 })}
              <input
                type="number"
                value={papierPunten[groep.id] ?? 0}
                onchange={(event) =>
                  (papierPunten = {
                    ...papierPunten,
                    [groep.id]: event.currentTarget.valueAsNumber,
                  })}
              />
            </label>
            <button
              class="knop knop--rustig"
              type="button"
              onclick={() => onPapier(groep.id, !groep.opPapier)}
            >
              {groep.opPapier ? t("spel.groepen.online") : t("spel.groepen.papier.verder")}
            </button>
            <button
              class="knop knop--rustig"
              type="button"
              onclick={() => samenvoegen(groep.id)}
            >
              {t("spel.groepen.papier.samen")}
            </button>
            <button
              class="knop knop--gevaar"
              type="button"
              onclick={() => verwijder(groep.id, groep.naam)}
            >
              {t("spel.groepen.verwijder", { nummer: index + 1 })}
            </button>
          </div>
        </article>
      {/each}
    </div>

    <div class="stand-overzicht">
      <h3>{t("spel.groepen.stand.titel")}</h3>
      <p class="muted">
        {#if koploperNu}
          {t("spel.groepen.koploper.regel", {
            soort: koploperNu.gedeeld
              ? t("spel.groepen.koploper.gedeeld")
              : t("spel.groepen.koploper"),
            naam: koploperNu.naam,
            punten: koploperNu.punten,
          })}
        {:else}
          {t("spel.groepen.stand.leeg")}
        {/if}
      </p>
      <ol class="lijst">
        {#each standNu as regel (regel.id)}
          <li>
            {t("spel.groepen.regel", {
              naam: regel.naam,
              punten: regel.punten,
              kanaal: regel.kanaal,
            })}{regel.opPapier ? t("spel.groepen.op.papier") : ""}
          </li>
        {/each}
      </ol>
      <p class="muted">
        {t("spel.groepen.max", { maximum: MAX_GROEPEN })}
      </p>
    </div>
  {/if}
</Paneel>
