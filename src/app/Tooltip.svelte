<script lang="ts">
  import { tick, type Snippet } from "svelte";
  import { t } from "../core/i18n";
  import { BRAND } from "../brand";
  import { leesInstellingen } from "./instellingen";
  import "./teksten/kern-ui";
  import "./teksten/kern-ui-en-lader";

  interface Props {
    /** De uitleg die in het venster komt. */
    tekst: string;
    /** Optionele link naar de volledige uitleg. */
    docs?: string;
    /** Wat de vraagknop voorleest. */
    label?: string;
    /** Als je inhoud meegeeft, verschijnt de uitleg bij hover over die inhoud. */
    children?: Snippet;
  }

  let { tekst, docs, label, children }: Props = $props();

  let aan = $state(true);
  let open = $state(false);
  let anker = $state<HTMLElement>();
  let box = $state<HTMLElement>();
  let positie = $state({ top: 0, left: 0 });
  let hoverTimer: ReturnType<typeof setTimeout> | null = null;
  let klikOpen = $state(false);

  const isInhoud = $derived(Boolean(children));

  $effect(() => {
    aan = leesInstellingen().tooltips;
  });

  const docsDoel = $derived(
    docs ??
      anker?.closest<HTMLElement>("[data-docs]")?.dataset.docs ??
      BRAND.docs,
  );

  function wisTimer(): void {
    if (hoverTimer === null) return;
    clearTimeout(hoverTimer);
    hoverTimer = null;
  }

  function planOpen(vertraging = 260): void {
    if (!aan || open) return;
    wisTimer();
    hoverTimer = setTimeout(() => {
      hoverTimer = null;
      open = true;
    }, vertraging);
  }

  function sluit(): void {
    wisTimer();
    open = false;
    klikOpen = false;
  }

  function hoverStart(): void {
    planOpen(isInhoud ? 420 : 220);
  }

  function hoverStop(): void {
    if (klikOpen) return;
    wisTimer();
    if (isInhoud) open = false;
  }

  function klik(): void {
    if (!aan) return;
    klikOpen = !klikOpen;
    wisTimer();
    open = klikOpen;
  }

  function focusStart(): void {
    planOpen(120);
  }

  function focusStop(): void {
    if (!klikOpen) sluit();
  }

  /** Houdt het venster binnen het scherm. Links uitlijnen als er ruimte is. */
  async function meet(): Promise<void> {
    await tick();
    if (!anker || !box) return;
    const marge = 8;
    const scherm = window.innerWidth;
    const hoogteScherm = window.innerHeight;
    const doel = anker.getBoundingClientRect();
    const breed = Math.min(box.offsetWidth, scherm - marge * 2);
    const hoog = box.offsetHeight;
    let left = doel.left;
    if (left + breed > scherm - marge) left = scherm - marge - breed;
    if (left < marge) left = marge;
    let top = doel.bottom + 8;
    if (top + hoog > hoogteScherm - marge) {
      const boven = doel.top - hoog - 8;
      top = boven >= marge ? boven : Math.max(marge, hoogteScherm - marge - hoog);
    }
    positie = { top, left };
  }

  $effect(() => {
    if (!open) return;
    void meet();
    const bij = (): void => void meet();
    window.addEventListener("resize", bij);
    window.addEventListener("scroll", bij, true);
    return () => {
      window.removeEventListener("resize", bij);
      window.removeEventListener("scroll", bij, true);
    };
  });

  $effect(() => {
    if (!open) return;
    const escape = (event: KeyboardEvent): void => {
      if (event.key === "Escape") sluit();
    };
    const buiten = (event: PointerEvent): void => {
      if (!anker) return;
      if (event.target instanceof Node && anker.contains(event.target)) return;
      sluit();
    };
    window.addEventListener("keydown", escape);
    window.addEventListener("pointerdown", buiten);
    return () => {
      window.removeEventListener("keydown", escape);
      window.removeEventListener("pointerdown", buiten);
    };
  });
</script>

{#if aan}
  {#if isInhoud}
    <span
      class="tip tip--inhoud"
      role="presentation"
      bind:this={anker}
      onpointerenter={hoverStart}
      onpointerleave={hoverStop}
      onfocusin={focusStart}
      onfocusout={focusStop}
    >
      {@render children?.()}
      {#if open}
        <span
          class="tip-box tip-box--vast"
          role="tooltip"
          bind:this={box}
          style:top={`${positie.top}px`}
          style:left={`${positie.left}px`}
        >
          <span class="tip-tekst">{tekst}</span>
          {#if docsDoel}
            <a class="tip-link" href={docsDoel} target="_blank" rel="noreferrer">
              {t("kernui.tip.docs")}
            </a>
          {/if}
        </span>
      {/if}
    </span>
  {:else}
    <span class="tip" bind:this={anker}>
      <button
        class="tip-knop"
        type="button"
        aria-label={label ?? t("kernui.tip.uitleg")}
        aria-expanded={open}
        onpointerenter={hoverStart}
        onpointerleave={hoverStop}
        onfocus={focusStart}
        onblur={focusStop}
        onclick={klik}
      >
        ?
      </button>
      {#if open}
        <span
          class="tip-box tip-box--vast"
          role="tooltip"
          bind:this={box}
          style:top={`${positie.top}px`}
          style:left={`${positie.left}px`}
        >
          <span class="tip-tekst">{tekst}</span>
          {#if docsDoel}
            <a class="tip-link" href={docsDoel} target="_blank" rel="noreferrer">
              {t("kernui.tip.docs")}
            </a>
          {/if}
        </span>
      {/if}
    </span>
  {/if}
{/if}

<style>
  .tip {
    position: relative;
    display: inline-flex;
    vertical-align: middle;
  }

  .tip--inhoud {
    display: inline-flex;
    align-items: center;
    min-inline-size: 0;
  }

  .tip-knop {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: 1.35rem;
    block-size: 1.35rem;
    padding: 0;
    border: 1px solid var(--thema-lijn);
    border-radius: 999px;
    background: var(--thema-paneel-2);
    color: var(--thema-tekst-zwak);
    font-size: 0.8rem;
    font-weight: 700;
    line-height: 1;
    cursor: help;
  }

  .tip-knop:hover,
  .tip-knop:focus-visible,
  .tip-knop[aria-expanded="true"] {
    border-color: var(--thema-accent);
    color: var(--thema-tekst);
  }

  .tip-box {
    display: grid;
    gap: 0.5rem;
    inline-size: max-content;
    max-inline-size: min(22rem, calc(100vw - 1rem));
    padding: 0.75rem 0.85rem;
    border: 1px solid var(--thema-accent);
    border-radius: 0.5rem;
    background: var(--thema-paneel);
    color: var(--thema-tekst);
    box-shadow: 0 0.6rem 1.6rem rgb(0 0 0 / 0.35);
    font-size: 0.85rem;
    font-weight: 400;
    line-height: 1.5;
    text-align: start;
    white-space: normal;
  }

  .tip-box--vast {
    position: fixed;
    z-index: 70;
  }

  .tip-tekst {
    display: block;
  }

  .tip-link {
    font-size: 0.8rem;
  }
</style>
