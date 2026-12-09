<script lang="ts">
  import { onMount } from "svelte";
  import {
    BIBLIOTHEEK,
    bibliotheekCategorieen,
    bibliotheekSamenvatting,
    bibliotheekVoorLeeftijd,
    isLeeftijdsgroep,
    zoekBibliotheek,
    type BibliotheekKaart,
    type Leeftijdsgroep,
  } from "../core/bibliotheek";

  let zoek = $state("");
  let categorie = $state("");
  let leeftijd = $state<Leeftijdsgroep | "">("");
  let melding = $state("");
  let uitgeklapt = $state<string | null>(null);

  const categorieen = bibliotheekCategorieen();
  const samenvatting = bibliotheekSamenvatting();
  let basis = $derived(
    leeftijd ? bibliotheekVoorLeeftijd(leeftijd) : BIBLIOTHEEK,
  );
  let kaarten = $derived(
    zoekBibliotheek(zoek, categorie || undefined).filter((kaart) =>
      basis.some((item) => item.id === kaart.id),
    ),
  );

  onMount(() => {
    try {
      const bewaard = sessionStorage.getItem("pqwidm:leeftijd");
      if (isLeeftijdsgroep(bewaard)) leeftijd = bewaard;
    } catch {
      // De keuze uit de productietool geldt dan niet hier.
    }
  });

  function kiesLeeftijd(): void {
    try {
      if (leeftijd) sessionStorage.setItem("pqwidm:leeftijd", leeftijd);
      else sessionStorage.removeItem("pqwidm:leeftijd");
    } catch {
      // De filter werkt ook zonder bewaarde keuze.
    }
  }

  function beoordeelMoeilijkheid(kaart: BibliotheekKaart): string {
    return ["Makkelijk", "Gemiddeld", "Uitdagend"][kaart.moeilijkheid - 1] ?? "";
  }

  async function kopieer(tekst: string, label: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(tekst);
      melding = `${label} gekopieerd.`;
    } catch {
      melding = "Kopiëren lukt niet. Selecteer de tekst en kopieer hem zelf.";
    }
  }
</script>

