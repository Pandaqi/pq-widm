<script lang="ts">
  import "./teksten/media-ui-lader";
  import { BRAND } from "../brand";
  import { t, type BerichtSleutel } from "../core/i18n";

  const BRON = "https://github.com/pandaqi/pq-widm";
  const LICENTIES = `${BRON}/blob/main/LICENTIES.md`;

  const onderdelen: Array<{
    naam: BerichtSleutel;
    licentie: string;
    uitleg: BerichtSleutel;
  }> = [
    {
      naam: "media.over.onderdeel.code",
      licentie: "MIT",
      uitleg: "media.over.onderdeel.code.uitleg",
    },
    {
      naam: "media.over.onderdeel.docs",
      licentie: "CC BY-SA 4.0",
      uitleg: "media.over.onderdeel.docs.uitleg",
    },
    {
      naam: "media.over.onderdeel.themas",
      licentie: "MIT",
      uitleg: "media.over.onderdeel.themas.uitleg",
    },
  ];
</script>

<section class="over-project" aria-labelledby="over-project-kop">
  <h2 id="over-project-kop">{t("media.over.titel")}</h2>
  <p>{t("media.over.tekst", { naam: BRAND.name })}</p>

  <ul class="licenties">
    {#each onderdelen as onderdeel (onderdeel.naam)}
      <li>
        <strong>{t(onderdeel.naam)}</strong>
        <span class="licentie">{onderdeel.licentie}</span>
        <span class="muted">{t(onderdeel.uitleg)}</span>
      </li>
    {/each}
  </ul>

  <p class="muted">{t("media.over.disclaimer")}</p>

  <p class="links">
    <a href={BRON}>{t("media.over.bron")}</a>
    <a href={LICENTIES}>{t("media.over.licenties")}</a>
  </p>
</section>

<style>
  .over-project {
    display: grid;
    gap: 0.75rem;
    min-inline-size: 0;
    padding: 1.25rem;
    border-inline-start: 4px solid var(--thema-accent);
    border-radius: 0.75rem;
    background: var(--thema-paneel-2);
  }

  .over-project h2 {
    margin: 0;
    font-size: 1.15rem;
  }

  .over-project p {
    margin: 0;
    line-height: 1.6;
  }

  .licenties {
    display: grid;
    gap: 0.6rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .licenties li {
    display: grid;
    gap: 0.15rem;
    min-inline-size: 0;
  }

  .licentie {
    color: var(--thema-accent);
    font-family: var(--thema-font-cijfers);
    font-size: 0.85rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .muted {
    color: var(--thema-tekst-zwak);
  }

  .links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1.25rem;
  }

  .links a {
    color: var(--thema-accent);
  }
</style>
