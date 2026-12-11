<script lang="ts">
  import { t } from "../core/i18n";
  import { stijlVan, themaVariabelen } from "../core/thema";
  import type { WidmThemaBestand } from "../core/formaten";

  interface Props {
    thema: WidmThemaBestand;
    textuurUrl?: string;
  }

  let { thema, textuurUrl = "" }: Props = $props();
</script>

<div
  class="voorbeeld"
  style={stijlVan(themaVariabelen(thema))}
  aria-label={t("thema.voorbeeld.titel")}
>
  {#if textuurUrl}
    <div
      class="vb-textuur"
      aria-hidden="true"
      style={`background-image:url(${textuurUrl})`}
    ></div>
  {/if}

  <div class="vb-rij vb-rij--twee">
    <div class="vb-blok">
      <span class="vb-meta">{t("thema.voorbeeld.hub")}</span>
      <h3 class="vb-kop">
        {t("hub.hero.titel.1")} {t("hub.hero.titel.2")}
      </h3>
      <p class="vb-tekst">{t("hub.hero.intro")}</p>
      <div class="vb-rij">
        <span class="vb-knop vb-knop--primair"
          >{t("thema.voorbeeld.start")}</span
        >
        <span class="vb-knop">{t("thema.voorbeeld.reset")}</span>
      </div>
    </div>

    <div class="vb-blok">
      <span class="vb-meta">{t("thema.voorbeeld.test")}</span>
      <h3 class="vb-kop">{t("thema.voorbeeld.vraag")}</h3>
      <div class="vb-antwoorden">
        <span class="vb-antwoord vb-antwoord--gekozen"
          >{t("thema.voorbeeld.antwoord")}</span
        >
        <span class="vb-antwoord">{t("thema.voorbeeld.antwoord2")}</span>
      </div>
    </div>
  </div>

  <div class="vb-rij vb-rij--twee">
    <div class="vb-blok vb-blok--timer">
      <span class="vb-meta">{t("thema.voorbeeld.timer")}</span>
      <span class="vb-klok">12:30</span>
      <span class="vb-knop vb-knop--primair"
        >{t("thema.voorbeeld.start")}</span
      >
    </div>
    <div class="vb-scherm">
      <span class="vb-scherm-meta">{t("thema.voorbeeld.scherm")}</span>
      <span class="vb-scherm-tekst"
        >{t("thema.voorbeeld.schermTekst")}</span
      >
    </div>
  </div>
</div>
