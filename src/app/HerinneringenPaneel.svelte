<script lang="ts">
  import "./styles/herinneringen-paneel.css";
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
  import MolboekjesOverzicht from "./MolboekjesOverzicht.svelte";
  import Paneel from "./Paneel.svelte";
  import "./teksten/herinneringen";
  import "./teksten/herinneringen-en-lader";

  interface Props {
    sessie: WidmSessieBestand | null;
    chats: PortofoonSessie[];
    opnames?: HoofdkwartierOpnameHerinnering[];
    hoofdkwartierChats?: HoofdkwartierChatHerinnering[];
    /** Toon de molboekjes onder de tijdlijn. Alleen na de avond. */
    toonMolboekjes?: boolean;
    /** Alleen de presentatie en de export, zonder de tijdlijn nog eens. */
    presentatie?: boolean;
    onExport: (tekst: string) => void;
  }

  let {
    sessie,
    chats,
    opnames = [],
    hoofdkwartierChats = [],
    toonMolboekjes = true,
    presentatie = false,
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
    molboekje: t("herinneringen.molboekje"),
  };

  let open = $state(false);
  let index = $state(0);
  let autoplay = $state(true);
  let dialoog = $state<HTMLElement | null>(null);
  let terugNaar: HTMLElement | null = null;

  // De tijdlijn groeit hard. Toon alleen de laatste momenten en zet de hele
  // lijst achter een knop, zodat dit paneel niet de hele pagina vult.
  const ZICHTBAAR = 5;
  const zichtbaar = $derived(items.slice(-ZICHTBAAR));
  const oudere = $derived(Math.max(0, items.length - zichtbaar.length));
  let allesOpen = $state(false);
  let lijstDialoog = $state<HTMLElement | null>(null);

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
    allesOpen = false;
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
    if (!allesOpen) return;
    const vorige =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const opToets = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        event.preventDefault();
        allesOpen = false;
        return;
      }
      if (event.key !== "Tab" || !lijstDialoog) return;
      const knoppen = [
        ...lijstDialoog.querySelectorAll<HTMLElement>(
          "button:not([disabled]), a[href]",
        ),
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
    };
    window.addEventListener("keydown", opToets);
    void Promise.resolve().then(() => {
      const eerste = lijstDialoog?.querySelector<HTMLElement>(
        "button:not([disabled]), a[href]",
      );
      (eerste ?? lijstDialoog)?.focus();
    });
    return () => {
      window.removeEventListener("keydown", opToets);
      vorige?.focus();
    };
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

{#snippet moment(item: HerinneringItem)}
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
{/snippet}

<Paneel
  klasse="herinneringen kaart"
  id="herinneringen-kop"
  titel={t("herinneringen.titel")}
  boven={t("herinneringen.meta")}
  icoon="lijst"
>
  {#if items.length === 0}
    <p class="leeg">{t("herinneringen.leeg")}</p>
  {:else}
    <div class="acties">
      <button class="knop knop--primair" type="button" onclick={start}>
        {presentatie
          ? t("herinneringen.presentatie")
          : t("herinneringen.start")}
      </button>
      <button class="knop" type="button" onclick={exporteer}>
        {t("herinneringen.export")}
      </button>
    </div>

    {#if !presentatie}
      {#if oudere > 0}
        <p class="meta">{t("herinneringen.eerder", { aantal: oudere })}</p>
      {/if}
      <ol class="tijdlijn" aria-label={t("herinneringen.titel")}>
        {#each zichtbaar as item (item.id)}{@render moment(item)}{/each}
      </ol>
      {#if oudere > 0}
        <div class="acties">
          <button
            class="knop"
            type="button"
            onclick={() => (allesOpen = true)}
          >
            {t("herinneringen.alles", { aantal: items.length })}
          </button>
        </div>
      {/if}
    {/if}
  {/if}

  {#if toonMolboekjes && sessie?.status === "afgerond"}
    <MolboekjesOverzicht {sessie} {onExport} />
  {/if}
</Paneel>

{#if allesOpen}
  <div
    class="herinneringen-lijst"
    role="dialog"
    aria-modal="true"
    aria-labelledby="herinneringen-lijst-kop"
    tabindex="-1"
    bind:this={lijstDialoog}
  >
    <div class="herinneringen-lijst-inhoud herinneringen">
      <div class="lijst-kop">
        <h2 id="herinneringen-lijst-kop">{t("herinneringen.allesTitel")}</h2>
        <button
          class="knop"
          type="button"
          onclick={() => (allesOpen = false)}
        >{t("herinneringen.afterparty.sluit")}</button>
      </div>
      <ol class="tijdlijn" aria-label={t("herinneringen.titel")}>
        {#each items as item (item.id)}{@render moment(item)}{/each}
      </ol>
    </div>
  </div>
{/if}

{#if open && huidig}
  <div
    class="afterparty"
    role="dialog"
    aria-modal="true"
    aria-labelledby="afterparty-kop"
    tabindex="-1"
  >
    <div class="afterparty-inhoud" bind:this={dialoog} tabindex="-1">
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
