<script lang="ts">
  import { t } from "../core/i18n";
  import type { TestProjectie, TestUitslagProjectie } from "../core/test";
  import "./teksten/test";
  import "./teksten/test-en-lader";

  interface Props {
    test: TestProjectie;
    uitslag?: TestUitslagProjectie;
    klaar: number;
    aantal: number;
    executie?: boolean;
  }

  let { test, uitslag, klaar, aantal, executie = false }: Props = $props();

  const teller = $derived(
    aantal > 0 ? `${klaar} / ${aantal}` : t("test.scherm.wacht"),
  );
</script>

<section class="test-scherm" aria-label={t("test.scherm.titel")}>
  {#if executie && uitslag}
    <p class="boven">Test · {test.naam}</p>
    <h1>{t("test.scherm.executie")}</h1>
    <div class="afvaller">
      {#if uitslag.afvaller}
        <span class="label">{t("test.scherm.afvaller")}</span>
        <strong>{uitslag.afvaller}</strong>
      {:else}
        <span class="label">{t("test.scherm.afvaller")}</span>
        <strong>{t("test.scherm.geenAfvaller")}</strong>
      {/if}
    </div>
    <div class="ranglijst klein">
      {#each uitslag.regels as regel (regel.speler)}
        <div class="rij">
          <span class="rang">{regel.rang}</span>
          <span class="naam">{regel.speler}</span>
          <span class="score">{regel.score}</span>
        </div>
      {/each}
    </div>
  {:else if test.status === "onthuld" && uitslag}
    <p class="boven">Test · {test.naam}</p>
    <h1>{t("test.scherm.onthuld")}</h1>
    <div class="ranglijst">
      {#each uitslag.regels as regel (regel.speler)}
        <div class="rij" class:winnaar={regel.rang === 1 && regel.klaar}>
          <span class="rang">{regel.rang}</span>
          <span class="naam">{regel.speler}</span>
          {#if test.onthul !== "nooit"}
            <span class="details">
              {t("test.uitslag.goed")} {regel.goed} · {t("test.uitslag.fout")} {regel.fout}
            </span>
          {/if}
          <span class="score">{regel.score}</span>
        </div>
      {/each}
    </div>
    {#if uitslag.afvaller}
      <p class="afvaller-regel">
        {t("test.scherm.afvaller")}: <strong>{uitslag.afvaller}</strong>
      </p>
    {/if}
  {:else if test.status === "gesloten"}
    <p class="boven">Test · {test.naam}</p>
    <h1>{t("test.scherm.gesloten")}</h1>
    <div class="puls" aria-hidden="true"></div>
    <p class="zacht">{t("test.scherm.wacht")}</p>
  {:else if test.status === "actief"}
    <p class="boven">Test · {test.naam}</p>
    <h1>{t("test.scherm.titel")}</h1>
    <p class="uitleg">{t("test.scherm.uitleg")}</p>
    <div class="voortgang-groot">
      <strong>{teller}</strong>
      <span>{t("test.scherm.voortgang", { klaar, aantal })}</span>
    </div>
    <div class="stippen" aria-hidden="true">
      {#each test.vragen as vraag (vraag.id)}
        <span></span>
      {/each}
    </div>
  {:else}
    <p class="boven">Test · {test.naam}</p>
    <h1>{t("test.scherm.wacht")}</h1>
    <div class="puls" aria-hidden="true"></div>
  {/if}
</section>

<style>
  .test-scherm {
    min-height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 0.7rem;
    padding: clamp(1.5rem, 4vw, 4rem);
    box-sizing: border-box;
  }

  .boven {
    margin: 0;
    color: var(--thema-tekst-zwak, #6f6d66);
    font-size: clamp(0.8rem, 1.2vw, 1rem);
    font-weight: 650;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  h1 {
    margin: 0;
    font-size: clamp(2.4rem, 7vw, 6rem);
    line-height: 1.02;
    letter-spacing: -0.03em;
  }

  .uitleg,
  .zacht {
    margin: 0;
    color: var(--thema-tekst-zwak, #6f6d66);
    font-size: clamp(1rem, 1.6vw, 1.4rem);
    max-width: 40ch;
  }

  .voortgang-groot {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
    margin-top: 1rem;
  }

  .voortgang-groot strong {
    font-size: clamp(3rem, 10vw, 9rem);
    line-height: 0.95;
    letter-spacing: -0.05em;
  }

  .voortgang-groot span {
    color: var(--thema-tekst-zwak, #6f6d66);
    font-size: clamp(1rem, 1.8vw, 1.6rem);
  }

  .stippen {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin-top: 1.2rem;
  }

  .stippen span {
    width: clamp(0.5rem, 1vw, 0.8rem);
    height: clamp(0.5rem, 1vw, 0.8rem);
    border-radius: 999px;
    background: var(--thema-lijn, #ddd);
  }

  .puls {
    width: clamp(3rem, 7vw, 6rem);
    height: clamp(3rem, 7vw, 6rem);
    border-radius: 999px;
    background: var(--thema-accent, #1d5c4d);
    opacity: 0.25;
    animation: adem 2.4s ease-in-out infinite;
  }

  @keyframes adem {
    0%,
    100% {
      transform: scale(0.82);
      opacity: 0.18;
    }
    50% {
      transform: scale(1);
      opacity: 0.35;
    }
  }

  .ranglijst {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    margin-top: 1.4rem;
    max-width: 70rem;
  }

  .ranglijst.klein {
    margin-top: 1rem;
  }

  .rij {
    display: grid;
    grid-template-columns: 2.2rem minmax(8rem, 1fr) auto auto;
    align-items: baseline;
    gap: 0.9rem;
    background: var(--thema-paneel-2, #f3f1ec);
    border-radius: 0.75rem;
    padding: 0.65rem 1rem;
    font-size: clamp(1rem, 2.2vw, 1.7rem);
  }

  .rij.winnaar {
    background: var(--thema-accent-zacht);
    box-shadow: inset 0 0 0 1px var(--thema-accent, #1d5c4d);
  }

  .ranglijst.klein .rij {
    font-size: clamp(0.9rem, 1.6vw, 1.2rem);
  }

  .rang {
    color: var(--thema-tekst-zwak, #6f6d66);
    font-variant-numeric: tabular-nums;
    font-weight: 700;
  }

  .naam {
    font-weight: 650;
  }

  .details {
    color: var(--thema-tekst-zwak, #6f6d66);
    font-size: 0.8em;
  }

  .score {
    font-variant-numeric: tabular-nums;
    font-weight: 750;
  }

  .afvaller {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    background: color-mix(in srgb, var(--thema-gevaar) 12%, var(--thema-paneel));
    border-radius: 1rem;
    padding: clamp(1rem, 3vw, 2rem);
    margin-top: 1rem;
  }

  .afvaller .label {
    color: var(--thema-gevaar);
    font-size: clamp(0.8rem, 1.2vw, 1rem);
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  .afvaller strong {
    font-size: clamp(2.4rem, 7vw, 5rem);
    line-height: 1;
  }

  .afvaller-regel {
    margin-top: 1rem;
    font-size: clamp(1.2rem, 2.4vw, 2rem);
  }

  @media (max-width: 34rem) {
    .rij {
      grid-template-columns: 1.6rem 1fr auto;
    }

    .details {
      display: none;
    }
  }
</style>
