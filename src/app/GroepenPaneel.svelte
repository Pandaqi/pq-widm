<script lang="ts">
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
      window.confirm(
        `Groep "${naam}" verwijderen? De stand van de groep gaat ook weg.`,
      )
    ) {
      onVerwijder(id);
    }
  }

  function wijs(event: Event, speler: string): void {
    const veld = event.currentTarget as HTMLSelectElement;
    onWijsSpeler(speler, veld.value || null);
  }
</script>

<section class="vlak" aria-labelledby="groepen-kop">
  <div class="vlak-kop">
    <div>
      <h2 id="groepen-kop">Groepen en kanalen</h2>
      <p class="muted">
        Elke groep heeft een eigen kanaalnaam, een eigen portofoonkanaal en een
        eigen stand. Punten van de ene groep raken de andere nooit.
      </p>
    </div>
    {#if !groepen}
      <button class="knop" type="button" onclick={onStart}>
        Maak {aantalTeMaken}
        {aantalTeMaken === 1 ? "groep" : "groepen"}
      </button>
    {/if}
  </div>

  {#if !groepen}
    <p class="muted">
      De planning zegt {teams || 0} teams. Maak ze aan om per groep een
      kanaalnaam en een stand te beheren. De indeling staat in de sessie, dus
      een herlaad of een tweede venster ziet dezelfde groepen.
    </p>
  {:else}
    <div class="toewijzing">
      <div>
        <h3>Spelers en hun groep</h3>
        <p class="muted">
          Alleen leden van een groep zien het portofoonkanaal van die groep.
          Zonder groep krijgt een speler geen groepschat.
        </p>
      </div>
      {#if spelers.length === 0}
        <p class="muted">Dit pakket heeft nog geen spelers.</p>
      {:else}
        <ul class="spelerlijst">
          {#each spelers as speler (speler)}
            <li>
              <span class="spelernaam">{speler}</span>
              <select
                aria-label={`Groep van ${speler}`}
                value={groepVanSpeler(groepen, speler)?.id ?? ""}
                onchange={(event) => wijs(event, speler)}
              >
                <option value="">Geen groep</option>
                {#each groepen.groepen as groep (groep.id)}
                  <option value={groep.id}>{groep.naam}</option>
                {/each}
              </select>
            </li>
          {/each}
        </ul>
      {/if}
    </div>

    <div class="velden">
      <label>
        Nieuwe groep
        <input
          type="text"
          bind:value={nieuweGroepNaam}
          placeholder="Team rood"
        />
      </label>
      <label>
        Kanaalnaam
        <input
          type="text"
          bind:value={nieuweGroepKanaal}
          placeholder="Laat leeg voor een eigen kanaalnaam"
        />
      </label>
      <button class="knop" type="button" onclick={voeg}>
        Voeg groep toe
      </button>
    </div>

    <div class="kaarten">
      {#each groepen.groepen as groep, index (groep.id)}
        <article
          class="kaart"
          data-groep={groep.id}
          aria-label={`Groep ${index + 1}: ${groep.naam}`}
        >
          <div class="groep-kop">
            <p class="nummer">Groep {index + 1}</p>
            {#if groep.opPapier}<span class="chip">Op papier</span>{/if}
          </div>
          <h3>{groep.naam}</h3>
          <p class="kanaal">Kanaalnaam <code>{groep.kanaal}</code></p>

          <div class="leden">
            <h4>Spelers</h4>
            {#if spelersVanGroep(groepen, groep.id).length === 0}
              <p class="muted">Nog geen spelers.</p>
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
              class="knop rustig"
              type="button"
              aria-label={`Min een punt voor groep ${index + 1}`}
              onclick={() => onStap(groep.id, -1)}>−1</button
            >
            <strong>{groepen.standen[groep.id] ?? 0}</strong>
            <button
              class="knop rustig"
              type="button"
              aria-label={`Plus een punt voor groep ${index + 1}`}
              onclick={() => onStap(groep.id, 1)}>+1</button
            >
          </div>
          <label>
            Stand van groep {index + 1}
            <input
              type="number"
              value={groepen.standen[groep.id] ?? 0}
              onchange={(event) =>
                onStand(groep.id, event.currentTarget.valueAsNumber)}
            />
          </label>
          <details class="wijzig">
            <summary>Wijzig naam of kanaal</summary>
            <label>
              Naam van groep {index + 1}
              <input
                type="text"
                value={groep.naam}
                onchange={(event) => hernoem(event, groep.id)}
              />
            </label>
            <label>
              Kanaalnaam van groep {index + 1}
              <input
                type="text"
                value={groep.kanaal}
                onchange={(event) => koppel(event, groep.id)}
              />
            </label>
          </details>
          <div class="papier">
            <label>
              Papieren punten voor groep {index + 1}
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
              class="knop rustig"
              type="button"
              onclick={() => onPapier(groep.id, !groep.opPapier)}
            >
              {groep.opPapier ? "Weer online" : "Op papier verder"}
            </button>
            <button
              class="knop rustig"
              type="button"
              onclick={() => samenvoegen(groep.id)}
            >
              Voeg papier samen
            </button>
            <button
              class="knop gevaar-knop"
              type="button"
              onclick={() => verwijder(groep.id, groep.naam)}
            >
              Verwijder groep {index + 1}
            </button>
          </div>
        </article>
      {/each}
    </div>

    <div class="stand-overzicht">
      <h3>Stand</h3>
      <p class="muted">
        {#if koploperNu}
          {koploperNu.gedeeld ? "Gedeelde koploper" : "Koploper"}:
          {koploperNu.naam} met {koploperNu.punten} punten.
        {:else}
          Nog geen groepen in de stand.
        {/if}
      </p>
      <ol class="lijst">
        {#each standNu as regel (regel.id)}
          <li>
            {regel.naam} · {regel.punten} punten · kanaalnaam {regel.kanaal}{regel.opPapier
              ? " · op papier"
              : ""}
          </li>
        {/each}
      </ol>
      <p class="muted">
        Er passen maximaal {MAX_GROEPEN} groepen in één avond.
      </p>
    </div>
  {/if}
</section>

<style>
  .vlak {
    display: grid;
    gap: 1.5rem;
    padding: clamp(1.25rem, 3vw, 2rem);
    border: 1px solid var(--thema-lijn);
    border-radius: 1rem;
    background: var(--thema-paneel);
    min-inline-size: 0;
  }

  .vlak-kop {
    display: flex;
    flex-wrap: wrap;
    align-items: start;
    justify-content: space-between;
    gap: 1rem;
  }

  h2 {
    margin: 0;
    font-size: 1.4rem;
  }

  h3 {
    margin: 0;
    font-size: 1.15rem;
  }

  h4 {
    margin: 0;
    font-size: 0.85rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--thema-accent);
  }

  .muted {
    margin: 0;
    color: var(--thema-tekst-zwak);
    line-height: 1.6;
  }

  .nummer {
    margin: 0;
    color: var(--thema-accent);
    font-family: var(--thema-font-cijfers);
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .chip {
    padding: 0.2rem 0.55rem;
    border-radius: 999px;
    background: var(--thema-accent-zacht);
    font-size: 0.8rem;
  }

  .toewijzing {
    display: grid;
    gap: 1rem;
    padding: 1.25rem;
    border-inline-start: 4px solid var(--thema-accent);
    border-radius: 0.75rem;
    background: var(--thema-paneel-2);
    min-inline-size: 0;
  }

  .spelerlijst {
    display: grid;
    gap: 0.6rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .spelerlijst li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.6rem 1rem;
    min-inline-size: 0;
  }

  .spelernaam {
    font-weight: 700;
    overflow-wrap: anywhere;
  }

  select {
    inline-size: auto;
    max-inline-size: 100%;
    min-block-size: 2.75rem;
    min-inline-size: 0;
    box-sizing: border-box;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.5rem;
    background: var(--thema-veld);
    color: var(--thema-tekst);
    font: inherit;
    padding: 0.55rem 0.65rem;
  }

  .velden {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
    gap: 0.9rem;
    align-items: end;
  }

  label {
    display: grid;
    gap: 0.35rem;
    color: var(--thema-tekst-zwak);
    font-size: 0.9rem;
  }

  input {
    inline-size: 100%;
    min-inline-size: 0;
    box-sizing: border-box;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.5rem;
    background: var(--thema-veld);
    color: var(--thema-tekst);
    font: inherit;
    padding: 0.55rem 0.65rem;
    min-block-size: 2.75rem;
  }

  .knop {
    min-block-size: 2.75rem;
    border: 1px solid var(--thema-accent);
    border-radius: 0.6rem;
    background: var(--thema-accent);
    color: var(--thema-accent-tekst);
    font: inherit;
    font-weight: 700;
    padding: 0.5rem 0.9rem;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .knop.rustig {
    background: transparent;
    border-color: var(--thema-lijn);
    color: var(--thema-tekst);
    font-weight: 400;
  }

  .knop.gevaar-knop {
    background: transparent;
    border-color: var(--thema-gevaar);
    color: var(--thema-gevaar);
    font-weight: 600;
  }

  .kaarten {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
    gap: 1rem;
  }

  .kaart {
    display: grid;
    gap: 0.6rem;
    align-content: start;
    padding: 1rem;
    border-radius: 0.8rem;
    background: var(--thema-paneel-2);
    min-inline-size: 0;
  }

  .kaart h3 {
    margin: 0;
    overflow-wrap: anywhere;
  }

  .groep-kop {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }

  .kanaal {
    margin: 0;
    overflow-wrap: anywhere;
  }

  .kanaal code {
    padding: 0.1rem 0.4rem;
    border-radius: 0.4rem;
    background: var(--thema-paneel);
  }

  .leden {
    display: grid;
    gap: 0.4rem;
  }

  .spelerchips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .stand {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }

  .stand strong {
    min-inline-size: 3ch;
    text-align: center;
    font-family: var(--thema-font-cijfers);
    font-size: 1.3rem;
  }

  .stand .knop {
    padding-inline: 0.7rem;
  }

  .wijzig {
    display: grid;
    gap: 0.6rem;
    padding-top: 0.4rem;
  }

  .wijzig summary {
    min-block-size: 2.75rem;
    display: flex;
    align-items: center;
    cursor: pointer;
    color: var(--thema-tekst-zwak);
  }

  .papier {
    display: grid;
    gap: 0.6rem;
    padding-top: 0.6rem;
    border-top: 1px solid var(--thema-lijn);
  }

  .stand-overzicht {
    display: grid;
    gap: 0.5rem;
    padding: 1rem;
    border-inline-start: 4px solid var(--thema-accent);
    border-radius: 0.6rem;
    background: var(--thema-paneel-2);
  }

  .stand-overzicht h3,
  .stand-overzicht p {
    margin: 0;
  }

  .lijst {
    margin: 0;
    padding-inline-start: 1.1rem;
    line-height: 1.6;
  }

  @media (max-width: 480px) {
    .vlak {
      padding: 0.9rem;
    }

    .spelerlijst li {
      align-items: stretch;
    }

    select {
      inline-size: 100%;
    }
  }
</style>
