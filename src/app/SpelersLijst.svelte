<script lang="ts">
  import type { Snippet } from "svelte";

  export type SpelerBadgeToon = "neutraal" | "goed" | "fout" | "let";

  export interface SpelerBadge {
    tekst: string;
    toon?: SpelerBadgeToon;
    /** Toon de waarde als code, bijvoorbeeld een rolcodetaal. */
    code?: boolean;
    klasse?: string;
  }

  export interface SpelerRegel {
    naam: string;
    /** Een kleurnaam uit het pakket of een CSS-kleur. */
    kleur?: string;
    /** Korte tekst onder de naam, bijvoorbeeld een team of status. */
    detail?: string;
    /** Nummer of andere vaste markering voor de avatar. */
    nummer?: number | string;
    badges?: SpelerBadge[];
    afgevallen?: boolean;
    mol?: boolean;
    gekozen?: boolean;
    gedempt?: boolean;
    /** Extra klasse op de rij, voor bestaande tests en opmaak. */
    klasse?: string;
    /** Afwijkende toegankelijke naam voor de klikbare rij. */
    aria?: string;
  }

  interface Props {
    spelers: SpelerRegel[];
    variant?: "compact" | "normaal" | "groot";
    label?: string;
    onKies?: (naam: string) => void;
    /** Extra inhoud per rij, bijvoorbeeld tellers of een bestandsknop. */
    actie?: Snippet<[SpelerRegel, number]>;
  }

  let {
    spelers,
    variant = "normaal",
    label,
    onKies,
    actie,
  }: Props = $props();

  const KLEUREN: Record<string, string> = {
    rood: "#c0392b",
    groen: "#2e7d32",
    blauw: "#1565c0",
    geel: "#f2c14e",
    wit: "#ffffff",
    zwart: "#111111",
    grijs: "#8a8a8a",
    oranje: "#e67e22",
    paars: "#7b3fa0",
    turquoise: "#1abc9c",
  };

  function kleurVoor(kleur?: string): string {
    if (!kleur) return "var(--thema-accent)";
    return kleur.startsWith("#")
      ? kleur
      : (KLEUREN[kleur] ?? "var(--thema-accent)");
  }

  function initiaal(naam: string): string {
    return (naam.trim().charAt(0) || "?").toUpperCase();
  }

  
</script>

