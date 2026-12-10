<script lang="ts">
  import { t } from "../core/i18n";
  import {
    maakTestloop,
    testloopSamenvatting,
  } from "../core/pakketten/testloop";
  import type { WidmPakket } from "../core/widm";
  import "./teksten/pakketten";
  import "./teksten/pakketten-en-lader";

  interface Props {
    pakket: WidmPakket;
    onSluit: () => void;
  }

  let { pakket, onSluit }: Props = $props();

  const loop = $derived(maakTestloop(pakket));
  let index = $state(0);
  let gedaan = $state<Set<string>>(new Set());

  const stap = $derived(loop.stappen[index]);
  const allesKlaar = $derived(
    loop.stappen.length > 0 && index >= loop.stappen.length,
  );

  function volgende(): void {
    const huidige = loop.stappen[index];
    if (!huidige) return;
    gedaan = new Set(gedaan).add(huidige.id);
    index += 1;
  }

  function vorige(): void {
    index = Math.max(0, index - 1);
  }

  function opnieuw(): void {
    index = 0;
    gedaan = new Set();
  }

  function toets(event: KeyboardEvent): void {
    if (event.key === "Escape") onSluit();
  }

  $effect(() => {
    window.addEventListener("keydown", toets);
    return () => window.removeEventListener("keydown", toets);
  });
</script>

<div class="testloop-achtergrond">
  <div
    class="testloop"
    role="dialog"
    aria-modal="true"
    aria-labelledby="testloop-kop"
  >
    <header class="testloop-kop">
      <div>
        <span class="meta">{t("pakket.testloop.titel")}</span>
        <h2 id="testloop-kop">{pakket.naam}</h2>
      </div>
      <button class="knop" type="button" onclick={onSluit}>
        {t("pakket.testloop.sluit")}
      </button>
    </header>

    <p class="testloop-uitleg">{t("pakket.testloop.uitleg")}</p>
    <p class="testloop-spelers">
      {t("pakket.testloop.spelers", { namen: loop.spelers.join(", ") })}
    </p>
    <p class="testloop-samenvatting">{testloopSamenvatting(loop)}</p>

    {#if loop.stappen.length === 0}
      <p class="testloop-leeg">{t("pakket.testloop.leeg")}</p>
    {:else if allesKlaar}
      <div class="testloop-klaar" role="status">
        <strong>{t("pakket.testloop.klaar")}</strong>
      </div>
    {:else if stap}
      <div class="testloop-stap" aria-live="polite">
        <p class="testloop-teller">
          {t("pakket.testloop.stap", {
            nummer: index + 1,
            totaal: loop.stappen.length,
          })}
        </p>
        <h3>{stap.opdracht}</h3>
        <p>{t("pakket.testloop.tool", { naam: stap.toolNaam })}</p>
      </div>
    {/if}

    <ol class="testloop-lijst">
      {#each loop.stappen as item, plek (item.id)}
        <li class:is-klaar={gedaan.has(item.id)} class:is-nu={plek === index}>
          <span class="testloop-vink" aria-hidden="true">{gedaan.has(item.id) ? "✓" : plek + 1}</span>
          <span>{item.opdracht}</span>
          <span class="testloop-tool">{item.toolNaam}</span>
        </li>
      {/each}
    </ol>

    <div class="testloop-acties">
      <button class="knop" type="button" onclick={vorige} disabled={index === 0}>
        {t("pakket.testloop.vorige")}
      </button>
      <button
        class="knop knop--primair"
        type="button"
        onclick={volgende}
        disabled={allesKlaar}
      >
        {t("pakket.testloop.volgende")}
      </button>
      <button class="knop" type="button" onclick={opnieuw}>
        {t("pakket.testloop.opnieuw")}
      </button>
    </div>
  </div>
</div>

<style>
  .testloop-achtergrond {
    position: fixed;
    inset: 0;
    z-index: 40;
    display: grid;
    place-items: center;
    padding: 1rem;
    background: color-mix(in srgb, #000 72%, transparent);
  }

  .testloop {
    display: grid;
    gap: 1.25rem;
    inline-size: min(44rem, 100%);
    max-block-size: 90vh;
    overflow: auto;
    padding: clamp(1rem, 4vw, 2rem);
    border: 1px solid var(--thema-lijn);
    border-radius: 0.9rem;
    background: var(--thema-paneel);
    box-shadow: 0 24px 60px rgb(0 0 0 / 35%);
  }

  .testloop-kop {
    display: flex;
    flex-wrap: wrap;
    align-items: start;
    justify-content: space-between;
    gap: 1rem;
  }

  .testloop h2 {
    margin: 0.2rem 0 0;
    font-size: clamp(1.4rem, 4vw, 2rem);
    overflow-wrap: anywhere;
  }

  .meta {
    color: var(--thema-accent);
    font-family: var(--thema-font-cijfers);
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .testloop-uitleg,
  .testloop-spelers,
  .testloop-samenvatting {
    margin: 0;
    line-height: 1.55;
  }

  .testloop-spelers,
  .testloop-samenvatting {
    color: var(--thema-tekst-zwak);
  }

  .testloop-stap {
    display: grid;
    gap: 0.35rem;
    padding: 1.25rem;
    border-inline-start: 4px solid var(--thema-accent);
    background: var(--thema-paneel-2);
  }

  .testloop-stap h3 {
    margin: 0;
    font-size: 1.3rem;
  }

  .testloop-stap p {
    margin: 0;
  }

  .testloop-teller {
    color: var(--thema-accent);
    font-size: 0.85rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .testloop-klaar {
    padding: 1.25rem;
    border-inline-start: 4px solid var(--thema-accent);
    background: var(--thema-paneel-2);
  }

  .testloop-leeg {
    margin: 0;
    color: var(--thema-tekst-zwak);
  }

  .testloop-lijst {
    display: grid;
    gap: 0.4rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .testloop-lijst li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.6rem;
    padding: 0.6rem 0.75rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.4rem;
    min-width: 0;
  }

  .testloop-lijst li.is-nu {
    border-color: var(--thema-accent);
  }

  .testloop-lijst li.is-klaar {
    color: var(--thema-tekst-zwak);
  }

  .testloop-vink {
    display: grid;
    place-content: center;
    inline-size: 1.6rem;
    block-size: 1.6rem;
    border-radius: 50%;
    background: var(--thema-paneel-2);
    font-size: 0.8rem;
  }

  .testloop-tool {
    margin-inline-start: auto;
    color: var(--thema-tekst-zwak);
    font-size: 0.85rem;
  }

  .testloop-acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    justify-content: end;
  }
</style>
