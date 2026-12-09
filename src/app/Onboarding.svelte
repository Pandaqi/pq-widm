<script lang="ts">
  import { t } from "../core/i18n";
  import "./teksten/sessie";
  import "./teksten/sessie-en-lader";

  interface Props {
    onDemo: () => void;
    onSluit: () => void;
  }

  let { onDemo, onSluit }: Props = $props();
</script>

<section class="onboarding" aria-labelledby="onboarding-kop">
  <div class="onboarding-kop">
    <h2 id="onboarding-kop">{t("onboarding.titel")}</h2>
    <button class="knop" type="button" onclick={onSluit}>
      {t("onboarding.overslaan")}
    </button>
  </div>
  <ol class="onboarding-stappen">
    <li>
      <h3>{t("onboarding.stap1.titel")}</h3>
      <p>{t("onboarding.stap1.tekst")}</p>
    </li>
    <li>
      <h3>{t("onboarding.stap2.titel")}</h3>
      <p>{t("onboarding.stap2.tekst")}</p>
    </li>
    <li>
      <h3>{t("onboarding.stap3.titel")}</h3>
      <p>{t("onboarding.stap3.tekst")}</p>
    </li>
  </ol>
  <button class="knop knop--primair" type="button" onclick={onDemo}>
    {t("onboarding.demo")}
  </button>
</section>

<style>
  .onboarding {
    display: grid;
    gap: 1rem;
    padding: 1.25rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.85rem;
    background: var(--thema-paneel);
  }

  .onboarding-kop {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
  }

  .onboarding-kop h2 {
    margin: 0;
    font-size: 1.15rem;
  }

  .onboarding-stappen {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
    gap: 1rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .onboarding-stappen h3 {
    margin: 0 0 0.35rem;
    font-size: 1rem;
  }

  .onboarding-stappen p {
    margin: 0;
    color: var(--thema-tekst-zwak);
    line-height: 1.5;
  }

  .onboarding > .knop {
    justify-self: start;
  }
</style>
