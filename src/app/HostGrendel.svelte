<script lang="ts">
  import { onMount } from "svelte";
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
    titel = "Spelleider",
    uitleg = "Alleen de host opent deze stand.",
    niveau = 2,
    verwacht = "",
    onontgrendeld,
  }: Props = $props();

  let klaar = $state(false);
  let bestaat = $state(false);
  let code = $state("");
  let herhaal = $state("");
  let melding = $state("");

  onMount(() => {
    bestaat = Boolean(verwacht) || heeftHostcode();
    klaar = true;
  });

  function verstuur(): void {
    if (verwacht) {
      if (code.trim() !== verwacht.trim()) {
        melding = "Die hostcode klopt niet.";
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
        melding = "Er is al een hostcode. Voer die in.";
        return;
      }
      if (code !== herhaal) {
        melding = "De twee hostcodes zijn niet gelijk.";
        return;
      }
      if (!geldigeHostcode(code)) {
        melding = "Kies een hostcode van precies vier cijfers.";
        return;
      }
      if (!stelHostcodeIn(code)) {
        melding = "De hostcode kan niet worden bewaard in deze browser.";
        return;
      }
      bestaat = true;
      melding = "";
      onontgrendeld();
      return;
    }
    if (!hostcodeKlopt(code)) {
      melding = "Die hostcode klopt niet.";
      return;
    }
    melding = "";
    onontgrendeld();
  }
</script>

{#if klaar}
  <div class="grendel">
    {#if niveau === 3}
      <h3>{titel}</h3>
    {:else}
      <h2>{titel}</h2>
    {/if}
    <p>{uitleg}</p>
    <div class="velden">
      <label class="veld">
        <span>{bestaat ? "Hostcode" : "Nieuwe hostcode"}</span>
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
          <span>Herhaal hostcode</span>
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
        {bestaat ? "Ontgrendel" : "Hostcode instellen"}
      </button>
    </div>
    {#if !bestaat}
      <p class="let-op">
        Doe dit als eerste, voordat de telefoon rondgaat. Bewaar de code goed.
      </p>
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
