<script lang="ts">
  import { untrack } from "svelte";
  import type { WidmRecord } from "../core/widm";
  import {
    exporteerMolboekje,
    finaleSamenvatting,
    heeftMolboekjePin,
    leesMolboekjeState,
    maakMolboekjeState,
    mijnBoekje,
    molboekjeDefinitieVanWaarden,
    molboekjePinKlopt,
    molboekjeSamenvatting,
    noteerVerdachte,
    resetMolboekjePin,
    stelMolboekjePinIn,
    type MolboekjeState,
  } from "../core/molboekje";
  import {
    bewaarMolboekjeState,
    molboekjeSessieVanSessie,
  } from "./molboekje-sessie";
  import {
    actieveSessie,
    bewaarSessie,
    bronVoor,
    hostcodeUitSessie,
  } from "./opdrachten-hulp";
  import HostGrendel from "./HostGrendel.svelte";
  import { verwijderHostcode } from "./hostcode";

  interface Props {
    waarden?: Record<string, unknown>;
    records?: readonly WidmRecord[];
  }

  let { waarden = {}, records = [] }: Props = $props();

  const eersteSessie = actieveSessie();
  const vasteHostcode = hostcodeUitSessie(eersteSessie);
  let sessie = $state(eersteSessie);
  const spelers =
    eersteSessie?.spelers.map((speler) => speler.naam) ?? [
      "Speler 1",
      "Speler 2",
      "Speler 3",
    ];
  const bron = untrack(() => bronVoor(eersteSessie, "molboekje", waarden, records));
  const definitie = molboekjeDefinitieVanWaarden(bron.waarden, bron.records, {
    toolId: "molboekje",
    naam: "Molboekje",
    spelers,
  });
  const basis = maakMolboekjeState(definitie, spelers);
  const bewaard = eersteSessie
    ? molboekjeSessieVanSessie(eersteSessie)
    : undefined;
  let stand = $state<MolboekjeState>(
    bewaard ? leesMolboekjeState(basis, bewaard.state) : basis,
  );

  let vasthouder = $state(spelers[0] ?? "Speler 1");
  let ronde = $state(1);
  let verdachte = $state(
    spelers.find((naam) => naam !== vasthouder) ?? spelers[0] ?? "",
  );
  let reden = $state("");
  let melding = $state("");
  let exportTekst = $state("");
  let modus = $state<"speler" | "spelleider">("speler");
  let ontgrendeld = $state<string | null>(null);
  let pin = $state("");
  let pinHerhaal = $state("");
  let pinMelding = $state("");
  let hostPin = $state("");
  let hostPinVoor = $state(spelers[0] ?? "");
  let hostMelding = $state("");
  let hostOntgrendeld = $state(false);

  let notities = $derived(mijnBoekje(stand, vasthouder));
  let samenvatting = $derived(molboekjeSamenvatting(stand));
  let finale = $derived(finaleSamenvatting(stand));
  let andereSpelers = $derived(
    spelers.filter((naam) => naam !== vasthouder),
  );
  let samenvattingZichtbaar = $derived.by(() => {
    if (definitie.samenvatting !== "Slim") return samenvatting.verdachten;
    const top = samenvatting.verdachten[0]?.aantal ?? 0;
    return top > 0
      ? samenvatting.verdachten.filter((verdachte) => verdachte.aantal === top)
      : [];
  });
  let perSpeler = $derived(
    Object.entries(stand.boekjes).map(([naam, notities]) => ({
      naam,
      aantal: notities.length,
    })),
  );
  let heeftPin = $derived(heeftMolboekjePin(stand, vasthouder));
  let isOntgrendeld = $derived(ontgrendeld === vasthouder);

  function bewaarState(nieuw: MolboekjeState): void {
    stand = nieuw;
    if (!sessie) return;
    sessie = bewaarMolboekjeState(sessie, nieuw);
    bewaarSessie(sessie);
  }

  function kiesVasthouder(naam: string): void {
    vasthouder = naam;
    verdachte = spelers.find((speler) => speler !== naam) ?? "";
    reden = "";
    exportTekst = "";
    ontgrendeld = null;
    pin = "";
    pinHerhaal = "";
    pinMelding = "";
  }

  function openBoekje(): void {
    if (isOntgrendeld) return;
    if (heeftPin) {
      if (!molboekjePinKlopt(stand, vasthouder, pin)) {
        pinMelding = "Die pincode klopt niet.";
        return;
      }
      ontgrendeld = vasthouder;
      pin = "";
      pinMelding = "";
      return;
    }
    if (pin !== pinHerhaal) {
      pinMelding = "De twee pincodes zijn niet gelijk.";
      return;
    }
    const uitkomst = stelMolboekjePinIn(stand, vasthouder, pin, Date.now());
    if (!uitkomst.ok) {
      pinMelding = uitkomst.bericht ?? "De pincode kan niet worden ingesteld.";
      return;
    }
    ontgrendeld = vasthouder;
    pin = "";
    pinHerhaal = "";
    pinMelding = "";
    bewaarState(uitkomst.state);
    melding = "Boekje geopend. Bewaar je pincode goed.";
  }

  function stelPinVoor(): void {
    const uitkomst = stelMolboekjePinIn(
      stand,
      hostPinVoor,
      hostPin,
      Date.now(),
    );
    if (!uitkomst.ok) {
      hostMelding = uitkomst.bericht ?? "De pincode kan niet worden ingesteld.";
      return;
    }
    bewaarState(uitkomst.state);
    hostPin = "";
    hostMelding = `Pincode voor ${hostPinVoor} ingesteld. Geef hem aan de speler.`;
  }

  function wijzigHostcode(): void {
    if (
      typeof window !== "undefined" &&
      !window.confirm("Hostcode wissen? Je kiest daarna een nieuwe.")
    ) {
      return;
    }
    verwijderHostcode();
    hostOntgrendeld = false;
  }

  function resetPinVoor(naam: string): void {
    if (
      typeof window !== "undefined" &&
      !window.confirm(`Pincode van ${naam} wissen?`)
    ) {
      return;
    }
    const uitkomst = resetMolboekjePin(stand, naam, Date.now());
    if (!uitkomst.ok) {
      hostMelding = uitkomst.bericht ?? "De pincode kan niet worden gewist.";
      return;
    }
    if (vasthouder === naam) ontgrendeld = null;
    bewaarState(uitkomst.state);
    hostMelding = `Pincode van ${naam} gewist.`;
  }

  function bewaarNotitie(): void {
    if (!isOntgrendeld) {
      melding = "Open eerst je boekje met je pincode.";
      return;
    }
    const uitkomst = noteerVerdachte(
      stand,
      definitie,
      vasthouder,
      verdachte,
      ronde,
      reden,
      Date.now(),
    );
    if (!uitkomst.ok) {
      melding = uitkomst.bericht ?? "De notitie kan niet worden bewaard.";
      return;
    }
    melding = "Notitie bewaard. Alleen jij ziet hem.";
    reden = "";
    bewaarState(uitkomst.state);
  }

  function exporteer(): void {
    if (!isOntgrendeld) {
      melding = "Open eerst je boekje met je pincode.";
      return;
    }
    const tekst = exporteerMolboekje(stand, vasthouder);
    exportTekst = tekst;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(tekst).catch(() => {
        // De tekst staat ook op het scherm.
      });
    }
  }

  function kiesModus(nieuw: "speler" | "spelleider"): void {
    modus = nieuw;
    melding = "";
    exportTekst = "";
    ontgrendeld = null;
    pin = "";
    pinHerhaal = "";
    pinMelding = "";
    hostPin = "";
    hostMelding = "";
    hostOntgrendeld = false;
  }
