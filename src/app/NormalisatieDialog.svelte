<script lang="ts">
  import { onMount } from "svelte";
  import { t } from "../core/i18n";
  import type { NormalisatieVerschil } from "../core/widm";

  interface Props {
    verschillen: NormalisatieVerschil[];
    onBevestig: () => void;
    onAnnuleer: () => void;
  }

  let { verschillen, onBevestig, onAnnuleer }: Props = $props();

  let dialoog: HTMLDialogElement;

  onMount(() => {
    if (dialoog && !dialoog.open) dialoog.showModal();
    const annuleer = (event: Event) => {
      event.preventDefault();
      onAnnuleer();
    };
    dialoog?.addEventListener("cancel", annuleer);
    dialoog?.querySelector<HTMLButtonElement>("button")?.focus();

    return () => {
      dialoog?.removeEventListener("cancel", annuleer);
      if (dialoog?.open) dialoog.close();
    };
  });
</script>

<dialog
  bind:this={dialoog}
  class="norm-dialog"
  aria-labelledby="norm-titel"
  aria-describedby="norm-uitleg"
>
  <div class="norm-inhoud">
    <h2 id="norm-titel">{t("norm.titel")}</h2>
    <p id="norm-uitleg">{t("norm.uitleg")}</p>

    <ul class="norm-lijst">
      {#each verschillen as verschil (verschil.soort)}
        <li>
          <strong>{t(`norm.soort.${verschil.soort}`)}</strong>
          <span>{t("norm.aantal", { aantal: verschil.aantal })}</span>
          {#if verschil.voorbeelden.length > 0}
            <ul class="norm-voorbeelden">
              {#each verschil.voorbeelden as regel (regel)}
                <li><code>{regel}</code></li>
              {/each}
            </ul>
          {/if}
        </li>
      {/each}
    </ul>

    <div class="norm-acties">
      <button class="knop" type="button" onclick={onAnnuleer}>
        {t("norm.annuleer")}
      </button>
      <button class="knop knop--primair" type="button" onclick={onBevestig}>
        {t("norm.doorgaan")}
      </button>
    </div>
  </div>
</dialog>

<style>
  .norm-dialog {
    width: min(100% - 2rem, 40rem);
    max-block-size: min(90vh, 44rem);
    padding: 0;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.9rem;
    background: var(--thema-paneel);
    color: var(--thema-tekst);
    box-shadow: 0 1.5rem 4rem rgb(0 0 0 / 0.45);
  }

  .norm-dialog::backdrop {
    background: var(--thema-sluier);
  }

  .norm-inhoud {
    padding: 1.5rem;
  }

  h2 {
    margin: 0 0 0.75rem;
    font-size: clamp(1.25rem, 4vw, 1.6rem);
    line-height: 1.2;
  }

  p {
    margin: 0;
    color: var(--thema-tekst-zwak);
    line-height: 1.6;
  }

  .norm-lijst {
    display: grid;
    gap: 0.8rem;
    margin: 1.25rem 0;
    padding-inline-start: 1.1rem;
  }

  .norm-lijst > li > span {
    margin-inline-start: 0.35rem;
    color: var(--thema-tekst-zwak);
  }

  .norm-voorbeelden {
    margin: 0.35rem 0 0;
    padding-inline-start: 1rem;
    color: var(--thema-tekst-zwak);
  }

  .norm-voorbeelden code {
    font-family: var(--thema-font-cijfers);
    font-size: 0.85rem;
  }

  .norm-acties {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 0.5rem;
    margin-top: 1.5rem;
  }
</style>
