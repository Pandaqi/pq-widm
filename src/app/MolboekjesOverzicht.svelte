<script lang="ts">
  import { t } from "../core/i18n";
  import type { WidmSessieBestand } from "../core/formaten/sessie";
  import {
    exporteerAlleMolboekjes,
    type MolboekjeState,
  } from "../core/molboekje";
  import { molboekjeSessieVanSessie } from "./molboekje-sessie";
  import { formatteerBedrag } from "../core/spelleider";
  import "./teksten/herinneringen";
  import "./teksten/herinneringen-en-lader";

  interface Props {
    sessie: WidmSessieBestand | null;
    onExport: (tekst: string) => void;
    /** Laat de eigen titel weg als het blok al in een paneel staat. */
    toonTitel?: boolean;
  }

  let { sessie, onExport, toonTitel = true }: Props = $props();

  const state = $derived<MolboekjeState | null>(
    sessie ? (molboekjeSessieVanSessie(sessie)?.state ?? null) : null,
  );
  const spelers = $derived(
    Object.entries(state?.boekjes ?? {}).map(([naam, verdachtes]) => {
      const notities = state?.notities?.[naam] ?? [];
      return {
        naam,
        verdachtes,
        notities,
        geld: notities.reduce((som, notitie) => som + notitie.geld, 0),
        stemmen: notities.filter((notitie) => Boolean(notitie.stem)).length,
      };
    }),
  );
  const totaal = $derived(
    spelers.reduce(
      (som, speler) => som + speler.verdachtes.length + speler.notities.length,
      0,
    ),
  );

  function exporteer(): void {
    if (!state) return;
    onExport(exporteerAlleMolboekjes(state));
  }
</script>

<section
  class="molboekjes"
  aria-labelledby={toonTitel ? "molboekjes-kop" : undefined}
  aria-label={toonTitel ? undefined : t("afterparty.molboekjes.titel")}
>
  <header class="molboekjes-kop">
    <div>
      {#if toonTitel}
        <span class="meta">{t("afterparty.molboekjes.meta")}</span>
        <h3 id="molboekjes-kop">{t("afterparty.molboekjes.titel")}</h3>
      {/if}
      <p class="meta">
        {t("afterparty.molboekjes.telling", {
          spelers: spelers.length,
          notities: totaal,
        })}
        · {t("afterparty.molboekjes.prive")}
      </p>
    </div>
    {#if totaal > 0}
      <button class="knop" type="button" onclick={exporteer}>
        {t("afterparty.molboekjes.export")}
      </button>
    {/if}
  </header>

  {#if spelers.length === 0 || totaal === 0}
    <p class="meta">{t("afterparty.molboekjes.leeg")}</p>
  {:else}
    <div class="boekjes">
      {#each spelers as speler (speler.naam)}
        <article class="boekje">
          <h4>{speler.naam}</h4>
          {#if speler.geld > 0 || speler.stemmen > 0}
            <p class="meta">
              {#if speler.geld > 0}
                {t("afterparty.molboekjes.geld", {
                  bedrag: formatteerBedrag(speler.geld),
                })}
              {/if}
              {#if speler.stemmen > 0}
                {t("afterparty.molboekjes.stemmen", {
                  aantal: speler.stemmen,
                })}
              {/if}
            </p>
          {/if}
          {#if speler.notities.length > 0}
            <div class="groep">
              <span class="meta">{t("afterparty.molboekjes.notities")}</span>
              <ul>
                {#each speler.notities as notitie (notitie.id)}
                  <li>
                    <p class="over">
                      {notitie.over || t("afterparty.molboekjes.heleAvond")}
                    </p>
                    <p class="meta">
                      {#if notitie.geld > 0}
                        {t("afterparty.molboekjes.geld", {
                          bedrag: formatteerBedrag(notitie.geld),
                        })}
                      {/if}
                      {#if notitie.stem}
                        {t("afterparty.molboekjes.stem", { stem: notitie.stem })}
                      {/if}
                    </p>
                  </li>
                {/each}
              </ul>
            </div>
          {/if}
          {#if speler.verdachtes.length > 0}
            <div class="groep">
              <span class="meta">{t("afterparty.molboekjes.verdenkingen")}</span>
              <ul>
                {#each speler.verdachtes as notitie (notitie.id)}
                  <li>
                    <p class="over">
                      {t("afterparty.molboekjes.ronde", {
                        nummer: notitie.ronde,
                      })}
                      · {notitie.verdachte}
                    </p>
                  </li>
                {/each}
              </ul>
            </div>
          {/if}
        </article>
      {/each}
    </div>
  {/if}
</section>

<style>
  .molboekjes {
    display: grid;
    gap: 1.25rem;
    min-inline-size: 0;
  }

  .molboekjes-kop {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
  }

  .molboekjes-kop div {
    display: grid;
    gap: 0.3rem;
    min-inline-size: 0;
  }

  h3 {
    margin: 0;
    font-size: clamp(1.25rem, 3vw, 1.45rem);
  }

  h4 {
    margin: 0;
    font-size: 1.08rem;
    overflow-wrap: anywhere;
  }

  .meta {
    margin: 0;
    color: var(--thema-tekst-zwak);
    font-size: 0.82rem;
  }

  .boekjes {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
    gap: 1rem;
  }

  .boekje {
    display: grid;
    gap: 0.85rem;
    padding: 1rem 1.1rem;
    border-left: 3px solid var(--thema-accent);
    border-radius: 0 0.6rem 0.6rem 0;
    background: var(--thema-paneel-2);
    min-inline-size: 0;
  }

  .groep {
    display: grid;
    gap: 0.4rem;
    min-inline-size: 0;
  }

  ul {
    display: grid;
    gap: 0.5rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li {
    display: grid;
    gap: 0.15rem;
    padding: 0.45rem 0.6rem;
    border-radius: 0.45rem;
    background: var(--thema-paneel);
    min-inline-size: 0;
  }

  li p {
    margin: 0;
    line-height: 1.45;
    overflow-wrap: anywhere;
  }

  .over {
    font-weight: 700;
  }

  .knop {
    min-block-size: 2.75rem;
  }
</style>