</script>

<section class="opdracht">
  <header class="kop">
    <div>
      <p class="meta">Molboekje</p>
      <h1>{definitie.naam}</h1>
      <p>
        Iedere speler houdt een eigen boekje bij, met een eigen pincode. De
        spelleider ziet alleen aantallen, nooit de redenen.
      </p>
    </div>
  </header>

  <nav class="modus" aria-label="Kies je rol">
    <button
      class="modus-knop"
      class:gekozen={modus === "speler"}
      type="button"
      aria-pressed={modus === "speler"}
      onclick={() => kiesModus("speler")}
    >Speler</button>
    <button
      class="modus-knop"
      class:gekozen={modus === "spelleider"}
      type="button"
      aria-pressed={modus === "spelleider"}
      onclick={() => kiesModus("spelleider")}
    >Spelleider</button>
  </nav>

  {#if modus === "speler"}
  <section class="paneel">
    <h2>Van wie is dit boekje?</h2>
    <div class="spelers">
      {#each spelers as naam (naam)}
        <button
          class="speler"
          class:gekozen={naam === vasthouder}
          type="button"
          onclick={() => kiesVasthouder(naam)}
        >{naam}</button>
      {/each}
    </div>
    <p class="meta">
      Geef de telefoon aan {vasthouder}. Alleen {vasthouder} kent de pincode.
      De andere boekjes blijven verborgen.
    </p>
  </section>

  {#if !isOntgrendeld}
    <section class="paneel">
      <h2>{heeftPin ? "Open je boekje" : "Kies een pincode"}</h2>
      <p class="meta">
        {heeftPin
          ? `Voer de pincode van ${vasthouder} in.`
          : `Kies een pincode van vier cijfers. ${vasthouder} houdt hem geheim.`}
      </p>
      <div class="formulier">
        <label class="veld">
          <span>Pincode</span>
          <input
            type="password"
            inputmode="numeric"
            autocomplete="off"
            maxlength="4"
            bind:value={pin}
            onkeydown={(event) => {
              if (event.key === "Enter") openBoekje();
            }}
          />
        </label>
        {#if !heeftPin}
          <label class="veld">
            <span>Herhaal pincode</span>
            <input
              type="password"
              inputmode="numeric"
              autocomplete="off"
              maxlength="4"
              bind:value={pinHerhaal}
              onkeydown={(event) => {
                if (event.key === "Enter") openBoekje();
              }}
            />
          </label>
        {/if}
      </div>
      <div class="acties">
        <button class="knop knop--primair" type="button" onclick={openBoekje}>
          Open boekje
        </button>
      </div>
      {#if pinMelding}
        <p class="melding" role="status">{pinMelding}</p>
      {/if}
    </section>
  {:else}
    <section class="paneel">
      <h2>Notitie voor {vasthouder}</h2>
    <div class="formulier">
      <label class="veld">
        <span>Ronde</span>
        <select bind:value={ronde}>
          {#each definitie.rondes as item, index (item.id)}
            <option value={index + 1}>{item.naam}</option>
          {/each}
        </select>
      </label>
      <label class="veld">
        <span>Ik verdenk</span>
        <select bind:value={verdachte}>
          {#each andereSpelers as naam (naam)}
            <option value={naam}>{naam}</option>
          {/each}
        </select>
      </label>
      {#if definitie.reden}
        <label class="veld veld--breed">
          <span>Waarom</span>
          <input
            type="text"
            bind:value={reden}
            maxlength="500"
            placeholder="Kort en eerlijk"
            onkeydown={(event) => {
              if (event.key === "Enter") bewaarNotitie();
            }}
          />
        </label>
      {/if}
    </div>
    <div class="acties">
      <button class="knop knop--primair" type="button" onclick={bewaarNotitie}>
        Bewaar notitie
      </button>
    </div>
    {#if melding}
      <p class="melding" role="status">{melding}</p>
    {/if}
  </section>

  <section class="paneel">
    <h2>Jouw notities</h2>
    {#if notities.length === 0}
      <p>Nog geen notities.</p>
    {:else}
      <ol class="lijst">
        {#each notities as notitie (notitie.id)}
          <li>
            <span class="ronde">Ronde {notitie.ronde}</span>
            <strong>{notitie.verdachte}</strong>
            {#if notitie.reden}<span>{notitie.reden}</span>{/if}
          </li>
        {/each}
      </ol>
    {/if}
    {#if definitie.export}
      <div class="acties">
        <button class="knop" type="button" onclick={exporteer}>
          Exporteer mijn boekje
        </button>
      </div>
      {#if exportTekst}
        <pre class="export">{exportTekst}</pre>
      {/if}
    {/if}
    </section>
  {/if}

  {:else}
  {#if !hostOntgrendeld}
    <section class="paneel">
      <HostGrendel
        titel="Spelleider"
        uitleg="De spelleider opent deze stand met de hostcode. Geef de code niet aan spelers."
        verwacht={vasteHostcode}
        onontgrendeld={() => (hostOntgrendeld = true)}
      />
    </section>
  {:else}
  <section class="paneel">
    <h2>Voor de spelleider</h2>
    <p class="host-melding">
      Je ziet hier alleen aantallen. Open geen boekje van een speler en geef
      de telefoon terug na het bekijken.
    </p>
    <p>
      {samenvatting.spelers} spelers · {samenvatting.notities} notities.
    </p>
    {#if samenvattingZichtbaar.length === 0}
      <p>Er zijn nog geen verdenkingen.</p>
    {:else}
      <ul class="lijst">
        {#each samenvattingZichtbaar as verdachte (verdachte.naam)}
          <li><strong>{verdachte.naam}</strong><span>{verdachte.aantal}× genoemd</span></li>
        {/each}
      </ul>
    {/if}
    {#if definitie.samenvatting === "Beide"}
      <h3>Notities per speler</h3>
      <ul class="lijst">
        {#each perSpeler as speler (speler.naam)}
          <li><strong>{speler.naam}</strong><span>{speler.aantal} notities</span></li>
        {/each}
      </ul>
    {/if}
    <div class="acties">
      <button
        class="knop"
        type="button"
        onclick={() => (hostOntgrendeld = false)}
      >Vergrendel hoststand</button>
      {#if !vasteHostcode}
        <button class="knop" type="button" onclick={wijzigHostcode}>
          Wijzig hostcode
        </button>
      {/if}
    </div>
  </section>

  <section class="paneel">
    <h2>Pincodes</h2>
    <p class="meta">
      Stel vóór de avond per speler een pincode in en geef hem aan die speler.
      Als je alle pincodes vooraf instelt, kan niemand een nog open boekje
      claimen. Een vergeten pincode kun je hier wissen; de notities blijven
      staan. De pincode zelf is nergens te zien.
    </p>
    <div class="formulier">
      <label class="veld">
        <span>Speler</span>
        <select bind:value={hostPinVoor}>
          {#each spelers as naam (naam)}
            <option value={naam}>{naam}</option>
          {/each}
        </select>
      </label>
      <label class="veld">
        <span>Nieuwe pincode</span>
        <input
          type="password"
          inputmode="numeric"
          autocomplete="off"
          maxlength="4"
          bind:value={hostPin}
          onkeydown={(event) => {
            if (event.key === "Enter") stelPinVoor();
          }}
        />
      </label>
    </div>
    <div class="acties">
      <button
        class="knop knop--primair"
        type="button"
        disabled={heeftMolboekjePin(stand, hostPinVoor)}
        onclick={stelPinVoor}
      >Stel pincode in</button>
    </div>
    {#if hostMelding}
      <p class="melding" role="status">{hostMelding}</p>
    {/if}
    <ul class="lijst">
      {#each perSpeler as speler (speler.naam)}
        <li>
          <strong>{speler.naam}</strong>
          <span>
            {heeftMolboekjePin(stand, speler.naam)
              ? "heeft een pincode"
              : "nog geen pincode"}
          </span>
          {#if heeftMolboekjePin(stand, speler.naam)}
            <button
              class="knop knop--klein"
              type="button"
              onclick={() => resetPinVoor(speler.naam)}
            >Reset pincode</button>
          {/if}
        </li>
      {/each}
    </ul>
  </section>

  {#if definitie.finale}
    <section class="paneel">
      <h2>Finale</h2>
      <p>
        De finale leest de laatste notitie per speler.
        {finale.klaar ? "De samenvatting is klaar." : "Er zijn nog geen notities."}
      </p>
      {#if finale.verdachten.length === 0}
        <p>Nog geen laatste keuzes.</p>
      {:else}
        <ul class="lijst">
          {#each finale.verdachten as verdachte (verdachte.naam)}
            <li><strong>{verdachte.naam}</strong><span>{verdachte.aantal}× laatst gekozen</span></li>
          {/each}
        </ul>
      {/if}
    </section>
  {/if}
  {/if}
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

  .modus {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
  }

  .modus-knop {
    padding: 0.7rem 1.1rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 999px;
    background: var(--thema-achtergrond);
    color: var(--thema-tekst);
    font: inherit;
    cursor: pointer;
  }

  .modus-knop.gekozen {
    background: var(--thema-accent);
    border-color: var(--thema-accent);
    color: var(--thema-op-accent, #fff);
    font-weight: 700;
  }

  .host-melding {
    padding: 0.85rem 1rem;
    border-inline-start: 3px solid var(--thema-accent);
    border-radius: 0.4rem;
    background: var(--thema-accent-zacht);
  }

  .paneel h3 {
    margin: 1.25rem 0 0.5rem;
    font-size: 1.05rem;
  }

  .spelers {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
  }

  .speler {
    padding: 0.7rem 1rem;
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

  .formulier {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
    gap: 1rem;
    align-items: end;
  }

  .veld {
    display: grid;
    gap: 0.35rem;
    min-inline-size: 0;
  }

  .veld--breed {
    grid-column: 1 / -1;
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

  .acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.65rem;
    margin-block-start: 1rem;
  }

  .melding {
    margin-block-start: 1rem;
    font-weight: 600;
  }

  .lijst {
    display: grid;
    gap: 0.6rem;
    margin: 1rem 0 0;
    padding: 0;
    list-style: none;
  }

  .lijst li {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.6rem;
    padding: 0.75rem 0.9rem;
    border-radius: 0.45rem;
    background: var(--thema-achtergrond);
  }

  .ronde {
    font-size: 0.85rem;
    color: var(--thema-tekst-zacht);
  }

  .knop--klein {
    margin-inline-start: auto;
    padding: 0.35rem 0.6rem;
    font-size: 0.85rem;
  }

  .export {
    margin-block-start: 1rem;
    padding: 1rem;
    overflow-x: auto;
    border-radius: 0.5rem;
    background: var(--thema-achtergrond);
    font-family: var(--thema-mono, monospace);
    font-size: 0.9rem;
    white-space: pre-wrap;
  }
</style>
