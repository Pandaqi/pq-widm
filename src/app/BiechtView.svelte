<script lang="ts">
  import "./teksten/spel-ui-lader";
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
  import {
    actieveSessie,
    bewaarSessie,
    bronVoor,
    toolUitSessie,
  } from "./opdrachten-hulp";
  import {
    bewaarOpdrachtState,
    leesOpdrachtSessie,
  } from "./opdrachten-sessie";
  import { t } from "../core/i18n";
  import Paneel from "./Paneel.svelte";

  interface Props {
    waarden?: Record<string, unknown>;
    records?: readonly WidmRecord[];
    /** Waar de stand wordt bewaard. Oude pakketten gebruiken `biecht`. */
    slot?: string;
    /** Gebruik alleen de meegegeven waarden, niet die van de sessie. */
    alleenMeegegeven?: boolean;
  }

  let {
    waarden = {},
    records = [],
    slot = "verhoor",
    alleenMeegegeven = false,
  }: Props = $props();

  const eersteSessie = actieveSessie();
  let sessie = $state(eersteSessie);
  const beginSlot = untrack(() => slot);
  // De route kan de waarden van een ander hulpmiddel meegeven. In een sessie
  // is het Verhoor zelf de betrouwbare bron.
  const bron = untrack(() =>
    alleenMeegegeven
      ? { waarden, records }
      : toolUitSessie(eersteSessie, beginSlot) ??
        bronVoor(eersteSessie, beginSlot, waarden, records),
  );
  const definitie = biechtDefinitieVanWaarden(bron.waarden, bron.records, {
    toolId: "verhoor",
    naam: "Verhoor",
  });
  const basis = maakBiechtState(definitie);
  const bewaard = eersteSessie
    ? leesOpdrachtSessie(eersteSessie, beginSlot, isBiechtState)
    : undefined;
  let stand = $state<BiechtState>(
    bewaard ? leesBiechtState(basis, bewaard.state) : basis,
  );

  function betaalLabel(soort: keyof typeof BETAAL_SLEUTELS): string {
    return t(BETAAL_SLEUTELS[soort]);
  }

  const BETAAL_SLEUTELS = {
    Gratis: "spel.biecht.betaal.gratis",
    Punten: "spel.biecht.betaal.punten",
    Geld: "spel.biecht.betaal.geld",
    Joker: "spel.biecht.betaal.joker",
  } as const;

  const LIEGEN_SLEUTELS = {
    Nee: "spel.biecht.liegen.nee",
    Ja: "spel.biecht.liegen.ja",
    Wissel: "spel.biecht.liegen.wissel",
    Vrij: "spel.biecht.liegen.vrij",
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
    sessie = bewaarOpdrachtState(sessie, slot, slot, nieuw);
    bewaarSessie(sessie);
  }

  function stel(): void {
    const uitkomst =
      vraagId === "vrij"
        ? stelBiechtVraag(stand, definitie, undefined, vrijeVraag)
        : stelBiechtVraag(stand, definitie, vraagId);
    if (!uitkomst.ok) {
      melding = uitkomst.bericht ?? t("spel.biecht.fout.vraag");
      return;
    }
    melding = "";
    vrijeVraag = "";
    bewaarState(uitkomst.state);
  }

  function geefAntwoord(waarde: string): void {
    const uitkomst = beantwoordBiecht(stand, waarde);
    if (!uitkomst.ok) {
      melding = uitkomst.bericht ?? t("spel.biecht.fout.antwoord");
      return;
    }
    antwoord = "";
    melding = "";
    bewaarState(uitkomst.state);
  }

  function geenAntwoord(): void {
    const uitkomst = geenAntwoordBiecht(stand);
    if (!uitkomst.ok) {
      melding = uitkomst.bericht ?? t("spel.biecht.fout.geen");
      return;
    }
    melding = "";
    bewaarState(uitkomst.state);
  }
</script>

