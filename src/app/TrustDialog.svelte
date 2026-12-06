<script lang="ts">
  import { onMount } from "svelte";
  import { t } from "../core/i18n";
  import { VERTROUWENSVRAAG } from "../core/trust";

  interface Props {
    vraag: string;
    onAntwoord: (antwoord: boolean) => void;
  }

  let { vraag, onAntwoord }: Props = $props();

  let dialoog: HTMLDialogElement;

  onMount(() => {
    if (dialoog && !dialoog.open) dialoog.showModal();
    const annuleer = (event: Event) => {
      event.preventDefault();
      onAntwoord(false);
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
  class="trust-dialog"
  aria-labelledby="trust-titel"
  aria-describedby="trust-uitleg"
>
  <div class="trust-inhoud">
    <span class="trust-label">{t("trust.label")}</span>
    <h2 id="trust-titel">{vraag === VERTROUWENSVRAAG ? t("trust.vraag") : vraag}</h2>
    <p id="trust-uitleg">{t("trust.uitleg")}</p>
    <div class="trust-acties">
      <button class="knop" type="button" onclick={() => onAntwoord(false)}>
        {t("trust.annuleer")}
      </button>
      <button class="knop knop--primair" type="button" onclick={() => onAntwoord(true)}>
        {t("trust.laad")}
      </button>
    </div>
  </div>
</dialog>

<style>
  .trust-dialog {
    width: min(100% - 2rem, 34rem);
    padding: 0;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.9rem;
    background: var(--thema-paneel);
    color: var(--thema-tekst);
    box-shadow: 0 1.5rem 4rem rgb(0 0 0 / 0.45);
  }

  .trust-dialog::backdrop {
    background: var(--thema-sluier);
  }

  .trust-inhoud {
    padding: 1.5rem;
  }

  .trust-label {
    color: var(--thema-accent);
    font-family: var(--thema-font-cijfers);
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  h2 {
    margin: 0.5rem 0 1rem;
    font-size: clamp(1.3rem, 5vw, 1.8rem);
    line-height: 1.2;
  }

  p {
    color: var(--thema-tekst-zwak);
    line-height: 1.6;
  }

  .trust-acties {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 0.5rem;
    margin-top: 1.5rem;
  }
</style>
