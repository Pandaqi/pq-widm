<script lang="ts">
  import { untrack } from "svelte";
  import type { WidmRecord } from "../core/widm";
  import {
    beantwoordBiecht,
    biechtDefinitieVanWaarden,
    geenAntwoordBiecht,
    isBiechtState,
    leesBiechtState,
    maakBiechtState,
    stelBiechtVraag,
    type BiechtState,
  } from "../core/biecht";
  import { actieveSessie, bewaarSessie, bronVoor } from "./opdrachten-hulp";
  import {
    bewaarOpdrachtState,
    leesOpdrachtSessie,
  } from "./opdrachten-sessie";

  interface Props {
    waarden?: Record<string, unknown>;
    records?: readonly WidmRecord[];
  }

  let { waarden = {}, records = [] }: Props = $props();

  const eersteSessie = actieveSessie();
  let sessie = $state(eersteSessie);
  const bron = untrack(() => bronVoor(eersteSessie, "biecht", waarden, records));
  const definitie = biechtDefinitieVanWaarden(bron.waarden, bron.records, {
    toolId: "biecht",
    naam: "Biecht",
  });
  const basis = maakBiechtState(definitie);
  const bewaard = eersteSessie
    ? leesOpdrachtSessie(eersteSessie, "biecht", isBiechtState)
    : undefined;
  let stand = $state<BiechtState>(
    bewaard ? leesBiechtState(basis, bewaard.state) : basis,
  );

  const betaalLabels = {
    Gratis: "gratis",
    Punten: "punten",
    Geld: "geld",
    Joker: "een joker",
  } as const;
  const liegenUitleg = {
    Nee: "Iedereen antwoordt naar waarheid.",
    Ja: "De mol mag liegen.",
    Wissel: "De spelleider wisselt waarheid en leugen af.",
    Vrij: "Antwoorden zijn vrij.",
  } as const;

  let vraagId = $state(definitie.vragen[0]?.id ?? "vrij");
  let vrijeVraag = $state("");
  let antwoord = $state("");
  let melding = $state("");

  let gekozen = $derived(
    definitie.vragen.find((vraag) => vraag.id === vraagId),
  );
  let actief = $derived(stand.actief);

  function bewaarState(nieuw: BiechtState): void {
    stand = nieuw;
    if (!sessie) return;
    sessie = bewaarOpdrachtState(sessie, "biecht", "biecht", nieuw);
    bewaarSessie(sessie);
  }

  function stel(): void {
    const uitkomst =
      vraagId === "vrij"
        ? stelBiechtVraag(stand, definitie, undefined, vrijeVraag)
        : stelBiechtVraag(stand, definitie, vraagId);
    if (!uitkomst.ok) {
      melding = uitkomst.bericht ?? "De vraag kan niet.";
      return;
    }
    melding = "";
    vrijeVraag = "";
    bewaarState(uitkomst.state);
  }

  function geefAntwoord(waarde: string): void {
    const uitkomst = beantwoordBiecht(stand, waarde);
    if (!uitkomst.ok) {
      melding = uitkomst.bericht ?? "Het antwoord kan niet.";
      return;
    }
    antwoord = "";
    melding = "";
    bewaarState(uitkomst.state);
  }

  function geenAntwoord(): void {
    const uitkomst = geenAntwoordBiecht(stand);
    if (!uitkomst.ok) {
      melding = uitkomst.bericht ?? "Dat kan niet.";
      return;
    }
    melding = "";
    bewaarState(uitkomst.state);
  }
</script>