<section class="opdracht">
  <header class="kop pagina-toneel op-nacht">
    <div>
      <p class="meta">{t("spel.biecht.meta")}</p>
      <h1>{definitie.naam}</h1>
      <p>{t("spel.biecht.intro")}</p>
    </div>
  </header>

  {#if !actief}
    <Paneel klasse="paneel biecht-paneel" titel={t("spel.biecht.nieuw")}>
      <div class="formulier">
        <label class="veld">
          <span>{t("spel.biecht.vraag")}</span>
          <select bind:value={vraagId}>
            {#each definitie.vragen as vraag (vraag.id)}
              <option value={vraag.id}>{vraag.vraag}</option>
            {/each}
            <option value="vrij">{t("spel.biecht.eigen")}</option>
          </select>
        </label>
        {#if vraagId === "vrij"}
          <label class="veld veld--breed">
            <span>{t("spel.biecht.jevraag")}</span>
            <input
              type="text"
              bind:value={vrijeVraag}
              placeholder={t("spel.biecht.placeholder")}
              onkeydown={(event) => {
                if (event.key === "Enter") stel();
              }}
            />
          </label>
        {/if}
      </div>
      <div class="acties">
        <button class="knop knop--primair" type="button" onclick={stel}>
          {t("spel.biecht.stel")}
        </button>
      </div>
      {#if gekozen}
        <p class="meta">
          {gekozen.van ? t("spel.biecht.voor", { naam: gekozen.van }) : ""}
          {gekozen.onderwerp
            ? t("spel.biecht.onderwerp", { onderwerp: gekozen.onderwerp })
            : ""}
        </p>
      {/if}
      {#if (gekozen?.kosten ?? 0) > 0}
        <p class="meta">
          {t("spel.biecht.kost", {
            kosten: gekozen?.kosten ?? 0,
            middel: betaalLabel(gekozen!.betaal),
          })}
        </p>
      {:else if definitie.kosten > 0}
        <p class="meta">
          {t("spel.biecht.kost", {
            kosten: definitie.kosten,
            middel: betaalLabel(definitie.betaal),
          })}
        </p>
      {/if}
      <p class="meta">{t(LIEGEN_SLEUTELS[definitie.liegen])}</p>
      {#if definitie.hint}
        <details class="host-hint">
          <summary>{t("spel.spelleider")}</summary>
          <p>{definitie.hint}</p>
        </details>
      {/if}
    </Paneel>
  {:else}
    <Paneel
      klasse="paneel actief biecht-paneel"
      titel={actief.vraag}
      boven={t("spel.biecht.open")}
    >
      {#if stand.modus === "WaarOnwaar"}
        <div class="antwoorden">
          <button
            class="knop knop--primair"
            type="button"
            onclick={() => geefAntwoord("Waar")}
          >{t("spel.biecht.waar")}</button>
          <button
            class="knop knop--primair"
            type="button"
            onclick={() => geefAntwoord("Onwaar")}
          >{t("spel.biecht.onwaar")}</button>
        </div>
      {:else}
        <label class="veld">
          <span>{t("spel.biecht.antwoord")}</span>
          <input
            type="text"
            bind:value={antwoord}
            placeholder={t("spel.biecht.antwoord.placeholder")}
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
          >{t("spel.biecht.vastleggen")}</button>
        </div>
      {/if}
      <div class="acties">
        <button class="knop" type="button" onclick={geenAntwoord}>
          {t("spel.biecht.geen")}
        </button>
      </div>
    </Paneel>
  {/if}

  {#if melding}
    <p class="melding" role="status">{melding}</p>
  {/if}

  <Paneel klasse="paneel biecht-paneel" titel={t("spel.biecht.antwoorden")}>
    {#if stand.antwoorden.length === 0}
      <p>{t("spel.biecht.leeg")}</p>
    {:else}
      <ul class="lijst">
        {#each stand.antwoorden as gegeven (gegeven.id)}
          <li>
            <strong>{gegeven.vraag}</strong>
            <span>{gegeven.antwoord ?? t("spel.biecht.geen")}</span>
          </li>
        {/each}
      </ul>
    {/if}
  </Paneel>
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

  :global(.biecht-paneel) {
    padding: clamp(1.25rem, 4vw, 2rem);
    border-inline-start: 4px solid var(--thema-accent);
    border-radius: 0.75rem;
    background: var(--thema-paneel);
  }

  :global(.biecht-paneel .paneel-kop h2) {
    margin: 0 0 1rem;
    font-size: clamp(1.4rem, 3vw, 1.8rem);
  }

  :global(.biecht-paneel.actief) {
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
