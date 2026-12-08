<script lang="ts">
  import { onMount, untrack } from "svelte";
  import type { WidmRecord } from "../core/widm";
  import {
    hintsDefinitieVanWaarden,
    kanHintBetalen,
    type HintsDefinitie,
    type HintsHint,
  } from "../core/hints";
  import {
    betaalHintTerugSessie,
    geefHintGratisSessie,
    hintsSessieVanSessie,
    koopHintSessie,
    middelenVanSessie,
    startHintsSessie,
  } from "./hints-sessie";
  import { actieveSessie, bewaarSessie, bronVoor, formaatBedrag } from "./opdrachten-hulp";

  interface Props {
    waarden?: Record<string, unknown>;
    records?: readonly WidmRecord[];
  }

  let { waarden = {}, records = [] }: Props = $props();

  const eersteSessie = actieveSessie();
  let sessie = $state(eersteSessie);
  const bron = untrack(() => bronVoor(eersteSessie, "hints", waarden, records));
  const definitie: HintsDefinitie = hintsDefinitieVanWaarden(
    bron.waarden,
    bron.records,
    { toolId: "hints", naam: "Hints" },
  );
  const spelers =
    eersteSessie?.spelers.map((speler) => speler.naam) ?? ["Speler 1"];
  let speler = $state(spelers[0] ?? "Speler 1");
  let melding = $state("");

  let stand = $derived(
    sessie ? hintsSessieVanSessie(sessie)?.state : undefined,
  );
  let middelen = $derived(
    sessie
      ? middelenVanSessie(sessie, speler)
      : { punten: 0, geld: 0, jokers: 0 },
  );
  let gekocht = $derived(stand?.gekocht ?? []);

  onMount(() => {
    if (sessie && !hintsSessieVanSessie(sessie)) {
      sessie = startHintsSessie(sessie, definitie);
      bewaarSessie(sessie);
    }
  });

  function heeftGekocht(hintId: string): boolean {
    return gekocht.some(
      (aankoop) =>
        aankoop.hintId === hintId &&
        aankoop.speler === speler &&
        !aankoop.terugbetaald,
    );
  }

  function hintVoorSpeler(hint: HintsHint): boolean {
    const voor = hint.voor.trim().toLowerCase();
    return !voor || voor === "iedereen" || voor === speler.trim().toLowerCase();
  }

  function prijsTekst(hint: HintsHint): string {
    if (hint.betaal === "Gratis") return "Gratis";
    if (hint.betaal === "Punten") {
      return `${hint.prijs} ${definitie.puntennaam}`;
    }
    if (hint.betaal === "Joker") return "1 joker";
    return formaatBedrag(hint.prijs);
  }

  function koop(hint: HintsHint): void {
    if (!sessie) {
      melding = "Open eerst een sessie om te betalen.";
      return;
    }
    const uitkomst = koopHintSessie(
      sessie,
      definitie,
      hint.id,
      speler,
    );
    if (!uitkomst.ok) {
      melding = uitkomst.bericht ?? "De hint kan niet worden gekocht.";
      return;
    }
    sessie = uitkomst.sessie;
    bewaarSessie(sessie);
    melding = `Hint "${hint.naam}" gekocht.`;
  }

  function geefGratis(hint: HintsHint): void {
    if (!sessie) {
      melding = "Open eerst een sessie om een hint te geven.";
      return;
    }
    if (
      typeof window !== "undefined" &&
      !window.confirm(`Geef "${hint.naam}" gratis aan ${speler}?`)
    ) {
      return;
    }
    const uitkomst = geefHintGratisSessie(
      sessie,
      definitie,
      hint.id,
      speler,
    );
    if (!uitkomst.ok) {
      melding = uitkomst.bericht ?? "De hint kan niet gratis worden gegeven.";
      return;
    }
    sessie = uitkomst.sessie;
    bewaarSessie(sessie);
    melding = `Hint "${hint.naam}" gratis gegeven aan ${speler}.`;
  }

  function terug(aankoopId: string): void {
    if (!sessie) return;
    if (
      typeof window !== "undefined" &&
      !window.confirm("Weet je zeker dat je deze aankoop wilt terugbetalen?")
    ) {
      return;
    }
    const uitkomst = betaalHintTerugSessie(sessie, aankoopId);
    if (!uitkomst.ok) {
      melding = uitkomst.bericht ?? "Terugbetalen kan niet.";
      return;
    }
    sessie = uitkomst.sessie;
    bewaarSessie(sessie);
    melding = "De hint is terugbetaald.";
  }
</script>

