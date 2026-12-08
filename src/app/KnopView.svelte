<script lang="ts">
  import { onMount, untrack } from "svelte";
  import type { WidmRecord } from "../core/widm";
  import {
    beslisKnop,
    drukKnop,
    isKnopState,
    knopDefinitieVanWaarden,
    leesKnopState,
    maakKnopState,
    sluitKnopRonde,
    startKnopRonde,
    type KnopState,
  } from "../core/knop";
  import {
    actieveSessie,
    bewaarSessie,
    bronVoor,
    hostcodeUitSessie,
  } from "./opdrachten-hulp";
  import {
    bewaarOpdrachtState,
    leesOpdrachtSessie,
  } from "./opdrachten-sessie";
  import HostGrendel from "./HostGrendel.svelte";
  import { heeftHostcode } from "./hostcode";

  interface Props {
    waarden?: Record<string, unknown>;
    records?: readonly WidmRecord[];
  }

  let { waarden = {}, records = [] }: Props = $props();

  const eersteSessie = actieveSessie();
  const vasteHostcode = hostcodeUitSessie(eersteSessie);
  let sessie = $state(eersteSessie);
  const bron = untrack(() => bronVoor(eersteSessie, "knop", waarden, records));
  const spelers =
    eersteSessie?.spelers.map((speler) => speler.naam) ?? [
      "Speler 1",
      "Speler 2",
      "Speler 3",
    ];
  const definitie = knopDefinitieVanWaarden(bron.waarden, bron.records, {
    toolId: "knop",
    naam: "Knop",
    spelers,
  });
  const basis = maakKnopState(definitie);
  const bewaard = eersteSessie
    ? leesOpdrachtSessie(eersteSessie, "knop", isKnopState)
    : undefined;
  let stand = $state<KnopState>(
    bewaard ? leesKnopState(basis, bewaard.state) : basis,
  );

  let rondeId = $state(definitie.rondes[0]?.id ?? "");
  let melding = $state("");
  let hostOntgrendeld = $state(false);
  let hostCodeKlaar = $state(false);
  let geluidContext: AudioContext | null = null;

  let actief = $derived(
    stand.rondes.find((ronde) => ronde.id === stand.actief),
  );
  let laatste = $derived(stand.rondes[stand.rondes.length - 1]);
  let gekozenRonde = $derived(
    definitie.rondes.find((ronde) => ronde.id === rondeId),
  );

  function bewaarState(nieuw: KnopState): void {
    stand = nieuw;
    if (!sessie) return;
    sessie = bewaarOpdrachtState(sessie, "knop", "knop", nieuw);
    bewaarSessie(sessie);
  }

  function start(): void {
    const uitkomst = startKnopRonde(stand, definitie, rondeId, Date.now());
    if (!uitkomst.ok) {
      melding = uitkomst.bericht ?? "De ronde kan niet starten.";
      return;
    }
    melding = "De ronde loopt.";
    hostOntgrendeld = false;
    bewaarState(uitkomst.state);
  }

  function speelPiep(): void {
    if (!definitie.geluid || typeof window === "undefined") return;
    try {
      const Context = window.AudioContext;
      if (!Context) return;
      geluidContext ??= new Context();
      const ctx = geluidContext;
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = "square";
      oscillator.frequency.value = 660;
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.08);
      oscillator.connect(gain).connect(ctx.destination);
      oscillator.start();
      oscillator.stop(ctx.currentTime + 0.09);
    } catch {
      // Geluid is een extraatje, de knop werkt ook zonder.
    }
  }

  function druk(speler: string): void {
    const uitkomst = drukKnop(stand, speler, Date.now());
    if (!uitkomst.ok) {
      melding = uitkomst.bericht ?? "Deze druk telt niet.";
      return;
    }
    speelPiep();
    bewaarState(uitkomst.state);
  }

  function sluit(): void {
    const uitkomst = sluitKnopRonde(stand, Date.now());
    if (!uitkomst.ok) {
      melding = uitkomst.bericht ?? "De ronde kan niet sluiten.";
      return;
    }
    const laatsteRonde = uitkomst.state.rondes[
      uitkomst.state.rondes.length - 1
    ];
    melding =
      definitie.onthul === "Nooit"
        ? "De ronde is gesloten. De uitslag blijft bij de spelleider."
        : laatsteRonde?.winnaar
          ? `${laatsteRonde.winnaar} wint.`
          : "De ronde is gesloten.";
    bewaarState(uitkomst.state);
  }

  function beslis(speler: string): void {
    const uitkomst = beslisKnop(stand, speler, Date.now());
    if (!uitkomst.ok) {
      melding = uitkomst.bericht ?? "De host kan dit niet beslissen.";
      return;
    }
    melding = `${speler} is door de host gekozen.`;
    bewaarState(uitkomst.state);
  }

  onMount(() => {
    hostCodeKlaar = !vasteHostcode && heeftHostcode();

    function opToets(event: KeyboardEvent): void {
      if (!actief || actief.gesloten) return;
      const doel = event.target;
      if (
        doel instanceof HTMLInputElement ||
        doel instanceof HTMLSelectElement ||
        doel instanceof HTMLTextAreaElement
      ) {
        return;
      }
      const index = definitie.toetsen.indexOf(event.key);
      if (index < 0) return;
      const naam = spelers[index];
      if (!naam) return;
      event.preventDefault();
      druk(naam);
    }
    window.addEventListener("keydown", opToets);
    return () => window.removeEventListener("keydown", opToets);
  });
