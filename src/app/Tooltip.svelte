<script lang="ts">
  import { t } from "../core/i18n";
  import { BRAND } from "../brand";
  import "./teksten/kern-ui";
  import "./teksten/kern-ui-en-lader";

  interface Props {
    /** De uitleg die in het venster komt. */
    tekst: string;
    /** Optionele link naar de volledige uitleg. */
    docs?: string;
    /** Wat de vraagknop voorleest. */
    label?: string;
  }

  let { tekst, docs, label }: Props = $props();

  let open = $state(false);
  let hover = $state(false);
  let wrapper: HTMLSpanElement | undefined = $state();

  const zichtbaar = $derived(open || hover);

  function sluitOpEscape(event: KeyboardEvent): void {
    if (event.key !== "Escape") return;
    open = false;
    hover = false;
  }

  function sluitBuiten(event: PointerEvent): void {
    if (!wrapper) return;
    if (event.target instanceof Node && wrapper.contains(event.target)) return;
    open = false;
    hover = false;
  }

  function klik(): void {
    open = !open;
    // Een klik is een bewuste keuze; hover mag die niet meteen overschrijven.
    hover = false;
  }

  const docsDoel = $derived(
    docs ??
      wrapper?.closest<HTMLElement>("[data-docs]")?.dataset.docs ??
      BRAND.docs,
  );

  $effect(() => {
    if (!zichtbaar) return;
    window.addEventListener("keydown", sluitOpEscape);
    window.addEventListener("pointerdown", sluitBuiten);
    return () => {
      window.removeEventListener("keydown", sluitOpEscape);
      window.removeEventListener("pointerdown", sluitBuiten);
    };
  });
</script>

<span class="tip" bind:this={wrapper}>
  <button
    class="tip-knop"
    type="button"
    aria-label={label ?? t("kernui.tip.uitleg")}
    aria-expanded={zichtbaar}
    onmouseenter={() => (hover = true)}
    onmouseleave={() => (hover = false)}
    onclick={klik}
  >
    ?
  </button>
  {#if zichtbaar}
    <span class="tip-box" role="tooltip">
      <span class="tip-tekst">{tekst}</span>
      <a
        class="tip-link"
        href={docsDoel}
        target="_blank"
        rel="noreferrer"
      >
        {t("kernui.tip.docs")}
      </a>
    </span>
  {/if}
</span>

<style>
  .tip {
    position: relative;
    display: inline-flex;
    vertical-align: middle;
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
    position: absolute;
    z-index: 40;
    inset-block-start: calc(100% + 0.45rem);
    inset-inline-end: 0;
    display: grid;
    gap: 0.5rem;
    inline-size: max-content;
    max-inline-size: min(22rem, 80vw);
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
  }

  .tip-tekst {
    display: block;
  }

  .tip-link {
    font-size: 0.8rem;
  }

  @media (max-width: 34rem) {
    .tip-box {
      position: fixed;
      inset: auto 1rem 1rem 1rem;
      max-inline-size: none;
    }
  }
</style>
