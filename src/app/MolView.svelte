<script lang="ts">
  import { t } from "../core/i18n";
  import {
    molDefinitieVanWaarden,
    type MolDefinitie,
  } from "../core/mol";
  import { parseWidm, type WidmRecord } from "../core/widm";
  import { normaliseer } from "../core/widm/normaliseer";
  import { actieveSessie } from "./opdrachten-hulp";
  import { linkVoor, volgLink } from "./router";
  import "../tools/mol/teksten-lader";

  interface Props {
    waarden: Record<string, unknown>;
    records: readonly WidmRecord[];
  }

  let { waarden, records }: Props = $props();

  const definitie = $derived<MolDefinitie>(
    molDefinitieVanWaarden(waarden, records, {
      toolId: "mol",
      toolNaam: "Rollen",
      naam: "Rollen",
    }),
  );

  // De ronde op één apparaat werkt zonder verbinding. Namen en de mol komen
  // uit de actieve sessie als die er is. Anders typt de spelleider ze hier in.
  const sessie = actieveSessie();
  const pakket = (() => {
    if (!sessie?.pakket.tekst) return null;
    try {
      return parseWidm(sessie.pakket.tekst).pakket;
    } catch {
      return null;
    }
  })();

  const sessieSpelers = sessie?.spelers.map((speler) => speler.naam) ?? [];
  const pakketMol = pakket?.mol ?? "";

  let namen = $state(sessieSpelers.join(" | "));
  let molNaam = $state(pakketMol || sessieSpelers[0] || "");
  let rondeActief = $state(false);
  let rondeIndex = $state(0);
  let getoond = $state(false);
  let rondeKlaar = $state(false);

  const spelers = $derived(
    namen
      .split(/[|\n,]+/)
      .map((naam) => naam.trim())
      .filter(Boolean)
      .filter((naam, index, lijst) => lijst.indexOf(naam) === index),
  );
  const huidige = $derived(spelers[rondeIndex] ?? "");
  const isMol = $derived(
    Boolean(molNaam) && Boolean(huidige) &&
      normaliseer(molNaam) === normaliseer(huidige),
  );
  const startGeheimen = $derived(
    definitie.geheimen.filter(
      (geheim) =>
        geheim.onthul === "bijstart" &&
        Boolean(huidige) &&
        normaliseer(geheim.voor) === normaliseer(huidige),
    ),
  );
  const kanStarten = $derived(spelers.length > 0 && Boolean(molNaam.trim()));

  function startRonde(): void {
    if (!kanStarten) return;
    rondeActief = true;
    rondeKlaar = false;
    rondeIndex = 0;
    getoond = false;
  }

  function toonRol(): void {
    getoond = true;
  }

  function volgendeSpeler(): void {
    getoond = false;
    if (rondeIndex >= spelers.length - 1) {
      rondeActief = false;
      rondeKlaar = true;
      return;
    }
    rondeIndex += 1;
  }

  function stopRonde(): void {
    rondeActief = false;
    rondeKlaar = false;
    rondeIndex = 0;
    getoond = false;
  }
</script>

