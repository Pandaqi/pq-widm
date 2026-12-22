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
  import MolboekjesOverzicht from "./MolboekjesOverzicht.svelte";
  import AfterpartyGalerij from "./AfterpartyGalerij.svelte";
  import BiechtenOverzicht from "./BiechtenOverzicht.svelte";
  import Tooltip from "./Tooltip.svelte";
  import Paneel from "./Paneel.svelte";
  import Icoon from "./Icoon.svelte";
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
  <header class="afterparty-kop pagina-toneel">
    <span class="meta">{t("modus.afterparty")}</span>
    <h1 id="afterparty-pagina-kop">
      <span class="pagina-icoon" aria-hidden="true"
        ><Icoon naam="trofee" maat={30} /></span
      >{t("afterparty.titel")}
    </h1>
    <p class="intro">{t("afterparty.intro")}</p>
    <p class="meta">{t("modus.context", { modus: t("modus.afterparty"), naam: sessie.naam })}</p>
  </header>

  <Paneel
    klasse="kaart samenvatting"
    id="afterparty-samenvatting-kop"
    titel={t("afterparty.samenvatting")}
    boven={t("modus.afterparty")}
    icoon="lijst"
  >
    <div class="cijfers">
      <div class="cijfer">
        <span class="meta">{t("dashboard.pot")}</span>
        <strong>{formatteerBedrag(sessie.pot)}</strong>
        <span class="meta">{t("afterparty.pot", { bedrag: formatteerBedrag(sessie.pot) })}</span>
      </div>
      <div class="cijfer">
        <span class="meta">{t("dashboard.spelers")}</span>
        <strong>{sessie.spelers.length}</strong>
        <span class="meta">{t("eenheid.speler", { aantal: sessie.spelers.length })}</span>
      </div>
      <div class="cijfer">
        <span class="meta">{t("dashboard.opdrachten")}</span>
        <strong>{aantalOpdrachten}</strong>
        <span class="meta">{t("eenheid.opdracht", { aantal: aantalOpdrachten })}</span>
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
      <h3>
        <span class="kop-icoon" aria-hidden="true"
          ><Icoon naam="klok" maat={18} /></span
        >{t("afterparty.tijdlijn")}
      </h3>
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
  </Paneel>

  <section class="galerij-blok" aria-labelledby="afterparty-galerij-kop">
    <AfterpartyGalerij {sessie} />
  </section>

  <Paneel
    klasse="kaart biechten-blok"
    id="afterparty-biechten-kop"
    titel={t("afterparty.biechten.titel")}
    boven={t("modus.afterparty")}
    uitleg={t("afterparty.biechten.uitleg")}
    icoon="personen"
  >
    <BiechtenOverzicht {sessie} />
  </Paneel>

  <Paneel
    klasse="kaart molboekjes-blok"
    id="afterparty-molboekjes-kop"
    titel={t("afterparty.molboekjes.titel")}
    boven={t("modus.afterparty")}
    icoon="tekst"
  >
    <p class="meta">{t("afterparty.molboekjes.uitleg")}</p>
    <MolboekjesOverzicht {sessie} onExport={onExport} toonTitel={false} />
  </Paneel>

  <div class="herinneringen-blok">
    <HerinneringenPaneel
      {sessie}
      {chats}
      {opnames}
      {hoofdkwartierChats}
      toonMolboekjes={false}
      presentatie
      onExport={onExport}
    />
  </div>

  <div class="acties">
    <button class="knop knop--primair" type="button" onclick={onOpnieuw}>
      {t("afterparty.opnieuw")}
    </button>
    <Tooltip tekst={t("tip.stopModus")}>
      <button class="knop knop--gevaar" type="button" onclick={onStop}>
        {t("afterparty.stop")}
      </button>
    </Tooltip>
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
  }

  h1 {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin: 0;
    font-size: clamp(2rem, 5vw, 2.8rem);
    line-height: 1.1;
  }

  .pagina-icoon {
    display: inline-flex;
    color: var(--thema-accent);
  }

  .intro {
    margin: 0;
    color: var(--thema-tekst-zwak);
    font-size: 1.05rem;
    line-height: 1.6;
  }

  :global(.afterparty-pagina .kaart) {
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
    display: flex;
    align-items: center;
    gap: 0.4rem;
    margin: 0;
    font-size: 1.05rem;
  }

  .kop-icoon {
    display: inline-flex;
    color: var(--thema-accent);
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
  :global(.herinneringen-blok),
  :global(.biechten-blok),
  :global(.molboekjes-blok) {
    display: grid;
    gap: 1rem;
    min-inline-size: 0;
  }

  .acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
  }
.knop {
    min-block-size: 3rem;
}

  @media (max-width: 480px) {
    .log li {
      grid-template-columns: 1fr;
      gap: 0.2rem;
    }
  }

  .cijfer {
    justify-items: center;
    border: 0;
    border-block-end: 0.35rem solid var(--thema-accent);
    border-radius: 1.25rem;
    text-align: center;
  }

  .cijfer:nth-child(2) {
    border-color: var(--koraal);
  }

  .cijfer:nth-child(3) {
    border-color: #1f9e8f;
  }

  .cijfer:nth-child(4) {
    border-color: var(--goud);
  }

  .pagina-toneel .pagina-icoon {
    color: var(--goud);
  }
</style>