<section class="opdracht">
  <header class="kop">
    <div>
      <p class="meta">Biecht</p>
      <h1>{definitie.naam}</h1>
      <p>
        Stel één vraag. De app bewaart het antwoord, maar zegt nooit of de mol
        liegt.
      </p>
    </div>
  </header>

  {#if !actief}
    <section class="paneel">
      <h2>Nieuwe vraag</h2>
      <div class="formulier">
        <label class="veld">
          <span>Vraag</span>
          <select bind:value={vraagId}>
            {#each definitie.vragen as vraag (vraag.id)}
              <option value={vraag.id}>{vraag.vraag}</option>
            {/each}
            <option value="vrij">Zelf een vraag typen</option>
          </select>
        </label>
        {#if vraagId === "vrij"}
          <label class="veld veld--breed">
            <span>Je vraag</span>
            <input
              type="text"
              bind:value={vrijeVraag}
              placeholder="Wat wil je weten?"
              onkeydown={(event) => {
                if (event.key === "Enter") stel();
              }}
            />
          </label>
        {/if}
      </div>
      <div class="acties">
        <button class="knop knop--primair" type="button" onclick={stel}>
          Stel de vraag
        </button>
      </div>
      {#if gekozen}
        <p class="meta">
          {gekozen.van ? `Voor ${gekozen.van}. ` : ""}
          {gekozen.onderwerp ? `Onderwerp: ${gekozen.onderwerp}.` : ""}
        </p>
      {/if}
      {#if (gekozen?.kosten ?? 0) > 0}
        <p class="meta">
          Kost {gekozen?.kosten} {betaalLabels[gekozen!.betaal]}. De spelleider
          rekent dit af.
        </p>
      {:else if definitie.kosten > 0}
        <p class="meta">
          Kost {definitie.kosten} {betaalLabels[definitie.betaal]}. De spelleider
          rekent dit af.
        </p>
      {/if}
      <p class="meta">{liegenUitleg[definitie.liegen]}</p>
      {#if definitie.hint}
        <details class="host-hint">
          <summary>Spelleider</summary>
          <p>{definitie.hint}</p>
        </details>
      {/if}
    </section>
  {:else}
    <section class="paneel actief">
      <p class="meta">Vraag staat open</p>
      <h2>{actief.vraag}</h2>
      {#if stand.modus === "WaarOnwaar"}
        <div class="antwoorden">
          <button
            class="knop knop--primair"
            type="button"
            onclick={() => geefAntwoord("Waar")}
          >Waar</button>
          <button
            class="knop knop--primair"
            type="button"
            onclick={() => geefAntwoord("Onwaar")}
          >Onwaar</button>
        </div>
      {:else}
        <label class="veld">
          <span>Antwoord</span>
          <input
            type="text"
            bind:value={antwoord}
            placeholder="Kort antwoord"
            onkeydown={(event) => {
              if (event.key === "Enter") geefAntwoord(antwoord);
            }}
          />
        </label>
        <div class="acties">
          <button
            class="knop knop--primair"
            type="button"
            onclick={() => geefAntwoord(antwoord)}
          >Antwoord vastleggen</button>
        </div>
      {/if}
      <div class="acties">
        <button class="knop" type="button" onclick={geenAntwoord}>
          Geen antwoord
        </button>
      </div>
    </section>
  {/if}

  {#if melding}
    <p class="melding" role="status">{melding}</p>
  {/if}

  <section class="paneel">
    <h2>Antwoorden</h2>
    {#if stand.antwoorden.length === 0}
      <p>Er zijn nog geen antwoorden.</p>
    {:else}
      <ul class="lijst">
        {#each stand.antwoorden as gegeven (gegeven.id)}
          <li>
            <strong>{gegeven.vraag}</strong>
            <span>{gegeven.antwoord ?? "Geen antwoord"}</span>
          </li>
        {/each}
      </ul>
    {/if}
  </section>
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
    max-inline-size: 48rem;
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

  .paneel h2 {
    margin: 0 0 1rem;
    font-size: clamp(1.4rem, 3vw, 1.8rem);
  }

  .actief {
    border-inline-start-width: 6px;
  }

  .formulier {
    display: grid;
    gap: 1rem;
  }

  .veld {
    display: grid;
    gap: 0.35rem;
    max-inline-size: 32rem;
  }

  .veld input,
  .veld select {
    inline-size: 100%;
    min-inline-size: 0;
    padding: 0.7rem 0.8rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.5rem;
    background: var(--thema-achtergrond);
    color: var(--thema-tekst);
    font: inherit;
  }

  .acties,
  .antwoorden {
    display: flex;
    flex-wrap: wrap;
    gap: 0.65rem;
    margin-block-start: 1rem;
  }

  .host-hint {
    margin-block-start: 1rem;
    padding: 0.7rem 0.9rem;
    border: 1px dashed var(--thema-lijn);
    border-radius: 0.5rem;
  }

  .host-hint summary {
    color: var(--thema-tekst-zacht);
    cursor: pointer;
  }

  .host-hint p {
    margin-block: 0.6rem 0;
  }

  .melding {
    margin: 0;
    font-weight: 600;
  }

  .lijst {
    display: grid;
    gap: 0.65rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .lijst li {
    display: grid;
    gap: 0.3rem;
    padding: 0.8rem 0.9rem;
    border-radius: 0.45rem;
    background: var(--thema-achtergrond);
  }

  @media (max-width: 480px) {
    .acties > *,
    .antwoorden > * {
      flex: 1 1 100%;
    }
  }
</style>