<section class="mol-view" aria-labelledby="mol-view-kop">
  <span class="meta">{t("mol.meta")}</span>
  <h1 id="mol-view-kop">{t("mol.view.titel")}</h1>
  <p class="tool-intro">{t("mol.view.intro")}</p>

  <section class="kaart uitleg" aria-labelledby="mol-uitleg-kop">
    <h2 id="mol-uitleg-kop">{t("mol.view.uitlegTitel")}</h2>
    <ol class="stappen">
      <li>
        <span class="stap-nummer" aria-hidden="true">1</span>
        <div>
          <h3>{t("mol.view.stap1.titel")}</h3>
          <p>{t("mol.view.stap1.tekst")}</p>
        </div>
      </li>
      <li>
        <span class="stap-nummer" aria-hidden="true">2</span>
        <div>
          <h3>{t("mol.view.stap2.titel")}</h3>
          <p>{t("mol.view.stap2.tekst")}</p>
        </div>
      </li>
      <li>
        <span class="stap-nummer" aria-hidden="true">3</span>
        <div>
          <h3>{t("mol.view.stap3.titel")}</h3>
          <p>{t("mol.view.stap3.tekst")}</p>
        </div>
      </li>
    </ol>
  </section>

  <section class="kaart ronde" aria-labelledby="mol-ronde-kop">
    <span class="meta">{t("mol.view.rond.meta")}</span>
    <h2 id="mol-ronde-kop">{t("mol.view.rond.titel")}</h2>
    <p>{t("mol.view.rond.uitleg")}</p>

    {#if !rondeActief}
      <div class="ronde-invoer">
        <label class="veld">
          <span>{t("mol.view.rond.namen")}</span>
          <input
            type="text"
            bind:value={namen}
            spellcheck="false"
            autocomplete="off"
            placeholder="Noor | Bram | Jada"
          />
        </label>
        <p class="meta">{t("mol.view.rond.namen.uitleg")}</p>
        <label class="veld">
          <span>{t("mol.view.rond.molvraag")}</span>
          <select bind:value={molNaam}>
            <option value="">{t("mol.view.rond.kies")}</option>
            {#each spelers as naam (naam)}
              <option value={naam}>{naam}</option>
            {/each}
            {#if molNaam && !spelers.includes(molNaam)}
              <option value={molNaam}>{molNaam}</option>
            {/if}
          </select>
        </label>
        <p class="meta">{t("mol.view.rond.mol.uitleg")}</p>
        {#if !kanStarten}
          <p class="waarschuwing" role="status">{t("mol.view.rond.leeg")}</p>
        {/if}
        <div class="acties">
          <button
            class="knop knop--primair"
            type="button"
            disabled={!kanStarten}
            onclick={startRonde}
          >{t("mol.view.rond.start")}</button>
        </div>
      </div>
      {#if rondeKlaar}
        <div class="klaar" role="status">
          <p>{t("mol.view.rond.klaar")}</p>
          <button class="knop" type="button" onclick={startRonde}>
            {t("mol.view.rond.opnieuw")}
          </button>
        </div>
      {/if}
    {:else}
      <div class="ronde-kaart">
        <p class="meta">
          {t("mol.view.rond.teller", {
            huidig: rondeIndex + 1,
            totaal: spelers.length,
          })}
        </p>
        <h3>{t("mol.view.rond.geef", { naam: huidige })}</h3>
        {#if getoond}
          <div class="rolvlak" aria-live="polite">
            <p class="rol">
              {isMol
                ? t("mol.view.rond.mol")
                : t("mol.view.rond.kandidaat")}
            </p>
            {#if isMol && definitie.molinfo}
              <div class="extravlak">
                <span class="meta">{t("mol.view.rond.molinfo")}</span>
                <p>{definitie.molinfo}</p>
              </div>
            {/if}
            {#each startGeheimen as geheim (geheim.id)}
              <div class="extravlak">
                <span class="meta">{t("mol.view.rond.geheim")}</span>
                <p>{geheim.tekst}</p>
                {#if geheim.beloning}
                  <p class="meta">{t("mol.view.rond.beloning")}: {geheim.beloning}</p>
                {/if}
                {#if geheim.straf}
                  <p class="meta">{t("mol.view.rond.straf")}: {geheim.straf}</p>
                {/if}
              </div>
            {/each}
          </div>
          <p class="meta">{t("mol.view.rond.privacy")}</p>
        {:else}
          <p class="meta">{t("mol.view.rond.wacht", { naam: huidige })}</p>
        {/if}
        <div class="acties">
          {#if !getoond}
            <button class="knop knop--primair" type="button" onclick={toonRol}>
              {t("mol.view.rond.toon")}
            </button>
          {:else}
            <button class="knop knop--primair" type="button" onclick={volgendeSpeler}>
              {rondeIndex >= spelers.length - 1
                ? t("mol.view.rond.afronden")
                : t("mol.view.rond.volgende")}
            </button>
          {/if}
          <button class="knop" type="button" onclick={stopRonde}>
            {t("mol.view.rond.stop")}
          </button>
        </div>
      </div>
    {/if}
  </section>

  <div class="kaart">
    <h2>{definitie.naam}</h2>
    <dl class="gegevens">
      <div>
        <dt>{t("mol.view.rolcheck")}</dt>
        <dd>{definitie.rolcheck ? t("mol.view.aan") : t("mol.view.uit")}</dd>
      </div>
      <div>
        <dt>{t("mol.view.molpost")}</dt>
        <dd>{definitie.molpost ? t("mol.view.aan") : t("mol.view.uit")}</dd>
      </div>
      <div>
        <dt>{t("mol.view.hints")}</dt>
        <dd>{definitie.hints ? t("mol.view.aan") : t("mol.view.uit")}</dd>
      </div>
      <div>
        <dt>{t("mol.view.hulpmiddelen")}</dt>
        <dd>
          {definitie.hulpmiddelen ? t("mol.view.aan") : t("mol.view.uit")}
        </dd>
      </div>
      <div>
        <dt>{t("mol.view.codes")}</dt>
        <dd>{definitie.codes}</dd>
      </div>
      <div>
        <dt>{t("mol.view.molpostlimiet")}</dt>
        <dd>{definitie.molpostLimiet}</dd>
      </div>
      <div>
        <dt>{t("mol.view.hintsAantal")}</dt>
        <dd>{definitie.hintLijst.length}</dd>
      </div>
      <div>
        <dt>{t("mol.view.geheimenAantal")}</dt>
        <dd>{definitie.geheimen.length}</dd>
      </div>
      <div>
        <dt>{t("mol.view.molinfo")}</dt>
        <dd>{definitie.molinfo ? t("mol.view.aan") : t("mol.view.uit")}</dd>
      </div>
    </dl>
    {#if definitie.problemen.length > 0}
      <div class="problemen">
        <strong>{t("mol.view.problemen")}</strong>
        <ul>
          {#each definitie.problemen as probleem}
            <li>{probleem}</li>
          {/each}
        </ul>
      </div>
    {/if}
    <p>{t("mol.view.uitleg")}</p>
    <div class="acties">
      <a
        class="knop knop--primair"
        href={linkVoor({ naam: "spelleider" })}
        onclick={(event) => volgLink(event, { naam: "spelleider" })}
      >{t("mol.view.start")}</a>
      <a
        class="knop"
        href={linkVoor({ naam: "rol" })}
        onclick={(event) => volgLink(event, { naam: "rol" })}
      >{t("mol.rol.titel")}</a>
    </div>
  </div>
</section>

<style>
  .mol-view {
    display: grid;
    gap: 2rem;
    max-inline-size: 56rem;
    min-inline-size: 0;
  }

  h1 {
    margin: 0;
    font-size: clamp(2rem, 5vw, 2.8rem);
  }

  h2 {
    margin: 0;
    font-size: clamp(1.3rem, 3vw, 1.6rem);
  }

  h3 {
    margin: 0;
    font-size: 1.12rem;
  }

  .meta {
    color: var(--thema-accent);
    font-family: var(--thema-font-cijfers);
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .tool-intro {
    margin: 0;
    max-inline-size: 44rem;
    line-height: 1.6;
    color: var(--thema-tekst-zwak);
  }

  .kaart {
    display: grid;
    gap: 1.1rem;
    padding: clamp(1.25rem, 3vw, 1.9rem);
    border: 1px solid var(--thema-lijn);
    border-radius: 0.9rem;
    background: var(--thema-paneel);
    min-inline-size: 0;
  }

  .kaart p {
    margin: 0;
    line-height: 1.6;
  }

  .uitleg {
    border-left: 4px solid var(--thema-accent);
  }

  .stappen {
    display: grid;
    gap: 1.1rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .stappen li {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 0.9rem;
    align-items: start;
  }

  .stappen div {
    display: grid;
    gap: 0.35rem;
    min-inline-size: 0;
  }

  .stap-nummer {
    display: inline-grid;
    place-items: center;
    inline-size: 2rem;
    block-size: 2rem;
    border-radius: 50%;
    background: var(--thema-accent-zacht);
    color: var(--thema-accent);
    font-family: var(--thema-font-cijfers);
    font-weight: 800;
  }

  .ronde {
    border-color: var(--thema-accent);
    background: var(--thema-accent-zacht);
  }

  .ronde-invoer,
  .ronde-kaart {
    display: grid;
    gap: 0.65rem;
    min-inline-size: 0;
  }

  .veld {
    display: grid;
    gap: 0.4rem;
    font-weight: 600;
  }

  input[type="text"],
  select {
    inline-size: 100%;
    min-inline-size: 0;
    min-block-size: 2.75rem;
    padding: 0.65rem 0.75rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.5rem;
    background: var(--thema-achtergrond);
    color: var(--thema-tekst);
    font: inherit;
  }

  .acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
  }

  .acties .knop {
    min-block-size: 3rem;
  }

  .rolvlak {
    display: grid;
    gap: 0.9rem;
    padding: 1.1rem 1.2rem;
    border: 1px solid var(--thema-accent);
    border-radius: 0.75rem;
    background: var(--thema-paneel);
  }

  .rol {
    margin: 0;
    font-size: clamp(1.9rem, 7vw, 2.8rem);
    font-weight: 800;
    line-height: 1.05;
  }

  .extravlak {
    display: grid;
    gap: 0.35rem;
    padding: 0.85rem 1rem;
    border-left: 3px solid var(--thema-accent);
    border-radius: 0 0.5rem 0.5rem 0;
    background: var(--thema-paneel-2);
  }

  .klaar {
    display: grid;
    gap: 0.75rem;
    justify-items: start;
    padding: 1rem 1.1rem;
    border-left: 3px solid var(--thema-succes);
    border-radius: 0 0.6rem 0.6rem 0;
    background: var(--thema-paneel);
  }

  .waarschuwing {
    color: var(--thema-waarschuwing);
    font-weight: 600;
  }

  .gegevens {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 11rem), 1fr));
    gap: 0.75rem;
    margin: 0;
  }

  .gegevens div {
    padding: 0.75rem 0.9rem;
    border-radius: 0.6rem;
    background: var(--thema-paneel-2);
  }

  .gegevens dt {
    font-size: 0.8rem;
    color: var(--thema-tekst-zwak);
  }

  .gegevens dd {
    margin: 0.2rem 0 0;
    font-weight: 700;
    overflow-wrap: anywhere;
  }

  .problemen {
    display: grid;
    gap: 0.4rem;
    padding: 0.75rem 0.9rem;
    border-left: 3px solid var(--thema-waarschuwing);
    background: var(--thema-paneel-2);
  }

  .problemen ul {
    margin: 0;
    padding-left: 1.1rem;
    color: var(--thema-waarschuwing);
  }

  @media (max-width: 420px) {
    .stappen li {
      grid-template-columns: 1fr;
    }
  }
</style>
