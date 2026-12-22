<script lang="ts">
  /**
   * Een meescrollende rij met alle panelen op deze pagina. Tijdens een avond sta
   * je zo in een tik bij de test, de timer of de kamercode.
   */
  import { t } from "../core/i18n";

  interface Item {
    titel: string;
    sectie: HTMLElement;
  }

  let items = $state.raw<Item[]>([]);

  function titelVan(kop: Element): string {
    const kopie = kop.cloneNode(true) as Element;
    for (const extra of kopie.querySelectorAll(".paneel-tip, [aria-hidden]")) {
      extra.remove();
    }
    return kopie.textContent?.trim() ?? "";
  }

  function lees(): void {
    const koppen = document.querySelectorAll("main section > .paneel-kop h2");
    const nieuw: Item[] = [];
    for (const kop of koppen) {
      const sectie = kop.closest("section");
      const titel = titelVan(kop);
      if (sectie && titel) nieuw.push({ titel, sectie });
    }
    const gelijk =
      nieuw.length === items.length &&
      nieuw.every(
        (item, index) =>
          item.sectie === items[index]?.sectie && item.titel === items[index]?.titel,
      );
    if (!gelijk) items = nieuw;
  }

  $effect(() => {
    const doel = document.querySelector("main");
    if (!doel) return;
    let beeld = 0;
    const plan = () => {
      cancelAnimationFrame(beeld);
      beeld = requestAnimationFrame(lees);
    };
    const kijker = new MutationObserver(plan);
    kijker.observe(doel, { childList: true, subtree: true });
    plan();
    return () => {
      kijker.disconnect();
      cancelAnimationFrame(beeld);
    };
  });

  function spring(sectie: HTMLElement): void {
    if (sectie.classList.contains("is-ingeklapt")) {
      sectie.querySelector<HTMLButtonElement>(".paneel-inklap")?.click();
    }
    const rustig = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    sectie.scrollIntoView({ behavior: rustig ? "auto" : "smooth", block: "start" });
  }
</script>

{#if items.length > 2}
  <nav class="paneel-balk" aria-label={t("paneelbalk.titel")}>
    <span class="paneel-balk-kop" aria-hidden="true">{t("paneelbalk.titel")}</span>
    <div class="paneel-balk-rij">
      {#each items as item (item.sectie)}
        <button type="button" onclick={() => spring(item.sectie)}>{item.titel}</button>
      {/each}
    </div>
  </nav>
{/if}

<style>
  .paneel-balk {
    position: sticky;
    inset-block-start: 0.5rem;
    z-index: 4;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    min-inline-size: 0;
    padding: 0.5rem 0.75rem;
    border-radius: 999px;
    background: linear-gradient(150deg, var(--nacht-licht), var(--nacht));
    box-shadow: 0 0.75rem 1.5rem -0.75rem var(--nacht);
  }

  .paneel-balk-kop {
    flex: 0 0 auto;
    padding-inline-start: 0.5rem;
    color: var(--goud);
    font-size: 0.85rem;
    font-weight: 800;
  }

  .paneel-balk-rij {
    display: flex;
    gap: 0.4rem;
    min-inline-size: 0;
    overflow-x: auto;
    padding: 0.2rem;
  }

  button {
    flex: 0 0 auto;
    min-block-size: 2.75rem;
    padding: 0.35rem 1rem;
    border: 0;
    border-radius: 999px;
    background: rgb(255 255 255 / 0.13);
    color: #fff;
    font: inherit;
    font-size: 0.9rem;
    font-weight: 800;
    cursor: pointer;
  }

  button:hover {
    background: var(--goud);
    color: #1d1230;
  }

  @media (max-width: 30rem) {
    .paneel-balk-kop {
      display: none;
    }
  }
</style>
