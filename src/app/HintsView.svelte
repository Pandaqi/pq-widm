<script lang="ts">
  import "./teksten/spel-ui-lader";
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
  import { t } from "../core/i18n";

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
    return (
      !voor ||
      voor === "iedereen" ||
      voor === "everyone" ||
      voor === speler.trim().toLowerCase()
    );
  }

  function prijsTekst(hint: HintsHint): string {
    if (hint.betaal === "Gratis") return t("spel.hints.gratis");
    if (hint.betaal === "Punten") {
      return `${hint.prijs} ${definitie.puntennaam}`;
    }
    if (hint.betaal === "Joker") return t("spel.hints.joker");
    return formaatBedrag(hint.prijs);
  }

  function koop(hint: HintsHint): void {
    if (!sessie) {
      melding = t("spel.hints.fout.sessie");
      return;
    }
    const uitkomst = koopHintSessie(
      sessie,
      definitie,
      hint.id,
      speler,
    );
    if (!uitkomst.ok) {
      melding = uitkomst.bericht ?? t("spel.hints.fout.koop");
      return;
    }
    sessie = uitkomst.sessie;
    bewaarSessie(sessie);
    melding = t("spel.hints.gekocht", { naam: hint.naam });
  }

  function geefGratis(hint: HintsHint): void {
    if (!sessie) {
      melding = t("spel.hints.fout.sessie.geef");
      return;
    }
    if (
      typeof window !== "undefined" &&
      !window.confirm(t("spel.hints.confirm.geef", { naam: hint.naam, speler }))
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
      melding = uitkomst.bericht ?? t("spel.hints.fout.geef");
      return;
    }
    sessie = uitkomst.sessie;
    bewaarSessie(sessie);
    melding = t("spel.hints.gegeven", { naam: hint.naam, speler });
  }

  function terug(aankoopId: string): void {
    if (!sessie) return;
    if (
      typeof window !== "undefined" &&
      !window.confirm(t("spel.hints.confirm.terug"))
    ) {
      return;
    }
    const uitkomst = betaalHintTerugSessie(sessie, aankoopId);
    if (!uitkomst.ok) {
      melding = uitkomst.bericht ?? t("spel.hints.fout.terug");
      return;
    }
    sessie = uitkomst.sessie;
    bewaarSessie(sessie);
    melding = t("spel.hints.terugbetaald");
  }
</script>

<section class="opdracht">
  <header class="kop">
    <div>
      <p class="meta">{t("spel.hints.meta")}</p>
      <h1>{definitie.naam}</h1>
      <p>{t("spel.hints.intro")}</p>
    </div>
  </header>

  {#if !sessie}
    <p class="paneel waarschuwing">{t("spel.hints.geen.sessie")}</p>
  {:else}
    <section class="paneel">
      <h2>{t("spel.hints.wie")}</h2>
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
        <div><dt>{t("spel.hints.geld")}</dt><dd>{formaatBedrag(middelen.geld)}</dd></div>
        <div><dt>{t("spel.hints.jokers")}</dt><dd>{middelen.jokers}</dd></div>
      </dl>
    </section>
  {/if}

  {#if melding}
    <p class="melding" role="status">{melding}</p>
  {/if}

  <section class="paneel">
    <h2>{t("spel.hints.tekoop")}</h2>
    {#if definitie.hints.length === 0}
      <p>{t("spel.hints.leeg")}</p>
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
              {#if hint.voor && hint.voor !== "Iedereen" && hint.voor !== "Everyone"}{t("spel.hints.alleen", { voor: hint.voor })}{/if}
            </p>
            {#if alGekocht}
              <p class="tekst">{hint.tekst}</p>
            {:else}
              <p class="tekst">{t("spel.hints.na.koop")}</p>
            {/if}
            <div class="acties">
              {#if !alGekocht}
                <button
                  class="knop knop--primair"
                  type="button"
                  disabled={!sessie || !betaalbaar || !hintVoorSpeler(hint)}
                  onclick={() => koop(hint)}
                >{t("spel.hints.koop")}</button>
                <details class="host-acties">
                  <summary>{t("spel.spelleider")}</summary>
                  <button
                    class="knop knop--klein"
                    type="button"
                    disabled={!sessie || !hintVoorSpeler(hint)}
                    onclick={() => geefGratis(hint)}
                  >{t("spel.hints.geef")}</button>
                </details>
              {:else}
                <span class="badge">{t("spel.hints.badge.gekocht")}</span>
              {/if}
            </div>
          </article>
        {/each}
      </div>
    {/if}
  </section>

  {#if gekocht.length > 0}
    <section class="paneel">
      <h2>{t("spel.hints.aankopen")}</h2>
      <ul class="lijst">
        {#each gekocht as aankoop (aankoop.id)}
          <li>
            <strong>{aankoop.speler}</strong>
            <span>{definitie.hints.find((hint) => hint.id === aankoop.hintId)?.naam ?? aankoop.hintId}</span>
            <span class="meta">{aankoop.betaal.toLowerCase()} · {aankoop.prijs}</span>
            {#if aankoop.terugbetaald}
              <span class="badge">{t("spel.hints.badge.terug")}</span>
            {:else}
              <button
                class="knop knop--klein"
                type="button"
                onclick={() => terug(aankoop.id)}
              >{t("spel.hints.terug")}</button>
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
