<script lang="ts">
  import { t } from "../core/i18n";
  import type { WidmSessieBestand } from "../core/formaten/sessie";
  import type { WidmPakket } from "../core/widm";
  import { formatteerBedrag } from "../core/spelleider";
  import type { PortofoonSessie } from "../core/portofoon";
  import type {
    HoofdkwartierChatHerinnering,
    HoofdkwartierOpnameHerinnering,
  } from "../core/herinneringen";
  import HerinneringenPaneel from "./HerinneringenPaneel.svelte";
  import AfterpartyGalerij from "./AfterpartyGalerij.svelte";
  import "./teksten/herinneringen";
  import "./teksten/herinneringen-en-lader";
  import "./teksten/kern-ui";
  import "./teksten/kern-ui-en-lader";

  interface Props {
    sessie: WidmSessieBestand;
    pakket?: WidmPakket | null;
    afvallers?: string[];
    chats?: PortofoonSessie[];
    opnames?: HoofdkwartierOpnameHerinnering[];
    hoofdkwartierChats?: HoofdkwartierChatHerinnering[];
    onExport: (tekst: string) => void;
    onOpnieuw: () => void;
    onStop: () => void;
  }

  let {
    sessie,
    pakket = null,
    afvallers = [],
    chats = [],
    opnames = [],
    hoofdkwartierChats = [],
    onExport,
    onOpnieuw,
    onStop,
  }: Props = $props();

  const aantalOpdrachten = $derived(pakket?.opdrachten.length ?? 0);

  function tijd(waarde: string): string {
    const datum = new Date(waarde);
    if (Number.isNaN(datum.getTime())) return waarde;
    return new Intl.DateTimeFormat("nl-NL", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(datum);
  }
</script>

<section class="afterparty-pagina" aria-labelledby="afterparty-pagina-kop">
  <header class="afterparty-kop">
    <span class="meta">{t("modus.afterparty")}</span>
    <h1 id="afterparty-pagina-kop">{t("afterparty.titel")}</h1>
    <p class="intro">{t("afterparty.intro")}</p>
    <p class="meta">{t("modus.context", { modus: t("modus.afterparty"), naam: sessie.naam })}</p>
  </header>

  <section class="kaart samenvatting" aria-labelledby="afterparty-samenvatting-kop">
    <span class="meta">{t("modus.afterparty")}</span>
    <h2 id="afterparty-samenvatting-kop">{t("afterparty.samenvatting")}</h2>

    <div class="cijfers">
      <div class="cijfer">
        <span class="meta">{t("dashboard.pot")}</span>
        <strong>{formatteerBedrag(sessie.pot)}</strong>
        <span class="meta">{t("afterparty.pot", { bedrag: formatteerBedrag(sessie.pot) })}</span>
      </div>
      <div class="cijfer">
        <span class="meta">{t("dashboard.spelers")}</span>
        <strong>{sessie.spelers.length}</strong>
        <span class="meta">{t("afterparty.spelers", { aantal: sessie.spelers.length })}</span>
      </div>
      <div class="cijfer">
        <span class="meta">{t("dashboard.opdrachten")}</span>
        <strong>{aantalOpdrachten}</strong>
        <span class="meta">{t("afterparty.opdrachten", { aantal: aantalOpdrachten })}</span>
      </div>
      <div class="cijfer">
        <span class="meta">{t("afterparty.tijdlijn")}</span>
        <strong>{sessie.log.length}</strong>
        <span class="meta">{t("afterparty.gebeurtenissen", { aantal: sessie.log.length })}</span>
      </div>
    </div>

    <p class="meta">
      {#if afvallers.length > 0}
        {t("afterparty.afvallers", { namen: afvallers.join(", ") })}
      {:else}
        {t("afterparty.geenAfvallers")}
      {/if}
    </p>

    <div class="tijdlijn-kop">
      <h3>{t("afterparty.tijdlijn")}</h3>
      <p class="meta">{t("afterparty.tijdlijnUitleg")}</p>
    </div>
    {#if sessie.log.length > 0}
      <ol class="log" aria-label={t("afterparty.tijdlijn")}>
        {#each sessie.log as regel, index (index)}
          <li>
            <time datetime={regel.tijd}>{tijd(regel.tijd)}</time>
            <span>{regel.regel}</span>
          </li>
        {/each}
      </ol>
    {:else}
      <p class="meta">{t("afterparty.leeg")}</p>
    {/if}
  </section>

  <section class="galerij-blok" aria-labelledby="afterparty-galerij-kop">
    <AfterpartyGalerij {sessie} />
  </section>

  <section class="herinneringen-blok" aria-labelledby="afterparty-herinneringen-kop">
    <div class="blok-kop">
      <h2 id="afterparty-herinneringen-kop">{t("afterparty.herinneringen")}</h2>
      <p class="meta">{t("afterparty.herinneringenUitleg")}</p>
    </div>
    <HerinneringenPaneel
      {sessie}
      {chats}
      {opnames}
      {hoofdkwartierChats}
      onExport={onExport}
    />
  </section>

  <div class="acties">
    <button class="knop knop--primair" type="button" onclick={onOpnieuw}>
      {t("afterparty.opnieuw")}
    </button>
    <button class="knop knop--gevaar" type="button" onclick={onStop}>
      {t("afterparty.stop")}
    </button>
  </div>
</section>

<style>
  .afterparty-pagina {
    display: grid;
    gap: 2.25rem;
    min-inline-size: 0;
    max-inline-size: 68rem;
    margin-block-end: 2.75rem;
  }

  .afterparty-kop {
    display: grid;
    gap: 0.65rem;
    max-inline-size: 52rem;
  }

  h1 {
    margin: 0;
    font-size: clamp(2rem, 5vw, 2.8rem);
    line-height: 1.1;
  }

  h2 {
    margin: 0;
    font-size: clamp(1.4rem, 3vw, 1.8rem);
  }

  .intro {
    margin: 0;
    color: var(--thema-tekst-zwak);
    font-size: 1.05rem;
    line-height: 1.6;
  }

  .kaart {
    display: grid;
    gap: 1rem;
    min-inline-size: 0;
    padding: clamp(1.25rem, 3vw, 2rem);
    border: 1px solid var(--thema-lijn);
    border-radius: 0.9rem;
    background: var(--thema-paneel);
  }

  .cijfers {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 10rem), 1fr));
    gap: 1rem;
  }

  .cijfer {
    display: grid;
    gap: 0.25rem;
    padding: 1rem 1.15rem;
    border-left: 3px solid var(--thema-accent);
    border-radius: 0 0.6rem 0.6rem 0;
    background: var(--thema-paneel-2);
    min-inline-size: 0;
  }

  .cijfer strong {
    font-family: var(--thema-font-cijfers);
    font-size: clamp(1.8rem, 5vw, 2.6rem);
    line-height: 1.05;
    overflow-wrap: anywhere;
  }

  h3 {
    margin: 0;
    font-size: 1.05rem;
  }

  .tijdlijn-kop {
    display: grid;
    gap: 0.3rem;
  }

  .log {
    display: grid;
    gap: 0.6rem;
    max-block-size: 22rem;
    margin: 0;
    padding: 0;
    list-style: none;
    overflow-y: auto;
    overscroll-behavior: contain;
  }

  .log li {
    display: grid;
    grid-template-columns: 8.5rem minmax(0, 1fr);
    gap: 0.8rem;
    padding: 0.55rem 0.75rem;
    border-left: 3px solid var(--thema-lijn);
    border-radius: 0 0.5rem 0.5rem 0;
    background: var(--thema-paneel-2);
    line-height: 1.5;
    overflow-wrap: anywhere;
  }

  .log time {
    color: var(--thema-tekst-zwak);
    font-variant-numeric: tabular-nums;
  }

  .galerij-blok,
  .herinneringen-blok {
    display: grid;
    gap: 1rem;
    min-inline-size: 0;
  }

  .blok-kop {
    display: grid;
    gap: 0.4rem;
  }

  .acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
  }

  .knop {
    min-block-size: 3rem;
  }

  .knop--gevaar {
    border-color: var(--thema-gevaar);
    color: var(--thema-gevaar);
  }

  @media (max-width: 480px) {
    .log li {
      grid-template-columns: 1fr;
      gap: 0.2rem;
    }
  }
</style>
