<script lang="ts">
  import { t } from "../core/i18n";
  import type { WidmDiagnose } from "../core/widm/types";
  import { formaatBedrag } from "./opdrachten-hulp";
  import {
    duurTekst,
    type Controle,
  } from "./wizard-controle";

  interface Props {
    controle: Controle;
    fouten: readonly WidmDiagnose[];
    voorbeeld: string;
  }

  let { controle, fouten, voorbeeld }: Props = $props();
</script>

<h2>{t("wizard.stap.5")}</h2>
<p class="wizard-help">{t("wizard.controleHelp")}</p>

<div class="wizard-controle" aria-labelledby="wizard-controle-kop">
  <h3 id="wizard-controle-kop">{t("wizard.controle.overzicht")}</h3>
  <dl class="wizard-controle-feiten">
    <div>
      <dt>{t("wizard.controle.spelers", { aantal: controle.spelers.length })}</dt>
      <dd>{controle.spelers.join(", ")}</dd>
    </div>
    <div>
      <dt>{t("wizard.controle.opdrachten", { aantal: controle.opdrachten.length })}</dt>
      <dd>{t("wizard.controle.hulpmiddelen")}: {controle.opdrachten.reduce((som, opdracht) => som + opdracht.tools.length, 0)}</dd>
    </div>
    <div>
      <dt>{t("wizard.controle.duur", { duur: duurTekst(controle.duur) })}</dt>
    </div>
    <div>
      <dt>{t("wizard.controle.pot", { bedrag: formaatBedrag(controle.pot) })}</dt>
    </div>
  </dl>

  <ul class="wizard-controle-opdrachten">
    {#each controle.opdrachten as opdracht, opdrachtIndex (opdrachtIndex)}
      <li class="wizard-controle-opdracht">
        <h4>{opdracht.naam}</h4>
        {#if opdracht.tools.length === 0}
          <p class="wizard-help">{t("wizard.controle.geenHulpmiddelen")}</p>
        {:else}
          <ul class="wizard-controle-tools">
            {#each opdracht.tools as tool, toolIndex (toolIndex)}
              <li class:is-open={!tool.klaar}>
                <span class="wizard-controle-toolnaam">{tool.naam}</span>
                <span class="wizard-controle-tooldetail">{tool.detail}</span>
              </li>
            {/each}
          </ul>
        {/if}
        {#if opdracht.waarschuwingen.length > 0}
          <ul class="wizard-controle-opdrachtfouten">
            {#each opdracht.waarschuwingen as waarschuwing (waarschuwing)}
              <li>{waarschuwing}</li>
            {/each}
          </ul>
        {/if}
      </li>
    {/each}
  </ul>

  {#if controle.waarschuwingen.length > 0}
    <div class="wizard-controle-waarschuwingen" role="status">
      <strong>{t("wizard.controle.letOp")}</strong>
      <ul>
        {#each controle.waarschuwingen as waarschuwing (waarschuwing)}
          <li>{waarschuwing}</li>
        {/each}
      </ul>
    </div>
  {:else}
    <p class="wizard-goed">{t("wizard.controle.allesKlaar")}</p>
  {/if}
  <p class="wizard-help">{t("wizard.controle.wisselen")}</p>
</div>

{#if fouten.length === 0}
  <p class="wizard-goed" role="status">{t("wizard.geenFouten")}</p>
{:else}
  <p class="wizard-fout">{t("wizard.fouten")}</p>
  <ul class="wizard-fouten">
    {#each fouten as fout (fout.code + fout.regel)}
      <li>{t("editor.diagnose.regel", { regel: fout.regel })}: {fout.bericht}</li>
    {/each}
  </ul>
{/if}
<details>
  <summary>{t("wizard.bekijkTekst")}</summary>
  <pre class="wizard-voorbeeld">{voorbeeld}</pre>
</details>
<p class="wizard-help">{t("wizard.startHelp")}</p>

<style>
  .wizard-help {
    margin: 0;
    color: var(--thema-tekst-zwak);
    font-size: 0.88rem;
    line-height: 1.5;
  }

  .wizard-controle {
    display: grid;
    gap: 1rem;
    min-width: 0;
    padding: 1rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.65rem;
    background: var(--thema-paneel-2);
  }

  .wizard-controle h3 {
    margin: 0;
    font-size: 1rem;
  }

  .wizard-controle-feiten {
    display: grid;
    gap: 0.65rem;
    margin: 0;
  }

  .wizard-controle-feiten > div {
    display: grid;
    gap: 0.15rem;
    min-width: 0;
  }

  .wizard-controle-feiten dt {
    color: var(--thema-tekst-zwak);
    font-size: 0.8rem;
  }

  .wizard-controle-feiten dd {
    margin: 0;
    overflow-wrap: anywhere;
  }

  .wizard-controle-opdrachten,
  .wizard-controle-tools,
  .wizard-controle-opdrachtfouten,
  .wizard-controle-waarschuwingen ul {
    display: grid;
    gap: 0.45rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .wizard-controle-opdracht {
    display: grid;
    gap: 0.6rem;
    min-width: 0;
    padding: 0.85rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.55rem;
    background: var(--thema-paneel);
  }

  .wizard-controle-opdracht h4 {
    margin: 0;
    font-size: 0.98rem;
    overflow-wrap: anywhere;
  }

  .wizard-controle-tools li {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.35rem 0.75rem;
    min-width: 0;
    padding: 0.45rem 0.55rem;
    border-inline-start: 3px solid var(--thema-accent);
    background: var(--thema-paneel-2);
  }

  .wizard-controle-tools li.is-open {
    border-inline-start-color: var(--thema-waarschuwing);
  }

  .wizard-controle-toolnaam {
    font-weight: 650;
    overflow-wrap: anywhere;
  }

  .wizard-controle-tooldetail {
    color: var(--thema-tekst-zwak);
    font-size: 0.85rem;
    overflow-wrap: anywhere;
  }

  .wizard-controle-opdrachtfouten {
    padding-inline-start: 1.1rem;
    color: var(--thema-gevaar);
    font-size: 0.88rem;
    list-style: disc;
  }

  .wizard-controle-waarschuwingen {
    padding: 0.8rem 0.9rem;
    border-inline-start: 3px solid var(--thema-waarschuwing);
    border-radius: 0.5rem;
    background: color-mix(
      in srgb,
      var(--thema-waarschuwing) 16%,
      var(--thema-paneel)
    );
  }

  .wizard-controle-waarschuwingen ul {
    margin-block-start: 0.4rem;
    padding-inline-start: 1.2rem;
    font-size: 0.88rem;
    list-style: disc;
  }

  .wizard-fout {
    margin: 0;
    color: var(--thema-gevaar);
    line-height: 1.5;
  }

  .wizard-goed {
    margin: 0;
    color: var(--thema-accent);
  }

  .wizard-fouten {
    margin: 0;
    padding-inline-start: 1.2rem;
    color: var(--thema-gevaar);
  }

  .wizard-voorbeeld {
    overflow-x: auto;
    max-block-size: 24rem;
    margin: 0;
    padding: 0.9rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.4rem;
    background: var(--thema-achtergrond);
    font-family: var(--thema-font-cijfers);
    font-size: 0.85rem;
    line-height: 1.5;
  }

  @media (max-width: 30rem) {
    .wizard-controle {
      padding: 0.8rem;
    }

    .wizard-controle-tools li {
      display: grid;
      gap: 0.2rem;
    }
  }
</style>
