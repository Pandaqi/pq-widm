<script lang="ts">
  import "./teksten/spel-ui-lader";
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
  import Paneel from "./Paneel.svelte";
  import { heeftHostcode } from "./hostcode";
  import { t } from "../core/i18n";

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
    eersteSessie?.spelers.map((speler) => speler.naam) ??
    [1, 2, 3].map((nummer) => t("spel.knop.speler", { nummer }));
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
      melding = uitkomst.bericht ?? t("spel.knop.fout.start");
      return;
    }
    melding = t("spel.knop.gestart");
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
      melding = uitkomst.bericht ?? t("spel.knop.fout.druk");
      return;
    }
    speelPiep();
    bewaarState(uitkomst.state);
  }

  function sluit(): void {
    const uitkomst = sluitKnopRonde(stand, Date.now());
    if (!uitkomst.ok) {
      melding = uitkomst.bericht ?? t("spel.knop.fout.sluit");
      return;
    }
    const laatsteRonde = uitkomst.state.rondes[
      uitkomst.state.rondes.length - 1
    ];
    melding =
      definitie.onthul === "Nooit"
        ? t("spel.knop.gesloten.verborgen")
        : laatsteRonde?.winnaar
          ? t("spel.knop.wint", { naam: laatsteRonde.winnaar })
          : t("spel.knop.gesloten");
    bewaarState(uitkomst.state);
  }

  function beslis(speler: string): void {
    const uitkomst = beslisKnop(stand, speler, Date.now());
    if (!uitkomst.ok) {
      melding = uitkomst.bericht ?? t("spel.knop.fout.beslis");
      return;
    }
    melding = t("spel.knop.gekozen", { naam: speler });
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
  <header class="kop pagina-toneel op-nacht">
    <div>
      <p class="meta">Push-the-button</p>
      <h1>{definitie.naam}</h1>
      <p>{t("spel.knop.intro", { venster: stand.venster })}</p>
    </div>
  </header>

  {#if !actief}
    {#if definitie.onthul === "Nooit" && !hostCodeKlaar}
      <section class="paneel">
        <HostGrendel
          titel={vasteHostcode
            ? t("spel.knop.host.titel.vast")
            : t("spel.knop.host.titel.zet")}
          uitleg={vasteHostcode
            ? t("spel.knop.host.uitleg.vast")
            : t("spel.knop.host.uitleg.zet")}
          verwacht={vasteHostcode}
          onontgrendeld={() => (hostCodeKlaar = true)}
        />
      </section>
    {:else}
      <Paneel klasse="paneel start knop-paneel" titel={t("spel.knop.start.titel")}>
        <p>{gekozenRonde?.vraag ?? definitie.vraag}</p>
        <div class="start-rij">
          <label class="veld">
            <span>{t("spel.knop.start.ronde")}</span>
            <select bind:value={rondeId}>
              {#each definitie.rondes as ronde (ronde.id)}
                <option value={ronde.id}>{ronde.naam}</option>
              {/each}
            </select>
          </label>
          <button class="knop knop--primair" type="button" onclick={start}>
            {t("spel.knop.start.knop")}
          </button>
        </div>
      </Paneel>
    {/if}
  {:else}
    <Paneel
      klasse="paneel ronde knop-paneel"
      titel={actief.vraag}
      boven={t("spel.knop.loopt")}
    >
      <p>{t("spel.knop.uitleg")}</p>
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
              <span>{t("spel.knop.toets", { toets: definitie.toetsen[index] })}</span>
            {:else}
              <span>{t("spel.knop.druk")}</span>
            {/if}
          </button>
        {/each}
      </div>
      {#if definitie.onthul === "Direct" && actief.drukken.length > 0}
        <p class="meta">
          {t("spel.knop.algedrukt", {
            namen: actief.drukken.map((druk) => druk.speler).join(", "),
          })}
        </p>
      {/if}
      <div class="acties">
        <button class="knop knop--primair" type="button" onclick={sluit}>
          {t("spel.knop.sluit")}
        </button>
      </div>
    </Paneel>
  {/if}

  {#if laatste?.gesloten && definitie.onthul === "Nooit"}
    <Paneel klasse="paneel knop-paneel" titel={t("spel.knop.gesloten.titel")}>
      <p>{t("spel.knop.gesloten.uitleg")}</p>
      {#if !hostOntgrendeld}
        <HostGrendel
          titel={t("spel.knop.host.bekijk.titel")}
          uitleg={t("spel.knop.host.bekijk.uitleg")}
          niveau={3}
          verwacht={vasteHostcode}
          onontgrendeld={() => (hostOntgrendeld = true)}
        />
      {:else}
        {#if laatste.winnaar}
          <p class="uitslag">{t("spel.knop.wint", { naam: laatste.winnaar })}</p>
        {:else if laatste.gelijk.length > 1}
          <p class="uitslag">{t("spel.knop.gelijk", { namen: laatste.gelijk.join(", ") })}</p>
          <p>{t("spel.knop.host.kiest")}</p>
          <div class="acties">
            {#each laatste.gelijk as naam (naam)}
              <button
                class="knop knop--primair"
                type="button"
                onclick={() => beslis(naam)}
              >{t("spel.knop.wint.knop", { naam })}</button>
            {/each}
          </div>
        {:else}
          <p>{t("spel.knop.niemand")}</p>
        {/if}
        {#if laatste.beloning}<p class="meta">{t("spel.knop.beloning", { waarde: laatste.beloning })}</p>{/if}
        {#if laatste.straf}<p class="meta">{t("spel.knop.straf", { waarde: laatste.straf })}</p>{/if}
        <div class="acties">
          <button
            class="knop"
            type="button"
            onclick={() => (hostOntgrendeld = false)}
          >{t("spel.knop.verberg")}</button>
        </div>
      {/if}
    </Paneel>
  {/if}

  {#if laatste?.gesloten && definitie.onthul !== "Nooit"}
    <Paneel klasse="paneel knop-paneel" titel={t("spel.knop.uitslag")}>
      {#if laatste.winnaar}
        <p class="uitslag">{t("spel.knop.wint", { naam: laatste.winnaar })}</p>
      {:else if laatste.gelijk.length > 1}
        <p class="uitslag">{t("spel.knop.gelijk", { namen: laatste.gelijk.join(", ") })}</p>
        <p>{t("spel.knop.host.kiest")}</p>
        <div class="acties">
          {#each laatste.gelijk as naam (naam)}
            <button
              class="knop knop--primair"
              type="button"
              onclick={() => beslis(naam)}
            >{t("spel.knop.wint.knop", { naam })}</button>
          {/each}
        </div>
      {:else}
        <p>{t("spel.knop.niemand")}</p>
      {/if}
      {#if laatste.beloning}<p class="meta">{t("spel.knop.beloning", { waarde: laatste.beloning })}</p>{/if}
      {#if laatste.straf}<p class="meta">{t("spel.knop.straf", { waarde: laatste.straf })}</p>{/if}
    </Paneel>
  {/if}

  {#if melding}
    <p class="melding" role="status">{melding}</p>
  {/if}

  {#if stand.log.length > 0 && definitie.onthul !== "Nooit"}
    <Paneel klasse="paneel knop-paneel" titel={t("spel.logboek")}>
      <ul class="lijst log">
        {#each stand.log.slice(-8).reverse() as regel}
          <li>{regel.tekst}</li>
        {/each}
      </ul>
    </Paneel>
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

  :global(.knop-paneel) {
    padding: clamp(1.25rem, 4vw, 2rem);
    border-inline-start: 4px solid var(--thema-accent);
    border-radius: 0.75rem;
    background: var(--thema-paneel);
  }

  :global(.knop-paneel .paneel-kop h2) {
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
