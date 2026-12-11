  <script lang="ts">
  import { t } from "../core/i18n";
  import {
    formatteerProductieDuur,
    type Groepsadvies,
    type Leeftijdsvariant,
    type ProductieBudget,
    type ProductieDefinitie,
    type ProductieInstelling,
    type ProductieMateriaalRegel,
    type ProductiePrintSoort,
    type ProductieState,
    type ProductieTaakStatus,
  } from "../core/productie";
  import type { Leeftijdsgroep } from "../core/bibliotheek";
  import type { GroepenState } from "../core/groepen";
  import GroepenPaneel from "./GroepenPaneel.svelte";
  import { linkVoor } from "./router";
  import Paneel from "./Paneel.svelte";

  interface Props {
    tab: string;
    definitie: ProductieDefinitie;
    planning: readonly { start: number; duur: number }[];
    materiaal: ProductieMateriaalRegel[];
    budget: ProductieBudget;
    stand: ProductieState;
    leeftijd: Leeftijdsgroep;
    advies: Groepsadvies;
    variant: Leeftijdsvariant;
    bibliotheekAantal: number;
    groepen: GroepenState | null;
    spelers: string[];
    zetAantal: (veld: ProductieInstelling, waarde: number) => void;
    kiesLeeftijd: () => void;
    openTweedeBediening: () => void;
    statusLabel: (status: ProductieTaakStatus) => string;
    startGroepen: () => void;
    voegGroep: (naam: string, kanaal: string) => boolean;
    hernoem: (id: string, naam: string) => boolean;
    koppel: (id: string, kanaal: string) => boolean;
    zetStand: (id: string, punten: number) => void;
    stap: (id: string, punten: number) => void;
    zetPapier: (id: string, opPapier: boolean) => void;
    voegSamenMetPapier: (id: string, punten: number) => boolean;
    verwijder: (id: string) => void;
    wijsSpeler: (naam: string, groepId: string | null) => void;
    print: (soort: ProductiePrintSoort) => void;
  }

  let {
    tab,
    definitie,
    planning,
    materiaal,
    budget,
    stand,
    leeftijd = $bindable(),
    advies,
    variant,
    bibliotheekAantal,
    groepen,
    spelers,
    zetAantal,
    kiesLeeftijd,
    openTweedeBediening,
    statusLabel,
    startGroepen,
    voegGroep,
    hernoem,
    koppel,
    zetStand,
    stap,
    zetPapier,
    voegSamenMetPapier,
    verwijder,
    wijsSpeler,
    print,
  }: Props = $props();
</script>

