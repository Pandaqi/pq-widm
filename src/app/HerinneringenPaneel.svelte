<script lang="ts">
  import { t } from "../core/i18n";
  import type { WidmSessieBestand } from "../core/formaten/sessie";
  import {
    bouwTijdlijn,
    kiesAfterparty,
    tijdlijnTekst,
    type HerinneringItem,
    type HerinneringSoort,
  } from "../core/herinneringen";
  import type { PortofoonSessie } from "../core/portofoon";
  import type {
    HoofdkwartierChatHerinnering,
    HoofdkwartierOpnameHerinnering,
  } from "../core/herinneringen";
  import "./teksten/herinneringen";

  interface Props {
    sessie: WidmSessieBestand | null;
    chats: PortofoonSessie[];
    opnames?: HoofdkwartierOpnameHerinnering[];
    hoofdkwartierChats?: HoofdkwartierChatHerinnering[];
    onExport: (tekst: string) => void;
  }

  let {
    sessie,
    chats,
    opnames = [],
    hoofdkwartierChats = [],
    onExport,
  }: Props = $props();

  const items = $derived(
    bouwTijdlijn(sessie, {
      portofoons: chats,
      opnames,
      hoofdkwartierChats,
    }),
  );
  const afterpartyItems = $derived(kiesAfterparty(items));
  const soortLabel: Record<HerinneringSoort, string> = {
    chat: t("herinneringen.chat"),
    log: t("herinneringen.log"),
    resultaat: t("herinneringen.resultaat"),
    test: t("herinneringen.test"),
    opname: t("herinneringen.opname"),
  };

  let open = $state(false);
  let index = $state(0);
  let autoplay = $state(true);
  let dialoog = $state<HTMLElement | null>(null);
  let terugNaar: HTMLElement | null = null;

  const huidig = $derived(afterpartyItems[index]);

  function tijd(waarde: number): string {
    const datum = new Date(waarde);
    return `${String(datum.getHours()).padStart(2, "0")}:${String(
      datum.getMinutes(),
    ).padStart(2, "0")}`;
  }

  function datum(waarde: number): string {
    return new Date(waarde).toLocaleDateString("nl-NL", {
      day: "numeric",
      month: "long",
    });
  }

  function start(): void {
    if (afterpartyItems.length === 0) return;
    terugNaar =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    index = 0;
    autoplay = true;
    open = true;
  }

  function sluit(): void {
    open = false;
    terugNaar?.focus();
    terugNaar = null;
  }

  function volgende(): void {
    if (index < afterpartyItems.length - 1) index += 1;
    else autoplay = false;
  }

  function vorige(): void {
    if (index > 0) index -= 1;
    autoplay = false;
  }

  function exporteer(): void {
    if (items.length === 0) return;
    onExport(
      tijdlijnTekst(
        items,
        `${sessie?.naam ?? t("herinneringen.titel")} · ${datum(Date.now())}`,
      ),
    );
  }

  function kies(item: HerinneringItem): void {
    const plek = afterpartyItems.findIndex((kandidaat) => kandidaat.id === item.id);
    if (plek < 0) return;
    terugNaar =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    index = plek;
    autoplay = false;
    open = true;
  }

  $effect(() => {
    if (!open || afterpartyItems.length === 0) return;
    if (index > afterpartyItems.length - 1) index = 0;
  });

  $effect(() => {
    if (!open || !autoplay || afterpartyItems.length === 0) return;
    const timer = setTimeout(() => {
      if (index >= afterpartyItems.length - 1) {
        autoplay = false;
        return;
      }
      index += 1;
    }, 8000);
    return () => clearTimeout(timer);
  });

  $effect(() => {
    if (!open) return;
    const opToets = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        event.preventDefault();
        sluit();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        volgende();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        vorige();
      } else if (event.key === " ") {
        event.preventDefault();
        autoplay = !autoplay;
      } else if (event.key === "Tab" && dialoog) {
        const knoppen = [
          ...dialoog.querySelectorAll<HTMLElement>("button:not([disabled])"),
        ];
        const eerste = knoppen[0];
        const laatste = knoppen.at(-1);
        if (!eerste || !laatste) return;
        if (event.shiftKey && document.activeElement === eerste) {
          event.preventDefault();
          laatste.focus();
        } else if (!event.shiftKey && document.activeElement === laatste) {
          event.preventDefault();
          eerste.focus();
        }
      }
    };
    window.addEventListener("keydown", opToets);
    document.body.style.overflow = "hidden";
    void Promise.resolve().then(() => {
      const eerste = dialoog?.querySelector<HTMLElement>(
        "button:not([disabled])",
      );
      (eerste ?? dialoog)?.focus();
    });
    return () => {
      window.removeEventListener("keydown", opToets);
      document.body.style.overflow = "";
    };
  });