</script>

<section class="opdracht">
  <header class="kop">
    <div>
      <p class="meta">Push-the-button</p>
      <h1>{definitie.naam}</h1>
      <p>
        Iedereen drukt zo snel mogelijk. Binnen {stand.venster} ms telt als
        gelijk. De host beslist dan.
      </p>
    </div>
  </header>

  {#if !actief}
    {#if definitie.onthul === "Nooit" && !hostCodeKlaar}
      <section class="paneel">
        <HostGrendel
          titel={vasteHostcode
            ? "Spelleider: voer de hostcode in"
            : "Spelleider: zet de hostcode"}
          uitleg={vasteHostcode
            ? "Deze knop verbergt de uitslag. Voer de hostcode uit het pakket in voordat de eerste ronde start."
            : "Deze knop verbergt de uitslag. Zet eerst de hostcode, voordat de eerste ronde start."}
          verwacht={vasteHostcode}
          onontgrendeld={() => (hostCodeKlaar = true)}
        />
      </section>
    {:else}
      <section class="paneel start">
        <h2>Start een ronde</h2>
        <p>{gekozenRonde?.vraag ?? definitie.vraag}</p>
        <div class="start-rij">
          <label class="veld">
            <span>Ronde</span>
            <select bind:value={rondeId}>
              {#each definitie.rondes as ronde (ronde.id)}
                <option value={ronde.id}>{ronde.naam}</option>
              {/each}
            </select>
          </label>
          <button class="knop knop--primair" type="button" onclick={start}>
            Start ronde
          </button>
        </div>
      </section>
    {/if}
  {:else}
    <section class="paneel ronde">
      <p class="meta">Ronde loopt</p>
      <h2>{actief.vraag}</h2>
      <p>De eerste druk wint. Bij een gelijkstand beslist de host.</p>
      <div class="knoppen">
        {#each spelers as naam, index (naam)}
          {@const gedrukt = actief.drukken.some(
            (druk) => druk.speler === naam,
          )}
          <button
            class="drukknop"
            class:gedrukt
            type="button"
            disabled={gedrukt}
            onclick={() => druk(naam)}
          >
            <strong>{naam}</strong>
            {#if definitie.toetsen[index]}
              <span>toets {definitie.toetsen[index]}</span>
            {:else}
              <span>druk</span>
            {/if}
          </button>
        {/each}
      </div>
      {#if definitie.onthul === "Direct" && actief.drukken.length > 0}
        <p class="meta">
          Al gedrukt: {actief.drukken.map((druk) => druk.speler).join(", ")}.
        </p>
      {/if}
      <div class="acties">
        <button class="knop knop--primair" type="button" onclick={sluit}>
          Sluit ronde
        </button>
      </div>
    </section>
  {/if}

  {#if laatste?.gesloten && definitie.onthul === "Nooit"}
    <section class="paneel">
      <h2>Ronde gesloten</h2>
      <p>De uitslag blijft verborgen voor de spelers.</p>
      {#if !hostOntgrendeld}
        <HostGrendel
          titel="Spelleider: bekijk de uitslag"
          uitleg="Alleen de host ziet de uitslag. Voer de hostcode in."
          niveau={3}
          verwacht={vasteHostcode}
          onontgrendeld={() => (hostOntgrendeld = true)}
        />
      {:else}
        {#if laatste.winnaar}
          <p class="uitslag">{laatste.winnaar} wint.</p>
        {:else if laatste.gelijk.length > 1}
          <p class="uitslag">Gelijk: {laatste.gelijk.join(", ")}.</p>
          <p>De host kiest één winnaar.</p>
          <div class="acties">
            {#each laatste.gelijk as naam (naam)}
              <button
                class="knop knop--primair"
                type="button"
                onclick={() => beslis(naam)}
              >{naam} wint</button>
            {/each}
          </div>
        {:else}
          <p>Niemand drukte in deze ronde.</p>
        {/if}
        {#if laatste.beloning}<p class="meta">Beloning: {laatste.beloning}</p>{/if}
        {#if laatste.straf}<p class="meta">Straf: {laatste.straf}</p>{/if}
        <div class="acties">
          <button
            class="knop"
            type="button"
            onclick={() => (hostOntgrendeld = false)}
          >Verberg uitslag</button>
        </div>
      {/if}
    </section>
  {/if}

  {#if laatste?.gesloten && definitie.onthul !== "Nooit"}
    <section class="paneel">
      <h2>Uitslag</h2>
      {#if laatste.winnaar}
        <p class="uitslag">{laatste.winnaar} wint.</p>
      {:else if laatste.gelijk.length > 1}
        <p class="uitslag">Gelijk: {laatste.gelijk.join(", ")}.</p>
        <p>De host kiest één winnaar.</p>
        <div class="acties">
          {#each laatste.gelijk as naam (naam)}
            <button
              class="knop knop--primair"
              type="button"
              onclick={() => beslis(naam)}
            >{naam} wint</button>
          {/each}
        </div>
      {:else}
        <p>Niemand drukte in deze ronde.</p>
      {/if}
      {#if laatste.beloning}<p class="meta">Beloning: {laatste.beloning}</p>{/if}
      {#if laatste.straf}<p class="meta">Straf: {laatste.straf}</p>{/if}
    </section>
  {/if}

  {#if melding}
    <p class="melding" role="status">{melding}</p>
  {/if}

  {#if stand.log.length > 0 && definitie.onthul !== "Nooit"}
    <section class="paneel">
      <h2>Logboek</h2>
      <ul class="lijst log">
        {#each stand.log.slice(-8).reverse() as regel}
          <li>{regel.tekst}</li>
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
    margin: 0 0 0.75rem;
    font-size: clamp(1.4rem, 3vw, 1.8rem);
  }

  .start-rij {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    gap: 1rem;
    margin-block-start: 1rem;
  }

  .veld {
    display: grid;
    gap: 0.35rem;
    min-inline-size: 12rem;
  }

  .veld select {
    padding: 0.65rem 0.75rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.5rem;
    background: var(--thema-achtergrond);
    color: var(--thema-tekst);
    font: inherit;
  }

  .knoppen {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 10rem), 1fr));
    gap: 1rem;
    margin-block: 1.5rem;
  }

  .drukknop {
    display: grid;
    gap: 0.35rem;
    place-items: center;
    min-block-size: clamp(7rem, 18vw, 11rem);
    padding: 1rem;
    border: 2px solid var(--thema-accent);
    border-radius: 1rem;
    background: var(--thema-accent-zacht);
    color: var(--thema-tekst);
    font: inherit;
    font-size: clamp(1.15rem, 2.5vw, 1.5rem);
    cursor: pointer;
    transition: transform 80ms ease, background 120ms ease;
  }

  .drukknop:hover:not(:disabled) {
    transform: translateY(-2px);
  }

  .drukknop.gedrukt,
  .drukknop:disabled {
    background: var(--thema-paneel);
    border-color: var(--thema-lijn);
    opacity: 0.6;
    cursor: default;
  }

  .acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.65rem;
  }

  .uitslag {
    font-size: clamp(1.3rem, 3vw, 1.8rem);
    font-weight: 700;
  }

  .melding {
    margin: 0;
    font-weight: 600;
  }

  .lijst {
    display: grid;
    gap: 0.5rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .lijst li {
    padding: 0.6rem 0.75rem;
    border-radius: 0.4rem;
    background: var(--thema-achtergrond);
  }

  .log li {
    font-size: 0.92rem;
  }
</style>
