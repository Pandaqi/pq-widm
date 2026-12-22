<script lang="ts">
  import "./teksten/spel-ui-lader";
  import { onMount } from "svelte";
  import { t } from "../core/i18n";
  import {
    BIBLIOTHEEK,
    bibliotheekCategorieen,
    bibliotheekSamenvatting,
    bibliotheekVoorLeeftijd,
    isLeeftijdsgroep,
    zoekBibliotheek,
    type BibliotheekKaart,
    type Leeftijdsgroep,
  } from "../core/bibliotheek";

  let zoek = $state("");
  let categorie = $state("");
  let leeftijd = $state<Leeftijdsgroep | "">("");
  let melding = $state("");
  let uitgeklapt = $state<string | null>(null);

  const categorieen = bibliotheekCategorieen();
  const samenvatting = bibliotheekSamenvatting();
  let basis = $derived(
    leeftijd ? bibliotheekVoorLeeftijd(leeftijd) : BIBLIOTHEEK,
  );
  let kaarten = $derived(
    zoekBibliotheek(zoek, categorie || undefined).filter((kaart) =>
      basis.some((item) => item.id === kaart.id),
    ),
  );

  onMount(() => {
    try {
      const bewaard = sessionStorage.getItem("pqwidm:leeftijd");
      if (isLeeftijdsgroep(bewaard)) leeftijd = bewaard;
    } catch {
      // De keuze uit de productietool geldt dan niet hier.
    }
  });

  function kiesLeeftijd(): void {
    try {
      if (leeftijd) sessionStorage.setItem("pqwidm:leeftijd", leeftijd);
      else sessionStorage.removeItem("pqwidm:leeftijd");
    } catch {
      // De filter werkt ook zonder bewaarde keuze.
    }
  }

  function beoordeelMoeilijkheid(kaart: BibliotheekKaart): string {
    return [
      t("spel.opdrachten.moeilijkheid.1"),
      t("spel.opdrachten.moeilijkheid.2"),
      t("spel.opdrachten.moeilijkheid.3"),
    ][kaart.moeilijkheid - 1] ?? "";
  }

  async function kopieer(tekst: string, label: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(tekst);
      melding = t("spel.opdrachten.gekopieerd", { label });
    } catch {
      melding = t("spel.opdrachten.kopieer.fout");
    }
  }
</script>

