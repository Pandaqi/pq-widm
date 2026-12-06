<script lang="ts">
  import { onMount } from "svelte";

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
    <span class="trust-label">Pakketcode</span>
    <h2 id="trust-titel">{vraag}</h2>
    <p id="trust-uitleg">
      Deze code kan alles doen wat de app kan: de pagina aanpassen, gegevens op
      dit apparaat lezen en wijzigen, en het internet op gaan. Laad alleen
      pakketten van makers die je vertrouwt.
    </p>
    <div class="trust-acties">
      <button class="knop" type="button" onclick={() => onAntwoord(false)}>
        Annuleer
      </button>
      <button class="knop knop--primair" type="button" onclick={() => onAntwoord(true)}>
        Laad pakket
      </button>
    </div>
  </div>
</dialog>

<style>
  .trust-dialog {
    width: min(100% - 2rem, 34rem);
    padding: 0;
    border: 1px solid var(--kleur-rand);
    border-radius: 0.9rem;
    background: var(--kleur-paneel);
    color: var(--kleur-tekst);
    box-shadow: 0 1.5rem 4rem #000a;
  }

  .trust-dialog::backdrop {
    background: #050705cc;
  }

  .trust-inhoud {
    padding: 1.5rem;
  }

  .trust-label {
    color: var(--kleur-accent);
    font-family: var(--font-mono);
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
    color: var(--kleur-muted);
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
