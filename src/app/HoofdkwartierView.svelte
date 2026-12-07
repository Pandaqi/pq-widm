<script lang="ts">
  import { t } from "../core/i18n";
  import {
    hoofdkwartierDefinitieVanWaarden,
    type HoofdkwartierDefinitie,
  } from "../core/hoofdkwartier";
  import { linkVoor, volgLink } from "./router";
  import "../tools/hoofdkwartier/teksten";

  interface Props {
    waarden: Record<string, unknown>;
  }

  let { waarden }: Props = $props();

  const definitie = $derived<HoofdkwartierDefinitie>(
    hoofdkwartierDefinitieVanWaarden(waarden, {
      toolId: "hoofdkwartier",
      toolNaam: "Hoofdkwartier",
      naam: "Hoofdkwartier",
    }),
  );
</script>

<section class="hq-view" aria-labelledby="hq-view-kop">
  <span class="meta">{t("hoofdkwartier.meta")}</span>
  <h1 id="hq-view-kop">{t("hoofdkwartier.view.titel")}</h1>
  <p class="tool-intro">{t("hoofdkwartier.view.intro")}</p>

  <div class="kaart">
    <h2>{definitie.naam}</h2>
    <dl class="gegevens">
      <div>
        <dt>{t("hoofdkwartier.view.kanalen")}</dt>
        <dd>{definitie.kanalen.length}</dd>
      </div>
      <div>
        <dt>{t("hoofdkwartier.view.video")}</dt>
        <dd>{definitie.video ? "Ja" : "Nee"}</dd>
      </div>
      <div>
        <dt>{t("hoofdkwartier.view.audio")}</dt>
        <dd>{definitie.audio ? "Ja" : "Nee"}</dd>
      </div>
      <div>
        <dt>{t("hoofdkwartier.view.opnemen")}</dt>
        <dd>{definitie.opnemen ? "Ja" : "Nee"}</dd>
      </div>
      <div>
        <dt>{t("hoofdkwartier.view.kwaliteit")}</dt>
        <dd>{definitie.kwaliteit}</dd>
      </div>
    </dl>
    {#if definitie.problemen.length > 0}
      <p class="waarschuwing">{definitie.problemen[0]}</p>
    {/if}
    <p>{t("hoofdkwartier.view.uitleg")}</p>
    <a
      class="knop knop--primair"
      href={linkVoor({ naam: "spelleider" })}
      onclick={(event) => volgLink(event, { naam: "spelleider" })}
    >{t("hoofdkwartier.view.start")}</a>
  </div>

  <div class="kaart hq-kanalen">
    <h2>{t("hoofdkwartier.view.kanalen")}</h2>
    <ul>
      {#each definitie.kanalen as kanaal (kanaal.id)}
        <li style={`--kanaal-kleur:${kanaal.kleur}`}>
          <strong>{kanaal.naam}</strong>
          <span class="meta">
            {kanaal.bron} · {kanaal.camera ? t("hoofdkwartier.view.video") : ""}
            {kanaal.audio ? ` · ${t("hoofdkwartier.view.audio")}` : ""}
            {kanaal.opnemen ? ` · ${t("hoofdkwartier.view.opnemen")}` : ""}
          </span>
          {#if kanaal.notitie}
            <p>{kanaal.notitie}</p>
          {/if}
        </li>
      {/each}
    </ul>
    <p class="techniek">{t("hoofdkwartier.view.techniek")}</p>
  </div>
</section>

<style>
  .hq-view {
    display: grid;
    gap: 1.75rem;
    max-inline-size: 48rem;
    min-inline-size: 0;
  }

  h1 {
    margin: 0;
    font-size: clamp(2rem, 5vw, 2.8rem);
  }

  h2 {
    margin: 0;
    font-size: 1.5rem;
  }

  .meta {
    color: var(--thema-accent);
    font-family: var(--thema-font-cijfers);
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .tool-intro {
    margin: 0;
    max-inline-size: 36rem;
    line-height: 1.6;
    color: var(--thema-tekst-zwak);
  }

  .gegevens {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 10rem), 1fr));
    gap: 0.75rem;
    margin: 0;
  }

  .gegevens div {
    padding: 0.75rem 0.9rem;
    border-radius: 0.6rem;
    background: var(--thema-paneel-2);
  }

  .gegevens dt {
    font-size: 0.8rem;
    color: var(--thema-tekst-zwak);
  }

  .gegevens dd {
    margin: 0.2rem 0 0;
    font-weight: 700;
  }

  .hq-kanalen ul {
    display: grid;
    gap: 0.75rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .hq-kanalen li {
    display: grid;
    gap: 0.35rem;
    padding: 0.8rem 1rem;
    border-left: 4px solid var(--kanaal-kleur, var(--thema-accent));
    border-radius: 0.5rem;
    background: var(--thema-paneel-2);
    min-inline-size: 0;
  }

  .hq-kanalen li p {
    margin: 0;
    color: var(--thema-tekst-zwak);
  }

  .techniek {
    margin: 0;
    font-size: 0.9rem;
    color: var(--thema-tekst-zwak);
    line-height: 1.6;
  }

  .waarschuwing {
    margin: 0;
    color: var(--thema-waarschuwing);
  }
</style>
