<script lang="ts">
  import "./teksten/media-ui-lader";
  import { onMount } from "svelte";
  import { t } from "../core/i18n";
  import {
    geldigeHostcode,
    heeftHostcode,
    hostcodeKlopt,
    stelHostcodeIn,
  } from "./hostcode";

  interface Props {
    titel?: string;
    uitleg?: string;
    niveau?: 2 | 3;
    /** Een vaste code uit het pakket. Die gaat voor de lokale code. */
    verwacht?: string;
    onontgrendeld: () => void;
  }

  let {
    titel = "",
    uitleg = "",
    niveau = 2,
    verwacht = "",
    onontgrendeld,
  }: Props = $props();

  let klaar = $state(false);
  let bestaat = $state(false);
  let code = $state("");
  let herhaal = $state("");
  let melding = $state("");

  let kopTitel = $derived(titel || t("media.grendel.titel"));
  let kopUitleg = $derived(uitleg || t("media.grendel.uitleg"));

  onMount(() => {
    bestaat = Boolean(verwacht) || heeftHostcode();
    klaar = true;
  });

  function verstuur(): void {
    if (verwacht) {
      if (code.trim() !== verwacht.trim()) {
        melding = t("media.grendel.fout.code");
        return;
      }
      melding = "";
      onontgrendeld();
      return;
    }
    if (!bestaat) {
      // Een andere tab kan intussen een code hebben gezet. Overschrijf die niet.
      if (heeftHostcode()) {
        bestaat = true;
        melding = t("media.grendel.fout.bestaat");
        return;
      }
      if (code !== herhaal) {
        melding = t("media.grendel.fout.gelijk");
        return;
      }
      if (!geldigeHostcode(code)) {
        melding = t("media.grendel.fout.vierCijfers");
        return;
      }
      if (!stelHostcodeIn(code)) {
        melding = t("media.grendel.fout.opslag");
        return;
      }
      bestaat = true;
      melding = "";
      onontgrendeld();
      return;
    }
    if (!hostcodeKlopt(code)) {
      melding = t("media.grendel.fout.code");
      return;
    }
    melding = "";
    onontgrendeld();
  }
</script>

{#if klaar}
  <div class="grendel">
    {#if niveau === 3}
      <h3>{kopTitel}</h3>
    {:else}
      <h2>{kopTitel}</h2>
    {/if}
    <p>{kopUitleg}</p>
    <div class="velden">
      <label class="veld">
        <span>{bestaat ? t("media.grendel.hostcode") : t("media.grendel.nieuweHostcode")}</span>
        <input
          type="password"
          inputmode="numeric"
          autocomplete="off"
          maxlength="4"
          bind:value={code}
          onkeydown={(event) => {
            if (event.key === "Enter") verstuur();
          }}
        />
      </label>
      {#if !bestaat}
        <label class="veld">
          <span>{t("media.grendel.herhaal")}</span>
          <input
            type="password"
            inputmode="numeric"
            autocomplete="off"
            maxlength="4"
            bind:value={herhaal}
            onkeydown={(event) => {
              if (event.key === "Enter") verstuur();
            }}
          />
        </label>
      {/if}
    </div>
    <div class="acties">
      <button class="knop knop--primair" type="button" onclick={verstuur}>
        {bestaat ? t("media.grendel.ontgrendel") : t("media.grendel.instellen")}
      </button>
    </div>
    {#if !bestaat}
      <p class="let-op">{t("media.grendel.letOp")}</p>
    {/if}
    {#if melding}
      <p class="melding" role="status">{melding}</p>
    {/if}
  </div>
{/if}

<style>
  .grendel {
    display: grid;
    gap: 1rem;
    min-inline-size: 0;
  }

  .grendel h2,
  .grendel h3 {
    margin: 0;
  }

  .grendel h2 {
    font-size: clamp(1.4rem, 3vw, 1.8rem);
  }

  .grendel h3 {
    font-size: 1.15rem;
  }

  .grendel p {
    margin: 0;
    max-inline-size: 42rem;
  }

  .velden {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 10rem), 1fr));
    gap: 1rem;
    align-items: end;
  }

  .veld {
    display: grid;
    gap: 0.35rem;
    min-inline-size: 0;
  }

  .veld input {
    inline-size: 100%;
    min-inline-size: 0;
    padding: 0.7rem 0.8rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.5rem;
    background: var(--thema-achtergrond);
    color: var(--thema-tekst);
    font: inherit;
  }

  .acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.65rem;
  }

  .let-op,
  .melding {
    font-weight: 600;
  }
</style>
