<script lang="ts">
  import type { Snippet } from "svelte";
  import { t } from "../core/i18n";
  import "./teksten/schermen";
  import "./teksten/schermen-en-lader";

  interface Props {
    volledig: boolean;
    wacht?: boolean;
    onKlik: () => void;
    onVolledig: () => void;
    children: Snippet;
  }

  let {
    volledig,
    wacht = false,
    onKlik,
    onVolledig,
    children,
  }: Props = $props();

  function toets(event: KeyboardEvent): void {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onKlik();
  }
</script>

<div
  class="projectie"
  class:is-volledig={volledig}
  role="button"
  tabindex="0"
  aria-label={t("schermen.volledig")}
  onclick={onKlik}
  onkeydown={toets}
>
  {@render children()}
  {#if wacht}
    <p class="projectie-wacht" role="status">{t("schermen.wacht")}</p>
  {/if}
</div>
{#if !volledig}
  <div class="projectie-hint">
    <span>{t("schermen.volledig.hint")}</span>
    <button class="knop knop--primair" type="button" onclick={onVolledig}>
      {t("schermen.volledig")}
    </button>
  </div>
{/if}

<style>
  .projectie {
    position: relative;
    display: flex;
    inline-size: 100%;
    min-block-size: 100vh;
    background: var(--thema-scherm-achtergrond);
    cursor: pointer;
  }

  .projectie.is-volledig {
    cursor: none;
  }

  .projectie-wacht {
    position: absolute;
    inset-inline: 0;
    inset-block-end: 1.5rem;
    margin: 0 auto;
    inline-size: fit-content;
    padding: 0.5rem 1.1rem;
    border-radius: 999px;
    background: color-mix(in srgb, var(--thema-scherm-achtergrond) 80%, #ffffff);
    color: var(--thema-scherm-tekst);
    font-size: 0.95rem;
    text-align: center;
  }

  .projectie-hint {
    position: fixed;
    inset-block-end: 1rem;
    inset-inline: 1rem;
    z-index: 5;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    padding: 0.75rem 1rem;
    border-radius: 0.75rem;
    background: color-mix(in srgb, var(--thema-scherm-achtergrond) 88%, #ffffff);
    color: var(--thema-scherm-tekst);
  }

  .projectie-hint span {
    font-size: 0.9rem;
  }

  @media (max-width: 30rem) {
    .projectie-hint {
      inset-inline: 0.5rem;
      inset-block-end: 0.5rem;
    }
  }
</style>