{#if tab === "draaiboek"}
    {#snippet planningDraaiboekActies()}
      <button class="knop" type="button" onclick={() => print("draaiboek")}>
        {t("spel.productie.print.draaiboek")}
      </button>
    {/snippet}

    <Paneel
      klasse="vlak"
      id="draaiboek-kop"
      titel={t("spel.productie.draaiboek.titel")}
      acties={planningDraaiboekActies}
    >
      <p class="muted">
        {t("spel.productie.draaiboek.telling", {
          aantal: definitie.draaiboek.length,
        })}
      </p>
      {#if planning.length === 0}
        <p class="muted">{t("spel.productie.draaiboek.leeg")}</p>
      {:else}
        <div class="tijdlijn">
          {#each definitie.draaiboek as regel, index (regel.id)}
            {@const rij = planning[index]!}
            <article class="opdracht">
              <div class="opdracht-kop">
                <p class="nummer">{t("spel.productie.opdracht", { nummer: index + 1 })}</p>
                <h3>{regel.naam}</h3>
                <p class="muted">
                  {t("spel.productie.start.na", {
                    start: formatteerProductieDuur(rij.start),
                    duur: formatteerProductieDuur(rij.duur),
                  })}{#if regel.binnen === false}{t("spel.productie.buiten")}{:else if regel.binnen === true}{t("spel.productie.binnen")}{/if}
                </p>
              </div>
              <div class="gegevens">
                <div>
                  <h4>{t("spel.productie.materiaal")}</h4>
                  {#if regel.materiaal.length}
                    <ul>
                      {#each regel.materiaal as item}<li>{item}</li>{/each}
                    </ul>
                  {:else}
                    <p class="muted">{t("spel.productie.niet.ingevuld")}</p>
                  {/if}
                </div>
                <div>
                  <h4>{t("spel.productie.crew")}</h4>
                  {#if regel.crew.length}
                    <ul>
                      {#each regel.crew as item}<li>{item}</li>{/each}
                    </ul>
                  {:else}
                    <p class="muted">{t("spel.productie.niet.ingevuld")}</p>
                  {/if}
                </div>
              </div>
              <div class="gegevens">
                <div>
                  <h4>{t("spel.productie.opzet")}</h4>
                  <p class="blok">{regel.opzet || t("spel.productie.niet.ingevuld")}</p>
                </div>
                <div>
                  <h4>{t("spel.productie.binnenalternatief")}</h4>
                  <p class="blok">{regel.reserve || t("spel.productie.niet.ingevuld")}</p>
                </div>
              </div>
              {#if regel.checklist.length || regel.print.length}
                <div class="chips">
                  {#each regel.checklist as item}<span class="chip">{t("spel.productie.check", { item })}</span>{/each}
                  {#each regel.print as item}<span class="chip">{t("spel.productie.print.item", { item })}</span>{/each}
                </div>
              {/if}
            </article>
          {/each}
        </div>
      {/if}
    </Paneel>
  {/if}

  {#if tab === "materiaal"}
    <Paneel
      klasse="vlak"
      id="materiaal-kop"
      titel={t("spel.productie.materiaal.titel")}
    >
      <p class="muted">{t("spel.productie.materiaal.uitleg")}</p>
      {#if materiaal.length === 0}
        <p class="muted">{t("spel.productie.materiaal.leeg")}</p>
      {:else}
        <div class="kaarten">
          {#each materiaal as regel}
            <article class="kaart">
              <p class="nummer">{regel.aantal}×</p>
              <h3>{regel.naam}</h3>
              {#if regel.waar}<p class="muted">{t("spel.productie.bewaarplaats", { waar: regel.waar })}</p>{/if}
              {#if regel.opdrachten.length}
                <p class="muted">{t("spel.productie.nodig.bij", {
                  opdrachten: regel.opdrachten.join(", "),
                })}</p>
              {/if}
              {#if regel.wie}<p class="muted">{t("spel.productie.verantwoordelijke", { wie: regel.wie })}</p>{/if}
            </article>
          {/each}
        </div>
      {/if}
    </Paneel>

    <Paneel
      klasse="vlak"
      id="budget-kop"
      titel={t("spel.productie.budget.titel")}
    >
      <div class="cijfers">
        <div><span>{t("spel.productie.inkoop")}</span><strong>€ {budget.inkoop}</strong></div>
        <div><span>{t("spel.productie.dekking")}</span><strong>€ {budget.dekking}</strong></div>
        <div>
          <span>{budget.tekort > 0 ? t("spel.productie.tekort") : t("spel.productie.over")}</span>
          <strong class:gevaar={budget.tekort > 0}>€ {Math.abs(budget.rest)}</strong>
        </div>
      </div>
      <p class="muted">
        {t("spel.productie.budget.uitleg", { budget: budget.budget })}
      </p>
      {#if budget.posten.length}
        <ul class="lijst">
          {#each budget.posten as post}
            <li>
              <strong>{post.naam}</strong>
              <span>{t("spel.productie.post", { bedrag: post.bedrag, soort: post.soort })}</span>
            </li>
          {/each}
        </ul>
      {/if}
    </Paneel>
  {/if}

  {#if tab === "crew"}
    <Paneel
      klasse="vlak"
      id="groep-kop"
      titel={t("spel.productie.groep.titel")}
    >
      <p class="muted">{t("spel.productie.groep.uitleg")}</p>
      <div class="velden">
        <label>
          {t("spel.productie.grootte")}
          <input
            type="number"
            min="0"
            value={stand.groep}
            onchange={(event) =>
              zetAantal("groep", event.currentTarget.valueAsNumber)}
          />
        </label>
        <label>
          {t("spel.productie.teams")}
          <input
            type="number"
            min="0"
            value={stand.teams}
            onchange={(event) =>
              zetAantal("teams", event.currentTarget.valueAsNumber)}
          />
        </label>
        <label>
          {t("spel.productie.presentatoren")}
          <input
            type="number"
            min="1"
            value={stand.presentatoren}
            onchange={(event) =>
              zetAantal("presentatoren", event.currentTarget.valueAsNumber)}
          />
        </label>
        <label>
          {t("spel.productie.leeftijd")}
          <select bind:value={leeftijd} onchange={kiesLeeftijd}>
            <option value="8-12">{t("spel.productie.leeftijd.8")}</option>
            <option value="12-16">{t("spel.productie.leeftijd.12")}</option>
            <option value="16+">{t("spel.productie.leeftijd.16")}</option>
            <option value="18+">{t("spel.productie.leeftijd.18")}</option>
            <option value="familie">{t("spel.productie.leeftijd.familie")}</option>
          </select>
        </label>
      </div>
      <div class="advies">
        <p><strong>{t("spel.productie.advies", { aanpak: advies.aanpak })}</strong></p>
        <p class="muted">
          {t("spel.productie.advies.telling", {
            teams: advies.teams,
            spelleiders: advies.spelleiders,
            helpers: advies.helpers,
          })}
        </p>
        {#if stand.teams !== advies.teams}
          <p class="muted">
            {t("spel.productie.advies.teams", {
              advies: advies.teams,
              gekozen: stand.teams,
            })}
          </p>
        {/if}
        {#if stand.presentatoren < advies.spelleiders}
          <p class="muted">
            {t("spel.productie.advies.spelleiders", {
              advies: advies.spelleiders,
              gekozen: stand.presentatoren,
            })}
          </p>
        {/if}
        <p class="muted">{variant.toelichting}</p>
        <p class="muted">
          {t("spel.productie.bibliotheek", { aantal: bibliotheekAantal })}
        </p>
        <a class="knop" href={linkVoor({ naam: "tool", id: "opdrachten" })}>
          {t("spel.productie.bekijk.bibliotheek")}
        </a>
      </div>
    </Paneel>

    {#snippet planningCrewActies()}
      <button class="knop" type="button" onclick={openTweedeBediening}>
        {t("spel.productie.tweede")}
      </button>
    {/snippet}

    <Paneel
      klasse="vlak"
      id="crew-kop"
      titel={t("spel.productie.crew.titel")}
      acties={planningCrewActies}
    >
      <p class="muted">{t("spel.productie.crew.uitleg")}</p>
      {#if definitie.crew.length === 0}
        <p class="muted">{t("spel.productie.crew.leeg")}</p>
      {:else}
        <div class="kaarten">
          {#each definitie.crew as lid}
            <article class="kaart">
              <p class="nummer">{lid.rol || t("spel.productie.crew.rol")}</p>
              <h3>{lid.naam}</h3>
              {#if lid.telefoon}
                <a href={`tel:${lid.telefoon}`}>{lid.telefoon}</a>
              {/if}
              <p class="muted">{t("spel.productie.status", { status: statusLabel(lid.status) })}</p>
            </article>
          {/each}
        </div>
      {/if}
      <p class="muted">{t("spel.productie.tweede.uitleg")}</p>
    </Paneel>

    <Paneel
      klasse="vlak"
      id="locatie-kop"
      titel={t("spel.productie.locatie.titel")}
    >
      <div class="gegevens">
        <div>
          <h4>{t("spel.productie.locatie.titel")}</h4>
          <p>{definitie.locatie || t("spel.productie.niet.ingevuld")}</p>
          {#if definitie.bereikbaarheid}<p class="muted">{definitie.bereikbaarheid}</p>{/if}
          {#if definitie.weer}<p class="muted">{t("spel.productie.weer", { weer: definitie.weer })}</p>{/if}
        </div>
        <div>
          <h4>{t("spel.productie.afspraken")}</h4>
          <p>{t("spel.productie.ehbo", { ehbo: definitie.ehbo || t("spel.productie.niet.ingevuld") })}</p>
          <p>{t("spel.productie.vergunning", {
            status: definitie.vergunning
              ? t("spel.productie.geregeld")
              : t("spel.productie.niet.geregeld"),
          })}</p>
          <p>{t("spel.productie.verzekering", {
            status: definitie.verzekering
              ? t("spel.productie.geregeld")
              : t("spel.productie.niet.geregeld"),
          })}</p>
        </div>
      </div>
      <h4>{t("spel.productie.noodplan")}</h4>
      <p class="blok">{definitie.noodplan || t("spel.productie.niet.ingevuld")}</p>
    </Paneel>
  {/if}

  {#if tab === "groepen"}
    <GroepenPaneel
      groepen={groepen}
      {spelers}
      teams={stand.teams}
      onStart={startGroepen}
      onVoeg={voegGroep}
      onHernoem={hernoem}
      onKoppel={koppel}
      onStand={zetStand}
      onStap={stap}
      onPapier={zetPapier}
      onSamenvoegen={voegSamenMetPapier}
      onVerwijder={verwijder}
      onWijsSpeler={wijsSpeler}
    />
  {/if}
