<script lang="ts">
  import { untrack, type Snippet } from "svelte";
  import { t } from "../core/i18n";
  import { docsVoorKop, docsVoorRoute } from "./docs-links";
  import { leesInstellingen } from "./instellingen";
  import Icoon from "./Icoon.svelte";
  import type { IcoonNaam } from "./iconen";
  import {
    bewaarPaneelStand,
    huidigePaneelSleutels,
    leesPaneelStand,
    maakPaneelSleutel,
    schoneKoptekst,
  } from "./panelen";

  interface Props {
    titel: string;
    /** Kleine kop boven de titel. Verdwijnt als hij hetzelfde zegt. */
    boven?: string;
    /** Id van de grote kop, ook gebruikt voor aria-labelledby. */
    id?: string;
    /** Id van de section zelf. */
    paneelId?: string;
    /** Extra klassen voor de section. */
    klasse?: string;
    /** Icoon voor de titel. Zo zie je meteen wat dit paneel doet. */
    icoon?: IcoonNaam;
    /** Uitleg die achter de vraagknop verdwijnt. */
    uitleg?: string;
    /** Eén uitnodigende regel op een dicht paneel. De hele tegel opent dan. */
    lokker?: string;
    /** Documentatielink achter de uitleg. */
    docs?: string;
    /** Een paneel dat dicht begint tot de gebruiker het opent. */
    standaardDicht?: boolean;
    /** Opent het paneel opnieuw zodra deze waarde waar wordt. */
    forceerOpen?: boolean;
    /** Grote kop als h3 in plaats van h2. */
    niveau?: 2 | 3;
    /** Knoppen of status rechts in de kop. */
    acties?: Snippet;
    children: Snippet;
  }

  let {
    titel,
    boven = "",
    id,
    paneelId,
    klasse = "",
    icoon,
    uitleg = "",
    lokker = "",
    docs = "",
    standaardDicht = false,
    forceerOpen = false,
    niveau = 2,
    acties,
    children,
  }: Props = $props();

  const toonBoven = $derived(
    Boolean(boven) && schoneKoptekst(boven) !== schoneKoptekst(titel),
  );
  const docsLink = $derived(
    docs ||
      (typeof window === "undefined"
        ? ""
        : (docsVoorKop(id) ?? docsVoorRoute(window.location.pathname))),
  );

  let sleutel = $state(
    untrack(() =>
      typeof document === "undefined"
        ? ""
        : maakPaneelSleutel(
            window.location.pathname,
            id || titel,
            huidigePaneelSleutels(),
          ),
    ),
  );
  let dicht = $state(
    untrack(() =>
      typeof document === "undefined"
        ? standaardDicht
        : leesPaneelStand(sleutel, standaardDicht),
    ),
  );
  let tipOpen = $state(
    untrack(() => leesInstellingen().uitlegOpen && Boolean(uitleg)),
  );

  const debug =
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).has("panelen-debug");

  $effect(() => {
    if (!forceerOpen) return;
    dicht = false;
    bewaarPaneelStand(sleutel, false);
  });

  function wissel(): void {
    dicht = !dicht;
    bewaarPaneelStand(sleutel, dicht);
  }

  function wisselTip(): void {
    tipOpen = !tipOpen;
  }

  function buiten(event: PointerEvent): void {
    if (event.target instanceof Element && event.target.closest(".paneel-tip")) {
      return;
    }
    tipOpen = false;
  }

  function escape(event: KeyboardEvent): void {
    if (event.key === "Escape") tipOpen = false;
  }

  $effect(() => {
    document.addEventListener("pointerdown", buiten);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", buiten);
      document.removeEventListener("keydown", escape);
    };
  });
</script>

<section
  id={paneelId}
  class={klasse}
  class:is-ingeklapt={dicht}
  data-paneel-sleutel={sleutel || undefined}
  data-paneel-gemeten="1"
  data-paneel-metingen={debug ? "1" : undefined}
  aria-labelledby={id}
>
  <header class="paneel-kop">
    <div class="paneel-kop-tekst">
      {#if toonBoven}<span class="meta">{boven}</span>{/if}
      <svelte:element
        this={niveau === 3 ? "h3" : "h2"}
        id={id}
        aria-labelledby={id ? `${id}-titel` : undefined}
      >
        {#if icoon}
          <span class="paneel-icoon" aria-hidden="true"
            ><Icoon naam={icoon} maat={niveau === 3 ? 18 : 22} /></span
          >
        {/if}
        <span id={id ? `${id}-titel` : undefined}>{titel}</span>
        {#if uitleg}
          <span class="paneel-tip paneel-tip--titel">
            <button
              type="button"
              class="paneel-tip-knop"
              aria-label={t("kernui.tip.uitleg")}
              aria-expanded={tipOpen}
              onclick={wisselTip}>?</button
            >
            <span class="paneel-tip-box" role="tooltip" hidden={!tipOpen}>
              <span>{uitleg}</span>
              {#if docsLink}
                <a href={docsLink} target="_blank" rel="noreferrer"
                  >{t("kernui.tip.docs")}</a
                >
              {/if}
            </span>
          </span>
        {/if}
      </svelte:element>
    </div>
    {#if acties}{@render acties()}{/if}
    <button
      type="button"
      class="paneel-inklap"
      aria-expanded={!dicht}
      aria-label={dicht
        ? t("kernui.paneel.uitklappen")
        : t("kernui.paneel.inklappen")}
      title={dicht
        ? t("kernui.paneel.uitklappen")
        : t("kernui.paneel.inklappen")}
      onclick={wissel}>{dicht ? "▼" : "▲"}</button
    >
  </header>
  {#if lokker && dicht}
    <p class="paneel-lokker">{lokker}</p>
  {/if}
  <div class="paneel-inhoud" hidden={dicht}>
    {@render children()}
  </div>
</section>

<style>
  .paneel-kop h2 {
    margin: 0;
    font-size: clamp(1.4rem, 3vw, 1.75rem);
    line-height: 1.2;
  }

  .paneel-kop h3 {
    margin: 0;
    font-size: clamp(1.15rem, 2.4vw, 1.3rem);
    line-height: 1.2;
  }

  .paneel-icoon {
    display: inline-flex;
    align-items: center;
    margin-inline-end: 0.5rem;
    color: var(--thema-accent);
    vertical-align: -0.12em;
  }
</style>