{#snippet rijInhoud(speler: SpelerRegel)}
  {#if speler.nummer !== undefined}
    <span class="speler-nummer" aria-hidden="true">{speler.nummer}</span>
  {/if}
  <span
    class="speler-avatar"
    style={`--speler-kleur: ${kleurVoor(speler.kleur)}`}
    aria-hidden="true"
  >{initiaal(speler.naam)}</span>
  <span class="speler-tekst">
    <span class="speler-naam">{speler.naam}</span>
    {#if speler.detail}
      <span class="speler-detail">{speler.detail}</span>
    {/if}
    {#if (speler.badges ?? []).length > 0}
      <span class="speler-badges">
        {#each speler.badges ?? [] as badge (badge.tekst)}
          {#if badge.code}
            <code class="speler-badge code {badge.toon ?? "neutraal"} {badge.klasse ?? ""}">{badge.tekst}</code>
          {:else}
            <span class="speler-badge {badge.toon ?? "neutraal"} {badge.klasse ?? ""}">{badge.tekst}</span>
          {/if}
        {/each}
      </span>
    {/if}
  </span>
{/snippet}

<ul
  class="spelers-lijst spelers-lijst--{variant}"
  data-spelersweergave="gedeeld"
  aria-label={label}
>
  {#each spelers as speler, index (speler.naam)}
    <li
      class="speler-rij {speler.klasse ?? ""}"
      class:is-af={speler.afgevallen}
      class:is-mol={speler.mol}
      class:is-gekozen={speler.gekozen}
      class:is-gedempt={speler.gedempt}
      data-speler={speler.naam}
    >
      {#if onKies}
        <button
          class="speler-main"
          type="button"
          aria-label={speler.aria}
          aria-pressed={speler.gekozen ?? false}
          onclick={() => onKies(speler.naam)}
        >
          {@render rijInhoud(speler)}
        </button>
      {:else}
        <div class="speler-main">
          {@render rijInhoud(speler)}
        </div>
      {/if}
      {#if actie}
        <div class="speler-actie">
          {@render actie(speler, index)}
        </div>
      {/if}
    </li>
  {/each}
</ul>

<style>
  .spelers-lijst {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
    gap: 0.65rem;
    inline-size: 100%;
    min-inline-size: 0;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .spelers-lijst--compact {
    grid-template-columns: minmax(0, 1fr);
    gap: 0.4rem;
  }

  .spelers-lijst--groot {
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 13.5rem), 1fr));
    gap: 0.8rem;
  }

  .speler-rij {
    --speler-kleur: var(--thema-accent);
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 0.55rem 0.75rem;
    min-inline-size: 0;
    padding: 0.75rem 0.85rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.65rem;
    background: var(--thema-paneel);
    color: var(--thema-tekst);
  }

  .speler-main {
    display: flex;
    align-items: center;
    gap: 0.7rem;
    min-inline-size: 0;
    inline-size: 100%;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: 0.45rem;
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: start;
  }

  button.speler-main {
    cursor: pointer;
  }

  button.speler-main:hover {
    background: color-mix(in srgb, var(--thema-accent) 8%, transparent);
  }

  button.speler-main:focus-visible {
    outline: 2px solid var(--thema-accent);
    outline-offset: 2px;
  }

  .speler-avatar {
    flex: none;
    display: grid;
    place-items: center;
    inline-size: 2.55rem;
    block-size: 2.55rem;
    border: 2px solid var(--speler-kleur);
    border-radius: 50%;
    background: color-mix(
      in srgb,
      var(--speler-kleur) 18%,
      var(--thema-paneel)
    );
    color: var(--thema-tekst);
    font-size: 1.1rem;
    font-weight: 800;
    line-height: 1;
  }

  .speler-tekst {
    display: grid;
    gap: 0.12rem;
    min-inline-size: 0;
  }

  .speler-naam {
    font-size: 1rem;
    font-weight: 650;
    line-height: 1.25;
    overflow-wrap: anywhere;
  }

  .speler-detail {
    color: var(--thema-tekst-zwak);
    font-size: 0.82rem;
    line-height: 1.35;
    overflow-wrap: anywhere;
  }

  .speler-badges {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
    margin-block-start: 0.15rem;
  }

  .speler-badge {
    padding: 0.1rem 0.42rem;
    border-radius: 999px;
    background: var(--thema-paneel-2);
    color: var(--thema-tekst-zwak);
    font-size: 0.7rem;
    font-weight: 700;
    line-height: 1.45;
    white-space: normal;
    overflow-wrap: anywhere;
  }

  .speler-badge.code {
    font-family: var(--thema-font-cijfers);
    letter-spacing: 0.12em;
    overflow-wrap: anywhere;
  }

  .speler-badge.goed {
    background: color-mix(in srgb, var(--thema-succes) 18%, transparent);
    color: var(--thema-succes);
  }

  .speler-badge.fout {
    background: color-mix(in srgb, var(--thema-gevaar) 18%, transparent);
    color: var(--thema-gevaar);
  }

  .speler-badge.let {
    background: color-mix(in srgb, var(--thema-waarschuwing) 18%, transparent);
    color: var(--thema-waarschuwing);
  }

  .speler-nummer {
    flex: none;
    inline-size: 1.35rem;
    color: var(--thema-tekst-zwak);
    font-family: var(--thema-font-cijfers);
    font-size: 0.78rem;
    font-variant-numeric: tabular-nums;
    text-align: center;
  }

  .speler-actie {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
    gap: 0.35rem;
    min-inline-size: 0;
  }

  .is-af .speler-naam {
    color: var(--thema-tekst-zwak);
    text-decoration: line-through;
  }

  .is-mol {
    border-color: var(--thema-accent);
  }

  .is-gekozen {
    border-color: var(--thema-accent);
    background: var(--thema-accent-zacht);
  }

  .is-gedempt {
    opacity: 0.72;
  }

  .spelers-lijst--compact .speler-rij {
    padding: 0.55rem 0.7rem;
  }

  .spelers-lijst--compact .speler-avatar {
    inline-size: 2.1rem;
    block-size: 2.1rem;
    font-size: 0.95rem;
  }

  .spelers-lijst--compact .speler-naam {
    font-size: 0.92rem;
  }

  .spelers-lijst--groot .speler-rij {
    padding: 0.9rem 1rem;
  }

  .spelers-lijst--groot .speler-avatar {
    inline-size: 3rem;
    block-size: 3rem;
    font-size: 1.3rem;
  }

  .spelers-lijst--groot .speler-naam {
    font-size: 1.08rem;
  }

  @media (max-width: 26rem) {
    .speler-rij {
      grid-template-columns: minmax(0, 1fr);
    }

    .speler-actie {
      grid-column: 1 / -1;
      justify-content: stretch;
    }

    .speler-actie :global(button) {
      flex: 1 1 auto;
    }
  }
</style>
