<script lang="ts">
  import { formatteerGetal, t, type BerichtSleutel } from "../core/i18n";
  import {
    formatteerTestloopDuur,
    maakTestloop,
    testloopSamenvatting,
    type TestloopStatus,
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
  const bekeken = $derived(Math.min(index, loop.stappen.length));
  const allesKlaar = $derived(
    loop.stappen.length > 0 && index >= loop.stappen.length,
  );

  const STATUS_TEKST: Record<TestloopStatus, BerichtSleutel> = {
    klaar: "pakket.testloop.status.klaar",
    aandacht: "pakket.testloop.status.aandacht",
    ontbreekt: "pakket.testloop.status.ontbreekt",
  };
  const STATUS_SYMBOOL: Record<TestloopStatus, string> = {
    klaar: "✓",
    aandacht: "!",
    ontbreekt: "×",
  };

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

  function naarEersteAandachtspunt(): void {
    const gevonden = loop.stappen.findIndex((item) => item.status !== "klaar");
    if (gevonden >= 0) index = gevonden;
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
    aria-describedby="testloop-uitleg"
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

    <div class="testloop-intro" id="testloop-uitleg">
      <p>{t("pakket.testloop.uitleg")}</p>
      <p class="zacht">{t("pakket.testloop.uitlegNiet")}</p>
    </div>

    <dl class="totalen">
      <div>
        <dt>{t("pakket.testloop.totaal.opdrachten")}</dt>
        <dd>{formatteerGetal(loop.totalen.opdrachten)}</dd>
      </div>
      <div>
        <dt>{t("pakket.testloop.totaal.tools")}</dt>
        <dd>{formatteerGetal(loop.totalen.tools)}</dd>
      </div>
      <div>
        <dt>{t("pakket.testloop.totaal.spelers")}</dt>
        <dd>{formatteerGetal(loop.totalen.spelers)}</dd>
      </div>
      <div>
        <dt>{t("pakket.testloop.totaal.pot")}</dt>
        <dd>€ {formatteerGetal(loop.totalen.pot)}</dd>
      </div>
      <div>
        <dt>{t("pakket.testloop.totaal.duur")}</dt>
        <dd>{formatteerTestloopDuur(loop.totalen.duur)}</dd>
      </div>
    </dl>

    <p class="testloop-spelers">
      {t("pakket.testloop.spelers", { namen: loop.spelers.join(", ") })}
    </p>

    <section
      class="testloop-samenvatting status-{loop.status}"
      aria-labelledby="testloop-status-kop"
    >
      <span class="status-teken" aria-hidden="true">
        {STATUS_SYMBOOL[loop.status]}
      </span>
      <div>
        <h3 id="testloop-status-kop">{t(STATUS_TEKST[loop.status])}</h3>
        <p>{testloopSamenvatting(loop)}</p>
      </div>
    </section>

    {#if loop.waarschuwingen.length > 0}
      <section class="waarschuwingen" aria-labelledby="testloop-waarschuwingen-kop">
        <div class="waarschuwingen-kop">
          <div>
            <h3 id="testloop-waarschuwingen-kop">
              {t("pakket.testloop.waarschuwingen.titel")}
            </h3>
            <p>{t("pakket.testloop.waarschuwingen.uitleg")}</p>
          </div>
          <button class="knop knop--klein" type="button" onclick={naarEersteAandachtspunt}>
            {t("pakket.testloop.naarAandacht")}
          </button>
        </div>
        <ul>
          {#each loop.waarschuwingen as waarschuwing, nummer (waarschuwing)}
            <li>
              <span class="waarschuwing-nummer" aria-hidden="true">{nummer + 1}</span>
              <span>{waarschuwing}</span>
            </li>
          {/each}
        </ul>
      </section>
    {:else}
      <p class="geen-waarschuwingen">
        {t("pakket.testloop.waarschuwingen.geen")}
      </p>
    {/if}

    {#if loop.stappen.length === 0}
      <p class="testloop-leeg">{t("pakket.testloop.leeg")}</p>
    {:else}
      <div class="voortgang">
        <div class="voortgang-kop">
          <span>{t("pakket.testloop.voortgang", {
            klaar: bekeken,
            totaal: loop.stappen.length,
          })}</span>
          <span>{Math.round((bekeken / loop.stappen.length) * 100)}%</span>
        </div>
        <div
          class="voortgang-balk"
          role="progressbar"
          aria-valuemin="0"
          aria-valuemax={loop.stappen.length}
          aria-valuenow={bekeken}
          aria-label={t("pakket.testloop.voortgang", {
            klaar: bekeken,
            totaal: loop.stappen.length,
          })}
        >
          <span style={`width: ${(bekeken / loop.stappen.length) * 100}%`}></span>
        </div>
      </div>

      {#if allesKlaar}
        <div class="testloop-klaar" role="status">
          <span class="klaar-teken" aria-hidden="true">✓</span>
          <div>
            <strong>{t("pakket.testloop.klaar")}</strong>
            <p>{t("pakket.testloop.klaar.uitleg")}</p>
          </div>
        </div>
      {:else if stap}
        <article class="testloop-stap status-{stap.status}" aria-live="polite">
          <div class="stap-kop">
            <p class="testloop-teller">
              {t("pakket.testloop.stap", {
                nummer: index + 1,
                totaal: loop.stappen.length,
              })}
            </p>
            <span class="status-badge status-{stap.status}">
              <span aria-hidden="true">{STATUS_SYMBOOL[stap.status]}</span>
              {t(STATUS_TEKST[stap.status])}
            </span>
          </div>
          <h3>{stap.opdracht}</h3>
          <p class="stap-tool">{t("pakket.testloop.tool", { naam: stap.toolNaam })}</p>
          <dl class="stap-details">
            <div>
              <dt>{t("pakket.testloop.controle")}</dt>
              <dd>{stap.controle}</dd>
            </div>
            <div>
              <dt>{t("pakket.testloop.waarde")}</dt>
              <dd>{stap.waarde}</dd>
            </div>
          </dl>
        </article>
      {/if}

      <section class="lijst" aria-labelledby="testloop-lijst-kop">
        <h3 id="testloop-lijst-kop">{t("pakket.testloop.lijst.titel")}</h3>
        <ol>
          {#each loop.stappen as item, plek (item.id)}
            <li
              class:is-klaar={gedaan.has(item.id)}
              class:is-nu={plek === index}
              class="status-{item.status}"
            >
              <span class="testloop-vink" aria-hidden="true">
                {gedaan.has(item.id) ? "✓" : STATUS_SYMBOOL[item.status]}
              </span>
              <span class="lijst-tekst">
                <span class="lijst-opdracht">{item.opdracht}</span>
                <span class="testloop-tool">{item.toolNaam}</span>
              </span>
              <span class="status-badge status-{item.status}">
                {t(STATUS_TEKST[item.status])}
              </span>
            </li>
          {/each}
        </ol>
      </section>

      <div class="testloop-acties">
        <button class="knop" type="button" onclick={vorige} disabled={index === 0}>
          {t("pakket.testloop.vorige")}
        </button>
        <button class="knop knop--primair" type="button" onclick={volgende} disabled={allesKlaar}>
          {t("pakket.testloop.volgende")}
        </button>
        <button class="knop" type="button" onclick={opnieuw}>
          {t("pakket.testloop.opnieuw")}
        </button>
      </div>
    {/if}
  </div>
</div>

<style>
  .testloop-achtergrond {
    position: fixed; inset: 0; z-index: 40; display: grid; place-items: center;
    padding: 1rem; background: color-mix(in srgb, #000 72%, transparent);
  }
  .testloop {
    display: grid; gap: 1rem; inline-size: min(46rem, 100%); max-block-size: 90vh;
    min-inline-size: 0; overflow: auto; padding: clamp(1rem, 4vw, 2rem);
    border: 1px solid var(--thema-lijn); border-radius: 0.9rem;
    background: var(--thema-paneel); box-shadow: 0 24px 60px rgb(0 0 0 / 35%);
  }
  .testloop-kop, .waarschuwingen-kop, .stap-kop, .voortgang-kop {
    display: flex; flex-wrap: wrap; align-items: start;
    justify-content: space-between; gap: 0.75rem;
  }
  .testloop-kop { align-items: center; }
  .testloop h2 { margin: 0.2rem 0 0; font-size: clamp(1.4rem, 4vw, 2rem); overflow-wrap: anywhere; }
  .meta { color: var(--thema-accent); font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.06em; }
  .testloop-intro, .testloop-spelers, .testloop-samenvatting p, .geen-waarschuwingen, .testloop-klaar p { margin: 0; line-height: 1.55; }
  .testloop-intro { display: grid; gap: 0.35rem; }
  .testloop-spelers, .geen-waarschuwingen, .zacht { color: var(--thema-tekst-zwak); font-size: 0.9rem; }
  .totalen { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 7rem), 1fr)); gap: 0.6rem; margin: 0; }
  .totalen div { display: grid; gap: 0.2rem; min-inline-size: 0; padding: 0.7rem 0.8rem; border: 1px solid var(--thema-lijn); border-radius: 0.65rem; background: var(--thema-paneel-2); }
  .totalen dt { color: var(--thema-tekst-zwak); font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.04em; }
  .totalen dd { margin: 0; font-size: 1.2rem; font-weight: 800; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
  .testloop-samenvatting { display: flex; align-items: start; gap: 0.75rem; padding: 0.9rem 1rem; border-inline-start: 4px solid var(--thema-accent); border-radius: 0.4rem; background: var(--thema-paneel-2); }
  .testloop-samenvatting h3, .waarschuwingen h3, .lijst h3, .testloop-stap h3 { margin: 0; font-size: 1rem; }
  .testloop-samenvatting p { margin-top: 0.25rem; color: var(--thema-tekst-zwak); font-size: 0.9rem; }
  .status-teken, .klaar-teken { display: grid; flex: none; place-items: center; inline-size: 1.8rem; block-size: 1.8rem; border-radius: 999px; background: var(--thema-accent-zacht); color: var(--thema-accent); font-weight: 900; }
  .status-aandacht { border-inline-start-color: var(--thema-waarschuwing); }
  .status-ontbreekt { border-inline-start-color: var(--thema-gevaar); }
  .waarschuwingen { display: grid; gap: 0.8rem; padding: 1rem; border: 1px solid color-mix(in srgb, var(--thema-waarschuwing) 45%, var(--thema-lijn)); border-radius: 0.65rem; background: color-mix(in srgb, var(--thema-waarschuwing) 12%, var(--thema-paneel)); min-inline-size: 0; }
  .waarschuwingen-kop p { margin: 0.3rem 0 0; color: var(--thema-tekst-zwak); font-size: 0.85rem; line-height: 1.45; }
  .waarschuwingen ul, .lijst ol { display: grid; gap: 0.4rem; margin: 0; padding: 0; list-style: none; }
  .waarschuwingen li { display: flex; align-items: start; gap: 0.6rem; min-inline-size: 0; overflow-wrap: anywhere; line-height: 1.45; }
  .waarschuwing-nummer { display: grid; flex: none; place-items: center; inline-size: 1.4rem; block-size: 1.4rem; border-radius: 999px; background: var(--thema-waarschuwing); color: var(--thema-tekst); font-size: 0.72rem; font-weight: 800; }
  .voortgang { display: grid; gap: 0.4rem; }
  .voortgang-kop { color: var(--thema-tekst-zwak); font-size: 0.82rem; }
  .voortgang-balk { block-size: 0.45rem; overflow: hidden; border-radius: 999px; background: var(--thema-paneel-2); }
  .voortgang-balk span { display: block; block-size: 100%; border-radius: inherit; background: var(--thema-accent); transition: inline-size 180ms ease; }
  .testloop-stap { display: grid; gap: 0.55rem; min-inline-size: 0; padding: 1.15rem; border: 1px solid var(--thema-lijn); border-inline-start: 4px solid var(--thema-accent); border-radius: 0.55rem; background: var(--thema-paneel-2); }
  .testloop-teller { margin: 0; color: var(--thema-accent); font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.05em; }
  .testloop-stap h3 { font-size: 1.3rem; overflow-wrap: anywhere; }
  .stap-tool { margin: 0; color: var(--thema-tekst-zwak); font-weight: 650; }
  .stap-details { display: grid; gap: 0.65rem; margin: 0.35rem 0 0; }
  .stap-details div { display: grid; gap: 0.15rem; min-inline-size: 0; }
  .stap-details dt { color: var(--thema-tekst-zwak); font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; }
  .stap-details dd { margin: 0; overflow-wrap: anywhere; line-height: 1.5; }
  .status-badge { display: inline-flex; flex: none; align-items: center; gap: 0.3rem; padding: 0.25rem 0.55rem; border-radius: 999px; background: var(--thema-paneel); color: var(--thema-tekst-zwak); font-size: 0.75rem; font-weight: 750; white-space: nowrap; }
  .status-badge.status-klaar { background: var(--thema-accent-zacht); color: var(--thema-accent); }
  .status-badge.status-aandacht { background: color-mix(in srgb, var(--thema-waarschuwing) 22%, var(--thema-paneel)); color: var(--thema-tekst); }
  .status-badge.status-ontbreekt { background: color-mix(in srgb, var(--thema-gevaar) 18%, var(--thema-paneel)); color: var(--thema-gevaar); }
  .lijst { display: grid; gap: 0.65rem; }
  .lijst li { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 0.6rem; min-inline-size: 0; padding: 0.6rem 0.7rem; border: 1px solid var(--thema-lijn); border-radius: 0.45rem; }
  .lijst li.is-nu { border-color: var(--thema-accent); background: var(--thema-paneel-2); }
  .lijst li.is-klaar { color: var(--thema-tekst-zwak); }
  .testloop-vink { display: grid; flex: none; place-content: center; inline-size: 1.6rem; block-size: 1.6rem; border-radius: 50%; background: var(--thema-paneel-2); font-size: 0.8rem; font-weight: 800; }
  .lijst li.status-aandacht .testloop-vink { background: color-mix(in srgb, var(--thema-waarschuwing) 24%, var(--thema-paneel)); }
  .lijst li.status-ontbreekt .testloop-vink { background: color-mix(in srgb, var(--thema-gevaar) 20%, var(--thema-paneel)); color: var(--thema-gevaar); }
  .lijst-tekst { display: grid; gap: 0.1rem; min-inline-size: 0; }
  .lijst-opdracht, .testloop-tool { overflow-wrap: anywhere; }
  .lijst-opdracht { font-weight: 650; }
  .testloop-tool { color: var(--thema-tekst-zwak); font-size: 0.82rem; }
  .testloop-klaar { display: flex; align-items: start; gap: 0.75rem; padding: 1.15rem; border-inline-start: 4px solid var(--thema-accent); background: var(--thema-paneel-2); border-radius: 0.45rem; }
  .testloop-klaar p { margin-top: 0.25rem; color: var(--thema-tekst-zwak); font-size: 0.9rem; }
  .testloop-leeg { margin: 0; color: var(--thema-tekst-zwak); line-height: 1.5; }
  .testloop-acties { display: flex; flex-wrap: wrap; gap: 0.5rem; justify-content: end; }
  .knop--klein { min-block-size: 2.5rem; font-size: 0.85rem; }
  @media (max-width: 30rem) {
    .testloop-achtergrond { padding: 0.5rem; }
    .testloop { padding: 0.9rem; }
    .testloop-kop .knop, .waarschuwingen-kop .knop { inline-size: 100%; }
    .totalen { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .lijst li { grid-template-columns: auto minmax(0, 1fr); }
    .lijst .status-badge { grid-column: 2; justify-self: start; white-space: normal; }
    .testloop-acties .knop { flex: 1 1 100%; }
  }
  @media (prefers-reduced-motion: reduce) { .voortgang-balk span { transition: none; } }
</style>