<section class="opdracht">
  <header class="kop pagina-toneel op-nacht">
    <div>
      <p class="meta">{t("spel.opdrachten.meta")}</p>
      <h1>{t("spel.opdrachten.titel")}</h1>
      <p>
        {t("spel.opdrachten.intro", {
          kaarten: samenvatting.kaarten,
          categorieen: samenvatting.categorieen,
        })}
      </p>
    </div>
  </header>

  <section class="paneel filters">
    <label class="veld">
      <span>{t("spel.opdrachten.zoeken")}</span>
      <input
        type="search"
        bind:value={zoek}
        placeholder={t("spel.opdrachten.zoek.placeholder")}
        autocomplete="off"
      />
    </label>
    <label class="veld">
      <span>{t("spel.opdrachten.categorie")}</span>
      <select bind:value={categorie}>
        <option value="">{t("spel.opdrachten.alle.categorieen")}</option>
        {#each categorieen as item (item.naam)}
          <option value={item.naam}>{item.naam} ({item.aantal})</option>
        {/each}
      </select>
    </label>
    <label class="veld">
      <span>{t("spel.opdrachten.leeftijd")}</span>
      <select bind:value={leeftijd} onchange={kiesLeeftijd}>
        <option value="">{t("spel.opdrachten.alle.leeftijden")}</option>
        <option value="8-12">{t("spel.opdrachten.leeftijd.8")}</option>
        <option value="12-16">{t("spel.opdrachten.leeftijd.12")}</option>
        <option value="16+">{t("spel.opdrachten.leeftijd.16")}</option>
        <option value="18+">{t("spel.opdrachten.leeftijd.18")}</option>
        <option value="familie">{t("spel.opdrachten.leeftijd.familie")}</option>
      </select>
    </label>
    <p class="meta">{t("spel.opdrachten.zichtbaar", { aantal: kaarten.length })}</p>
  </section>

  {#if melding}
    <p class="melding" role="status">{melding}</p>
  {/if}

  {#if kaarten.length === 0}
    <p class="paneel">{t("spel.opdrachten.leeg")}</p>
  {:else}
    <div class="kaarten">
      {#each kaarten as kaart (kaart.id)}
        <article class="kaart">
          <p class="meta">{t("spel.opdrachten.duur", {
            categorie: kaart.categorie,
            duur: kaart.duur,
          })}</p>
          <h2>{kaart.titel}</h2>
          <p>{kaart.uitleg}</p>
          <dl class="gegevens">
            <div><dt>{t("spel.opdrachten.spelers")}</dt><dd>{kaart.minSpelers}–{kaart.maxSpelers}</dd></div>
            <div><dt>{t("spel.opdrachten.moeilijkheid")}</dt><dd>{beoordeelMoeilijkheid(kaart)}</dd></div>
            <div><dt>{t("spel.opdrachten.begeleiding")}</dt><dd>{kaart.begeleiding}</dd></div>
            <div><dt>{t("spel.opdrachten.licentie")}</dt><dd>{kaart.licentie}</dd></div>
          </dl>
          <p class="materiaal">
            <strong>{t("spel.opdrachten.nodig", {
              materiaal: kaart.materiaal.join(", "),
            })}</strong>
          </p>
          <div class="tags">
            {#each kaart.tags as tag (tag)}
              <span class="tag">{tag}</span>
            {/each}
          </div>
          <button
            class="knop"
            type="button"
            onclick={() =>
              (uitgeklapt = uitgeklapt === kaart.id ? null : kaart.id)}
          >{uitgeklapt === kaart.id
            ? t("spel.opdrachten.verberg")
            : t("spel.opdrachten.bekijk")}</button>
          {#if uitgeklapt === kaart.id}
            <div class="fragment">
              <h3>{t("spel.opdrachten.fragment")}</h3>
              <pre>{kaart.fragment}</pre>
              <div class="acties">
                <button
                  class="knop knop--primair"
                  type="button"
                  onclick={() =>
                    kopieer(kaart.fragment, t("spel.opdrachten.fragment.label"))}
                >{t("spel.opdrachten.kopieer")}</button>
                <button
                  class="knop"
                  type="button"
                  onclick={() =>
                    kopieer(kaart.voorbeeld, t("spel.opdrachten.pakket.label"))}
                >{t("spel.opdrachten.kopieer.pakket")}</button>
              </div>
            </div>
          {/if}
        </article>
      {/each}
    </div>
  {/if}

  <p class="meta bron">
    {t("spel.opdrachten.bron", { aantal: BIBLIOTHEEK.length })}
  </p>
</section>

<style>
  .opdracht {
    display: grid;
    gap: 1.75rem;
    min-inline-size: 0;
  }

  .kop h1 {
    margin: 0.2rem 0 0.5rem;
    font-size: clamp(2rem, 5vw, 2.75rem);
  }

  .kop p {
    max-inline-size: 50rem;
    margin: 0;
  }

  .meta {
    color: var(--thema-tekst-zacht);
    font-size: 0.9rem;
  }

  .paneel {
    padding: clamp(1.25rem, 4vw, 2rem);
    border-inline-start: 4px solid var(--thema-accent);
    border-radius: 0.75rem;
    background: var(--thema-paneel);
  }

  .filters {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
    gap: 1rem;
    align-items: end;
  }

  .filters .meta {
    grid-column: 1 / -1;
    margin: 0;
  }

  .veld {
    display: grid;
    gap: 0.35rem;
    min-inline-size: 0;
  }

  .veld input,
  .veld select {
    inline-size: 100%;
    min-inline-size: 0;
    padding: 0.65rem 0.75rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.5rem;
    background: var(--thema-achtergrond);
    color: var(--thema-tekst);
    font: inherit;
  }

  .melding {
    margin: 0;
    font-weight: 600;
  }

  .kaarten {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 20rem), 1fr));
    gap: 1.25rem;
  }

  .kaart {
    display: grid;
    gap: 0.75rem;
    align-content: start;
    padding: clamp(1.1rem, 3vw, 1.6rem);
    border: 1px solid var(--thema-lijn);
    border-radius: 0.85rem;
    background: var(--thema-paneel);
    min-inline-size: 0;
  }

  .kaart h2 {
    margin: 0;
    font-size: clamp(1.3rem, 2.6vw, 1.55rem);
  }

  .kaart p {
    margin: 0;
  }

  .gegevens {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.6rem;
    margin: 0;
  }

  .gegevens div {
    display: grid;
    gap: 0.1rem;
  }

  .gegevens dt {
    color: var(--thema-tekst-zacht);
    font-size: 0.8rem;
  }

  .gegevens dd {
    margin: 0;
    font-weight: 600;
  }

  .materiaal {
    font-size: 0.95rem;
  }

  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }

  .tag {
    padding: 0.15rem 0.5rem;
    border-radius: 999px;
    background: var(--thema-accent-zacht);
    font-size: 0.8rem;
  }

  .fragment {
    display: grid;
    gap: 0.75rem;
    padding-block-start: 0.75rem;
    border-block-start: 1px solid var(--thema-lijn);
  }

  .fragment h3 {
    margin: 0;
    font-size: 1.1rem;
  }

  .fragment pre {
    max-block-size: 20rem;
    margin: 0;
    padding: 1rem;
    overflow: auto;
    border-radius: 0.5rem;
    background: var(--thema-achtergrond);
    font-family: var(--thema-mono, monospace);
    font-size: 0.85rem;
    white-space: pre;
  }

  .acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .bron {
    margin: 0;
  }

  @media (max-width: 480px) {
    .acties > * {
      flex: 1 1 100%;
    }
  }
</style>
