<script lang="ts">
  import { t, type BerichtSleutel } from "../core/i18n";
  import { BRAND } from "../brand";
  import "./teksten/help";
  import "./teksten/help-en-lader";
  import { linkVoor, volgLink } from "./router";

  const HUB = { naam: "hub" } as const;
  const STAPPEN = [1, 2, 3, 4, 5] as const;
  const VRAGEN = ["telefoon", "scherm", "geluid", "internet", "kwijt", "gelijk"] as const;
  const TOETSEN = [
    ["spatie", "Spatie"],
    ["terug", "←"],
    ["zwart", "B"],
    ["pauze", "P"],
    ["stop", "Ctrl + ."],
  ] as const;

  const tekst = (sleutel: string) => t(sleutel as BerichtSleutel);
</script>

<section class="hulp" aria-labelledby="hulp-kop">
  <header class="pagina-toneel">
    <h1 id="hulp-kop">{t("app.help.titel")}</h1>
    <p>{t("app.help.tekst")}</p>
  </header>

  <div class="hulp-blok">
    <h2>{t("app.help.avond")}</h2>
    <ol class="hulp-stappen">
      {#each STAPPEN as nummer (nummer)}
        <li class="hulp-stap">
          <span class="hulp-nummer" aria-hidden="true">{nummer}</span>
          <div>
            <h3>{tekst(`app.help.stap.${nummer}.titel`)}</h3>
            <p>{tekst(`app.help.stap.${nummer}.tekst`)}</p>
          </div>
        </li>
      {/each}
    </ol>
  </div>

  <div class="hulp-blok">
    <h2>{t("app.help.mis")}</h2>
    {#each VRAGEN as vraag (vraag)}
      <details class="hulp-vraag">
        <summary>{tekst(`app.help.vraag.${vraag}`)}</summary>
        <p>{tekst(`app.help.antwoord.${vraag}`)}</p>
      </details>
    {/each}
  </div>

  <div class="hulp-blok">
    <h2>{t("app.help.toetsen")}</h2>
    <dl class="hulp-toetsen">
      {#each TOETSEN as [sleutel, toets] (sleutel)}
        <div>
          <dt><kbd>{toets}</kbd></dt>
          <dd>{tekst(`app.help.toets.${sleutel}`)}</dd>
        </div>
      {/each}
    </dl>
  </div>

  <div class="acties">
    <a class="knop knop--primair" href={linkVoor(HUB)} onclick={(event) => volgLink(event, HUB)}>
      {t("placeholder.back")}
    </a>
    <a class="knop" href={BRAND.docs} target="_blank" rel="noreferrer">
      {t("app.help.docs")}
    </a>
  </div>
</section>

<style>
  .hulp {
    display: grid;
    gap: 2.5rem;
    inline-size: 100%;
    max-inline-size: 48rem;
    min-inline-size: 0;
    margin-inline: auto;
  }

  .hulp-blok {
    display: grid;
    gap: 0.9rem;
    min-inline-size: 0;
  }

  h2,
  h3,
  p {
    margin: 0;
  }

  .hulp-stappen {
    display: grid;
    gap: 0.9rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .hulp-stap {
    --kleur: var(--thema-accent);
    display: flex;
    gap: 1rem;
    padding: 1.25rem;
    border-inline-start: 0.4rem solid var(--kleur);
    border-radius: 1.1rem;
    background: var(--thema-paneel);
    box-shadow: var(--zweef);
  }

  .hulp-stap:nth-child(3n + 2) {
    --kleur: var(--koraal);
  }

  .hulp-stap:nth-child(3n) {
    --kleur: var(--goud);
  }

  .hulp-nummer {
    display: grid;
    flex: 0 0 2.5rem;
    place-items: center;
    block-size: 2.5rem;
    border-radius: 50%;
    background: var(--kleur);
    color: #fff;
    font-weight: 900;
  }

  .hulp-stap:nth-child(3n) .hulp-nummer {
    color: #1d1230;
  }

  .hulp-vraag {
    padding: 0.6rem 1.25rem;
    border-radius: 1.1rem;
    background: var(--thema-paneel-2);
  }

  .hulp-vraag p {
    padding-block-end: 0.75rem;
  }

  .hulp-toetsen {
    display: grid;
    gap: 0.5rem;
    margin: 0;
  }

  .hulp-toetsen div {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  dt {
    flex: 0 0 6rem;
  }

  dd {
    margin: 0;
  }

  kbd {
    display: inline-block;
    padding: 0.25rem 0.7rem;
    border: 1px solid var(--thema-lijn);
    border-block-end-width: 3px;
    border-radius: 0.5rem;
    background: var(--thema-paneel);
    font-family: var(--thema-font-cijfers);
  }
</style>