<section class="opdracht">
  <header class="kop">
    <div>
      <p class="meta">Hintwinkel</p>
      <h1>{definitie.naam}</h1>
      <p>
        Koop een hint met punten, geld of een joker. De spelleider kan een hint
        ook gratis geven of terugbetalen.
      </p>
    </div>
  </header>

  {#if !sessie}
    <p class="paneel waarschuwing">
      Open eerst een sessie. Zonder sessie is er geen geld, geen punten en geen
      joker om mee te betalen.
    </p>
  {:else}
    <section class="paneel">
      <h2>Wie koopt er?</h2>
      <div class="spelers">
        {#each spelers as naam (naam)}
          <button
            class="speler"
            class:gekozen={naam === speler}
            type="button"
            onclick={() => (speler = naam)}
          >{naam}</button>
        {/each}
      </div>
      <dl class="middelen">
        <div><dt>{definitie.puntennaam}</dt><dd>{middelen.punten}</dd></div>
        <div><dt>Geld</dt><dd>{formaatBedrag(middelen.geld)}</dd></div>
        <div><dt>Jokers</dt><dd>{middelen.jokers}</dd></div>
      </dl>
    </section>
  {/if}

  {#if melding}
    <p class="melding" role="status">{melding}</p>
  {/if}

  <section class="paneel">
    <h2>Te koop</h2>
    {#if definitie.hints.length === 0}
      <p>Deze hintwinkel heeft nog geen hints.</p>
    {:else}
      <div class="hints">
        {#each definitie.hints as hint (hint.id)}
          {@const betaalbaar = kanHintBetalen(hint, middelen)}
          {@const alGekocht = heeftGekocht(hint.id)}
          <article class="hint" class:gekocht={alGekocht}>
            <div class="hint-kop">
              <h3>{hint.naam}</h3>
              <span class="prijs">{prijsTekst(hint)}</span>
            </div>
            <p class="meta">
              {hint.categorie} · {hint.moment}
              {#if hint.voor && hint.voor !== "Iedereen"} · alleen {hint.voor}{/if}
            </p>
            {#if alGekocht}
              <p class="tekst">{hint.tekst}</p>
            {:else}
              <p class="tekst">De tekst verschijnt na de koop.</p>
            {/if}
            <div class="acties">
              {#if !alGekocht}
                <button
                  class="knop knop--primair"
                  type="button"
                  disabled={!sessie || !betaalbaar || !hintVoorSpeler(hint)}
                  onclick={() => koop(hint)}
                >Koop hint</button>
                <details class="host-acties">
                  <summary>Spelleider</summary>
                  <button
                    class="knop knop--klein"
                    type="button"
                    disabled={!sessie || !hintVoorSpeler(hint)}
                    onclick={() => geefGratis(hint)}
                  >Geef gratis</button>
                </details>
              {:else}
                <span class="badge">Gekocht</span>
              {/if}
            </div>
          </article>
        {/each}
      </div>
    {/if}
  </section>

  {#if gekocht.length > 0}
    <section class="paneel">
      <h2>Aankopen</h2>
      <ul class="lijst">
        {#each gekocht as aankoop (aankoop.id)}
          <li>
            <strong>{aankoop.speler}</strong>
            <span>{definitie.hints.find((hint) => hint.id === aankoop.hintId)?.naam ?? aankoop.hintId}</span>
            <span class="meta">{aankoop.betaal.toLowerCase()} · {aankoop.prijs}</span>
            {#if aankoop.terugbetaald}
              <span class="badge">Terugbetaald</span>
            {:else}
              <button
                class="knop knop--klein"
                type="button"
                onclick={() => terug(aankoop.id)}
              >Terugbetalen</button>
            {/if}
          </li>
        {/each}
      </ul>
    </section>
  {/if}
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

  .waarschuwing {
    margin: 0;
  }

  .spelers {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
  }

  .speler {
    padding: 0.65rem 0.95rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 999px;
    background: var(--thema-achtergrond);
    color: var(--thema-tekst);
    font: inherit;
    cursor: pointer;
  }

  .speler.gekozen {
    background: var(--thema-accent);
    border-color: var(--thema-accent);
    color: var(--thema-op-accent, #fff);
    font-weight: 700;
  }

  .middelen {
    display: flex;
    flex-wrap: wrap;
    gap: 1.5rem;
    margin: 1.25rem 0 0;
  }

  .middelen div {
    display: grid;
    gap: 0.2rem;
  }

  .middelen dt {
    color: var(--thema-tekst-zacht);
    font-size: 0.85rem;
  }

  .middelen dd {
    margin: 0;
    font-size: 1.35rem;
    font-weight: 700;
  }

  .melding {
    margin: 0;
    font-weight: 600;
  }

  .hints {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 16rem), 1fr));
    gap: 1rem;
  }

  .hint {
    display: grid;
    gap: 0.6rem;
    align-content: start;
    padding: 1rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.75rem;
    background: var(--thema-achtergrond);
    min-inline-size: 0;
  }

  .hint.gekocht {
    border-color: var(--thema-accent);
  }

  .hint-kop {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .hint h3 {
    margin: 0;
    font-size: 1.15rem;
  }

  .prijs {
    font-weight: 700;
  }

  .tekst {
    margin: 0;
  }

  .acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .badge {
    padding: 0.2rem 0.55rem;
    border-radius: 999px;
    background: var(--thema-accent);
    color: var(--thema-op-accent, #fff);
    font-size: 0.8rem;
    font-weight: 700;
  }

  .lijst {
    display: grid;
    gap: 0.6rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .lijst li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.6rem;
    padding: 0.75rem 0.9rem;
    border-radius: 0.45rem;
    background: var(--thema-achtergrond);
  }

  .knop--klein {
    padding: 0.35rem 0.6rem;
    font-size: 0.85rem;
  }

  .host-acties {
    padding: 0.3rem 0.55rem;
    border: 1px dashed var(--thema-lijn);
    border-radius: 0.45rem;
  }

  .host-acties summary {
    color: var(--thema-tekst-zacht);
    font-size: 0.85rem;
    cursor: pointer;
  }

  .host-acties button {
    margin-block-start: 0.4rem;
  }

  .lijst .knop--klein {
    margin-inline-start: auto;
  }
</style>
