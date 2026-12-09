<script lang="ts">
  import "./teksten/spel-ui-lader";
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
  import { t } from "../core/i18n";

  interface Props {
    waarden?: Record<string, unknown>;
    records?: readonly WidmRecord[];
  }

  let { waarden = {}, records = [] }: Props = $props();

  const eersteSessie = actieveSessie();
  const vasteHostcode = hostcodeUitSessie(eersteSessie);
  let sessie = $state(eersteSessie);
  const spelers =
    eersteSessie?.spelers.map((speler) => speler.naam) ??
    [1, 2, 3].map((nummer) => t("spel.knop.speler", { nummer }));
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

  let vasthouder = $state(
    spelers[0] ?? t("spel.knop.speler", { nummer: 1 }),
  );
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
        pinMelding = t("spel.molboekje.pin.fout");
        return;
      }
      ontgrendeld = vasthouder;
      pin = "";
      pinMelding = "";
      return;
    }
    if (pin !== pinHerhaal) {
      pinMelding = t("spel.molboekje.pin.ongelijk");
      return;
    }
    const uitkomst = stelMolboekjePinIn(stand, vasthouder, pin, Date.now());
    if (!uitkomst.ok) {
      pinMelding = uitkomst.bericht ?? t("spel.molboekje.pin.instellen.fout");
      return;
    }
    ontgrendeld = vasthouder;
    pin = "";
    pinHerhaal = "";
    pinMelding = "";
    bewaarState(uitkomst.state);
    melding = t("spel.molboekje.geopend");
  }

  function stelPinVoor(): void {
    const uitkomst = stelMolboekjePinIn(
      stand,
      hostPinVoor,
      hostPin,
      Date.now(),
    );
    if (!uitkomst.ok) {
      hostMelding = uitkomst.bericht ?? t("spel.molboekje.pin.instellen.fout");
      return;
    }
    bewaarState(uitkomst.state);
    hostPin = "";
    hostMelding = t("spel.molboekje.host.pin.gezet", { naam: hostPinVoor });
  }

  function wijzigHostcode(): void {
    if (
      typeof window !== "undefined" &&
      !window.confirm(t("spel.molboekje.hostcode.confirm"))
    ) {
      return;
    }
    verwijderHostcode();
    hostOntgrendeld = false;
  }

  function resetPinVoor(naam: string): void {
    if (
      typeof window !== "undefined" &&
      !window.confirm(t("spel.molboekje.pin.reset.confirm", { naam }))
    ) {
      return;
    }
    const uitkomst = resetMolboekjePin(stand, naam, Date.now());
    if (!uitkomst.ok) {
      hostMelding = uitkomst.bericht ?? t("spel.molboekje.pin.reset.fout");
      return;
    }
    if (vasthouder === naam) ontgrendeld = null;
    bewaarState(uitkomst.state);
    hostMelding = t("spel.molboekje.pin.reset.klaar", { naam });
  }

  function bewaarNotitie(): void {
    if (!isOntgrendeld) {
      melding = t("spel.molboekje.notitie.open");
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
      melding = uitkomst.bericht ?? t("spel.molboekje.notitie.fout");
      return;
    }
    melding = t("spel.molboekje.notitie.bewaard");
    reden = "";
    bewaarState(uitkomst.state);
  }

  function exporteer(): void {
    if (!isOntgrendeld) {
      melding = t("spel.molboekje.notitie.open");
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
      <p class="meta">{t("spel.molboekje.meta")}</p>
      <h1>{definitie.naam}</h1>
      <p>{t("spel.molboekje.intro")}</p>
    </div>
  </header>

  <nav class="modus" aria-label={t("spel.molboekje.kies.rol")}>
    <button
      class="modus-knop"
      class:gekozen={modus === "speler"}
      type="button"
      aria-pressed={modus === "speler"}
      onclick={() => kiesModus("speler")}
    >{t("spel.molboekje.speler")}</button>
    <button
      class="modus-knop"
      class:gekozen={modus === "spelleider"}
      type="button"
      aria-pressed={modus === "spelleider"}
      onclick={() => kiesModus("spelleider")}
    >{t("spel.molboekje.spelleider")}</button>
  </nav>

  {#if modus === "speler"}
  <section class="paneel">
    <h2>{t("spel.molboekje.vanwie")}</h2>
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
      {t("spel.molboekje.geef.telefoon", { naam: vasthouder })}
    </p>
  </section>

  {#if !isOntgrendeld}
    <section class="paneel">
      <h2>{heeftPin
        ? t("spel.molboekje.open.titel")
        : t("spel.molboekje.kies.pin.titel")}</h2>
      <p class="meta">
        {heeftPin
          ? t("spel.molboekje.open.uitleg", { naam: vasthouder })
          : t("spel.molboekje.kies.pin.uitleg", { naam: vasthouder })}
      </p>
      <div class="formulier">
        <label class="veld">
          <span>{t("spel.molboekje.pincode")}</span>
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
            <span>{t("spel.molboekje.herhaal")}</span>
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
          {t("spel.molboekje.open.knop")}
        </button>
      </div>
      {#if pinMelding}
        <p class="melding" role="status">{pinMelding}</p>
      {/if}
    </section>
  {:else}
    <section class="paneel">
      <h2>{t("spel.molboekje.notitie.titel", { naam: vasthouder })}</h2>
    <div class="formulier">
      <label class="veld">
        <span>{t("spel.molboekje.ronde")}</span>
        <select bind:value={ronde}>
          {#each definitie.rondes as item, index (item.id)}
            <option value={index + 1}>{item.naam}</option>
          {/each}
        </select>
      </label>
      <label class="veld">
        <span>{t("spel.molboekje.verdenk")}</span>
        <select bind:value={verdachte}>
          {#each andereSpelers as naam (naam)}
            <option value={naam}>{naam}</option>
          {/each}
        </select>
      </label>
      {#if definitie.reden}
        <label class="veld veld--breed">
          <span>{t("spel.molboekje.waarom")}</span>
          <input
            type="text"
            bind:value={reden}
            maxlength="500"
            placeholder={t("spel.molboekje.waarom.placeholder")}
            onkeydown={(event) => {
              if (event.key === "Enter") bewaarNotitie();
            }}
          />
        </label>
      {/if}
    </div>
    <div class="acties">
      <button class="knop knop--primair" type="button" onclick={bewaarNotitie}>
        {t("spel.molboekje.bewaar")}
      </button>
    </div>
    {#if melding}
      <p class="melding" role="status">{melding}</p>
    {/if}
  </section>

  <section class="paneel">
    <h2>{t("spel.molboekje.notities.titel")}</h2>
    {#if notities.length === 0}
      <p>{t("spel.molboekje.notities.leeg")}</p>
    {:else}
      <ol class="lijst">
        {#each notities as notitie (notitie.id)}
          <li>
            <span class="ronde">{t("spel.molboekje.ronde.kort", { nummer: notitie.ronde })}</span>
            <strong>{notitie.verdachte}</strong>
            {#if notitie.reden}<span>{notitie.reden}</span>{/if}
          </li>
        {/each}
      </ol>
    {/if}
    {#if definitie.export}
      <div class="acties">
        <button class="knop" type="button" onclick={exporteer}>
          {t("spel.molboekje.export")}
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
        titel={t("spel.molboekje.spelleider")}
        uitleg={t("spel.molboekje.host.uitleg")}
        verwacht={vasteHostcode}
        onontgrendeld={() => (hostOntgrendeld = true)}
      />
    </section>
  {:else}
  <section class="paneel">
    <h2>{t("spel.molboekje.host.titel")}</h2>
    <p class="host-melding">{t("spel.molboekje.host.alleen")}</p>
    <p>
      {t("spel.molboekje.host.telling", {
        spelers: samenvatting.spelers,
        notities: samenvatting.notities,
      })}
    </p>
    {#if samenvattingZichtbaar.length === 0}
      <p>{t("spel.molboekje.geen.verdenkingen")}</p>
    {:else}
      <ul class="lijst">
        {#each samenvattingZichtbaar as verdachte (verdachte.naam)}
          <li><strong>{verdachte.naam}</strong><span>{t("spel.molboekje.genoemd", { aantal: verdachte.aantal })}</span></li>
        {/each}
      </ul>
    {/if}
    {#if definitie.samenvatting === "Beide"}
      <h3>{t("spel.molboekje.per.speler")}</h3>
      <ul class="lijst">
        {#each perSpeler as speler (speler.naam)}
          <li><strong>{speler.naam}</strong><span>{t("spel.molboekje.notities", { aantal: speler.aantal })}</span></li>
        {/each}
      </ul>
    {/if}
    <div class="acties">
      <button
        class="knop"
        type="button"
        onclick={() => (hostOntgrendeld = false)}
      >{t("spel.molboekje.vergrendel")}</button>
      {#if !vasteHostcode}
        <button class="knop" type="button" onclick={wijzigHostcode}>
          {t("spel.molboekje.wijzig.hostcode")}
        </button>
      {/if}
    </div>
  </section>

  <section class="paneel">
    <h2>{t("spel.molboekje.pincodes.titel")}</h2>
    <p class="meta">{t("spel.molboekje.pincodes.uitleg")}</p>
    <div class="formulier">
      <label class="veld">
        <span>{t("spel.molboekje.speler")}</span>
        <select bind:value={hostPinVoor}>
          {#each spelers as naam (naam)}
            <option value={naam}>{naam}</option>
          {/each}
        </select>
      </label>
      <label class="veld">
        <span>{t("spel.molboekje.nieuwe.pin")}</span>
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
      >{t("spel.molboekje.stel.in")}</button>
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
              ? t("spel.molboekje.heeft.pin")
              : t("spel.molboekje.geen.pin")}
          </span>
          {#if heeftMolboekjePin(stand, speler.naam)}
            <button
              class="knop knop--klein"
              type="button"
              onclick={() => resetPinVoor(speler.naam)}
            >{t("spel.molboekje.reset.pin")}</button>
          {/if}
        </li>
      {/each}
    </ul>
  </section>

  {#if definitie.finale}
    <section class="paneel">
      <h2>{t("spel.molboekje.finale.titel")}</h2>
      <p>
        {t("spel.molboekje.finale.uitleg")}
        {finale.klaar
          ? t("spel.molboekje.finale.klaar")
          : t("spel.molboekje.finale.leeg")}
      </p>
      {#if finale.verdachten.length === 0}
        <p>{t("spel.molboekje.finale.geen")}</p>
      {:else}
        <ul class="lijst">
          {#each finale.verdachten as verdachte (verdachte.naam)}
            <li><strong>{verdachte.naam}</strong><span>{t("spel.molboekje.laatst.gekozen", { aantal: verdachte.aantal })}</span></li>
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