</script>

<section class="herinneringen kaart" aria-labelledby="herinneringen-kop">
  <span class="meta">{t("herinneringen.meta")}</span>
  <h2 id="herinneringen-kop">{t("herinneringen.titel")}</h2>
  <p class="intro">{t("herinneringen.intro")}</p>

  {#if items.length === 0}
    <p class="leeg">{t("herinneringen.leeg")}</p>
  {:else}
    <div class="acties">
      <button class="knop knop--primair" type="button" onclick={start}>
        {t("herinneringen.start")}
      </button>
      <button class="knop" type="button" onclick={exporteer}>
        {t("herinneringen.export")}
      </button>
    </div>

    <ol class="tijdlijn" aria-label={t("herinneringen.titel")}>
      {#each items as item (item.id)}
        <li class="moment" class:is-chat={item.soort === "chat"}>
          <div class="tijdvak">
            <time datetime={new Date(item.tijd).toISOString()}>{tijd(item.tijd)}</time>
            <span class="soort">{soortLabel[item.soort]}</span>
          </div>
          <div class="inhoud">
            <p class="titel">
              {#if item.symbool}
                <span
                  class="stip"
                  style:--kleur={item.kleur ?? "var(--thema-accent)"}
                  aria-hidden="true">{item.symbool}</span>
              {/if}
              {item.titel}
            </p>
            <p class="tekst">{item.tekst}</p>
            {#if item.belangrijk}
              <button
                class="knop knop--klein"
                type="button"
                onclick={() => kies(item)}
              >{t("herinneringen.bekijk")}</button>
            {/if}
          </div>
        </li>
      {/each}
    </ol>
  {/if}
</section>

{#if open && huidig}
  <div
    class="afterparty"
    role="dialog"
    aria-modal="true"
    aria-labelledby="afterparty-kop"
    onclick={sluit}
  >
    <div
      class="afterparty-inhoud"
      bind:this={dialoog}
      tabindex="-1"
      onclick={(event) => event.stopPropagation()}
    >
      <p class="afterparty-meta">
        {t("herinneringen.afterparty.titel")} · {datum(huidig.tijd)}
      </p>
      <h2 id="afterparty-kop">{huidig.titel}</h2>
      <p class="afterparty-tekst">{huidig.tekst}</p>
      <p class="afterparty-tijd">{tijd(huidig.tijd)}</p>
      <div class="afterparty-acties">
        <button class="knop" type="button" onclick={vorige} disabled={index === 0}>
          {t("herinneringen.afterparty.vorige")}
        </button>
        <button class="knop knop--primair" type="button" onclick={volgende}>
          {t("herinneringen.afterparty.volgende")}
        </button>
        <button class="knop" type="button" onclick={() => (autoplay = !autoplay)}>
          {autoplay
            ? t("herinneringen.afterparty.pauze")
            : t("herinneringen.afterparty.speel")}
        </button>
        <button class="knop knop--gevaar" type="button" onclick={sluit}>
          {t("herinneringen.afterparty.sluit")}
        </button>
      </div>
      <p class="afterparty-teller">
        {t("herinneringen.afterparty.teller", {
          huidig: index + 1,
          totaal: afterpartyItems.length,
        })}
      </p>
      <p class="afterparty-hint">{t("herinneringen.afterparty.hint")}</p>
      <div class="voortgang" aria-hidden="true">
        <span
          style:width={`${((index + 1) / afterpartyItems.length) * 100}%`}
        ></span>
      </div>
    </div>
  </div>
{/if}

<style>
  .herinneringen {
    display: grid;
    gap: 1.25rem;
    min-inline-size: 0;
  }

  h2 {
    margin: 0;
    font-size: clamp(1.45rem, 3vw, 1.9rem);
  }

  .meta {
    margin: 0;
    color: var(--thema-accent);
    font-family: var(--thema-font-cijfers);
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .intro,
  .leeg {
    margin: 0;
    color: var(--thema-tekst-zwak);
    line-height: 1.6;
  }

  .acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
  }

  .knop {
    min-block-size: 3rem;
  }

  .knop--klein {
    justify-self: start;
    min-block-size: 2.25rem;
    padding: 0.35rem 0.8rem;
    font-size: 0.85rem;
  }

  .knop--gevaar {
    border-color: var(--thema-gevaar);
    color: var(--thema-gevaar);
  }

  .tijdlijn {
    display: grid;
    gap: 0.75rem;
    margin: 0;
    padding: 0;
    list-style: none;
    max-block-size: 32rem;
    overflow-y: auto;
    overscroll-behavior: contain;
  }

  .moment {
    display: grid;
    grid-template-columns: 5.5rem minmax(0, 1fr);
    gap: 0.8rem;
    padding: 0.8rem 0.9rem;
    border-left: 3px solid var(--thema-lijn);
    border-radius: 0 0.7rem 0.7rem 0;
    background: var(--thema-paneel-2);
    min-inline-size: 0;
  }

  .moment.is-chat {
    border-left-color: var(--thema-accent);
  }

  .tijdvak {
    display: grid;
    gap: 0.15rem;
    align-content: start;
  }

  time {
    font-variant-numeric: tabular-nums;
    font-weight: 700;
  }

  .soort {
    color: var(--thema-tekst-zwak);
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .inhoud {
    display: grid;
    gap: 0.35rem;
    min-inline-size: 0;
  }

  .titel {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem;
    margin: 0;
    font-weight: 700;
    overflow-wrap: anywhere;
  }

  .tekst {
    margin: 0;
    line-height: 1.55;
    overflow-wrap: anywhere;
    white-space: pre-wrap;
  }

  .stip {
    display: inline-grid;
    place-items: center;
    inline-size: 1.5rem;
    block-size: 1.5rem;
    border-radius: 50%;
    background: color-mix(in srgb, var(--kleur, var(--thema-accent)) 25%, transparent);
    color: var(--kleur, var(--thema-accent));
    font-size: 0.75rem;
    font-weight: 700;
    flex: none;
  }

  .afterparty {
    position: fixed;
    inset: 0;
    z-index: 80;
    display: grid;
    place-items: center;
    padding: 1.25rem;
    background: color-mix(in srgb, #000 82%, transparent);
    color: #fff;
  }

  .afterparty-inhoud {
    display: grid;
    gap: 1.1rem;
    inline-size: min(56rem, 100%);
    max-block-size: 100%;
    overflow-y: auto;
    padding: clamp(1.25rem, 4vw, 3rem);
    border: 1px solid rgb(255 255 255 / 22%);
    border-radius: 1.2rem;
    background: #121212;
    text-align: center;
  }

  .afterparty h2 {
    margin: 0;
    font-size: clamp(2rem, 7vw, 4.5rem);
    line-height: 1.05;
    overflow-wrap: anywhere;
  }

  .afterparty-meta,
  .afterparty-tijd,
  .afterparty-teller,
  .afterparty-hint {
    margin: 0;
    color: rgb(255 255 255 / 72%);
  }

  .afterparty-meta {
    font-family: var(--thema-font-cijfers);
    text-transform: uppercase;
    letter-spacing: 0.12em;
  }

  .afterparty-tekst {
    margin: 0;
    font-size: clamp(1.3rem, 3.5vw, 2.3rem);
    line-height: 1.35;
    overflow-wrap: anywhere;
    white-space: pre-wrap;
  }

  .afterparty-tijd {
    font-size: clamp(2rem, 6vw, 4rem);
    font-variant-numeric: tabular-nums;
    font-weight: 700;
  }

  .afterparty-acties {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.6rem;
  }

  .afterparty .knop {
    min-block-size: 3rem;
    border-color: rgb(255 255 255 / 30%);
    background: transparent;
    color: #fff;
  }

  .afterparty .knop--primair {
    background: var(--thema-accent);
    color: #111;
  }

  .afterparty .knop--gevaar {
    border-color: #ff8a7a;
    color: #ff8a7a;
  }

  .afterparty .knop:disabled {
    opacity: 0.4;
  }

  .afterparty-hint {
    font-size: 0.85rem;
  }

  .voortgang {
    block-size: 0.35rem;
    border-radius: 999px;
    background: rgb(255 255 255 / 16%);
    overflow: hidden;
  }

  .voortgang span {
    display: block;
    block-size: 100%;
    border-radius: inherit;
    background: var(--thema-accent);
    transition: width 0.3s ease;
  }

  @media (max-width: 480px) {
    .moment {
      grid-template-columns: 1fr;
    }

    .tijdvak {
      display: flex;
      align-items: baseline;
      gap: 0.5rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .voortgang span {
      transition: none;
    }
  }
</style>
