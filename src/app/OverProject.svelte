<script lang="ts">
  import { BRAND } from "../brand";

  const BRON = "https://github.com/pandaqi/pq-widm";
  const LICENTIES = `${BRON}/blob/main/LICENTIES.md`;

  const onderdelen = [
    {
      naam: "Code, engine en scripts",
      licentie: "MIT",
      uitleg: "Je mag de code gebruiken, aanpassen en delen.",
    },
    {
      naam: "Documentatie en voorbeeldpakketten",
      licentie: "CC BY-SA 4.0",
      uitleg: "Je mag ze delen en verbeteren, met naamsvermelding.",
    },
    {
      naam: "Ingesloten thema's",
      licentie: "MIT voor de code",
      uitleg: "Letters en beelden hebben hun eigen herkomst.",
    },
  ];
</script>

<section class="over-project" aria-labelledby="over-project-kop">
  <h2 id="over-project-kop">Over dit project</h2>
  <p>
    {BRAND.name} is gratis en open source. Je hebt geen account nodig. Je
    gegevens blijven op je apparaat. Bij verbinding tussen apparaten zien
    deelnemers elkaars IP-adres, zoals bij elke directe verbinding. De app
    gebruikt geen tracking en geen analytics.
  </p>

  <ul class="licenties">
    {#each onderdelen as onderdeel (onderdeel.naam)}
      <li>
        <strong>{onderdeel.naam}</strong>
        <span class="licentie">{onderdeel.licentie}</span>
        <span class="muted">{onderdeel.uitleg}</span>
      </li>
    {/each}
  </ul>

  <p class="muted">{BRAND.disclaimer}</p>

  <p class="links">
    <a href={BRON}>De broncode op GitHub</a>
    <a href={LICENTIES}>Alle licenties en herkomst</a>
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
