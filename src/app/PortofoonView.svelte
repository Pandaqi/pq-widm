<script lang="ts">
  import { t } from "../core/i18n";
  import type { PortofoonDefinitie } from "../core/portofoon";
  import { portofoonDefinitieVanWaarden } from "../core/portofoon";
  import { linkVoor, volgLink } from "./router";
  import "../tools/portofoon/teksten";

  interface Props {
    waarden: Record<string, unknown>;
  }

  let { waarden }: Props = $props();

  const definitie = $derived<PortofoonDefinitie>(
    portofoonDefinitieVanWaarden(waarden, {
      toolId: "portofoon",
      toolNaam: "Portofoon",
      naam: "Portofoon",
    }),
  );
</script>

<section class="portofoon-view" aria-labelledby="portofoon-view-kop">
  <span class="meta">{t("portofoon.meta")}</span>
  <h1 id="portofoon-view-kop">{t("portofoon.view.titel")}</h1>
  <p class="tool-intro">{t("portofoon.view.intro")}</p>

  <div class="kaart">
    <h2>{definitie.naam}</h2>
    <dl class="gegevens">
      <div>
        <dt>{t("portofoon.view.kanaal")}</dt>
        <dd>{definitie.kanaal || t("portofoon.paneel.kanaalSessie")}</dd>
      </div>
      <div>
        <dt>{t("portofoon.view.anoniem")}</dt>
        <dd>{definitie.anoniem ? "Ja" : "Nee"}</dd>
      </div>
      <div>
        <dt>{t("portofoon.view.max")}</dt>
        <dd>
          {definitie.maximaleBerichten > 0
            ? definitie.maximaleBerichten
            : t("portofoon.paneel.onbeperkt")}
        </dd>
      </div>
      <div>
        <dt>{t("portofoon.view.geschiedenis")}</dt>
        <dd>{definitie.geschiedenis}</dd>
      </div>
      <div>
        <dt>{t("portofoon.view.snelheid")}</dt>
        <dd>{t("portofoon.paneel.snelheid", { aantal: definitie.snelheid })}</dd>
      </div>
      <div>
        <dt>{t("portofoon.view.moderatie")}</dt>
        <dd>{definitie.moderatie ? "Ja" : "Nee"}</dd>
      </div>
    </dl>
    {#if definitie.problemen.length > 0}
      <p class="waarschuwing">{definitie.problemen[0]}</p>
    {/if}
    <p>{t("portofoon.view.uitleg")}</p>
    <a
      class="knop knop--primair"
      href={linkVoor({ naam: "spelleider" })}
      onclick={(event) => volgLink(event, { naam: "spelleider" })}
    >{t("portofoon.view.start")}</a>
  </div>
</section>

<style>
  .portofoon-view {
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
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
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
    overflow-wrap: anywhere;
  }

  .waarschuwing {
    margin: 0;
    color: var(--thema-waarschuwing);
  }
</style>