<section class="opdracht">
  <header class="kop">
    <div>
      <p class="meta">Opdrachtbibliotheek</p>
      <h1>Kant-en-klare opdrachten</h1>
      <p>
        {samenvatting.kaarten} kaarten in {samenvatting.categorieen}
        categorieën. Elke kaart heeft een uitleg en een fragment dat je zo in
        een pakket plakt.
      </p>
    </div>
  </header>

  <section class="paneel filters">
    <label class="veld">
      <span>Zoeken</span>
      <input
        type="search"
        bind:value={zoek}
        placeholder="Zoek op titel, tag of uitleg"
        autocomplete="off"
      />
    </label>
    <label class="veld">
      <span>Categorie</span>
      <select bind:value={categorie}>
        <option value="">Alle categorieën</option>
        {#each categorieen as item (item.naam)}
          <option value={item.naam}>{item.naam} ({item.aantal})</option>
        {/each}
      </select>
    </label>
    <label class="veld">
      <span>Leeftijd</span>
      <select bind:value={leeftijd} onchange={kiesLeeftijd}>
        <option value="">Alle leeftijden</option>
        <option value="8-12">8 tot 12</option>
        <option value="12-16">12 tot 16</option>
        <option value="16+">16 plus</option>
        <option value="18+">18 plus</option>
        <option value="familie">Familie</option>
      </select>
    </label>
    <p class="meta">{kaarten.length} kaarten zichtbaar.</p>
  </section>

  {#if melding}
    <p class="melding" role="status">{melding}</p>
  {/if}

  {#if kaarten.length === 0}
    <p class="paneel">Geen kaarten gevonden. Probeer een andere zoekterm.</p>
  {:else}
    <div class="kaarten">
      {#each kaarten as kaart (kaart.id)}
        <article class="kaart">
          <p class="meta">{kaart.categorie} · {kaart.duur} minuten</p>
          <h2>{kaart.titel}</h2>
          <p>{kaart.uitleg}</p>
          <dl class="gegevens">
            <div><dt>Spelers</dt><dd>{kaart.minSpelers}–{kaart.maxSpelers}</dd></div>
            <div><dt>Moeilijkheid</dt><dd>{beoordeelMoeilijkheid(kaart)}</dd></div>
            <div><dt>Begeleiding</dt><dd>{kaart.begeleiding}</dd></div>
            <div><dt>Licentie</dt><dd>{kaart.licentie}</dd></div>
          </dl>
          <p class="materiaal">
            <strong>Nodig:</strong> {kaart.materiaal.join(", ")}
          </p>
          <div class="tags">
            {#each kaart.tags as tag (tag)}
              <span class="tag">{tag}</span>
            {/each}
          </div>
          <button
            class="knop"
            type="button"
            onclick={() =>
              (uitgeklapt = uitgeklapt === kaart.id ? null : kaart.id)}
          >{uitgeklapt === kaart.id ? "Verberg fragment" : "Bekijk fragment"}</button>
          {#if uitgeklapt === kaart.id}
            <div class="fragment">
              <h3>Fragment</h3>
              <pre>{kaart.fragment}</pre>
              <div class="acties">
                <button
                  class="knop knop--primair"
                  type="button"
                  onclick={() => kopieer(kaart.fragment, "Fragment")}
                >Kopieer fragment</button>
                <button
                  class="knop"
                  type="button"
                  onclick={() => kopieer(kaart.voorbeeld, "Voorbeeldpakket")}
                >Kopieer heel pakket</button>
              </div>
            </div>
          {/if}
        </article>
      {/each}
    </div>
  {/if}

  <p class="meta bron">
    De kaarten zijn eigen voorbeelden. Een maker kan later een eigen kaart
    toevoegen zonder de kern te wijzigen. {BIBLIOTHEEK.length} kaarten in de
    bibliotheek.
  </p>
</section>

<style>
  .opdracht {
    display: grid;
    gap: 1.75rem;
    min-inline-size: 0;
  }

  .kop h1 {
    margin: 0.2rem 0 0.5rem;
    font-size: clamp(2rem, 5vw, 2.75rem);
  }

  .kop p {
    max-inline-size: 50rem;
    margin: 0;
  }

  .meta {
    color: var(--thema-tekst-zacht);
    font-size: 0.9rem;
  }

  .paneel {
    padding: clamp(1.25rem, 4vw, 2rem);
    border-inline-start: 4px solid var(--thema-accent);
    border-radius: 0.75rem;
    background: var(--thema-paneel);
  }

  .filters {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
    gap: 1rem;
    align-items: end;
  }

  .filters .meta {
    grid-column: 1 / -1;
    margin: 0;
  }

  .veld {
    display: grid;
    gap: 0.35rem;
    min-inline-size: 0;
  }

  .veld input,
  .veld select {
    inline-size: 100%;
    min-inline-size: 0;
    padding: 0.65rem 0.75rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.5rem;
    background: var(--thema-achtergrond);
    color: var(--thema-tekst);
    font: inherit;
  }

  .melding {
    margin: 0;
    font-weight: 600;
  }

  .kaarten {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 20rem), 1fr));
    gap: 1.25rem;
  }

  .kaart {
    display: grid;
    gap: 0.75rem;
    align-content: start;
    padding: clamp(1.1rem, 3vw, 1.6rem);
    border: 1px solid var(--thema-lijn);
    border-radius: 0.85rem;
    background: var(--thema-paneel);
    min-inline-size: 0;
  }

  .kaart h2 {
    margin: 0;
    font-size: clamp(1.3rem, 2.6vw, 1.55rem);
  }

  .kaart p {
    margin: 0;
  }

  .gegevens {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.6rem;
    margin: 0;
  }

  .gegevens div {
    display: grid;
    gap: 0.1rem;
  }

  .gegevens dt {
    color: var(--thema-tekst-zacht);
    font-size: 0.8rem;
  }

  .gegevens dd {
    margin: 0;
    font-weight: 600;
  }

  .materiaal {
    font-size: 0.95rem;
  }

  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }

  .tag {
    padding: 0.15rem 0.5rem;
    border-radius: 999px;
    background: var(--thema-accent-zacht);
    font-size: 0.8rem;
  }

  .fragment {
    display: grid;
    gap: 0.75rem;
    padding-block-start: 0.75rem;
    border-block-start: 1px solid var(--thema-lijn);
  }

  .fragment h3 {
    margin: 0;
    font-size: 1.1rem;
  }

  .fragment pre {
    max-block-size: 20rem;
    margin: 0;
    padding: 1rem;
    overflow: auto;
    border-radius: 0.5rem;
    background: var(--thema-achtergrond);
    font-family: var(--thema-mono, monospace);
    font-size: 0.85rem;
    white-space: pre;
  }

  .acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .bron {
    margin: 0;
  }

  @media (max-width: 480px) {
    .acties > * {
      flex: 1 1 100%;
    }
  }
</style>
